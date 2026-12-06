<title>04-Agent核心原理-其他高频与杂项-20</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **31 题**｜多来源命中 0 题｜有成型答案 31 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 浮点精度对比

> 被问 **1** 次｜来源：AgentGuide｜答案 1507 字

| 精度 | 位数 | 数值范围 | 显存占用 |
|-|-|-|-|
| FP32 | 32 | ±3.4×10³⁸ | 基准×1 |
| BF16 | 16 | ±3.4×10³⁸ | 基准×0.5 |
| FP8(E4M3) | 8 | ±448 | 基准×0.25 |
| FP8(E5M2) | 8 | ±57344 | 基准×0.25 |

**FP8 使用策略：**

```Plaintext

✅ 可以用FP8：矩阵乘法输入输出、前向激活值、大部分梯度
❌ 必须高精度：优化器状态（Adam动量）、权重更新、Loss计算

```

**核心挑战：动态缩放（防止数值溢出）**

```Python

# 问题：FP8最大值只有448，某层激活值可能出现500 → 溢出 → NaN

# 解决：每个张量有自己的缩放因子

scale = MAX_FP8_VALUE / tensor.abs().max()
fp8_tensor = convert_to_fp8(tensor * scale)

# 使用时还原

original = fp8_tensor / scale

```

**分布式训练中的梯度聚合问题：**

```Python

# 问题：不同GPU的梯度在不同scale下压缩，直接相加就像人民币和美元直接加

# 解决：先还原，再聚合

def aggregate_gradients(local_grad, local_scale):
    true_grad = local_grad * local_scale        # 还原到真实值（BF16）
    aggregated = all_reduce(true_grad)          # 跨GPU聚合
    new_scale = compute_scale(aggregated)       # 重新压缩FP8
    return aggregated / new_scale, new_scale

```

**FP8 的实际收益（相比BF16）：**

- 显存节省：约60%
- 算力提升：H100的FP8算力是BF16的2倍
- 实际加速：约1.5-1.8倍

---

**5.8 MetaP（超参数缩放规律）**
**传统超参数迁移的问题：**

```Plaintext

7B模型最优lr：3×10⁻⁴
直接用到70B → 可能完全不对
原因：参数量增大，梯度统计特性变化

```

**MetaP 的思路：找规律而非找最优值**

```Plaintext

发现：lr ∝ 1/sqrt(参数量)
7B：  lr = C/sqrt(7B)   = 3×10⁻⁴  → 求出C
70B： lr = C/sqrt(70B)  = 1×10⁻⁴  （自动推导）
405B：lr = C/sqrt(405B) = ?         （公式算出）
→ 不需要在大模型上重新调参

```

**MoE 特有超参数不能从 Dense 迁移：**

```Plaintext

Dense 假设：所有参数均匀更新（均匀梯度流）
MoE 实际：  热门Expert频繁更新，冷门Expert稀疏更新
          → 违反了Dense的均匀假设
          → Dense规律完全失效
MoE 必须重新建立的超参数规律：
├── top-k：激活专家数（k=1和k=2是质变，不是量变）
├── 负载均衡Loss系数（太大破坏专家分工，太小Expert Collapse）
├── Shared Expert的独立学习率（更新频率远高于Routed Expert）
└── 路由温度

```

---

**5.9 后训练流程**

总体流程：

```Plaintext

轻量SFT → 在线RL → 轻量DPO

```

**SFT 阶段：**

```Plaintext

用 Llama 模型筛选训练数据
→ 去掉50%被标记为"简单"的问题
→ 只保留较难的问题做 SFT

```

**在线 RL 阶段：**

```Plaintext

精心选择 medium-to-hard 难度的问题
持续在线RL策略：
→ 交替进行模型训练和提示词筛选
→ 动态保留 medium-to-hard 难度的提示词

```

**DPO 阶段：**

…（答案因过长被截断）

> ⚠️ 答案较长（1507 字），此处截断，完整原文见 AgentGuide/docs/01-theory/11-llama-series.md

## 2. DDPM是预测噪声还是预测当前分布

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1488 字

**核心结论：DDPM要拟合的是反向条件分布** $p_\theta(x_{t-1}|x_t)$ **；在最经典的** $\epsilon$**-prediction 参数化中，网络直接预测前向过程加入的噪声，再把它换算为反向分布的均值。** 因此，“模型预测噪声”和“模型学习反向分布”并不矛盾，它们是接口和概率模型之间的两种表述。
DDPM的反向去噪过程建模的是条件高斯分布：

```LaTeX

p_\theta(x_{t-1}|x_t) = \mathcal{N}\left(x_{t-1}; \mu_\theta(x_t,t), \sigma_t^2 I\right)

```

所以从概率建模角度看，DDPM学习的是 $p_\theta(x_{t-1}|x_t)$ 这个反向分布；但在最常用的实现里，网络并不直接输出 $\mu_\theta$ ，而是输出噪声 $\epsilon_\theta(x_t,t)$ ，再通过固定公式换算成反向均值 $\mu_\theta(x_t,t)$ 。

因此，严谨的说法是DDPM本质上是在学习反向条件分布的参数，常见 $\epsilon$ -预测参数化下，神经网络直接预测的是前向扩散中加入的噪声。

通过前向过程的重参数化公式 $x_t = \sqrt{\bar{\alpha}_t}x_0 + \sqrt{1-\bar{\alpha}_t}\epsilon$ ，最优反向均值可以写成噪声 $\epsilon$ 的函数：

```LaTeX

\tilde{\mu}_t(x_t,x_0) = \frac{1}{\sqrt{\alpha_t}}\left(x_t - \frac{\beta_t}{\sqrt{1-\bar{\alpha}_t}}\epsilon\right)

```

将其中的真实噪声 $\epsilon$ 替换为模型预测的 $\epsilon_\theta(x_t,t)$ ，就得到了模型预测的均值：

```LaTeX

\mu_\theta(x_t,t) = \frac{1}{\sqrt{\alpha_t}}\left(x_t - \frac{\beta_t}{\sqrt{1-\bar{\alpha}_t}}\epsilon_\theta(x_t,t)\right)

```

**关键优势**：

- 训练标签 $\epsilon$ 来自标准高斯分布 $\mathcal{N}(0,I)$，尺度统一；模型不必直接回归不同噪声水平下尺度差异很大的图像残差
- 训练目标简化为简单的MSE损失，梯度稳定，训练过程比GAN、VAE等生成模型可靠得多
- 预测噪声以后，也可以进一步换算出 $\hat{x}_0$ 或反向均值，因此它并不损失反向采样所需的信息

在经典 DDPM 设置中，论文实验显示噪声预测通常比直接预测 $x_0$ 更稳健，但这不是对所有数据和参数化都成立的绝对定律。原因主要是：

$x_0$ 的取值范围是 $[-1,1]$ ，而高噪声阶段（ $t$ 较大时）的 $x_t$ 接近纯高斯，模型很难从强噪声中直接预测出清晰的 $x_0$

- 在高斯扰动下，最优噪声预测与带噪分布的 Score 存在确定换算关系： $s_t(x_t)=\nabla_{x_t}\log p_t(x_t)\approx-\epsilon_\theta(x_t,t)/\sqrt{1-\bar{\alpha}_t}$ 。所以“预测噪声”和“预测 Score”相关但不等同，不能直接画等号

需要补充的是，后续扩散模型也常使用 $x_0$ -预测或 $v$ -预测。它们不是和DDPM矛盾，而是不同参数化方式：模型可以预测噪声、干净样本或速度变量，最后都要转换成采样器需要的去噪方向。经典DDPM最代表性的选择是 $\epsilon$ -预测。

> 出处：`AIGC-Interview-Book/AIGC图像创作&AI绘画基础/01_扩散模型原理基础.md`

## 3. ValueESRepository 在这条链路里负责什么

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 1462 字

项目对应文件路径：`shopkeeper-agent/app/repositories/es/value_es_repository.py`

```Python

class ValueESRepository:
    # 字段真实值统一写入这个 ES index
    index_name = "value_index"
    index_mappings =
        # 关闭动态映射，避免写入时偷偷生成不可控字段
        "dynamic": False,
        "properties":
            # 唯一标识只需要精确匹配，不需要分词
            "id": {"type": "keyword"},
            "value":
                # 真实业务值要支持全文检索，所以使用 text
                "type": "text",
                # 写入时使用中文分词器建立倒排索引
                "analyzer": "ik_max_word",
                # 查询时使用同一套分词逻辑，提高匹配稳定性
                "search_analyzer": "ik_max_word",

            # 字段 id 用来精确定位所属字段，不需要分词
            "column_id": {"type": "keyword"},

    def __init__(self, client: AsyncElasticsearch):
        self.client = client
    async def ensure_index(self):
        if not await self.client.indices.exists(index=self.index_name):
            await self.client.indices.create(
                index=self.index_name, mappings=self.index_mappings
            )
    async def index(self, value_infos: list[ValueInfo], batch_size=20):
        if not value_infos:
            return
        # 分批写入 ES，降低单次 bulk 请求压力
        for i in range(0, len(value_infos), batch_size):
            batch_value_infos = value_infos[i : i + batch_size]
            # ES bulk 需要“操作描述 + 文档内容”交替排列
            batch_operations =
            for value_info in batch_value_infos:
                # 先告诉 ES：下一条文档要 index 到哪个索引、使用哪个 _id
                batch_operations.append(
                    {"index": {"_index": self.index_name, "_id": value_info.id}}
                )
                # 再追加真正的文档内容
                batch_operations.append(asdict(value_info))
            await self.client.bulk(operations=batch_operations)

```

…（答案因过长被截断）

> ⚠️ 答案较长（1462 字），此处截断，完整原文见 ai-agents-from-zero/实战项目-电商问数/9-字段与指标检索能力构建.md

## 4. 增量摘要误差累积怎么缓解

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 1392 字

**A：**（1）定期全量重摘要；（2）摘要中保留**关键事实清单**（姓名、日期、硬约束）；（3）对摘要做**一致性检查**（另一个小模型挑错）；（4）让用户可编辑「长期事实」。

---

**4.4 LangChain `ConversationSummaryMemory` 示例（Python）**

> 注意：LangChain API 随版本变化较大，以下为 **v0.2+ 常见写法示意**；面试中强调「理解机制」比背 API 更重要。

```Python

# pip install langchain langchain-openai

from langchain.memory import ConversationSummaryMemory
from langchain_openai import ChatOpenAI
import os
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0, api_key=os.environ.get("OPENAI_API_KEY"))
memory = ConversationSummaryMemory(
    llm=llm,
    memory_key="history",
    return_messages=False,  # 返回字符串摘要；True 则消息列表
)

# 模拟多轮写入

memory.save_context({"input": "我在做电商客服项目。"}, {"output": "好的，需要我帮你梳理架构吗？"})
memory.save_context({"input": "我们使用向量库存 FAQ。"}, {"output": "明白，可再加一层重排。"})
print(memory.buffer)  # 当前累积的摘要文本（不同版本字段名可能为 moving_summary_buffer 等）

```

若你使用的版本将 `ConversationSummaryMemory` 标为 deprecated，面试话术可以是：**「我会改用 MessagesPlaceholder + 显式 summarize 链，或迁移到 LangGraph 状态里的 summary 字段。」**

---

##### 5. 情景记忆与语义记忆

**5.1 概念解释**

- **情景记忆（Episodic）**：关于**具体事件**——时间、地点、参与者、发生了什么。例如「昨天下午用户让我把报表改成 PDF」。
- **语义记忆（Semantic）**：**一般性知识**——概念、事实、规则。例如「PDF 是便携式文档格式」「公司退货政策是 7 天」。

**5.2 原理详解**

- 在 Agent 中：

  - **情景**常存为「带时间戳的对话片段、任务轨迹、工具调用日志」。
  - **语义**常存为「知识库条目、政策文档、FAQ、图谱三元组」。

