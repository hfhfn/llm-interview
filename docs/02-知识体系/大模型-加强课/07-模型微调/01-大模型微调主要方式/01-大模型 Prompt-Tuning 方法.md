# 01-大模型 Prompt-Tuning 方法

## 学习目标

- 了解 NLP 任务发展历程与 Prompt-Tuning 的定位
- 理解 Fine-Tuning（全量微调）与指令微调（SFT）的原理与区别
- 掌握不训练的硬提示方法：In-Context Learning、Chain-of-Thought
- 掌握软提示的参数高效微调：Prompt Tuning、P-tuning V2
- 了解 Prompt-Tuning 的历史沿革（PET、P-tuning V1、PPT）

## 一、NLP 任务发展历程

NLP（Natural Language Processing，自然语言处理）任务的发展大致经历四个阶段：

1. **传统机器学习**：使用 TF-IDF 特征 + 朴素贝叶斯等算法。
2. **深度学习**：使用 word2vec 特征 + LSTM 等算法，特征工程工作减少。
3. **预训练 + 微调**：如 BERT + fine-tuning，用预训练模型适配下游任务。
4. **大模型 + 提示 / 对齐**：在超大预训练模型上，用提示（Prompt）或指令对齐（Instruction-Tuning、RLHF）来激发能力，而非更新全部参数。

![](images/WNcSbIkgeoDS0VxHsXicIMzTnYd.webp)
整个发展历程始终朝着**精度更高、所需监督更少的方向推进。到了大模型时代，参数高效微调（PEFT）与提示技术**成为主流，因为它们能以很低成本激发出大模型的既有能力。

## 二、微调方法：全量微调与指令微调

### Fine-Tuning（全量微调）

Fine-Tuning（微调）属于迁移学习。**其基本思想是：采用已在大量文本上预训练好的语言模型，再在小规模任务数据上继续训练，更新模型全部参数。**
![](images/AsXCbs4HsoxRzFxw9GAcwnzdnde.webp)
如上图，全量微调会更新从 Embedding、各层 Transformer 到任务头的**所有参数**。
**处理流程**（对应下方代码）：
![](images/WQxMb1r9iol9LXxqcrdcimlRn7Q.webp)
**示例代码**（全量微调的核心写法）：

```python

# 全量微调：加载预训练模型，放开【所有】参数，在任务数据上继续训练

import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

# 1. 加载预训练模型（以中文情感二分类为例，num_labels=2 表示输出 2 类）

model = AutoModelForSequenceClassification.from_pretrained(
    "bert-base-chinese", num_labels=2)

# 2. 全量微调的关键：让【所有】参数都参与梯度更新

#    （PyTorch 默认所有参数 requires_grad=True，这里显式写出来便于理解）

for name, param in model.named_parameters():
    param.requires_grad = True      # 想冻结某层就把它设为 False；全量微调则全部保留

# 3. 优化器接收【全部参数】→ 梯度下降会更新整个模型

optimizer = torch.optim.AdamW(model.parameters(), lr=2e-5)

# 4. 训练完成后，每个下游任务都要保存一份完整模型权重

#    （显存大、训练慢、存储贵——这正是后文 PEFT / 提示方法要解决的问题）

```

### Fine-Tuning 的缺点

- **参数规模大、成本高**：更新全部参数，显存大、训练慢；每个下游任务都要存一份完整模型权重。
- **多任务效率低**：每个任务单独训练一份新模型，难以共享大模型参数。

为克服这些痛点，出现了**参数高效微调（PEFT）**与**提示（Prompt）**方法。

### Instruction-Tuning（指令微调，SFT）

Instruction-Tuning（指令微调）本质是**用大规模「指令-响应对」对模型做监督微调（SFT）**，让模型学会"根据指令输出符合要求的结果"，从而对未见过的新指令也能正确响应。
![](images/Jn9BbDlx9oqHIixr6zGc5gY9n8g.webp)

- **与提示的区别**：提示（如 ICL、CoT）激发模型的**补全能力**，不训练也能用；指令微调激发模型的**理解/执行能力**，**必须用「指令-响应对」训练模型**，让它掌握"收到指令后给出符合要求输出"的模式；
- **与全量微调的区别**：两者都属微调，但指令微调的训练数据是**「指令-响应对」**，目标是学会"服从指令、对齐任务要求"，而不是单纯适配某个具体下游任务。

