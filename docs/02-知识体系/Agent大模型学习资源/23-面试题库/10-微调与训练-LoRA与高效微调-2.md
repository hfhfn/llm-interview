<title>10-微调与训练-LoRA与高效微调-2</title>

# 微调与训练 · 题库（LoRA 与高效微调）

> 本文件 **61 题**｜多来源命中 0 题｜有成型答案 17 题。  
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。  
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. LoRA 不是万能的：什么时候它不够

> 被问 **1** 次｜来源：llm-master｜答案 348 字

讲了这么多好处，也得说清楚边界，不然就成吹了。
LoRA 有它的适用范围。
**下面这些情况，LoRA 可能不够，要考虑全参微调：**

- **任务和预训练分布差异极大**：比如把一个通用中文模型硬改成一个全新的小语种、或一种全新的领域语言，低秩假设可能不成立
- **要给模型注入大量全新知识**：注意，这种情况其实更该先想 RAG，但如果确实要训进参数，低秩容量可能不够
- **追求极致效果、且资源充足**：在数据和算力都管够时，全参微调的效果天花板通常还是比 LoRA 高一点

但话说回来，对绝大多数应用开发者来说：
**90% 的微调需求，LoRA 或 QLoRA 都能很好地满足。**
需要上全参微调的场景，反而是少数。
所以别一上来就觉得 LoRA 是“简化版、低配版”。
它在大多数实战场景里，就是那个**性价比最高的正解**。

> 出处：`llm-master/docs/llm/app/lora_qlora.md`

## 2. 为什么 LoRA 需要改进

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 336 字

标准 **低秩适配（Low-Rank Adaptation, LoRA）** 的基本思路是：冻结原模型权重 $`W`$，只训练低秩增量矩阵。但标准 LoRA 仍存在一些局限：

- **rank 固定**：不同层、不同模块统一使用相同 rank，可能造成参数浪费；
- **表达能力受限**：低秩增量可能不足以表示复杂任务所需的权重变化；
- **训练稳定性依赖超参数**：rank、alpha、学习率、target modules 等都会影响效果；
- **参数分配不灵活**：无法自动判断哪些层更需要适配；
- **量化、多任务、长上下文场景适配不足**：标准 LoRA 本身不专门解决这些工程问题。

因此，后续 LoRA 改进方法主要围绕 **显存占用、表达能力、训练稳定性、参数分配、多任务适配和量化兼容性** 进行优化。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 3. 低秩分解的数学原理

> 被问 **1** 次｜来源：agent-interview-hub｜答案 334 字

LoRA 的核心思想：预训练权重矩阵的**更新量**是低秩的。

```Plaintext

原始: Y = W₀X        (W₀ ∈ ℝ^{d×k}, 冻结)
LoRA: Y = W₀X + BAX  (B ∈ ℝ^{d×r}, A ∈ ℝ^{r×k}, 可训练)
其中 r << min(d, k)
例如: d=4096, k=4096, r=16

- W₀ 参数量: 4096 × 4096 = 16,777,216 (冻结)
- BA 参数量: 4096 × 16 + 16 × 4096 = 131,072 (可训练)
- 参数占比: 131072 / 16777216 = 0.78%

```

![](images/AYVEbI1cboCZh6xmOx4c8tRsnsf.webp)
**初始化：**

- A：高斯随机初始化（或 Kaiming 初始化）
- B：零初始化
- 保证训练开始时 BA = 0，即不改变原模型行为

> 出处：`agent-interview-hub/通用知识/模型微调完全指南.md`

## 4. QLoRA 和 LoRA 的核心区别是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 318 字

| 对比项 | LoRA | QLoRA |
|-|-|-|
| 底座模型权重 | 通常 FP16/BF16 加载 | 4-bit 量化加载 |
| 可训练参数 | LoRA 参数 | LoRA 参数 |
| 底座模型是否冻结 | 冻结 | 冻结 |
| LoRA 参数精度 | 通常 FP16/BF16 | 通常 FP16/BF16 |
| 显存占用 | 低于全量微调 | 进一步低于 LoRA |
| 训练速度 | 通常较快 | 可能因反量化略慢 |
| 权重格式管理 | 较简单 | 需保持量化配置一致 |
| 适用场景 | 常规低成本微调 | 显存更紧张时微调大模型 |

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 5. 为什么低秩矩阵有效

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 315 字