- **转化关系**：多条情景可抽象成语义（归纳）；语义在具体任务中落地为情景（实例化）。

**5.3 在 Agent 中的实现方式**

- **数据模型分层**：`EpisodicRecord(ts, actors, text, embedding)` vs `SemanticFact(key, value, source, confidence)`。
- **检索策略**：情景检索偏 **时间邻近 + 事件相似**；语义检索偏 **概念相似 + 权威来源**。
- **合并**：回答用户时先定位情景（我做过什么），再引用语义（规则是什么）。

**5.4 面试问题 Q10**

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/05-记忆系统.md`

## 5. 一线实践：为什么要关心迭代器

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1371 字

1. **流式读取大数据/日志**：按行读取 GB 级日志或数据集，避免一次性加载进内存。
2. **DataLoader 与 batch 拼装**：训练/推理时按 batch 拉取数据，本质就是自定义迭代器。
3. **LLM 流式输出**：`stream=True` 时，SDK 返回的就是 token 级迭代器。

```Python

def read_jsonl(path):
    """按行读取 jsonl，内存占用 O(1)"""
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                yield __import__("json").loads(line)

# 训练数据批量迭代

def batch_iter(items, batch_size):
    batch =
    for item in items:
        batch.append(item)
        if len(batch) >= batch_size:
            yield batch
            batch =
    if batch:
        yield batch

```

itertools 库提供了很多常见迭代器的使用：

```Python

from itertools import count, islice, chain
counter = count(start=13)
print(next(counter))  #
print(next(counter))  # 14

# 无限迭代器用 islice 截断

first_5 = list(islice(count(100), 5))  # [100, 101, 102, 103, 104]

# 多数据源拼接成一个迭代流

stream = chain(train_files, val_files)

```

## 2.Python中生成器的相关知识

创建列表时受内存限制，容量有限。列表生成式「定义即生成」，对大体量数据非常浪费。

如果列表元素可以按某种算法推算出来，就可以在循环过程中不断推算后续元素，不必创建完整 list。这种一边循环一边计算的机制称为生成器（generator）。
最简单的创建方式是把列表生成式的 `[]` 改成 `()`：

```Python