**处理流程**（对应下方代码）：
![](images/DWx3b8wSGoRkN7xcVOdc2UVynVb.webp)
**示例代码**（指令微调 SFT 的核心：指令部分打掩码）：

```python

# 指令微调（SFT）：用「指令-响应对」监督训练，让模型学会服从指令

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

# 1. 加载一个生成式大模型（本课程实战用的 ChatGLM-6B 即此类模型）

model = AutoModelForCausalLM.from_pretrained("chatglm-6b")

# 2. 一条训练样本：instruction 是指令，response 是标准答案

sample =
    "instruction": "把这句话翻译成英文：今天天气很好。",
    "response":    "The weather is nice today.",
}

# 模型输入 = 指令 + 响应 拼成一段文本，一起送进模型

# 3. 关键点：给「指令」部分打掩码（-100），只让模型学习预测「响应」

#    -100 是 PyTorch 约定的"忽略此位置"标记，该位置不参与损失计算

def mask_instruction_labels(input_ids, instruction_len):
    labels = input_ids.clone()              # 复制一份作为标签
    labels[:, :instruction_len] = -100      # 指令部分置 -100 → 不计损失
    return labels

# 这样训练后，模型就学到了「看到指令 → 生成符合要求的响应」的模式

```

## 三、Prompt-Tuning（提示微调）基本原理

Prompt-Tuning 是大模型时代最轻量、最常用的适配方式之一。理解它需要抓住三个问题：**Prompt 是什么、为什么有效、提示分硬提示与软提示两类**。

### Prompt 是什么

**Prompt（提示）**就是你给大语言模型的**所有输入**，目的是引导它生成你想要的输出。它好比你和 AI 助手之间的"对话启动器"或"指令"：
![](images/DTRQbb8ZdoZrgFxr4tEczVJ0n1e.webp)
例如同样是"翻译一段话"，把输入写成"请把下面这句话翻译成英文：_\_\_\_"，就比只丢一段原文更容易得到规范的译文——**调整 Prompt 的措辞与结构，就能改变模型的输出质量**。

### Prompt 为什么有效

**核心思想**：不同于 Fine-Tuning 让模型迁就下游任务，Prompt-Tuning 让**下游任务迁就预训练模型**——把任务目标转化为更贴近预训练任务的形式（如补充、生成），最大化利用模型已学到的知识，而尽量少改动甚至不改动模型参数。

- **预训练学的就是"接续生成"**：大模型在预训练阶段学习"根据上文预测下文"。因此凡是能改造成**补全 / 生成**形式的任务，都能直接复用其既有能力；
- **举一个例子**：把"判断一句话是正面还是负面"改造成"这句话的情感倾向是：_\_\_\_"的补全形式，模型用已有知识即可作答，无需重新训练；
- 一句话理解：**让任务去迁就模型最擅长的事，而不是让模型重学任务**。

### 硬提示与软提示

提示按**是否需要训练参数**分为两类，这是贯穿整个提示技术的重要分类：

- **硬提示（Hard Prompt）**：直接用**离散的自然语言文本充当提示，不训练任何参数**，只靠设计措辞与示例来引导模型。例如 ICL 中拼接的示例、CoT 中"Let's think step by step"的提示语；
- **软提示（Soft Prompt）**：把提示做成**可训练的连续向量**（称为**伪标记，Pseudo Token**），只更新这些少量向量、模型主体冻结，属于参数高效微调。Prompt Tuning、P-tuning 都属于这一类。

一句话记忆：硬提示"只动嘴"——改输入文本、不训练；软提示"小动手"——只训练少量向量。

## 四、硬提示：不训练的提示方法

面向大模型的**硬提示**方法不训练任何参数，只需设计合适的提示文本，即可"零训练"地让模型完成任务。最常见的两类硬提示如下：

### In-Context Learning（上下文学习，ICL）

ICL 的核心思想是**通过上下文示例（demonstrations）让模型理解任务，而无需显式训练**。模型在推理时，把示例与当前查询一起作为提示输入，靠已有的知识直接产出结果。
![](images/SsKZbFa1RoYlrqxzfBKclR51n2g.webp)
如上图，提示由「系统指令 + k 个示例 + 当前查询」拼接而成，一次性送入模型，**模型参数不变、仅做前向推理**。