LoRA 的核心假设是：对于很多下游任务，模型需要学习的参数变化并不需要覆盖完整的高维参数空间，而是集中在一个较低维的子空间中。
预训练大模型已经具备较强的通用语言能力、知识表示能力和一定推理能力。很多业务微调并不是重新训练一个模型，而只是调整模型在特定输入下的输出倾向（例如：回答风格，输出格式，领域术语使用等）。因此，用低秩矩阵近似权重增量，往往就能在许多任务上达到接近全量微调的效果。
当然，如果任务和底座模型差异很大，或者需要大幅改变模型能力边界，LoRA 的表达能力也可能不足，此时可能需要继续预训练、全量微调，或更换更强的底座模型。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 6. Prefix Tuning 的基本原理是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 302 字

**Prefix Tuning** 是一种参数高效微调方法。它的基本思路是：**冻结原模型参数，在每层 Transformer Attention 中加入一组可训练的 Key / Value 前缀向量，用这些前缀向量引导模型生成结果**。
在标准 Transformer Attention 中，模型会根据输入计算 Query、Key、Value。Prefix Tuning 不直接修改原模型权重，而是在每一层 Attention 的 Key / Value 前面拼接一段可训练的前缀：

```Plaintext

K' = [K_prefix; K]
V' = [V_prefix; V]

```

其中，`K_prefix` 和 `V_prefix` 是可训练参数，原模型参数保持冻结。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 7. 为什么 LoRA 适合大语言模型参数高效微调

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 300 字

**低秩适配（Low-Rank Adaptation, LoRA）** 是一种参数高效微调方法。它的基本思路是：**冻结原始预训练权重**$`W`$，不直接更新 $`W`$，而是在部分线性层旁边增加一个可训练的低秩增量：
$$\Delta W = BA$$
训练时只更新 $`A`$ 和 $`B`$ 两个低秩矩阵，原始模型权重保持冻结。推理时可以将 LoRA 增量合并到原始权重中：
$$W' = W + BA$$
LoRA 可以明显减少 **可训练参数量、梯度显存、优化器状态显存和任务权重存储成本**。如果推理时将 LoRA 权重合并进原始权重，通常几乎不增加推理延迟；如果推理时动态加载 LoRA Adapter，则可能带来少量额外计算和管理开销。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 8. 模型微调用的是全参微调还是lora微调，为什么这么选

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 297 字