a = [x * x for x in range(10)]
print(a)
b = (x * x for x in range(10))
print(b)
--------结果如下--------------
[0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
<generator object <genexpr> at 0x10557da50>

```

另一种方式是生成器函数：用 `def` 定义，函数体里用 `yield`：

```Python

def spam():
    yield "first"
    yield "second"
    yield "third"
for x in spam():
    print(x)
-------结果如下---------
first
second
third

```

调用生成器函数时不会立刻执行函数体，而是返回一个生成器对象。执行到 `yield` 就暂停并返回，下次 `next()` 时从断点继续。

generator 还有 `send()`、`throw()`、`close()` 方法，只能在生成器处于挂起状态时使用。`send()` 可以把值注入到 `yield` 表达式的结果，这是实现简单协程的基础。

> 出处：`AIGC-Interview-Book/编程基础：Python/Python进阶知识高频考点.md`

## 6. 1. 直觉式理解

> 被问 **1** 次｜来源：LLMForEverybody｜答案 1368 字

假设我们有一份语料，其中包含以下单词：

```Plaintext

faster</ w>: 8, higher</ w>:6, stronger</ w>:7

```

其中，数字表示单词出现的次数。

> 注： `</ w>` 表示单词的结束，使用 "w" 是因为它是 "word" 的首字母，这是一种常见的命名约定。然而，具体的标记token可能会根据不同的实现或者不同的分词方法有所不同。

**首先**，我们将其中的每个字符作为一个 token，得到的 token 如下：

```Plaintext

f a s t e r</ w>: 8, h i g h e r</ w>: 6, s t r o n g e r</ w>: 7

```

对应的字典如下：

```Plaintext

'a', 'e', 'f', 'g', 'h', 'i', 'n', 'o', 'r', 's', 't', 'r</ w>'

```

**第二步**，我们统计每两个token相邻出现的次数，得到如下结果：

```Plaintext

'fa':8,'as':8,'st':15,'te':8,'er</ w>':21,'hi':6,'ig':6,'gh':6,'he':6,'tr':7,'ro':7,'on':7,'ng':7,'ge':7

```

8+8+15+8+21+6+6+6+6+7+7+7+7+7=115
我们将出现次数最多的字符'e'和'r</ w>'对合并'er</ w>'【这就是byte pair 字节对的名称由来】，token变为：

```Plaintext

f a s t er</ w>: 8, h i g h er</ w>: 6, s t r o n g er</ w>: 7

```

对应的字典变化为：

```Plaintext

'a', 'f', 'g', 'h', 'i', 'n', 'o', 's','r', 't', 'er</ w>'

```

> 注意： 此时的'e'和'r</ w>'被'er'消融了，因为在token中除了'er'中有'e'和'r</ w>'其他地方都没有。

**第三步**，现在'er</ w>'已经是一个token了，我们继续统计相邻token出现的次数，得到如下结果：

```Plaintext

'fa':8,'as':8,'st':15,'ter</ w>':8,'hi':6,'ig':6,'gh':6,'her</ w>':6,'tr':7,'ro':7,'on':7,'ng':7,'ger</ w>':7

```

我们将出现次数最多的字符't'和'er</ w>'对合并'ter</ w>'，token变为：

```Plaintext

f a s ter</ w>: 8, h i g h er</ w>: 6, s t r o n g er</ w>: 7

```

对应的字典变化为：

```Plaintext

'a', 'f', 'g', 'h', 'i', 'n', 'o', 's','r', 't', 'er</ w>', 'ter</ w>'

```

> 注意： 此时的'er</ w>'和't'都没有被'ter</ w>'消融了，因为在token中除了'ter</ w>'中有'er</ w>'，其他地方也有'er</ w>'和't'

![图片展示了BPE算法中直觉式理解的第三步操作结果。在统计相邻token出现次数后，将出现次数最多的字符't'和'er</w>'对合并'ter</w>'，token变为'ter</w>'，对应的字典变化为'ter</w>'：1。该图片与上文提到的BPE算法操作步骤紧密相关，是对上文“现在'er</w>'已经是一个token了，我们继续统计相邻token出现的次数，得到如下结果”的具体呈现，直观展示了token变化及字典更新情况。](images/MOi4b2C98opeAvxZK2SctZ3ynlf.webp)
**重复上述步骤**，直到达到预设的token数量或者达到预设的迭代次数；
这两个就是BPE算法的超参数，可以根据实际情况调整。
搞清楚了BPE，后续我们再来看wordpiece和sentencepiece。

> 出处：`LLMForEverybody/01-第一章-预训练/全网最全的大模型分词器（Tokenizer）总结.md`

## 7. 核心数学原理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1358 字

**贝叶斯分数分解是其最核心公式**。条件生成的目标是从 $p_t(x_t|y)$ 采样。为了先看清本质，先省略时间步下标，根据贝叶斯定理：

```LaTeX

p(x|y) = \frac{p(x)p(y|x)}{p(y)}

```

两边取对数并对 $x$ 求梯度，得到**贝叶斯分数法则**：

```LaTeX

\nabla_x \log p(x|y) = \nabla_x \log p(x) + \nabla_x \log p(y|x)

```

**关键洞察**：从Score-Based的角度看，条件分布的Score = 无条件分布的Score + 分类器对数概率的梯度。在扩散模型里，这个关系要在每个噪声水平 $t$ 上成立，因此分类器也必须接收带噪样本 $x_t$ 和时间步 $t$ 。
上面的贝叶斯分数法则是在 **Score 空间** 中写的，而DDPM工程实现里，网络通常输出的是噪声 $\epsilon_\theta(x_t,t)$ ，不是直接输出Score。**因此还需要把“Score修正”换算成“噪声预测修正”。**
扩散模型的采样通常通过逐步预测噪声 $\epsilon_\theta(x_t, t)$ 来实现。对于DDPM常用的高斯扰动形式：

```LaTeX

x_t = \sqrt{\bar{\alpha}_t}x_0 + \sqrt{1-\bar{\alpha}_t}\epsilon

```

在固定 $x_0$ 的条件高斯分布中，Score和噪声之间近似满足：

```LaTeX

\nabla_{x_t} \log p_t(x_t) \approx -\frac{\epsilon_\theta(x_t, t)}{\sqrt{1-\bar{\alpha}_t}}

```

所以，分类器引导的逻辑可以分成两步：

1. 先在Score空间加入类别方向：

```LaTeX

\nabla_{x_t}\log p_t(x_t|y)
\approx
\nabla_{x_t}\log p_t(x_t)
+ s\nabla_{x_t}\log p_\phi(y|x_t,t)

```

1. 再利用噪声预测与 Score 的近似关系（见下式），把它换回噪声预测形式，得到条件噪声预测：

```LaTeX

\epsilon_\theta \approx -\sqrt{1-\bar{\alpha}_t}\nabla_{x_t}\log p_t(x_t)

```

据此写出条件噪声预测：

```LaTeX

\hat{\epsilon}_\theta(x_t, t) = \epsilon_\theta(x_t, t) - \sqrt{1-\bar{\alpha}_t} \cdot s \cdot \nabla_x \log p_\phi(y|x_t, t)

```

其中 $p_\phi(y|x_t, t)$ 是在带噪声图像上训练的时间依赖分类器； $s$ 是采样时的**梯度缩放因子**，控制分类器引导强度
我们可以看到，公式中还有一个梯度缩放因子 $s$ ，这是Classifier Guidance最有用的设计之一：
$s=0$ ：退化为无条件采样，多样性最高，保真度最低
$s=1$ ：在理想分类器和无条件Score准确时，对应标准贝叶斯条件采样
$s>1$ ：放大分类器梯度，让采样更偏向分类器认为"高置信度"的区域，**保真度提升，多样性下降**

- 实践中 $s$ 需要调参：过小引导不够，过大可能损失多样性，甚至被分类器的偏差带偏

> 出处：`AIGC-Interview-Book/AIGC图像创作&AI绘画基础/01_扩散模型原理基础.md`

## 8. 第四步，为什么最后还要 toobject

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 1346 字

```Python

app_config: AppConfig = OmegaConf.to_object(...)

```

这一步的作用，是把前面合并后的配置，再转换成真正的 Python 对象。
这样做之后，访问配置时就会更自然：

```Python

app_config.db_meta.host
app_config.es.host
app_config.llm.model_name

```

这种写法相比字典访问有几个明显优势：更直观；编辑器自动提示更好；嵌套访问更清晰；更接近很多人熟悉的“配置类对象”体验。

也就是说，如果只是把 YAML 读成字典，虽然也能用，但体验没有“转成对象”这么好。
可以把这整个过程记成下面这条链路：

```Plaintext

YAML 文件
  -> OmegaConf.load 读取配置内容
  -> OmegaConf.structured 准备配置结构
  -> OmegaConf.merge 合并结构和内容
  -> OmegaConf.to_object 转成配置对象

```

如果再结合当前项目里的嵌套配置去看，这套写法就更容易理解了。
例如 YAML 里有这样一段：

```YAML

es:
  host: localhost
  port: 9200
  index_name: data_agent

```

那么与之对应的结构就是：

```Python

@dataclass
class ESConfig:
    host: str
    port: int
    index_name: str

```

而它最终挂载到总配置对象里的方式是：

```Python

@dataclass
class AppConfig:
    es: ESConfig

```

于是最后我们就能自然地写出：

```Python

app_config.es.host

```

这也是这一整套写法最核心的价值：**让 YAML 文件里的层级结构，平滑地映射成 Python 里的对象结构。**
最终得到的 `app_config`，就是整个项目里可以全局使用的配置对象。例如：

```Python

app_config.db_meta.host
app_config.es.host
app_config.llm.model_name

```

也就是说，后续代码在使用配置时，不再需要反复去解析 YAML 文件，而是直接访问这个对象即可。

---

**本章小结：**

这一篇的重点，不是把所有基础服务都真正连起来，而是先把**工程结构和配置入口**看明白。

- 从项目结构上看，后端主项目 `shopkeeper-agent` 采用了比较清晰的分层组织：`clients` 负责外部依赖、`repositories` 负责数据访问、`services` 负责业务逻辑、`api` 负责接口暴露。
- 从运行依赖上看，MySQL、Qdrant、Elasticsearch、Embedding、后端 API 都已经在配置里占好了位置，后续所有客户端管理器都会围绕这些地址和端口展开。
- 从配置管理上看，本项目不是直接把 YAML 当字典到处传，而是通过 `dataclass + OmegaConf` 把配置结构和配置内容合并成统一对象。

下一篇会正式进入检索基础服务，也就是 **Qdrant 与 Elasticsearch**。前者负责**语义相似度召回**，后者负责**全文文本检索**，它们一起构成了「电商问数」在检索层的核心能力。

> 出处：`ai-agents-from-zero/实战项目-电商问数/4-项目结构与基础服务配置管理.md`

## 9. APIDock 是目前国内比较稳定的 OpenAI API 中转服务之一。

> 被问 **1** 次｜来源：llm-master｜答案 1341 字

它支持 GPT-5.6、GPT-4o、o1 等主流模型，兼容 OpenAI 官方 API 格式，可以直接在 Cursor、Continue、Windsurf 等编辑器里配置使用。
相比直接找 OpenAI，APIDock 有几个实际优势：

- **国内直连，不需要代理。**
- **支付宝、微信都能充值，不需要信用卡。**
- **按量计费，用多少花多少，不用担心月费浪费。**
- **账号稳定，不会因为 IP 问题被封。**

当然，中转服务也有成本。APIDock 的价格会比 OpenAI 官方稍高一点，但考虑到省下的代理费用、注册成本和封号风险，对国内用户来说仍然是更划算的选择。

##### 在Cursor里配置APIDock

配置过程很简单，5 分钟就能搞定。
而且关于APIDock有配置相关问题，可以直接在这里问客服。
![图片展示了APIDock官网首页。上方有导航栏，包括首页、控制台、模型广场、文档等选项。中间大标题为“只专注前沿最新模型”，介绍APIDock提供Claude、GPT等模型的稳定API服务，采用美元计费，每个Token消耗记录清晰。下方有“免费注册”和“一键配置”按钮，以及新用户注册即送$1额度、美元透明计费、Token消耗明细可查等信息。该图与文档中关于在Cursor里配置APIDock的内容相关，直观呈现了APIDock官网的界面。](images/GrmtbOz7BoidZCxwQOYcFRgEnqd.webp)
**第一步：注册并充值**

访问 APIDock 官网（apidock.ai），注册账号，充值一笔金额。建议先充 50-100 元测试，确认稳定后再加。
充值后，在控制台里找到你的 API Key。这个 Key 后面会用到。

**第二步：打开 Cursor 设置**

在 Cursor 里按 `Cmd + ,`（Mac）或 `Ctrl + ,`（Windows），进入设置页面。
找到 `Models` 或 `Language Models` 选项。

**第三步：添加自定义模型**

点击 `Add Model`，选择 `OpenAI Compatible`。
填写以下信息：

- **API Base URL**：`https://api.apidock.ai/v1`（具体地址以 APIDock 控制台显示为准）
- **API Key**：粘贴你刚才复制的 APIDock API Key
- **Model Name**：`gpt-5.6` 或 `gpt-4o`，根据你的需求选择

保存后，在代码编辑器里选择刚才配置的模型，发一条测试消息。
如果返回正常，说明配置成功。

**第四步：调整使用习惯**

中转服务的响应速度和稳定性，取决于中转商的服务质量和你的网络环境。
如果遇到偶尔超时或响应慢，可以在 Cursor 设置里把 `Timeout` 时间调高一点，比如从 30 秒改到 60 秒。

另外，**别把 API Key 直接写在代码里或分享给别人。** 中转服务的 Key 和官方 API Key 一样，泄露了就等于你的余额被别人花。

##### 写在最后

OpenAI 断掉 Cursor，表面上是一次商业决策，**实际上是 AI 编程工具市场的一次洗牌。**
之前用户选 Cursor，很大程度上是因为它"自带 GPT"。现在这个护城河没了，Cursor 要么靠产品体验留住用户，要么眼睁睁看着用户流向 Claude Code、Continue 和其他竞品。
对我们这些写代码的人来说，这次变化不是坏事。

**工具和模型解耦，反而让我们有了更多选择。**

想继续用 GPT？接 APIDock 中转。觉得 Claude 更适合？直接上 Claude Code。想本地部署？DeepSeek、Qwen 都可以。
别把自己的工作流绑死在一个工具或一个模型上。

**学会快速切换、快速验证、快速回退，才是 AI 编程时代最该练的能力。**

> 出处：`llm-master/docs/llm/news/openai-cursor-partnership-end.md`

## 10. 第三，为什么要用 pathlib.Path

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 1311 字

因为路径拼接如果全靠字符串来写，会比较麻烦，也不够稳。
例如你手动拼字符串时，可能会遇到这些问题：上级目录怎么找；Windows 和 macOS / Linux 的路径分隔符不同；多层目录拼接时可读性差。

`pathlib` 就是 Python 标准库里专门用来处理路径的工具，它会帮我们把这些细节处理掉。
例如：

```Python

Path(__file__)

```

表示把当前文件路径包装成一个 `Path` 对象。
这样后面就可以更自然地做“找父目录”“拼子目录”这些操作。
这行代码里的每一部分，可以拆开理解成：

```Python

Path(__file__)          # 当前文件路径
Path(__file__).parents  # 当前文件的父目录链
Path(__file__).parents[2]

```

其中：

- `parents[0]` 表示上一级目录
- `parents[1]` 表示上两级目录
- `parents[2]` 表示上三级目录

放到当前项目里：

- 当前文件是 `shopkeeper-agent/app/conf/app_config.py`
- 上一级目录是 `shopkeeper-agent/app/conf`
- 上两级目录是 `shopkeeper-agent/app`
- 上三级目录是 `shopkeeper-agent`

所以：

```Python

Path(__file__).parents[2]

```

定位到的就是 `shopkeeper-agent` 项目根目录。接下来这一段：

```Python

/ "conf" / "app_config.yaml"

```

是 `pathlib` 很方便的一种写法，表示继续往下拼接子路径。也就是把根目录再拼成：

```Plaintext

shopkeeper-agent/conf/app_config.yaml

```

所以整行代码的完整含义就是：先从当前 `app_config.py` 文件出发，稳定地回到 `shopkeeper-agent` 根目录，再进入 `conf/app_config.yaml`，从而拿到配置文件的绝对路径。
这本质上是一种更可靠的工程写法：

- 不依赖当前命令在哪个目录执行
- 不手动硬拼字符串路径
- 路径写法更清晰，也更跨平台

如果把这一步展开成更直观的伪流程，就是：

```Plaintext

当前文件 app/conf/app_config.py
  -> 回到项目根目录 shopkeeper-agent
  -> 进入 conf 目录
  -> 找到 app_config.yaml

```

**2.5 OmegaConf 加载说明**

除了路径本身，`OmegaConf` 这一组调用也值得单独拆开理解。
先看这三行：

```Python

context = OmegaConf.load(config_file)
schema = OmegaConf.structured(AppConfig)
app_config: AppConfig = OmegaConf.to_object(OmegaConf.merge(schema, context))

```

第一次看到这里，往往会觉得它有点绕。但它做的事情可以概括成一句话：**先读出配置内容，再准备好配置结构，最后把两者合并并转成真正可用的配置对象。**
可以分四步来看。

> 出处：`ai-agents-from-zero/实战项目-电商问数/4-项目结构与基础服务配置管理.md`

## 11. xhigh为什么重要

> 被问 **1** 次｜来源：llm-master｜答案 1289 字

因为Agentic场景（比如Claude Code跑一个30分钟以上的长任务），high不够用，max又太贵。xhigh就是为这种场景设计的——**长时间运行的编码/Agent任务，token预算在百万级别，需要深度推理但不能像max那样无限烧token。**
这里我给**几个实用建议：**

- 编码和Agent任务，**从xhigh开始**
- 大多数需要智能的任务，**high是最低档**，别再往下调了
- 省钱场景用**medium**，比low靠谱得多
- **max慎用**——大多数任务在xhigh就已经到头了，max额外消耗的token远大于收益，容易过度思考
- 用xhigh时，**max_tokens至少设64k**，给模型留够思考和行动的空间

这里还有**一个重要变化：Opus 4.7不再支持手动extended thinking（`budget_tokens`），必须用adaptive thinking + effort控制思考深度。** 如果你之前在Opus 4.6上用了`thinking: {type: "enabled", budget_tokens: N}`，迁移到Opus 4.7会报400错误，必须改成`thinking: {type: "adaptive"}`。

##### 四、行为变化：更直接、更听话、更简练

Opus 4.7在"性格"上有三个明显变化：

**1、更直接**

少了Opus 4.6那种"我理解您的需求"式的开场白，少了emoji，回复更干练。如果你之前在prompt里加了"请简短回复"，现在可能不需要了。

我现在就是看到全篇emoji的文章或者文档或者回答，我本能的感受到不适，就不想看了。。。
其实我一直都觉得 ai 输出内容没必要加那么多 emoji，看着很鸡肋。。

**2、更听话**

更严格地按指令执行，不会自己泛化、不会自行推断你没说的需求。对API用户是好事——prompt更可控。但如果你之前依赖Claude的"自由发挥"，可能需要调整prompt。

其实这个看使用技巧，我一般都是让claude先帮我写一个需求文档，我看文档没问题后，再让他针对需求文档，写设计文档。
最后再让他按照设计文档开发，这样基本没问题，完全按照我的思路来的。

**3、长度自适应**

Opus 4.7会根据任务复杂度调整回复长度，简单问题简短回答，复杂问题才展开。Opus 4.6不管什么问题都喜欢写一大段。
**如果你觉得Opus 4.7回复太简短**，可以在prompt里加："请提供详细、完整的回复，包含必要的背景和示例。" 比说"不要简短"更有效。
其实这一点也看使用技巧，我在和他布置任务的时候，就会给出我对它输出的预期，基本回复都在我限定内的（**别问我为什么，我看到token在燃烧，我心里难受**。。）

##### 五、安全与Project Glasswing

这次发布绕不开一个背景：**Project Glasswing**。
Anthropic在Opus 4.7发布前一周，公布了一个名为Mythos Preview的前沿模型（不公开发布）。这个模型在CyberGym安全基准上拿了83.1%，Opus 4.6只有66.6%。

> 出处：`llm-master/docs/llm/news/claude-opus-4-7.md`

## 12. 定位时按流水线逐段对比。

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1264 字

先比较基础解码、超分、插帧和最终编码后的输出；若 flicker 只在某一步后出现，问题通常在该阶段。怀疑 VAE 时，可以用稳定的真实视频做一次编码与解码对照。对于局部问题，可跟踪静止区域或先做运动补偿，再观察亮度、特征或频域能量的时间曲线。加强时序约束虽然能降低闪烁，但约束过强可能压低动态幅度或抹平细节，因此还要回看运动和单帧质量。

> **面试速答**：flicker 是运动对齐后仍存在的快速视觉波动，漂移则是随时间累积并保留下来的偏差。排查时应逐段比较生成、解码、超分和插帧结果，再区分全局亮度抖动与局部纹理或边缘不稳定。

参考资料：[VBench](https://arxiv.org/abs/2311.17982)、[TokenFlow](https://arxiv.org/abs/2307.10373)

---

# 4.1.7 视频语义对齐与世界一致性

> 文本语义是否与视频中的动态过程对齐，以及生成结果是否满足几何、物理和事件状态约束。后者只评价输出行为，不能据此断言模型内部已经形成世界模型或因果机制。

## 4.1.7.1 面试问题：Video-Text Alignment 比 Image-Text Alignment 难在哪里？如何构造有效的对齐信号？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐ (3/5)**

图文对齐主要判断对象、属性、场景和空间关系是否匹配。视频文本对齐还要处理动作、方向、先后顺序和事件边界。同一批对象出现在画面中，只要动词或顺序不同，文本含义就可能完全改变。

很多模型可以依靠人物、杯子和背景等静态线索完成粗粒度检索，却未必区分“拿起杯子再喝水”和“放下杯子后离开”。因此，全局视频向量与整句文本做一次对比学习通常只是基础，无法保证模型学到细粒度时序语义。
有效的对齐信号需要覆盖不同时间粒度，如表1-4所示。

**表1-4 视频文本对齐的语义粒度与训练信号**

| 对齐粒度 | 主要语义 | 合适的正样本 | 有区分度的负样本或扰动 |
|-|-|-|-|
| 帧或对象 | 对象、属性、空间关系 | 可见帧与对象短语或描述 | 替换对象、属性或空间关系 |
| 短片段 | 动作、方向、速度、动作阶段 | 时间上对应的 clip 与动作描述 | 保留对象，替换动词、方向或动作阶段 |
| 事件序列 | 多事件顺序、状态转移、局部边界 | 带时间区间的句子或事件序列 | 调换事件顺序、删除片段或制造局部错配 |

**训练数据首先要解决时间错位。**

网页标题、旁白或长描述经常只概括整段主题，具体动作与画面还可能有时间偏移。正样本不必追求帧级精确，但至少要与可见事件有合理重叠；否则模型容易把背景和主题词当成捷径。训练时可以组合全局 clip-text 对比、局部片段定位或 token 级交互，具体选择取决于下游任务需要检索、定位还是生成条件理解。

> 出处：`AIGC-Interview-Book/AI视频基础（精华版）/01_AI视频基础概念.md`

## 13. W8A16在forward中执行流程

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1263 字

**回答：**

W8A16 表示权重用 8 位表示、激活用 16 位表示，但这个名字还不足以决定完整算术路径。面试中通常指 INT8 权重配 FP16/BF16 激活的 weight-only 量化；若指 FP8 权重，需另确认格式、缩放与硬件支持。

以 INT8 仿射权重为例，离线准备量化权重 $`q`$、scale s 和可选 zero point z，并按 kernel 需要预打包。运行时对当前计算块恢复近似权重：

```LaTeX

\hat w=s(q-z),\qquad Y\approx X\hat W

```

典型高效流程是加载 A16 激活与 W8 权重块，在寄存器或片上存储中融合反量化，再执行所支持的矩阵计算和累加，最后做输出转换、bias 等 epilogue。许多实现使用 FP16/BF16 乘法及 FP32 累加，实际累加精度和 Tensor Core 路径需查看实现。

```Plaintext

离线：浮点权重 → 校准/量化 → qweight + scales (+ zeros) → 预打包
在线：A16 输入 + W8 权重块 → 融合反量化 → 矩阵乘与累加 → 输出

```

朴素方案也可先把整层权重反量化成 A16 再调用 GEMM，但会产生完整临时权重和额外读写，可能损失带宽收益。高效实现尽量按块融合；不同硬件也可能提供不同混合精度路径，因此不能仅凭 W8A16 断言使用 INT8×INT8 Tensor Core。

W8A16 没有把激活也量化为 INT8，不应套用 W8A8 的激活量化—整数乘法—重标定流程。scale 的粒度还会影响内循环：按输出通道缩放与按输入分组缩放的合并方式不同。

权重压缩可帮助小 batch、权重带宽主导的 decode，但反量化、布局转换和 kernel 启动也有成本；大 batch prefill 可能更偏计算受限，不保证更快。W8A16 也没有自动量化 KV cache，需要单独配置和评测。
采用输入维分组时，对输出列 n 的结果可写成：

```LaTeX

y_n=\sum_g s_{g,n}\sum_{k\in g}x_k(q_{k,n}-z_{g,n})

```

不同 group 的尺度不同，通常不能把它们全部移到完整矩阵乘之后只做一次统一缩放；逐输出通道尺度又有不同的可融合方式。这正是“都叫 W8A16，但 kernel 不一样”的一个原因。
![图片位于文档中介绍W8A16在forward中执行流程部分，因无法导入原图，提示从原文档中保存原图后重新上传。该图片应是用于说明压缩格式、反量化位置和乘加路径分别决定存储、流量与计算成本的内容，是常见weight-only路径示例，不宣称所有硬件必须以相同步骤执行，但具体图示内容未呈现。](images/JuX1bXtT9oH1pFxD16Lcek4anZG.webp)
图 4：压缩格式、反量化位置和乘加路径分别决定存储、流量与计算成本。图示是常见 weight-only 路径，不宣称所有硬件必须以相同步骤执行。

举例，若每 128 个权重保存一个 FP16 scale，INT8 数据加 scale 约占 $`128+2=130`$ 字节，而 BF16 原权重是 256 字节，压缩比约为 1.969；还没有计入 zero point、padding、打包与其他元数据。实际服务显存还包含激活、KV 与 workspace，整机显存下降比例通常不同于权重压缩比。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/快手高频面试题.md`

## 14. 为什么 Flow/Rectified Flow 受关注

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1260 字

- 学习速度场，采样可视为 ODE 求解。
- 路径更直时，少步采样质量更好。
- 与 Transformer backbone 和高质量文本条件结合后，适合高分辨率图像生成。

---

# 4. RAG 系统的核心数学不只是余弦相似度吗？

RAG 的数学包括向量表示、相似度检索、稀疏词项匹配、召回融合、排序学习、上下文选择、答案忠实性评估等。余弦相似度只是 dense retrieval 的一个基础组件。
RAG 可以抽象为：
$$z = \text{Retrieve}(q,\mathcal{D})$$
$$y \sim p_{\theta}(y|q,z)$$
其中 $q$ 是问题，$\mathcal{D}$ 是文档库，$z$ 是检索上下文。

## 面试问题：Dense Retrieval、Sparse Retrieval、Hybrid Search 的打分函数有什么区别？

Dense Retrieval 将 query 和 doc 编码为向量：
$$e_q=f_{\theta}(q),\quad e_d=f_{\theta}(d)$$
常用内积或余弦：
$$s_{\text{dense}}(q,d)=e_q^Te_d$$
Sparse Retrieval 使用词项匹配，如 BM25。其典型形式：
$$s_{\text{BM25}}(q,d)=\sum_{t\in q}\text{IDF}(t)\frac{f(t,d)(k_1+1)}{f(t,d)+k_1(1-b+b\frac{|d|}{\text{avgdl}})}$$
Hybrid Search 融合 dense 和 sparse：
$$s(q,d)=\alpha s_{\text{dense}}(q,d)+(1-\alpha)s_{\text{sparse}}(q,d)$$
也可用 rank fusion，例如 Reciprocal Rank Fusion：

$$\text{RRF}(d)=\sum_i\frac{1}{k+\text{rank}_i(d)}$$

**对比：**

- Dense 擅长语义相似。
- Sparse 擅长关键词、实体、编号、精确匹配。
- Hybrid 在企业知识库、代码检索、专业问答中通常更稳。

## 面试问题：Rerank、Cross-Encoder、Late Interaction 的数学差异是什么？

Bi-Encoder 独立编码 query 和 doc：
$$s(q,d)=f(q)^Tg(d)$$
优点是可提前建索引，适合大规模召回；缺点是交互较弱。
Cross-Encoder 把 query 和 doc 拼接后共同编码：
$$s(q,d)=h_{\theta}([q;d])$$
它能建模细粒度 token 交互，排序质量更高，但不能提前为 doc 计算固定向量，成本高。

Late Interaction 介于两者之间。以 ColBERT 风格为例，query token 向量 $q_i$ 与 doc token 向量 $d_j$ 做最大相似度聚合：
$$s(q,d)=\sum_i \max_j q_i^Td_j$$

> 出处：`AIGC-Interview-Book/数学&物理本质原理基础/03_大模型与多模态最新数学专题.md`

## 15. 如何设计 Agent 的回归测试集

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 1249 字

**A：** 覆盖**主路径、典型失败、工具错误、长上下文、多语言**；每条用例含**输入、期望工具或期望答案要点、不可出现项**；版本化并与 CI 集成。
**7.4 可能的追问及应对**

- **追问：线上指标与离线评估不一致？**

**应对：** 数据分布偏移、用户更「难」、工具线上权限不同；建立 **slice 分析** 与线上采样标注。
**7.5 代码示例：pytest 集成测试（Mock LLM）**

```Python

import pytest
class FakeLLM:
    def __init__(self, replies):
        self.replies = iter(replies)
    def chat(self, messages):
        return next(self.replies)
def run_agent_stub(user_goal: str, tools: dict, llm: FakeLLM) -> str:
    """最小编排：第一轮让模型返回 tool JSON，第二轮返回最终答案。"""
    first = llm.chat([])
    # 简化：假定 first 就是要调用的 JSON 字符串
    import json
    action = json.loads(first)
    obs = toolsaction["tool"]
    second = llm.chat([{"role": "user", "content": str(obs)}])
    return second
def test_agent_calls_tool_once():
    replies =
        '{"tool":"search","args":{"q":"Python"}}',
        "最终答案基于工具结果。",

    calls =
    def search(q: str):
        calls.append(q)
        return ["doc1"]
    tools = {"search": search}
    out = run_agent_stub("查 Python", tools, FakeLLM(replies))
    assert calls == ["Python"]
    assert "最终" in out

```

---

##### 8. 幻觉问题的工程解决方案

**8.1 概念解释**
**幻觉**：模型生成**看似合理但事实错误**的内容。Agent 场景下危害更大（错误决策、错误工具参数）。工程上通常 **事前—事中—事后** 三层治理。
**8.2 原理详解**
**8.2.1 事前预防**

- **RAG**：用检索到的可靠片段 grounding。
- **结构化 Prompt**：要求「仅依据引用回答」「无依据则说不知道」。
- **知识边界**：限定领域与数据源。

**8.2.2 事中控制**

- **置信度过滤**：对分类/抽取任务输出概率或自评（注意校准）。
- **工具验证**：计算、查询、代码执行以**外部世界为准**。

**8.2.3 事后校验**

- **事实核查**：检索交叉验证、与数据库比对。
- **引用标注**：答案逐句带来源编号，便于人工审核。

**8.3 面试问题（Q）与标准答案（A）**

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 16. 动态任务分配和固定 Pipeline 各适合什么场景

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 1237 字

**A：**固定 Pipeline 适合 **SOP 稳定、输入输出契约清晰**（如审核流水线）。动态分配适合 **探索性任务**（研究、故障排查），中间可能发现新子问题。工程上常 **混合**：主干 Pipeline + **动态插入节点**。
**追问应对：**若问「动态会不会不可控？」——答：需要 **预算、最大深度、允许的工具白名单** 与 **人类在环**。

---

**4.4 代码示例（Python）**

下面演示 **能力匹配 + 简单负载计数** 的分配器。

```Python

from dataclasses import dataclass, field
from typing import List, Dict, Set
@dataclass
class WorkerAgent:
    name: str
    skills: Set[str]
    load: int = 0
    def can_handle(self, required: Set[str]) -> bool:
        return required.issubset(self.skills)
@dataclass
class Scheduler:
    workers: List[WorkerAgent]
    def assign(self, required_skills: Set[str]) -> WorkerAgent:
        candidates = [w for w in self.workers if w.can_handle(required_skills)]
        if not candidates:
            raise RuntimeError("no capable worker")
        # 负载优先：相同能力选最闲
        chosen = sorted(candidates, key=lambda w: w.load)[0]
        chosen.load +=
        return chosen
workers =
    WorkerAgent("w1", {"python", "test"}),
    WorkerAgent("w2", {"python", "security"}),
]
sched = Scheduler(workers)
print(sched.assign({"python", "test"}).name)

```

---

##### 5. 冲突解决

**5.1 概念解释**

多 Agent 可能对 **同一问题给出矛盾结论**（例如「能上线」vs「有高危漏洞」）。**冲突解决机制**用于收敛到可执行决策。

**5.2 原理详解**

| 方法 | 做法 | 适用 |
|-|-|-|
| **投票** | 多数票或加权票 | 意见独立、噪声可平均的场景 |
| **优先级仲裁** | 规则：安全 > 产品 > 体验 | 合规、强约束领域 |
| **主席 Agent** | 指定角色做最终拍板 | 需要单一责任点 |
| **基于证据的共识** | 必须引用日志、测试结果、CVE 编号等 | 技术决策、审计要求高 |

**注意**：投票在 **模型相关性高**（都想讨好用户）时可能 **集体偏误**，需 **多样化提示** 或 **引入反方角色（Red Team）**。
**5.3 面试问题 Q8**

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/06-多智能体.md`

## 17. Redis在Java开发中的作用、适用场景，底层原理考量

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1235 字

**回答：**

Redis 是独立的数据服务，在 Java 项目中常通过客户端或 Spring Data Redis 接入。需要从数据结构、并发语义、过期和故障行为解释选择，不能只说“放内存所以快”。

| 场景 | 常用方式 | 关键边界 |
|-|-|-|
| 热点缓存 | String/Hash、TTL、cache-aside | 数据库与缓存通常非强一致，要定义失效窗口 |
| 会话与验证码 | 有时效的键、原子计数 | 访问保护、一次性消费、过期与重放 |
| 计数和限流 | INCR、Lua、Sorted Set | 多步需原子化，脚本不能长时间阻塞 |
| 排行榜 | Sorted Set | 分值更新、并列规则、热点与容量 |
| 任务协作 | Streams、消费组 | 待确认消息、重投和消费者幂等 |
| 互斥协调 | 带租约的锁 | 过期、暂停与故障切换会影响互斥假设 |

常见部署中的命令执行以串行路径为核心，网络 IO 和后台任务可涉及其他线程；不能把整个 Redis 说成只有一个线程。性能来自内存访问、数据结构与事件驱动等共同作用，长命令、大 key、热点 key 和网络往返仍可能成为瓶颈。

缓存层要区分穿透、击穿和雪崩：可结合空值短缓存、适用时的布隆过滤器、并发请求合并、TTL 打散、限流降级处理。数据库提交后删除缓存是常见策略，但并发读写、删除失败和旧值回填仍会造成窗口，重要场景可用版本校验和可靠失效事件收敛。

锁可用 `SET key token NX PX ttl` 获取，用原子比较 token 后删除的方式释放，避免误删别人的锁。租约过期后旧持有者仍可能继续执行，续租也不能消除所有故障；高风险写入应使用底层资源支持的 fencing token、数据库约束或合适的一致性服务。

RDB 是周期快照，AOF 记录写操作，持久化策略影响恢复时间与可能的数据丢失窗口；复制、集群分片和持久化分别解决不同问题。Redis Cluster 的多 key 原子操作通常受同一 hash slot 约束。Java 端还要关注连接池、超时、序列化、客户端重试及重复副作用。
**锁失效后为什么还可能写坏数据？** 假设 worker A 获得 30 秒租约后暂停，租约到期，worker B 获得新锁并完成写入；A 恢复后仍然可能继续访问数据库。比较随机 token 后删除只能防止 A 误删 B 的锁，无法阻止 A 的过期业务写入。
Fencing token 的思路是每次获得执行资格时取得单调递增序号，底层资源记录已接受的序号，并在原子写入时拒绝较旧序号。只有下游真正执行了这个检查，它才有效；单纯在日志或 HTTP 头里附加一个数字没有保护作用。序号生成本身也需具备所需的单调与故障语义，不能把任意 Redis 计数器在故障切换后都视为可靠的 fencing 服务。

对订单等关键业务，唯一约束、条件更新和业务幂等通常应直接落在最终数据存储中。Redis 锁可以减少并发争用，却不应成为账本正确性的唯一依据。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/美团高频面试题.md`

## 18. AI 生成代码的速度上来了，安全反馈也得跟着进入 AI 写码流程。

> 被问 **1** 次｜来源：llm-master｜答案 1228 字

Qoder Security 走的是“会话内护航 + 可主动扫描”这条线。
按照 Qoder 本次发布口径，它是国内主流 Agentic Coding 产品中，率先把“编码会话内三层安全护航 + 同会话修复”做成可用产品能力的产品。
注意这个说法的边界。
不是“国内第一个代码安全工具”，也不是“国内首个 AI 安全大模型”，而是 **Agentic Coding 产品里的会话内安全能力**。

##### 三、Qoder Security 到底做了什么

Qoder Security 已经内置到 Qoder Desktop 和 Qoder CLI，不需要再装第三方插件。

在 Desktop 里，进入 Quest 视窗的 **设置 > Security**
![图片展示了在Desktop里进入Quest视窗的设置界面。画面中有一个红色箭头指向“设置”选项。该图片与文档中“在Desktop里，进入Quest视窗的设置>Security”内容相关，用于直观呈现进入设置界面的操作步骤，帮助用户找到开启安全审查的入口，以进行后续的三层能力安全检查设置。](images/LHA9b2qR1ocpvxxiHqacGRo2neb.webp)
打开“开启安全审查”，就能看到三层能力：
![这张图片展示了Desktop的安全设置界面，左侧导航栏中箭头指向“安全”选项，与上下文提到的“进入Quest视窗的设置>Security”操作对应。界面右侧明确列出了代码安全扫描的三个层级，分别是静态检查、轻量扫描和深度扫描，各层级标注了对应的序号，还配有开启状态的开关按钮，说明安全审查功能已开启，这三层能力并非同一扫描换名，而是检查时机和深度存在差异，和上下文里关于三层扫描的介绍内容相呼应。](images/R0hBbEvUqogitsxQJx7cI0CgnVf.webp)
三层不是同一份扫描换三个名字，而是检查时机和深度不一样。

| 层级 | 它主要干什么 | 什么时候出现 |
|-|-|-|
| 静态检查 | 用高危模式和规则快速发现危险调用、硬编码密钥等明显风险 | Agent 生成代码或执行工具后自动运行 |
| 轻量扫描 | 结合本轮增量代码和上下文，判断外部输入是否流入文件、数据库、命令等敏感操作 | 一轮代码修改接近完成时建议运行 |
| 深度扫描 | 跨文件、跨函数追踪完整数据流，找单个文件里看不出的关联风险 | 提交或 push 前建议运行 |

静态检查免费自动跑。
轻量扫描和深度扫描会在合适的节点询问你要不要扫，由用户决定，不会强行打断写代码；这两层会消耗 Credits。
【画卡通图】

##### 最后

对于不懂代码的人，感觉写一个 上传头像无比简单。
但如果作为上线的项目，每一个简单功能，都要好多安全工作要做的。
所实话，一口气让AI改太多代码直接上线，我都是要烧香的。
现在一般会用 Qoder Security 跑一下，基本不会有太大漏洞的。
但真正能进生产的代码，远不只是界面上那点功能，还得知道哪里可能出事。
这才是 Agentic Coding 接下来要补的一课。
想体验的录友，可以打开 [Qoder Desktop](https://qoder.com/zh/desktop)，进入 Quest 视窗的 **设置 > Security**，打开安全审查，然后拿一个自己的真实需求跑一遍。

> 出处：`llm-master/docs/llm/news/qoder-security.md`

## 19. 你好，想问下，实习觉得是去大公司好，还是小公司比较好

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1223 字

答：实习强推大公司，毕竟是为了最重要的校招。如果你没有顶会，没有出色的竞赛排名，没有NB的项目经验，大公司实习必须要拿下。不要指望实习能学到什么，你把这当做一个过渡和跳板就行。总之，如果有的选择，一定要去大公司。

**8.17 群主好，有个问题想咨询下，我目前研二，三年的研究生，方向是自然语言处理，然后目前在一家南京的小公司实习，已经实习了20天，但是发现实习跟我想的不大一样，我是进的自然语言处理岗位，但是目前完全没有涉及到各种太深的算法，唯一用的，就是word2vec找相似词，而是基本都是给你一个知识点让你自己去看，没有什么指导？目前还让学习elastic search ，还有flask这些感觉是web 的东西，就不是很懂，这个正常吗，一般的算法实习是做什么工作？还有我要不要重新找一家公司？还有真正找实习的时候，面试官会看重实习经历吗？**

答：你的方向是NLP，实习的是小公司，但实际上手并不是很相关，还涉及FLASK等python爬虫/web相关知识。首先，算法实习应该是强关联的，比如学习CV，就让我去搞深度学习，什么目标检测/分割，即使有部分数据清洗work也能了解数据本身，这都是强关联的。我觉得你可以自己判断一下，现在做的项目是什么业务，然后NLP用的多不多。如果自己觉得不靠谱，不能作为以后吹NB的资本（NLP强关联项目），就赶紧结束这个实习吧。南京也有不少公司，我觉得可以再找找。因为实习最关键是两个，厂子大不大，能不能学到知识（吹NB的资本）。所以需要你自己判断所在的公司，所在的岗位具体什么情况，这种现状是暂时的，还是长期的。如果是长期的，赶紧走。

**8.18 博主,你好,认识您好久了,我也在那个算法岗求职群里,最近,经常在群里看到实习的内容,但想找算法岗到底是CV还是NLP实在不知道,想跟您介绍下自己的情况,希望能给些指导性的建议,研一到研二学了python,C++,统计学习方法,花书看到了RNN截止,还有网易吴恩达的深度学习课程,但一直没有拿得出手的跟算法相关的项目比赛,下学期老师要出去访学,打算找一个实习,不知道现在定一个方向(Cv/NLP)寒假补补缺失的东西,下学期去实习来得及么?有什么建议么?**

答：我感觉你对CV和NLP都有一定了解，哈哈，我只对CV熟悉一点。我觉得以兴趣为主吧，比如CV方面，看看自己对CNN网络感觉如何，NLP方向，看看自己对LSTM、RNN等感觉如何。确定好方向很重要，因为会影响你之后的走向，最好一开始就坚定自己想要的。我觉得CV和NLP差别蛮大的，希望你自己能把握好自己想要的。没有拿到出手的比赛和项目，这不重要，因为去实习，一方面就是为了解决这个问题的。我觉得寒假是一个很好的机会，去给自己时间确定自己选择哪个方向。寒假应该会开始刷题打卡活动，希望你可以参与进来。实习的话，永远不会迟，总之越早越好。我的建议是，你现在先确定自己的方向，然后去各大厂看一下实习要求，尽量往上面靠。

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md`

## 20. 表4-1 短时一致性与长程依赖的比较

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1222 字

| 比较维度 | 短时一致性 | 长程依赖 |
|-|-|-|
| 观察范围 | 相邻帧或短时间窗口 | 相隔较远的片段乃至完整视频 |
| 主要约束 | 纹理稳定、动作连续、局部几何与光流合理 | 主体身份、场景布局、物体状态、事件顺序 |
| 典型失败 | flicker、局部形变、动作跳变 | 身份漂移、状态重置、场景或叙事前后矛盾 |
| 检查方式 | 相邻帧差异、短窗口运动与感知特征 | 跨时间锚点比较、状态追踪、事件级检查 |

局部平滑不能推出长期正确：角色可以在每个短窗口内变化得很自然，却在几十秒后变成另一个人。反过来，固定背景或几乎静止的主体可能得到较高的相邻帧一致性，却没有完成要求的运动。因此评估时应把**局部连续性、运动幅度和远距离状态保持**分开。

建模上，邻近帧通常保留较高分辨率的时空信息，用于捕捉细粒度运动；远距离历史更适合压缩为关键帧、状态表示或低分辨率记忆。不同时间尺度的信息应采用不同精度，没必要让每个时刻无差别访问全部历史。

> **面试速答**：短时一致性看相邻帧的纹理、几何和动作是否连续，长程依赖看相隔较远的片段能否保持主体、场景、物体状态和事件关系。局部平滑或主体几乎不动都不能证明长程建模有效，评估时要增加跨时间锚点和状态检查。

参考资料：[StreamingT2V](https://arxiv.org/abs/2403.14773)、[Long-Context Autoregressive Video Modeling](https://arxiv.org/abs/2503.19325)

## 4.4.1.3 面试问题：长视频生成中的漂移问题本质是什么？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

漂移是生成结果相对初始条件、历史状态或目标轨迹的偏差随时间系统性增大。它可以表现为身份、场景、运动方向、物体状态或语义目标逐渐改变，与相邻帧间快速波动的 flicker 不是同一种问题。

**漂移从哪里来**

- **历史误差被再次作为条件**：在 causal 或 chunk 递推中，上一段的偏差会进入下一段。模型若对该偏差敏感，误差可能被保留或放大。
- **长期条件逐渐失去作用**：即使一次处理较长上下文，模型也可能没有有效检索早期信息，或者局部运动条件压过了身份、场景和事件约束。
- **训练与推理长度不匹配**：模型主要在短片段上训练，却在推理时外推到更长范围，位置编码、注意力模式和状态分布都可能超出训练覆盖。

对分段递推系统，可以把片段状态写成：

```LaTeX

\hat{s}_i = F(\hat{s}_{i-1}, c_i) + \epsilon_i

```

其中， $\hat{s}_i$ 是第 $i$ 个片段结束后的状态， $c_i$ 是当前条件， $\epsilon_i$ 是本段引入的偏差。关键在于状态转移 $F$ 会抑制、保留还是放大已有偏差，因此总漂移不能简单写成各段误差的线性求和。

> 出处：`AIGC-Interview-Book/AI视频基础（精华版）/04_长视频生成与分镜叙事.md`

## 21. 恢复要多久

> 被问 **1** 次｜来源：llm-master｜答案 1203 字

比如用户表、订单表、支付记录、上传文件、配置文件、业务日志，这些都要有恢复思路。
对应的工程动作也要提前准备：

1. 数据库定时备份。
2. 高风险操作前手动备份。
3. 迁移脚本要有回滚方案。
4. 上传文件单独存储。
5. 生产配置不要跟代码一起覆盖。

**备份不是怕你写错代码，备份是承认线上一定会出错。**

成熟工程师和新手的区别，不是不犯错，是出错后能回来。

##### 四、不要让 AI 一口气完成整个项目

Vibe Coding 新手最爱说一句话：“帮我做一个完整系统。”
包含登录、文章、评论、后台、上传、搜索、部署。
AI 会给你一个完整项目。目录有了，页面有了，接口也有了。但一看细节，通常都是问题：

- 权限边界不清楚
- 接口错误处理很随意
- 数据库设计临时拼出来
- 前端状态到处传
- 后台权限形同虚设
- 测试基本没有
- 部署配置和本地配置混在一起

这就是“一坨”的来源。
不是 AI 不会写。是你让它在一个超大上下文里同时做太多决策。
正确做法是小步闭环：

1. 先做登录注册，跑通后提交。
2. 再做文章 CRUD，跑通后提交。
3. 再做评论，跑通后提交。
4. 再做上传和搜索。
5. 最后再做部署。

每一步都要告诉 AI：

1. 这次只改哪些文件。
2. 哪些模块不要动。
3. 怎么验证完成。
4. 失败了怎么回退。

**AI 可以帮你写模块，但不能替你做架构拆分。**

架构拆分是人的责任。
![图片对比了模块化开发与一口气完成开发方式。模块化开发以“帮我做一个完整系统”为起点，逐步完成登录注册、文章CRUD、评论功能、上传&搜索、部署上线等小步闭环，改动范围可控，随时可回退，且每次只改相关文件、明确哪些模块不动、验证完成标准清晰。而一口气完成则将代码混在一起，改动范围失控，难以维护，且存在权限边界不清、错误处理随意、数据库后端拼凑等问题。此图用于说明架构拆分是人的责任，AI仅能写模块。](images/JZZIbd0IKoLucTxRAEfcetiPnee.webp)

##### 五、本地能跑，不代表线上能跑

第四个坑，是线上线下环境差异。
这类事故特别常见。本地路径是 `./data/app.db`，线上路径可能是 `/var/www/app/data/app.db`。本地配置读 `.env`，线上配置可能来自环境变量。本地运行用户是你自己，线上运行用户可能是 `www-data` 或 `app`。
AI 如果只看本地项目，它默认会按本地逻辑生成方案。
结果就是：本地没问题，上线直接炸。
所以涉及上线时，先把环境差异写给 AI：

| 项目 | 本地 | 线上 |
|-|-|-|
| 代码目录 | 项目根目录 | `/var/www/xxx` |
| 数据目录 | `./data` | 独立挂载目录 |
| 配置来源 | `.env` | 环境变量或配置中心 |
| 数据库 | 本地实例 | 生产数据库 |
| 上传文件 | 本地目录 | 独立存储 |
| 运行用户 | 当前用户 | 服务专用用户 |
| 回滚方式 | Git 回退 | 发布版本回滚 + 数据恢复 |

**线上事故，很多不是代码逻辑错，而是环境假设错。**

环境不说清楚，AI 只能猜。
![图片以“本地能跑 ≠ 线上能跑”为标题，对比了本地和线上环境在代码目录、数据目录、配置来源、数据库、运行用户、回滚方式等方面的差异。本地环境代码目录为`/project/`等，线上环境代码目录为`/var/www/app/`等。配置来源本地为`.env`文件，线上为环境变量。数据库本地为本地实例，线上为生产数据库。运行用户本地为当前用户，线上为服务专用用户。回滚方式本地为Git回退，线上为发布版本回滚+数据恢复。图片强调部署前需明确线上环境差异，否则技术逻辑生成的方案上线直接炸。](images/TIpobwCbyoQNcExXH0ccBOS2ncg.webp)

##### 六、数据库操作必须默认高危

只要 AI 要动数据库，就先停一下。
建表、删表、改字段、导入导出、数据清洗、初始化脚本，都算高危。
动手前必须问三个问题：

> 出处：[`llm-master/docs/interview/llm/vibe_coding_backup_engineering.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-012-不会-Git-别让-AI-大规模改代码.md)

## 22. 先抓主线：savetablestometadb(...) 到底做了什么

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 1202 字

进入细节之前，先看本章最核心的方法。
项目对应文件路径：`shopkeeper-agent/app/services/meta_knowledge_service.py`

```Python

async def _save_tables_to_meta_db(self, meta_config: MetaConfig) -> list[ColumnInfo]:
    table_infos: list[TableInfo] =
    column_infos: list[ColumnInfo] =
    for table in meta_config.tables:
        table_info = TableInfo(
            id=table.name,
            name=table.name,
            role=table.role,
            description=table.description,
        )
        table_infos.append(table_info)
        column_types: dict[str, str] = await self.dw_mysql_repository.get_column_types(
            table.name
        )
        for column in table.columns:
            column_values: list = await self.dw_mysql_repository.get_column_values(
                table.name, column.name, 10
            )
            column_info = ColumnInfo(
                id=f"{table.name}.{column.name}",
                name=column.name,
                type=column_types[column.name],
                role=column.role,
                examples=column_values,
                description=column.description,
                alias=column.alias,
                table_id=table.name,
            )
            column_infos.append(column_info)
    async with self.meta_mysql_repository.session.begin():
        await self.meta_mysql_repository.save_table_infos(table_infos)
        await self.meta_mysql_repository.save_column_infos(column_infos)
    return column_infos

```

它做的事情其实非常清楚：

1. 遍历配置中的每张表，先构造 `TableInfo`
2. 去 `DW` 查询这张表所有字段的真实类型
3. 再遍历这张表下的每个字段，查询一部分真实取值作为示例
4. 构造 `ColumnInfo`
5. 开启事务，把表信息和字段信息统一写入 `Meta MySQL`

所以后面整章的内容，本质上就是把这 5 步一层层拆开来看。

---

> 出处：`ai-agents-from-zero/实战项目-电商问数/8-表与字段信息同步到元数据库.md`

## 23. 理解4种失效模式

> 被问 **1** 次｜来源：AgentGuide｜答案 1196 字

- 🧪 上下文中毒：幻觉被反复引用
- 🎯 上下文干扰：过度依赖历史
- 🌀 上下文混淆：无关信息干扰
- ⚔️ 上下文冲突：信息自相矛盾

**掌握6大修复技巧**：

1. 📚 **RAG**：精准检索相关信息
2. 🎮 **工具装载**：动态选择必要工具
3. 🔒 **上下文隔离**：独立线程并行处理
4. ✂️ **上下文修剪**：删除无关内容
5. 📝 **上下文摘要**：压缩冗长信息
6. 💾 **上下文卸载**：外部存储管理

**建立核心理念**：

> 上下文不是免费的。上下文管理是 Agent 设计的核心工作。

现在，去检查你的 Agent 吧——上下文中的每个 token 都"配得上"它的位置吗？
如果没有，你已经知道该怎么做了。🎯

---

##### 参考资料

1. Drew Breunig - [How to Fix Your Context](https://www.dbreunig.com/2025/06/26/how-to-fix-your-context.html)
2. Drew Breunig - [How Contexts Fail and How to Fix Them](https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html)
3. LangChain - [how_to_fix_your_context GitHub](https://github.com/langchain-ai/how_to_fix_your_context)
4. Chroma - [Context Rot Report](https://research.trychroma.com/context-rot)
5. Google DeepMind - [Gemini 2.5 Technical Report](https://storage.googleapis.com/deepmind-media/gemini/gemini_v2_5_report.pdf)
6. Berkeley - [Function-Calling Leaderboard](https://gorilla.cs.berkeley.edu/leaderboard.html)
7. Anthropic - [Multi-Agent Research System](https://www.anthropic.com/engineering/built-multi-agent-research-system)
8. Anthropic - [Claude Think Tool](https://www.anthropic.com/engineering/claude-think-tool)

---

**关于作者**

我是阿东，大模型算法工程师，专注于大模型应用落地和知识分享。如果这篇文章对你有帮助，欢迎点赞、在看、转发，让更多人看到！
有任何问题或想深入交流的话题，欢迎在评论区留言～

> 出处：`AgentGuide/docs/02-tech-stack/14-context-engineering.md`

## 24. 二分查找如何实现？开区间写法、闭区间写法

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1186 字

二分查找是在有序数组中进行高效查找的简单算法，而且可以更加广义的使用在单调（非严格、严格）的函数上，于是可以得到算法模板常用的二分答案，其中最重要的事实在于证明计算的结果是具有某种单调性质的。

不同于二分查找的思想，二分查找的实现具有大量的细节。下面主要以开闭区间为依据介绍三种常见的实现。

闭区间的写法是最为经典也是最为常见的实现，其中核心的形式为 $l \le r \le n$ ，其中 $l$ 和 $r$ 分别为左右边界， $n$ 为数组长度。

我们可以定义一个函数 $f(x)$ ，如果 $f(x)$ 为真，则 $x$ 属于右侧合法区间，否则 $x$ 属于不合法区间。

如果区间的中点值 $mid=(l+r)/2$ 满足 $f(mid)$ ，那么更新 $r=mid-1$ ，否则更新 $l=mid+1$ 。

基于此，我们可以观察到两个循环不变量 $[0,l)$ 都是非法的， $(r,n-1]$ 都是合法的，而 $[l,r]$ 是待确定的，那么结束的时候也可以知道 $l$ 或者 $r+1$ 是答案。

```Python

# 举一个例子，我们寻找有序数组中第一个大于等于 target 的位置

# f(x) = nums[x] >= target

def lower_bound(nums, target):
    n = len(nums)
    l, r = 0, n-1
    while l <= r: # 保证区间不为空
        mid = (l+r)//2
        if nums[mid] >= target:
            r = mid-1
        else:
            l = mid+1
    return l

```

练习题目：[在排序数组中查找元素的第一个和最后一个位置](https://leetcode.cn/problems/find-first-and-last-position-of-element-in-sorted-array/description/)
那么基于上述的闭区间的写法，我们可以推导得到等价的开区间写法和左闭右开区间写法。

对于开区间而言，我们的循环不变量就是 $[0,l]$ 都是非法的， $[r,n-1]$ 都是合法的，那么其中的 $(l,r)$ 是不确定的。

```Python

# 开区间写法

def lower_bound(nums, target):
    n = len(nums)
    l, r = -1, n  # 注意这里 l, r 的取值范围, l = l-1, r = r+1
    while l+1 < r:
        mid = (l+r)//2
        if nums[mid] >= target:
            r = mid
        else:
            l = mid
    return r

```

对于左闭右开区间而言，循环不变量就变成了 $[0,l)$ 是非法的， $[r,n-1]$ 都是合法的，那么其中的 $[l,r)$ 是不确定的。

```Python

# 左闭右开写法

def lower_bound(nums, target):
    n = len(nums)
    l, r = 0, n
    while l < r:
        mid = (l+r)//2
        if nums[mid] >= target:
            r = mid
        else:
            l = mid+1
    return l # l == r

```

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/通用AIGC算法岗高频面试题.md`

## 25. 什么是稀疏性

> 被问 **1** 次｜来源：LLMForEverybody｜答案 1171 字

稀疏性的概念采用了条件计算的思想。在传统的稠密模型中，所有的参数都会对所有输入数据进行处理。相比之下，稀疏性允许我们仅针对整个系统的某些特定部分执行计算。这意味着并非所有参数都会在处理每个输入时被激活或使用，而是根据输入的特定特征或需求，只有部分参数集合被调用和运行。

让我们深入分析 Shazeer 对混合专家模型 (MoE) 在翻译应用中的贡献。条件计算的概念 (即仅在每个样本的基础上激活网络的不同部分) 使得在不增加额外计算负担的情况下扩展模型规模成为可能。这一策略在每个 MoE 层中实现了数以千计甚至更多的专家的有效利用。

这种稀疏性设置确实带来了一些挑战。例如，在混合专家模型 (MoE) 中，尽管较大的批量大小通常有利于提高性能，但当数据通过激活的专家时，实际的批量大小可能会减少。比如，假设我们的输入批量包含 10 个令牌， 可能会有五个令牌被路由到同一个专家，而剩下的五个令牌分别被路由到不同的专家。这导致了批量大小的不均匀分配和资源利用效率不高的问题。在接下来的部分中，将会讨论 让 MoE 高效运行 的其他挑战以及相应的解决方案。

那我们应该如何解决这个问题呢？一个可学习的门控网络 (G) 决定将输入的哪一部分发送给哪些专家 (E):
![该图片无法导入，提示需从原文档中保存原图后重新上传。结合上下文可知，该图片原本应用于展示MoE（混合专家模型）中可学习门控网络的相关内容，该门控网络用于决定输入的哪一部分发送给相应的专家，而上下文后续也提到了利用门控网络输出为0时跳过对应专家计算以节省计算资源的相关逻辑，这张图片本应为这一技术内容提供直观辅助说明。](images/Y00wbTUkUoKSJoxEuaCceW8YnMg.webp)
在这种设置下，虽然所有专家都会对所有输入进行运算，但通过门控网络的输出进行加权乘法操作。但是，如果 G (门控网络的输出) 为 0 会发生什么呢？如果是这种情况，就没有必要计算相应的专家操作，因此我们可以节省计算资源。那么一个典型的门控函数是什么呢？一个典型的门控函数通常是一个带有 softmax 函数的简单的网络。这个网络将学习将输入发送给哪个专家。
![该图片为无法正常导入的占位提示图，内容显示“无法导入该图片，请从原文档中保存原图后重新上传”，并配有一个感叹标识。这张图片位于文档中关于“可学习门控网络与专家运算”相关内容的对应位置，原本用于辅助解释门控网络输出、专家运算相关的技术细节，因未正常上传未能呈现具体的技术图示内容。](images/GmWKbGplBowcJgxyXQ7cBGkLnEg.webp)
Shazeer 等人的工作还探索了其他的门控机制，其中包括带噪声的 TopK 门控 (Noisy Top-K Gating)。这种门控方法引入了一些可调整的噪声，然后保留前 k 个值。具体来说:

1. 添加一些噪声

![图片展示了Shazeer等人提出的带噪声的TopK门控（Noisy Top-K Gating）方法的流程。首先，添加一些噪声；接着，选择保留前K个值；最后，应用Softmax函数。该图片与上下文紧密相关，是对上下文中提到的带噪声的TopK门控方法的直观呈现，帮助读者更清晰地理解这一稀疏性引入的门控机制。](images/IKRYblW6Yozk3LxKSzWccznEn7d.webp)

1. 选择保留前 K 个值

![该图片位于介绍带噪声的TopK门控机制的文档中，对应步骤的位置，实际内容为“无法导入该图片，请从原文档中保存原图后重新上传”，文档正文中提及了带噪声的TopK门控机制的三个步骤，图片本应呈现该门控机制的相关内容，但目前未成功加载。](images/WeQEboB1zombxtxlqlGcuzKenbg.webp)

1. 应用 Softmax 函数

![该图片显示提示内容，表明无法导入对应图片，提示需从原文档中保存该图片的原图后重新上传，这张图片所在的上下文是介绍稀疏性相关的Noisy Top-K门控步骤，即添加噪声、保留前K个值、应用Softmax函数的内容区域。](images/ABIjb72OaojAaWxQFpacp9RAnUh.webp)
这种稀疏性引入了一些有趣的特性。通过使用较低的 k 值 (例如 1 或 2)，我们可以比激活多个专家时更快地进行训练和推理。为什么不仅选择最顶尖的专家呢？最初的假设是，需要将输入路由到不止一个专家，以便门控学会如何进行有效的路由选择，因此至少需要选择两个专家。Switch Transformers 就这点进行了更多的研究。

> 出处：`LLMForEverybody/01-第一章-预训练/混合专家模型MoE详解节选.md`

## 26. 如何理解 Agent，开发中会遇到哪些问题

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1160 字

**回答：**

Agent 与单次问答的区别，在于它能根据中间结果选择行动并改变外部状态。一个典型循环是：接收目标和约束，形成下一步动作，校验后调用工具，读取结果，决定继续、请求用户补充或结束。

开发中的问题可分为四类：理解错误导致目标偏移；工具名称、参数或顺序选择错误；外部系统超时、限流或部分成功；多轮任务状态丢失、重复执行或预算失控。它们需要不同处理，不能统一靠“让模型再试一次”。

工程上给工具建立明确的输入输出契约，用状态机记录执行过程，为可重试动作配置幂等机制和退避策略，为长任务设置最大步骤、成本与截止时间。把外部文本和工具输出视为待验证数据，避免其中的指令改变系统权限。最终衡量用户目标是否完成，同时记录失败阶段、时延、成本和人工接管率。
**最难的故障往往是执行结果未知。** 例如模型调用“生成素材”后客户端超时，服务器实际上已经创建了任务。此时立即重试可能重复扣费、重复生成；单纯返回“失败”又可能让用户重复提交。可以按下面的状态语义处理：

| 观察到的情况 | 系统应记录的状态 | 后续动作 |
|-|-|-|
| 参数在执行前校验失败 | rejected | 修正输入，不调用业务服务 |
| 服务返回任务 ID | submitted / running | 保存 ID，查询或订阅进度 |
| 写请求超时，无法确认是否受理 | unknown | 用幂等键或业务查询核对结果 |
| 工具响应成功但产物不符合约束 | validation_failed | 保留产物与原因，进入修正步骤 |
| 产物满足格式、内容和交付约束 | completed | 保存产物版本及验收结果 |

幂等键需要绑定租户、业务操作和用户这一次意图，并记录请求参数摘要。同一个键携带不同参数应报冲突；用户主动要求“再生成一版”则属于新操作。服务端还需要原子去重或唯一约束，客户端仅生成一个字符串不构成幂等保证。数据库提交和外部调用分离时，可以使用事务 outbox、状态核对及补偿机制，但不能据此声称跨所有外部服务严格 exactly-once。
![这是一张提示类图片，显示内容为“无法导入该图片，请从原文档中保存原图后重新上传”，带有一个灰色的感叹图标。这张图片处于一篇关于Agent核心原理的技术文档中，该文档此前的内容涉及RAG系统的核心疑问，以及Agent开发的相关问题，后续还提及了工具调用成功与任务验收通过分离的相关说明，这张图片是文档中对应插图加载失败时的显示效果。](images/Pdh5bLpkHoYGeHx8obRcGegNnlb.webp)
图中把“工具调用成功”与“任务验收通过”分开，是因为 HTTP 200 只能说明某次请求在接口层成功。素材是否包含指定人物、是否保持正确尺寸、是否写入正确工作区，需要进一步校验。**Rocky认为，讲项目时能说明这种状态边界，比只列出使用过的框架更能体现工程判断。**

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/百度高频面试题.md`

## 27. 你好，我看到一些企业在面试的时候会问一些概率题，我在网上搜到了一些但是很碎很杂，请问星主有没有这方面整理的资料呢

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1156 字

答：0. 概率题的范围很广，加强这方面的锻炼，其实性价比不高（我面试也有被问到，但觉得不是重点）

1. 考察这方面的企业或者面试官都是随机的，不可控，所以从这方面来看，加强概率题的练习性价比也不高
2. 虽然我不鼓励这方面的学习，但还是分享给你一些资料，这些资料也是我网上找的，自己没有整理过（如果时间充裕，可以看一下）：2.1：[互联网公司 概率面试题整理](https://blog.csdn.net/bertdai/article/details/78070092)；2.2：[面试中的概率题](https://www.cnblogs.com/fanling999/p/6777335.html)；2.3：[2019 校园招聘算法面试概率题](https://zhuanlan.zhihu.com/p/46592195)

**8.128 最近在看剑指offer，里面的算法思想都是基于c++的，有时候使用几个指针，还要考虑溢出呀，但是用python写完全没这些问题，要简单很多，很多c++要很多行的内容，python一行就搞定了，所以面试的时候真的可以只用python吗？**

答：其实剑指Offer的题目也主要考察你的数据结构和算法问题，跟编程语言关系不大，只能说，《剑指Offer》这本书的实现是用C/C++来写的。像JAVA/Python这种高级语言，本身就是C/C++不一样，一些高集成的API是C/C++没有的。之前也回答过，用Python刷题/面试/笔试是没有问题的。（前提是你C++弱于Python，无奈之举）

**8.129 你好，本科中南大学数学系，现在在中科院数学所读研二的渣硕，想找机器学习算法岗的相关工作，可是研究生期间做的机器学习项目很水，也没有参加过比赛，论文也没有，之前的准备一直没有什么目的性，现在也在刷leetcode，但是感觉很吃力。目前也很迷茫，不知道是该走CV还是nlp还是机器学习岗，暑期实习想去试试，可是又担心过不了，还请星主能指点一下我**

答：0. 关于方向性，我简单谈一下。CV/NLP/机器学习这三种岗位差别蛮大的，如果没有基础的话，这三个方向都至少需要3个月入门。所以自己先确定个方向比较重要。比如CV的话，主要是CNN+具体研究方向算法；NLP主要是RNN/LSTM等模型；机器学习，内容也很多，SVM/决策树/Boost等算法。三个方向其实明显不一样，虽然说很多人是斜杠青年（都会），但我建议基础一般的同学选择一个就行。如果你问我选哪个？这个我没办法回答，我只能说现阶段压力来说：CV>NLP>ML。但背后是CV>NLP>ML>>研发。

1. 暑期实习是强烈建议找的，你的学历很好，其实实习的话，能找到不错的。关键就是确定一个方向，扎实去学。像你说的竞赛，就可以根据方向去选择了。

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md`

## 28. 经典应用场景

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1155 字

FLUX.1 Kontext可以执行文生图、图像局部编辑、人物一致性保持和风格参考等任务。风格参考并不是复制原图内容，而是提取参考图像的风格，再结合文本提示词生成全新内容，同时保留参考图像中的独特风格。
![图片展示了FLUX.1 Kontext风格参考功能的示例。画面中，一位穿着红色上衣、黑色裤子的女性站在户外，背景是蓝天白云和绿色植物。该图片位于介绍FLUX.1 Kontext风格参考功能的上下文之后，用于直观呈现该功能提取参考图像风格并结合文本提示词生成全新内容，同时保留参考图像独特风格的效果。](images/Bed1bjfaFouYwsxacBgcDKXrn5g.webp)
*图：FLUX.1 Kontext风格参考功能

## 面试问题：介绍一下FLUX.1 Krea的原理，有哪些创新点？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

FLUX.1 Krea由Black Forest Labs和Krea AI联合研发并开源。Black Forest Labs向Krea AI提供了FLUX.1-dev模型的完整预训练权重`flux-dev-raw`，作为后训练的基座模型。

作为一个输出分布多样、可塑性强的预训练基座，`flux-dev-raw`生成的图像质量还没有达到顶尖基础模型的水准，但它具备成为理想后训练基座的三项优势：

1. `flux-dev-raw`蕴含丰富的通用知识，已经掌握常见物体、动物、人物、拍摄视角和媒介等视觉概念。
2. 它已经具备可观的基础能力，能够生成结构连贯的图像、完成基本构图并进行文字渲染。
3. 最重要的是，它尚未“定型”，没有固化的“AI审美定式”，能够生成从粗糙到精美的多样化图像。

![图片展示的是文档中关于FLUX.1 Krea原理及创新点介绍部分的图片占位符。因无法导入图片，提示需从原文档中保存原图后重新上传。该图片位于介绍FLUX.1 Krea展现出较高审美水平和图像质量，特别是在照片级写实场景中表现突出，具备聚焦美学摄影等特性的内容之后，用于辅助说明FLUX.1 Krea在图像生成方面的相关特性。](images/WKbjbjV5vo563NxDnkEcp4tgnhe.webp)
经过微调训练后，FLUX.1 Krea [dev]展现出较高的审美水平和图像质量，特别是在照片级写实场景中表现突出，整体具备以下特性：

1. **聚焦美学摄影**：擅长生成具有较强美学感的摄影风格图像，缓解常见的“AI感”，提升真实感和图像质量。
2. **提示词理解能力较强**：具备较好的提示词跟随能力，可以处理复杂的内容描述。
3. **采用引导蒸馏技术**：在生成图像时计算效率更高，速度更快。
4. **兼容开源生态**：兼容FLUX.1 [dev]架构及其对应的开源生态系统。

![这张图片显示的是无法导入的提示信息，内容为“无法导入该图片，请从原文档中保存原图后重新上传”，该图片用于补全关于FLUX.1 Krea相关的介绍内容，是文档中对应位置本应呈现的图片占位，当前因导入失败显示此提示。](images/U1RFb4nxqoyiIkxUTCscrPaznBb.webp)
与大多数AIGC图像生成大模型不同，FLUX.1 Krea融入了鲜明的主观审美取向和“美学偏好”（Opinionated），专注于呈现独特审美：减少“AI痕迹”和过曝高光，保留自然细腻的细节。其训练目标是生成更真实、更多样的图像，并避免图像生成中常见的过度饱和和蜡质纹理。

> 出处：`AIGC-Interview-Book/AIGC图像创作&AI绘画基础/02_Stable Diffusion&FLUX系列大模型基础.md`

## 29. 长程信息为什么难以保留

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1120 字

- **信息要跨越干扰重新匹配**：视角、姿态、光照和场景可能已经变化，模型需要判断远处出现的是不是同一对象，而非简单复制早期外观。
- **训练视野通常有限**：若训练片段短于推理视频，模型很少直接学习跨越更长间隔的状态恢复与事件衔接。
- **扩大上下文会迅速增加成本**：视频同时包含时间和空间 token，延长时间会放大注意力计算与显存压力。

若视频按时间和空间 patch 划分，token 数可近似写成：

```LaTeX

N \approx \frac{T}{p_t}
\cdot \frac{H}{p_h}
\cdot \frac{W}{p_w}

```

其中，$p_t, p_h, p_w$ 是时间和空间方向的 patch 大小。标准全局自注意力要计算 $N \times N$ 规模的两两相关关系，因此 token 维度上的计算量随 $N^2$ 增长。

**降成本往往会损失长程信息。**

时间压缩、局部窗口和分段生成可以控制显存，却可能丢失细粒度运动或跨段状态；稀疏注意力、记忆模块和分层生成能扩大有效时间范围，也会引入检索错误、边界衔接或额外系统复杂度。这里的关键判断是：上下文“放得进”不等于模型“用得好”，仍需用跨遮挡重现、远距离属性保持和事件状态延续等样本单独评估。

> **面试速答**：长程依赖要求模型在较远帧之间恢复对象和事件状态。难点来自跨视角匹配、训练与推理时长不一致，以及时空 token 带来的计算压力；窗口化和压缩能降成本，但可能牺牲跨段信息。

参考资料：[Attention Is All You Need](https://arxiv.org/abs/1706.03762)、[Phenaki](https://arxiv.org/abs/2210.02399)

## 4.1.6.3 面试问题：什么是视频漂移？不同生成方式为什么都可能出现漂移？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

漂移（drift）指偏差随时间逐渐积累，使后段视频持续偏离参考状态、生成条件或既定轨迹。它通常是低频、累积性的变化，例如人物越变越不像、背景结构慢慢错位或运动路径持续偏航。

**不同生成方式，漂移路径并不相同：**

- **自回归或分段续写**：后续内容依赖已生成结果，早期误差会进入下一步输入；跨段重叠太短或锚点太弱时，偏差更容易累积。
- **整段并行生成**：没有逐帧误差回灌，但远距离 token 交互不足、条件在后段作用变弱，仍可能造成身份、结构和运动轨迹逐渐偏离。
- **视频编辑或传播链路**：光流、点轨迹、特征对应或掩码传播存在偏差时，反复 warp 或传播会让编辑区域慢慢错位。

> 出处：`AIGC-Interview-Book/AI视频基础（精华版）/01_AI视频基础概念.md`

## 30. 优缺点与性格

> 被问 **1** 次｜来源：AgentGuide｜答案 1114 字

**L0 上下文不足（难度待定）**
**上下文不足**

1. 前面是会做题考察你的稳定性和性格 「百度」
2. 我确实花了很长的时间去说服自己放下infra的执念，也许是导师告诉我师姐找的工作是怎样的，也许是看到了其实身边的人也有很多种工作的可能，甚至计算机专业为什么一定就要做计算机呢？ 「腾讯」
3. 比如之前工作经历问的很细致，自身优缺点，是否升职，应该是多维度评估面试人。 「腾讯」

**L1 基础认知**

1. 【他人评价与改进建议】同事或导师通常用哪三个词评价你的计算机视觉能力？同学觉得自己在工作上还有哪些需要提升的吗？你的mt/导师有对你提过什么建议吗？ 「京东、腾讯」
2. 【优缺点】你的优势是什么？你的优缺点各是什么？请分别说出至少一个优点和一个缺点。你认为自己最大的优点和缺点分别是什么？这些特质将如何影响你在本岗位的工作？另外，有什么劣势？ 「京东、字节跳动、百度、腾讯、蚂蚁集团、阿里巴巴」
3. 【兴趣爱好】有什么兴趣爱好？ 「字节跳动」
4. 【失败与放弃经历】请举例说明你主动放弃的一件事，以及如何从失败中学习，并分享一个从失败或挫折中学习的经历，它对你后续的工作产生了什么影响？ 「蚂蚁集团、阿里巴巴」
5. 【对面试官的评价与建议】你觉得我还有哪些地方需要改进？对我个人评价？ 「京东、百度、腾讯」
6. 【成就感来源】你认为自动驾驶算法工程师工作中最能让你产生成就感的部分是什么？（如通过算法优化提升自动驾驶系统性能、解决复杂场景技术难题、推动自动驾驶技术落地应用、助力业务效率提升等）请结合自身经历举例说明。另外，在实习中，哪项工作让你最有成就感？为什么？ 「京东、腾讯」
7. 【技术热情与学习能力】你如何保持自己的技术热情和持续学习的能力？怎么证明你的自驱力和学习能力比较好？请分享一次你快速学习新技术的经历。 「字节跳动、蚂蚁集团」
8. 【擅长领域与短板弥补】更擅长哪一块：数据/训练/评测/工程/业务沟通？短板准备怎么补？ 「拼多多」
9. 【文科背景的优势】本科学的是文科；这块知识让你受益的部分是什么？ 「阿里巴巴」
10. 【最大成就】介绍一下你目前为止觉得最大的成就或最骄傲的一件事。 「京东」
11. 【班级水平】在班级的水平处于什么程度？身边同学的情况如何？ 「蚂蚁集团」
12. 【算法工程师特质】你认为算法工程师（如京东自动驾驶、蚂蚁大模型后训练、基础算法研究等方向）需具备哪些核心素质或最重要的个人特质？请结合自身情况举例说明。 「京东、美团、蚂蚁集团」
13. 【自我评价与性格】请介绍你的性格，包括用三个词语形容你自己，以及如果分裂出另一个你来描述自己，哪些词比较贴切？同时请对自己的性格和家乡进行评价。另外，平常做决定的方式是怎样的？ 「京东、阿里巴巴」

> 出处：`AgentGuide/docs/04-interview/19-xiaohongshu-ai-algorithm-interview-bank.md`

## 31. Task 2: 持久化流程文件（AGENT.MD/task.json/progress.txt）

> 被问 **1** 次｜来源：AgentGuide｜答案 1093 字

**Files:**

- Create: `AGENT.MD`
- Create: `task.json`
- Create: `progress.txt`
- Create: `tests/workflow/task_schema.test.ts`

**Step 1: 写失败测试（task.json 结构校验）**

```TypeScript

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
describe('task schema', () =>
  it('contains required workflow fields', () =>
    const raw = fs.readFileSync('task.json', 'utf-8');
    const json = JSON.parse(raw);
    expect(Array.isArray(json.tasks)).toBe(true);
    expect(json.tasks[0]).toHaveProperty('id');
    expect(json.tasks[0]).toHaveProperty('title');
    expect(json.tasks[0]).toHaveProperty('status');
    expect(json.tasks[0]).toHaveProperty('steps');
  });
});

```

**Step 2: 运行测试验证失败**

Run: `npm run test -- tests/workflow/task_schema.test.ts`
Expected: FAIL with `ENOENT: no such file or directory, open 'task.json'`.

**Step 3: 最小实现（创建流程文件）**

- `AGENT.MD`: 固定流程（一次只做一个任务、阻塞写明、同一任务同一 commit）。
- `task.json`: 初始化 8-12 个 V1 任务，状态用 `pending`。
- `progress.txt`: 初始化日志头与首条记录（设计已确认/计划已落地）。

**Step 4: 运行测试验证通过**

Run: `npm run test -- tests/workflow/task_schema.test.ts`
Expected: PASS.

**Step 5: Commit**

```Bash

git add AGENT.MD task.json progress.txt tests/workflow/task_schema.test.ts
git commit -m "chore: add persistent workflow files"

```

---

> 出处：`AgentGuide/apps/InterviewGuide/plans/2026-02-26-interviewguide-v1-implementation-plan.md`