- **zero-shot（零样本）**：只给任务描述与测试数据，无示例。
- **one-shot（单样本）**：插入 1 个示例。
- **few-shot（少样本）**：插入 10\~100 个示例，通常效果更好。

> ICL 目前与专门微调仍有差距，需注意示例选择与模板构建。

**处理流程**（对应下方代码）：
![](images/HWgebNJGZoUtvXxPFjMcfMXKnQd.webp)
**示例代码**（ICL：不训练，拼提示直接推理）：

```python

# In-Context Learning：不训练任何参数，把示例拼进提示直接推理

from transformers import AutoModelForCausalLM, AutoTokenizer

# 假设 model 与 tokenizer 已加载好（见上方 Fine-Tuning 示例的加载方式）

# 1. 构造提示 = 任务描述 + k 个示例 + 当前查询，全部是普通文本

examples =
    "正面：这部电影太棒了，值得二刷！",
    "负面：剧情拖沓，看得想睡觉。",
]
question = "正面：这个餐厅服务特别好。"
prompt = "请判断下列句子的情感倾向：n" + "\n".join(examples) + "\n" + question

# 2. 一次性送入模型，仅做前向推理（generate），没有训练循环

inputs = tokenizer(prompt, return_tensors="pt")
output = model.generate(**inputs, max_new_tokens=8)   # 模型顺着示例格式补全情感词

# 3. 关键：这里没有 loss.backward()，模型参数一个字都没动

#    换一个任务只需重新拼提示，模型权重完全复用 → 零成本适配多任务

```

### Chain-of-Thought（思维链，CoT）

CoT 是一种提示策略，用于提升 LLM 在算术、常识、符号等复杂推理任务上的性能。它不只是给「输入-输出」对，而是**让模型先生成中间推理步骤，再据此得出答案**。
![](images/Tp0Hb3AvAoJm77x0OW3cdGEcnEd.webp)

- **Few-shot CoT**：示例中包含推理步骤。
- **Zero-shot CoT**：直接用"Let's think step by step"激发模型自述推理步骤（模型规模足够大时有效）。

**处理流程**（对应下方代码）：
![](images/Kuw9bJcZzo089IxbDUEc1mPXnkc.webp)
**示例代码**（CoT：让模型先输出推理步骤再给答案）：

```python

# Chain-of-Thought：引导模型先生成中间推理步骤，再据此得出答案

from transformers import AutoModelForCausalLM, AutoTokenizer

# 假设 model 与 tokenizer 已加载好

# 1. Few-shot CoT：示例里就带"一步一步"的推理过程，模型会模仿这种格式

prompt = """题目：小明有 3 个苹果，又买了 2 个，吃了 1 个，还剩几个？
推理：3 + 2 = 5；5 - 1 = 4。所以还剩 4 个。
题目：小红有 5 支笔，送给同学 2 支，又买了 3 支，现在有几支？
推理："""

# 2. 生成时模型会模仿示例，先写推理步骤、再给出答案

output = model.generate(tokenizer(prompt, return_tensors="pt"), max_new_tokens=64)

# 3. Zero-shot CoT 更省事：不配示例，只在提示末尾加一句触发语

prompt_zero = "题目：……\nLet's think step by step."   # 模型自述推理（需模型足够大）

```

## 五、软提示：参数高效微调

面向大模型，往往不需要、也难以全量微调。**Soft Prompt（连续提示）** 方法把"提示"变成**可训练的向量**，只更新这些少量向量，模型主体冻结，实现参数高效微调。这些可训练向量称为**伪标记（Pseudo Token）**。

### Prompt Tuning

Prompt Tuning 为每个输入假设一个固定前缀提示，该提示由**可训练的软提示向量表**参数化，在微调时更新；整个预训练大模型参数冻结。
![](images/GaDbbwkjwoj7zmxPXdGcXDyxnIe.webp)
如上图，将 p 个可训练向量 `P_e` 与文本向量 `X_e` 拼接成 `[P_e : X_e]` 送入冻结模型，**只有 `**P_e**` 随训练更新**。

- 优点：参数量极小，可固定大模型适配多个下游任务。
- 缺点：小样本场景表现一般；收敛较慢、调参复杂（prompt 长度、初始化、学习率）。