**回答：**
先报告真实选择，再讲依据。LoRA 只学习选定层的低秩增量，优化器与梯度开销小，适合资源有限、多任务适配和快速迭代；全参微调允许更广泛地改变表示，但需要更多显存、计算和足量高质量数据，也更容易改变原能力。
多模态模型还要区分视觉编码器、连接器与语言主干。可先训练连接器或语言侧 LoRA，再根据失败类型决定是否扩大适配层或解冻视觉部分，不必只有全参和全部冻结两个极端。
在相同测试集比较质量、成本、遗忘和部署方式。低秩适配没有解决的错误可能来自数据或视觉分辨率，不能直接把它归结为 rank 不够。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/京东高频面试题.md`

## 9. QLoRA 是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 290 字

**QLoRA（Quantized LoRA）** 在 LoRA “冻结底座模型、只训练低秩适配器”的基础上，将冻结的底座模型权重量化到 **4-bit** 存储，从而进一步降低显存占用。
需要注意的是，QLoRA 通常不是把所有参数都用 4-bit 训练，而是：

- **冻结的底座模型权重** 以 4-bit 形式存储；
- **LoRA 参数** 通常保持 FP16/BF16 等较高精度训练；
- 前向和反向传播时，4-bit 权重会按需反量化到 FP16/BF16 等计算精度参与矩阵运算；
- 反向传播会经过冻结的量化底座模型，但梯度和优化器状态主要只为 LoRA 参数保存；

| 训练完成后通常只保存 LoRA Adapter 权重。 |
|-|

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 10. LoRA 的几个关键技术点

> 被问 **1** 次｜来源：llm-master｜答案 288 字

面试如果深问 QLoRA，能甩出这几个词会很加分：

- **NF4（4-bit NormalFloat）**：一种专门为正态分布权重设计的 4bit 量化数据类型，比普通的 int4 更贴合大模型权重的实际分布，精度损失更小
- **双重量化（Double Quantization）**：连量化时产生的那些量化常数本身也再量化一次，进一步省一点显存
- **Paged Optimizer（分页优化器）**：借助显存分页机制，应对训练中偶发的显存峰值，避免 OOM 直接崩掉

你不用记住每个细节的实现。
但知道“QLoRA 不只是简单粗暴地砍精度，而是用 NF4 这种更聪明的量化方式尽量保住效果”，就够回答面试了。

> 出处：`llm-master/docs/llm/app/lora_qlora.md`

## 11. LoRA 如何减少显存开销

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 283 字

LoRA 节省显存的关键是：（1）**可训练参数少**。LoRA 的可训练参数量为：
$$r \times k + d \times r = r(d+k)$$
当 $`r`$ 远小于 $`d`$ 和 $`k`$ 时，训练参数量会大幅下降。
（2）**底座模型权重被冻结**。在全量微调中，需要为全部模型参数保存模型权重，梯度， 优化器状态（例如 Adam 的一阶动量和二阶动量）以及训练过程中的激活值。而在 LoRA 中，底座模型参数不更新，因此主要只需要为 LoRA 参数保存梯度和优化器状态。
但 LoRA 并不会让训练成本按参数减少比例等比例下降。因为训练时仍然要经过底座模型做前向计算和反向传播，激活显存也仍然存在。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 12. LoRA 的原理 ⭐⭐⭐⭐

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 259 字

**核心思想**：冻结预训练权重，只训练低秩分解矩阵。
$$W' = W + \Delta W = W + BA$$
其中：
$W \in \mathbb{R}^{d \times d}$：原始权重（冻结）
$B \in \mathbb{R}^{d \times r}$：低秩矩阵
$A \in \mathbb{R}^{r \times d}$：低秩矩阵
$r \ll d$：秩（通常 4\~64）
**参数量对比**：

- 全量微调：$d \times d$ 参数
- LoRA：$d \times r + r \times d = 2dr$ 参数
- 当 $r=16, d=4096$ 时，参数量比约为 0.78%

> 出处：`LLM-Agent-Interview-Guide/03-FineTuning/01-PEFT.md`

## 13. LoRA和QLoRA的区别

> 被问 **1** 次｜来源：zero2Agent｜答案 239 字

这道题考的是参数高效微调。
我的回答：
LoRA的原理是冻结底座模型，在每一层插入一个可训练的旁路低秩矩阵：
其中W是原始权重（冻结），A和B是小矩阵（可训练），参数量远小于W。
QLoRA是在LoRA的基础上，把底座模型量化到4bit，进一步压缩显存。
底座精度
16bit
4bit
显存占用
较高
省60%以上
效果
接近全量微调
接近LoRA
适用场景
显存充足
消费级显卡
QLoRA之所以能保持效果，是因为虽然底座是4bit的，但训练过程中的梯度计算是在BF16精度下做的，量化只影响前向传播的精度。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 14. LoRA和QLoRA的区别

> 被问 **1** 次｜来源：zero2Agent｜答案 239 字

这道题考的是参数高效微调。
我的回答：
LoRA的原理是冻结底座模型，在每一层插入一个可训练的旁路低秩矩阵：
其中W是原始权重（冻结），A和B是小矩阵（可训练），参数量远小于W。
QLoRA是在LoRA的基础上，把底座模型量化到4bit，进一步压缩显存。
底座精度
16bit
4bit
显存占用
较高
省60%以上
效果
接近全量微调
接近LoRA
适用场景
显存充足
消费级显卡
QLoRA之所以能保持效果，是因为虽然底座是4bit的，但训练过程中的梯度计算是在BF16精度下做的，量化只影响前向传播的精度。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/unknown-牛客大佬内推我字节Agent一面，我爽了！！！.md`

## 15. Adapter 的优点是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 238 字

Adapter 的主要优点包括：

- **训练参数少**：只训练新增 Adapter 模块，不需要更新全部模型参数。
- **模块化强**：不同任务可以保存不同 Adapter，推理时按需加载。
- **适合多任务切换**：同一个底座模型可以搭配多个 Adapter，用于不同任务或领域。
- **底座模型稳定**：原始预训练模型参数被冻结，降低灾难性遗忘风险。
- **表达能力较好**：相比 Prompt Tuning 这类只在输入侧添加软提示的方法，Adapter 插入到模型中间层，通常具有更强的适配能力。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 16. Adapter 适合什么场景

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 231 字

Adapter 比较适合以下场景：

| 场景 | 原因 |
|-|-|
| 多任务微调 | 不同任务可以保存不同 Adapter，便于切换 |
| 领域适配 | 可以为医疗、法律、金融等领域训练独立 Adapter |
| 模块化管理 | 底座模型不变，只管理任务相关 Adapter 参数 |
| 希望降低灾难性遗忘风险 | 冻结原模型，只训练新增模块 |
| 任务数量多但单个任务数据有限 | 每个任务只训练小模块，成本较低 |

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 17. LoRA 核心原理

> 被问 **1** 次｜来源：AgentGuide｜答案 226 字

**关键观察：** 微调学到的权重变化 $\Delta W$ 是一个**低秩矩阵**。

- **全量微调：** 直接学 $\Delta W$（4096 × 4096 = 1670 万参数）
- **LoRA：** 用两个小矩阵近似大矩阵：$\Delta W \approx A \times B$$A$ 的维度：4096 × $r$（$r = 8$）$B$ 的维度：$r$ × 4096（$r = 8$）

  - 参数量：4096×8 + 8×4096 = 65536 个
  - 压缩比：1670 万 → 6.5 万，**节省 99.6% 参数**

> 出处：`AgentGuide/docs/02-tech-stack/25-post-training-complete-guide.md`

## 18. 如何选择这些 LoRA 改进方案

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 199 字

实际业务中，通常优先从 **LoRA / QLoRA** 开始。如果效果不足，再根据问题选择改进方案：

- 显存不够：优先 QLoRA；
- 收敛慢：考虑 LoRA+ 或更好初始化；
- rank 分配不合理：考虑 AdaLoRA；
- 表达能力不足：考虑 DoRA；
- 多任务干扰：考虑 MoLoRA；
- 量化误差明显：考虑 LoftQ、PiSSA 或 QLoRA 配套优化。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 19. LoRA 原理

> 被问 **1** 次｜来源：AgentGuide｜答案 190 字

$$W' = W_0 + \Delta W = W_0 + BA$$
$W_0$：冻结的预训练权重（$d \times k$）
$B \in \mathbb{R}^{d \times r}$，$A \in \mathbb{R}^{r \times k}$，秩 $r \ll \min(d, k)$

- 只训练 $A$ 和 $B$，参数量从 $O(dk)$ 降到 $O(r(d+k))$
- 推理时可合并：$W' = W_0 + BA$，**无额外延迟**

> 出处：`AgentGuide/docs/04-interview/17-coding-exercises.md`

## 20. Prefix Tuning 的缺点是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 184 字

- **会增加每层注意力前缀的计算与状态开销**：每层都引入额外前缀。
- **对前缀长度敏感**：Prefix 太短表达能力不足，太长会增加开销。
- **对初始化较敏感**：初始化不好可能影响收敛和最终效果。
- **表达能力通常不如 LoRA**：尤其是在复杂业务微调或格式适配中。
- **适配参数管理更复杂**：多任务切换时需保证前缀版本与底座模型、Tokenizer 和模板一致。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 21. Adapter 的缺点是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 181 字

Adapter 的局限主要包括：