**处理流程**（对应下方代码）：
![](images/ZkjAbB0VJonCLKx7hHVcnRK1nQg.webp)
**示例代码**（Prompt Tuning：可训练软提示向量 + 冻结模型）：

```python

# Prompt Tuning：把"提示"做成可训练的向量，拼在输入前，模型主体冻结

import torch
import torch.nn as nn

# 1. 可训练的软提示向量表：p 个伪标记，每个维度对齐词嵌入维度

PROMPT_LEN, EMB_DIM = 20, 4096               # 20 个伪标记；维度与词嵌入一致
soft_prompt = nn.Parameter(torch.randn(PROMPT_LEN, EMB_DIM) * 0.02)   # 随机初始化

# 2. 前向：软提示向量 [P_e] 与文本词向量 [X_e] 拼接成 [P_e : X_e] 送入冻结模型

def forward_with_prompt(model, token_embeds):
    # token_embeds: (B, L, D) 文本部分的词向量；soft_prompt: (P, D)
    prompt = soft_prompt.expand(len(token_embeds), -1, -1)   # 沿 batch 维复制一份
    inputs = torch.cat([prompt, token_embeds], dim=1)         # 在序列最前面拼接
    return model(inputs=inputs)          # 模型主体参数冻结，输出照常

# 3. 训练：优化器只接收 soft_prompt 这一份参数，其余模型参数全部冻结

optimizer = torch.optim.AdamW([soft_prompt], lr=1e-3)

# 参数量只有 p×d 个（如 20×4096），比全量微调小几个数量级

```

### P-tuning（第一版，V1）

**P-tuning** 是 2021 年提出的软提示方法，最初面向 BERT 这类 NLU（Natural Language Understanding，自然语言理解）小模型。它的核心思路是：**不直接训练一串随机初始化的软提示向量，而是用一个小的可训练模块（Prompt Encoder）来生成提示向量**。
![](images/PPKMbW5HWoRsDIxd6pqcdlqsnIF.webp)
**工作机制**：

1. 为任务设计几个**伪标记（Pseudo Token）**作为提示占位符，例如把情感分类改造成"这句话的情感是 `[MASK]`"；
2. 伪标记的嵌入不直接作为提示，而是先送入一个小的 **Prompt Encoder**（通常由 Bi-LSTM + MLP 组成），由它**建模伪标记之间的依赖关系**、生成连续提示向量；
3. 把生成的提示向量与文本嵌入**拼接**后送入模型，模型主体参数**冻结**，只更新 Prompt Encoder 与提示向量；
4. 训练完成后，推理时用固定好的 Encoder 生成提示，即可适配对应下游任务。

**为什么要用 Encoder 生成，而不是直接训练向量**：直接把软提示向量当参数训练（Prompt Tuning 的做法）在**小模型上很难优化**——提示向量之间相互独立、随机初始化难收敛。P-tuning 用 Encoder 把"提示向量"变成"由网络生成"，让提示之间有了依赖、更易优化。
**局限性**：提示只在**输入层**注入，对深层 Transformer 的控制力有限，在小模型上效果仍不够理想——这正是 V2 要解决的问题。
**处理流程**（对应下方代码）：
![](images/LhO5bDYD9o5nJgxwSPKc6RRFnqg.webp)
**示例代码**（P-tuning V1：用 Prompt Encoder 生成提示向量）：

```python

# P-tuning V1：不直接训练提示向量，而是用 Prompt Encoder（Bi-LSTM + MLP）生成

import torch
import torch.nn as nn
class PromptEncoder(nn.Module):
    """生成连续提示向量的可训练小网络"""
    def __init__(self, plen, emb_dim, hidden=64):
        super().__init__()
        # Bi-LSTM：让伪标记之间互相"看见"，建模它们的依赖关系
        self.lstm = nn.LSTM(input_size=emb_dim, hidden_size=hidden,
                            bidirectional=True, batch_first=True)
        self.mlp = nn.Linear(2 * hidden, emb_dim)     # 输出维度对齐词嵌入
        self.pseudo_tokens = nn.Parameter(torch.randn(plen, emb_dim) * 0.02)  # 伪标记
    def forward(self):
        # 伪标记 → Bi-LSTM（双向拼接，维度翻倍） → MLP → 连续提示向量
        h, _ = self.lstm(self.pseudo_tokens.unsqueeze(0))   # (1, plen, 2*hidden)
        return self.mlp(h).squeeze(0)                        # (plen, emb_dim)

# 训练：模型主体冻结，只更新 PromptEncoder；推理：用训好的 Encoder 生成提示向量

# 与 Prompt Tuning 的区别：提示向量是"网络生成"而非"直接当参数训练"，

# 伪标记之间有了依赖 → 在小模型上更容易收敛

```