- **会改变模型结构**：需要在 Transformer 层中插入额外模块。
- **运行时有额外开销**：每层都要经过 Adapter 模块，增加额外计算。
- **适配器管理较复杂**：模型结构与任务版本必须一同管理。
- **现代大语言模型微调中使用频率低于 LoRA**：LoRA 可以合并到原权重中，部署更方便，因此在大语言模型业务微调中更常见。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 22. Prefix Tuning 适合什么场景

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 180 字

| 场景 | 原因 |
|-|-|
| 文本生成 | Prefix 直接影响生成过程 |
| 摘要任务 | 可以学习摘要风格和任务条件 |
| 对话生成 | 可以引导回复风格、角色和任务边界 |
| 低资源生成任务 | 参数量少，训练成本低 |
| 不希望修改模型权重的场景 | 只训练 Prefix 参数，底座模型冻结 |

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 23. QLoRA 的原理

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 177 字

在 LoRA 基础上，将基础模型量化到 4-bit（NF4），然后在量化模型上做 LoRA 微调。
**关键技术**：

1. **NF4 量化**：针对正态分布的最优 4-bit 量化
2. **Double Quantization**：对量化常数再次量化
3. **Paged Optimizers**：利用统一内存管理显存

**效果**：65B 模型可在单张 48GB GPU 上微调。

---

> 出处：`LLM-Agent-Interview-Guide/03-FineTuning/01-PEFT.md`

## 24. LoRA 的代价

> 被问 **1** 次｜来源：llm-master｜答案 166 字

天下没有免费的午餐。
QLoRA 省显存，但也有代价：

- **训练速度通常比 LoRA 慢一些**：因为前向传播时要不断把 4bit 权重反量化回计算精度
- **精度上理论上略有损失**：虽然 NF4 已经做得很好，但 4bit 终究比 16bit 信息少

所以选型逻辑很清楚：
**显存够用，优先 LoRA；显存实在不够、卡不够大，再上 QLoRA 用时间换空间。**

> 出处：`llm-master/docs/llm/app/lora_qlora.md`

## 25. LoRA的原理详细讲一下？秩r怎么选

> 被问 **1** 次｜来源：agent-interview-hub｜答案 159 字  
> 回答思路：

- 冻结预训练权重W，学习低秩更新 ΔW = BA
- B∈R^(d×r), A∈R^(r×k)，r << min(d,k)
- B零初始化，A正态初始化→初始时ΔW=0
- r的选择：通常4-64，8-16是常用范围
- 经验法则：任务越复杂/数据越多，r可以适当大一些
- QLoRA：在量化模型上做LoRA，进一步减少显存

> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 26. LoRA微调的原理详细讲一下，A和B矩阵怎么初始化

> 被问 **1** 次｜来源：agent-interview-hub｜答案 156 字  
> 回答思路：

- 原理：冻结预训练权重W，添加低秩分解 W' = W + BA
- B矩阵用零初始化，A矩阵用正态/Kaiming初始化
- 这样初始化保证训练开始时ΔW = BA = 0，不改变原模型行为
- 秩r的选择：一般4-64，实际项目中设r=16效果就不错
- alpha/r是scaling factor，控制LoRA更新的幅度

> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 27. Prefix Tuning 的优点是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 150 字

- **训练参数较少**：只训练前缀向量，不更新原模型参数。
- **对生成任务友好**：适合摘要、对话、文本生成等任务。
- **不修改原模型权重**：底座模型保持稳定。
- **可以引导模型生成风格和内容**：通过学习前缀向量影响注意力的计算过程。
- **适合低资源任务**：在数据较少时可以用较低成本适配模型。

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 28. 全参数微调、LoRA 和 QLoRA 分别更新哪些参数？LoRA 冻结原权重后，为什么仍能改变输出，又为什么需要基础模型

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 144 字

**参考思路：** 全参数微调更新原模型参数；LoRA 冻结基础权重，主要训练新增的低秩分支，分支结果与原层结果相加后影响输出。QLoRA 在此基础上低位量化基础权重，仍训练 LoRA 参数。LoRA 减少大量基础参数的梯度和优化器状态，但基础模型仍参与计算；量化进一步节省权重存储，也引入近似误差。

> 出处：`ai-agents-from-zero/30-模型训练原理与高效微调.md`

## 29. Ptuning微调原理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 144 字

Ptuning，即Prompt Tuning，是一种通过修改输入提示（prompt）来微调大型预训练语言模型的方法。它不直接修改模型本身的参数，而是通过优化输入提示的嵌入向量，使模型能够生成与任务相关的输出。这种方法的优势在于其灵活性，可以快速适应不同的任务，而无需对模型架构进行任何修改。

> 出处：`AIGC-Interview-Book/AI多模态基础/多模态-训练与微调.md`

## 30. 梯度检查点、QLoRA 和 CPU 卸载分别适合缓解哪部分显存压力？各自需要付出什么代价

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 142 字

**参考思路：** 梯度检查点减少保存的中间结果，代价是重算；QLoRA 低位量化基础权重，引入近似误差和相应计算、依赖要求；CPU 卸载把选定状态或参数移到系统内存，可能增加传输与 CPU 开销。优化器卸载与参数卸载的对象不同，具体收益要看哪部分占用最大，量化后也仍有激活和可训练参数的开销。

> 出处：`ai-agents-from-zero/33-微调显存优化与多卡训练.md`

## 31. LoRA 原理？Q-LoRA 如何优化显存

> 被问 **1** 次｜来源：agent-interview-hub｜答案 140 字

**参考答案：**

- **LoRA**：冻结原始权重，添加低秩分解矩阵 A×B（r<<d），只训练 A 和 B

  - 参数量：原始 d×d → r×d + d×r，大幅减少

- **Q-LoRA**：在 LoRA 基础上将原始权重量化为 4-bit

  - NF4 量化 + 双重量化 + 分页优化器
  - 可在单卡 24GB 上微调 65B 模型

> 出处：`agent-interview-hub/字节跳动/面试题与面经.md`

## 32. LoRA 效果不好怎么办

> 被问 **1** 次｜来源：agent-interview-hub｜答案 139 字

**参考答案：**

1. 增大 rank r（从 8 → 16 → 32）
2. 扩大 LoRA 应用层（不只 Q/V，加上 K/O/FFN）
3. 检查训练数据质量和多样性
4. 学习率调整（LoRA 通常需要比全量微调更大的学习率）
5. 考虑 DoRA（Weight-Decomposed LoRA）或 rsLoRA

---

> 出处：`agent-interview-hub/通用知识/核心概念详解与参考答案.md`

## 33. 全量微调 vs LoRA 微调选择

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 131 字

| 场景 | 推荐方法 |
|-|-|
| 数据量大(>100K)，资源充足 | 全量微调 |
| 数据量中(1K-100K) | LoRA r=16-64 |
| 数据量少(<1K) | LoRA r=4-8 |
| 多任务/多租户 | LoRA（可热切换） |
| 显存受限 | QLoRA |

> 出处：`LLM-Agent-Interview-Guide/03-FineTuning/03-Instruction-Tuning.md`

## 34. LoRA和全量微调的区别？什么时候用哪个

> 被问 **1** 次｜来源：agent-interview-hub｜答案 128 字  
> 回答思路：

- 全量微调：更新所有参数，效果天花板高但成本大，容易过拟合
- LoRA：只更新低秩矩阵BA，参数量<1%，训练快、显存省
- 选择：数据充足+计算资源够→全量微调；资源有限+快速迭代→LoRA
- LoRA的局限：对知识密集型任务可能不如全量微调

> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 35. 解释一下AdaLoRA和QLoRA的原理

> 被问 **1** 次｜来源：AgentGuide｜答案 125 字

- 难度：⭐⭐⭐⭐
- 标签：#AdaLoRA #QLoRA #PEFT
- 公司：字节、阿里（进阶题）

**考点**：

- AdaLoRA：自适应调整每层的rank
- QLoRA：量化预训练模型+LoRA微调
- QLoRA核心：4bit量化+NF4数据类型+分页优化

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 36. LoRA：进一步降低显存