### P-tuning V2：改进了什么

**P-tuning V2** 针对 V1 的短板做了针对性改进：

- **从"只改输入层"到"逐层注入"**：V2 在**每一层 Transformer 的注意力中都注入并更新 prefix 的 K/V**（每一层都带一段可训练前缀），控制力从输入层扩展到全部深层；
- **从"难优化"到"可匹敌微调"**：因为每层都有可训练前缀，V2 的训练更稳定，在中小模型上的效果能**匹敌甚至超过全量 Fine-tuning**。

![](images/QzCibyy87oj7NzxoEuEcvl4qnsh.webp)
如上图，V2 在多个 Transformer 层逐层注入 prefix 的 K/V，比 V1 只在输入层注入控制力强得多。
**处理流程**（对应下方代码）：
![](images/FxvYbjwNWolFjaxhqhHcbkxUnkc.webp)
**示例代码**（P-tuning V2：逐层注入可训练的 prefix K/V，简化示意）：

```python

# P-tuning V2：每一层注意力都注入可训练的前缀 K/V（与 V1 只改输入层形成对比）

import torch
import torch.nn as nn
class PrefixKV(nn.Module):
    """按层维护可训练的前缀 K/V，注入各层注意力"""
    def __init__(self, num_layers, plen, num_heads, head_dim):
        super().__init__()
        # 每一层一套前缀：2 表示 K、V 两份，形状 (plen, heads, head_dim)
        self.prefix = nn.ParameterDict({
            str(l): nn.Parameter(torch.randn(2, plen, num_heads, head_dim) * 0.02)
            for l in range(num_layers)
        })
    def inject(self, layer_idx, attention):
        # 取出本层可训练的前缀 K、V
        k, v = self.prefix[str(layer_idx)].chunk(2, dim=0)
        # 把前缀 K/V 拼到本层注意力原有的 K/V 前面，再参与注意力计算
        # （简化示意：真实实现需把 prefix 拼进 K/V 后调用注意力，此处突出"逐层"思想）
        attention.k = torch.cat([k, attention.k], dim=-2)
        attention.v = torch.cat([v, attention.v], dim=-2)
        return attention

# 每一层都有一份可训练前缀 → 控制力从输入层扩展到全部深层

# 这也解释了为什么 V2 在小模型上能匹敌甚至超过全量微调

```

补充：P-tuning / P-tuning V2 与 LoRA 同属参数高效微调方法，共同点是"只训练少量参数、冻结其余模型"。

## 六、历史沿革（简要了解）

以下是 Prompt-Tuning 发展早期、面向小模型（如 BERT）的方法，如今在大模型时代已基本不再作为主流技术，但了解其思路有助于理解提示与微调的结合：

- **PET（Pattern-Exploiting Training，2021）**：通过设计 pattern（模板）和 verbalizer（标签词映射），把分类任务改造成 MLM 填空（`[MASK]`），用多个模板微调后蒸馏出最终分类器。该方法面向 BERT 这类小模型的 few-shot 场景。

![](images/KNMRbAyXooQf7oxKXlgcShmun1g.webp)

- **PPT（Pre-trained Prompt Tuning）**：先在大规模无标注语料上预训练软提示，再迁移到下游任务，缓解随机初始化难优化的问题。

![](images/BVgobJAA3ombtoxuqJ0cBCDAnWg.webp)
这些方法体现了"用提示把任务改造成预训练形式、少改模型参数"的早期思路，可视为 Soft Prompt 思想的雏形。

## 小结

本小节主要介绍了：

- 微调方法：Fine-Tuning（全量微调）与指令微调（SFT）的原理与区别；
- 不训练的硬提示方法：ICL、CoT；
- 软提示的参数高效微调：Prompt Tuning、P-tuning V2；
- 历史沿革：PET、P-tuning V1、PPT（简要了解）。