> 被问 **1** 次｜来源：AgentGuide｜答案 119 字

QLoRA = LoRA + 4bit 量化基础模型。
**效果：**

- 原始 72B 模型：约 144GB（bf16）
- QLoRA 后：约 36GB
- 显存压力直接腰斩

**适用场景：** 8 张 A100（640GB 总显存）训练 72B 模型——没有 QLoRA 几乎不可能。

> 出处：`AgentGuide/docs/02-tech-stack/25-post-training-complete-guide.md`

## 37. LoRA 的秩 r 如何选择

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 106 字

| 秩 r | 参数量 | 适用场景 |
|-|-|-|
| 4-8 | 极少 | 简单任务适配 |
| 16-32 | 少 | 通用推荐 |
| 64-128 | 中等 | 复杂任务/大模型 |
| 256+ | 较多 | 接近全量微调 |

> 出处：`LLM-Agent-Interview-Guide/03-FineTuning/01-PEFT.md`

## 38. 解释一下LoRA的原理

> 被问 **1** 次｜来源：AgentGuide｜答案 103 字

- 难度：⭐⭐⭐⭐
- 标签：#LoRA #PEFT
- 公司：所有大厂（必考）

**考点**：

- 低秩分解：ΔW = BA（B: d×r, A: r×k）
- 冻结预训练权重，只训练A和B
- 典型r=8/16，参数量减少到0.1%

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 39. 常见默认 LoRA 初始化中，A 随机、B 为零，为什么分支开始时不改变原输出？A、B 都为零是否等价

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 101 字

**参考思路：** B 为零时乘积增量为零，但训练可以先更新 B，随后逐步学习分支。两矩阵都为零，会使这个乘积结构的常规梯度更新无法把分支学起来。这里讨论第 6.2 节的常见默认方式，其他初始化要按相应设计理解。

> 出处：`ai-agents-from-zero/30-模型训练原理与高效微调.md`

## 40. LoRA 效果不佳时怎么办

> 被问 **1** 次｜来源：agent-interview-hub｜答案 99 字

**参考答案：**

1. 增大 rank（r），增加可训练参数
2. 调整学习率和训练轮次
3. 检查数据质量和数据量
4. 尝试对更多层应用 LoRA
5. 考虑全参数微调（如果资源允许）
6. 数据增强或改善数据分布

---

> 出处：`agent-interview-hub/字节跳动/面试题与面经.md`

## 41. LoRA 额外知识

> 被问 **1** 次｜来源：AgentGuide｜答案 95 字

- NF4（Normal Float 4-bit）量化：比均匀量化更好地保留信息
- Double Quantization：对量化常数再次量化
- Paged Optimizer：GPU OOM 时分页到 CPU

> 出处：`AgentGuide/docs/04-interview/17-coding-exercises.md`

## 42. LoRA是怎样进行初始化矩阵的

> 被问 **1** 次｜来源：AgentGuide｜答案 94 字

- 难度：⭐⭐⭐
- 标签：#LoRA #初始化
- 公司：字节、阿里

**考点**：

- A使用Kaiming初始化（或高斯初始化）
- B初始化为全0，确保训练初期ΔW=0
- 保证训练起点就是预训练模型

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 43. 八股:LoRA 微调原理?训练时调过哪些超参数?有什么经验

> 被问 **1** 次｜来源：AgentGuide｜答案 93 字

1. 八股:SFT 的 loss 如何只计算回答部分?(如何 ignore padding token?)
2. 八股:Attention 计算中有哪些显存优化策略?(如 KV Cache 复用、batch 拼接)

> 出处：`AgentGuide/docs/04-interview/12-company-interview-cases.md`

## 44. 把 rank 从 8 改成 16，alpha 保持 16，标准 LoRA 的缩放系数怎样变化？怎样保持原系数

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 90 字

**参考思路：** alpha/r 从 2 变为 1；若希望仍为 2，可把 alpha 改为 32。rank 增大还会增加分支参数量，保持缩放系数不代表输出或任务效果不变，因此仍需比较验证结果与开销。

> 出处：`ai-agents-from-zero/30-模型训练原理与高效微调.md`

## 45. 实现 LoRA 微调

> 被问 **1** 次｜来源：AgentGuide｜答案 85 字

- 难度：⭐⭐⭐⭐⭐
- 时间：60分钟
- 语言：Python + PyTorch
- 标签：#LoRA #微调 #PEFT

**要求**：实现 LoRA 低秩适配器

---

##### 第五部分：评估与监控

> 出处：`AgentGuide/docs/04-interview/04-coding-questions.md`

## 46. 项目:有没有尝试过模型裁剪?比如 low-rank adaptor、LoRA 融合,或者用Mamba替换部分token path

> 被问 **1** 次｜来源：AgentGuide｜答案 71 字

1. 代码题:实现Casual mask的MHA,说下计算复杂度

**二面**

1. 自我介绍
2. 八股:Transformer底层原理,为啥能替代RNN

> 出处：`AgentGuide/docs/04-interview/12-company-interview-cases.md`

## 47. 项目:看你做过LoRA微调,那你是怎么选rank值?合并adapter权重的时候有没有遇到梯度爆炸

> 被问 **1** 次｜来源：AgentGuide｜答案 67 字

1. 项目:说下LoRA的原理,LoRA是不是只能在Linear层插?为什么不能插在LayerNorm之后?这会对训练稳定性造成什么影响

> 出处：`AgentGuide/docs/04-interview/12-company-interview-cases.md`

## 48. 训练一个7B模型要占用多少显存？不同ZeRO阶段能节省多少显存

> 被问 **1** 次｜来源：AgentGuide｜答案 59 字

**难度**:⭐⭐⭐
**岗位**:算法岗重点
**标签**:#显存计算 #分布式训练
**公司**:字节、阿里(高频)

---

> 出处：`AgentGuide/docs/04-interview/01-theory-questions.md`

## 49. QLoRA是怎么降低资源成本的？NF4和FP16这组组合为什么有效

> 被问 **1** 次｜来源：AgentGuide｜答案 59 字

**难度**:⭐⭐⭐
**岗位**:算法岗重点
**标签**:#QLoRA #量化技术
**公司**:美团、字节(真题)

---

> 出处：`AgentGuide/docs/04-interview/01-theory-questions.md`

## 50. LoRA 应用在哪些层

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 51 字

通常应用在 Attention 的 Q, K, V, O 投影矩阵上。实验表明同时对 Q 和 V 做 LoRA 效果最佳。

---

> 出处：`LLM-Agent-Interview-Guide/03-FineTuning/01-PEFT.md`

## 51. 什么是 LoRA 微调？它有什么变种

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 47 字  
> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 52. 什么是 Adapter 微调？它有什么变体

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 47 字  
> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 53. 项目:刚才提到用过QLoRA,能具体说说QLoRA是怎么降低资源成本吗

> 被问 **1** 次｜来源：AgentGuide｜答案 39 字

1. 项目:llm推理效率,如果真的部署到在线系统里,这个效率的问题怎么解决呢

> 出处：`AgentGuide/docs/04-interview/12-company-interview-cases.md`

## 54. 面试问题：LoRA 的原理是什么？为什么适合大语言模型参数高效微调

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 34 字

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 55. 面试问题：QLoRA 如何在 LoRA 基础上进一步节省显存

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 33 字

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 56. 面试问题：LoRA 有哪些常见改进方案？如 LoRA+、AdaLoRA、DoRA 等分别解决什么问题

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 33 字

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 57. 面试问题：Adapter 的原理是什么？它适合什么场景

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 32 字

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 58. 面试问题：Prefix Tuning 的原理是什么？它适合什么场景

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 32 字

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

> 出处：`AIGC-Interview-Book/大模型基础/04_后训练：微调与对齐.md`

## 59. LoRA 的原理是什么？为什么有效

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 60. LoRA 如何降低显存？NF4 量化是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 61. LoRA 的原理，秩 r 怎么选

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）