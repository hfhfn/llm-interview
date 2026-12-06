<title>01-Transformer与注意力</title>

# 注意力不是"查字典"，而是一次可学习的信息路由

> 把 Q/K/V、√d_k、MHA/MQA/GQA/MLA、FlashAttention 串成一条工程主线，读完能白板推公式、能手写代码、能算 KV Cache 的账。｜建议阅读 45 分钟｜前置：矩阵乘法、Softmax、PyTorch 基础

## 一、先看清 Transformer 到底替换掉了什么

![这张折线图展示了长上下文场景下注意力占总算力的比例随上下文长度变化的情况，横轴为上下文长度（单位为千token），纵轴为注意力占总算力的比例。图中明确标注了两个关键节点：当上下文长度达到8K时，注意力与投影的占比持平；当上下文长度增至32K时，注意力的占比成为最主要的部分，此时注意力占总算力的比例从8K时的对应值大幅提升至57%，直观呈现出注意力分数项的计算量随上下文长度快速增长的趋势，也印证了文档中提到的“序列变长后注意力分数项是计算量增长最快、最难优化的部分”这一结论。](images/SJGHbstNGoWjIOxnY5bcUQhQnQd.webp)
*序列从 4K 翻到 32K（8 倍），总 FLOPs 从 6.2e13 涨到 9.8e14（近 16 倍），其中增长最快的是注意力分数项——它恰好是最难做 IO 优化的那一项。所以「把窗口调大就行」不成立：8K 之后优化重点要从投影转向注意力本身。
**结论先行：注意力用"一次全局比对"换掉了 RNN 的"逐步传递"，代价是把计算量从 O(L·d²) 抬到 O(L²·d)。所有后文的优化——MQA、GQA、MLA、FlashAttention、滑动窗口——都在给这笔交易还债。**

RNN 处理长度为 L 的序列需要 L 个串行步骤。任意两个位置之间的信息要经过 O(L) 次变换，反向传播时梯度连乘 L 次，长程依赖天然容易衰减；而且第 t 步必须等第 t-1 步算完，GPU 的并行度用不上。

CNN 把路径长度降到 O(log L)（堆叠卷积/空洞卷积），但感受野是局部的，要覆盖全局就得多堆层，且位置关系被固化在卷积核里。

Self-Attention 的做法是：让每个位置直接和所有位置算一次相关性，路径长度变成 O(1)，并且所有位置的计算可以写成几次大矩阵乘法，天然适配 GPU。

| 维度 | RNN / LSTM | CNN | Self-Attention |
|-|-|-|-|
| 任意两位置路径长度 | O(L) | O(log L)（需堆叠） | O(1)（单层内） |
| 单层计算量 | O(L·d²) | O(L·k·d²) | O(L²·d) |
| 训练并行度 | 时间维串行 | 全并行 | 全并行 |
| 位置归纳偏置 | 结构自带顺序 | 局部性 + 平移等变 | 无，必须外部注入 |

这里有个面试常被追问的点：**O(1) 路径不等于 O(1) 代价**。L=8192、d=4096 时，注意力分数矩阵是 8192×8192 ≈ 6700 万个元素，单个头用 bf16 就要 134 MB；32 个头若都落显存就是 4.3 GB/层。这正是 FlashAttention 存在的理由，也是"长上下文贵"的物理来源。

一个够用的经验判据：**注意力核心计算 4L²d 与 QKVO 投影计算 8Ld² 相等的位置大约在 L ≈ 2d**（经验值，忽略 FFN）。d=4096 时交叉点在 8K 左右——所以 4K 上下文里投影是主角，128K 上下文里注意力分数是主角，优化重点完全不同。

把 7B（32 层、d=4096、d_ff=11008）的数字代进去，一次 4K 前向的账是这样的：

| 项 | 公式 | 4K 时 | 32K 时 |
|-|-|-|-|
| QKVO 投影 | $8Ld^2\times N$ | 1.76e13 | 1.4e14 |
| 注意力分数 + 加权 | $4L^2d\times N$ | 8.8e12 | 5.6e14 |
| FFN | $4Ld\,d_{ff}\times N$ | 3.55e13 | 2.8e14 |
| 合计 | ≈ | 6.2e13 | 9.8e14 |

4K 时注意力分数只占 14%，32K 时占到 57%。**这就是"长上下文不是把窗口调大就行"的算力版本解释**：序列翻 8 倍，总 FLOPs 翻了近 16 倍，其中增长最快的那一项恰恰是最难并行优化的。

decode 侧则是另一本账。生成一个 token 的计算量约 $2N=1.3\times10^{10}$ FLOPs，但要把 14 GB 权重从 HBM 读一遍。H100 的 HBM 带宽约 3 TB/s，读一遍约 4.7 ms；而 1.3e10 FLOPs 在 400 TFLOPS 有效算力下只要 0.03 ms。**算术强度约 0.9 FLOP/Byte，而 H100 的"拐点"在 300 FLOP/Byte 量级——差了两个数量级，所以 decode 是彻底的带宽瓶颈。** 这解释了为什么量化（减少字节数）对 decode 延迟的改善，往往比换更快的卡更直接。

## 二、Q/K/V：三个投影，各干一件事

给定输入 $X\in\mathbb{R}^{L\times d}$：
$$Q=XW_Q,\quad K=XW_K,\quad V=XW_V,\quad W_Q,W_K\in\mathbb{R}^{d\times d_k},\ W_V\in\mathbb{R}^{d\times d_v}$$
$$\text{Attention}(Q,K,V)=\text{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}+M\right)V$$
拆开看是四步：
$QK^\top\in\mathbb{R}^{L\times L}$：第 i 行第 j 列是"位置 i 的查询"和"位置 j 的键"的点积，即相关性原始分。

1. 除以 $\sqrt{d_k}$：控制方差，下一节展开。
2. 加掩码 $M$ 后按行 Softmax：每行变成一个和为 1 的权重分布。
3. 用权重对 V 加权求和：输出仍是 $L\times d_v$，形状与输入一致，所以能一层层堆。

用 d_model=4096、h=32 举例：每个头 $d_k=d_v=128$。Q/K/V 各是一个 4096×4096 的矩阵，单层 QKVO 四个投影合计约 $4d^2=67$M 参数；32 层就是 2.15B。这就是"7B 模型里注意力占约三分之一参数"的来源（FFN 占大头，见第二篇）。

一个常见误解：**Q 和 K 的点积不是"语义相似度"**。它是双线性形式 $x_i^\top W_Q^\top W_K x_j$，学到的是一种任务相关的匹配关系，完全可能"反相似"——比如指代消解头会让代词和它指代的名词高度匹配，而两者字面并不相似。所以"注意力权重高 = 语义相近"这种解释在面试里容易被追问翻车。

## 三、为什么必须除以 √d_k

**结论先行：不除，点积的方差随** $d_k$ **线性增长，Softmax 输入的标准差变成** $\sqrt{d_k}$ **量级，输出接近 one-hot，梯度趋近于 0，训练直接学不动。**
推导只需三行。假设 $q_i,k_i$ 独立同分布、均值 0、方差 1，则
$$\text{Var}\!\left(\sum_{i=1}^{d_k}q_ik_i\right)=\sum_{i=1}^{d_k}\text{Var}(q_ik_i)=d_k$$
于是点积的标准差是 $\sqrt{d_k}$。d_k=128 时标准差约 11.3；词表 5 万时最大 logit 还会再高出 $O(\sqrt{2\ln V})\approx4.7$ 倍标准差，极端值能到 50 以上。
Softmax 对输入尺度极度敏感。设 logits 标准差为 σ，则
$$\frac{\partial p_i}{\partial z_j}=p_i(\delta_{ij}-p_j)$$
当分布接近 one-hot 时，$p_i\approx1$、其余 $\approx0$，雅可比矩阵几乎全为 0。梯度消失不是"变小"，是**指数级压平**：温度低 10 倍，梯度可能小几个数量级。同时注意力熵塌缩，模型退化成"每次只看一个位置"，多头也失去意义。

除以 $\sqrt{d_k}$ 后方差回到 1，Softmax 工作在梯度最灵敏的区间。工程上有几个延伸：

- **不要用** $-1$ **当 mask**：要加 $-\infty$ 或 `torch.finfo(dtype).min`。bf16 下 `-1e9` 可能仍然可表示，但 fp16 会溢出成 `-inf`，混用精度时容易出 NaN。
- **QK-Norm**：在点积前对 Q、K 各做一次 RMSNorm，把尺度从"靠初始化+学习率维持"变成"结构保证"。DeepSeek-V3、Qwen3 一类模型用它换训练稳定性，代价是每层多两次归一化和少量算力。
- **Softmax 溢出**：实现上必须先减行最大值。这不改变数学结果，是纯数值技巧。

面试里如果只答"防止梯度消失"，通常还会被追一句"为什么是 √d_k 而不是 d_k"。答案是：方差是 d_k，标准差才是 √d_k，我们要归一的是标准差。这个追问能区分"背过"和"推过"。

## 四、MHA / MQA / GQA / MLA：本质是在砍 KV Cache

![图片展示了不同结构的Transformer模型每token的KV字节数对比。MHA 70B（60层+64组）为2.5 MiB，MHA 7B（32层+32组）为512 KiB，GQA - 8 70B（80组）为320 KiB，GQA - 8 7T（32组）为128 KiB，MLA（61层+576组）为70 KiB。其中，GQA - 8 7T（32组）的128 KiB是其与MHA 7B（32层+32组）相比压缩比4倍的结果。该图与上下文紧密相关，直观呈现了不同结构模型在相同参数量下KV开销的差异，辅助说明了选型时应关注「参数×层数」总量而非压缩比的观点。](images/RlWkbEpCnoF4YmxYcLzcoUUdnjb.webp)
*同为 GQA-8，7B 到 70B 层数从 32 涨到 80，每 token 开销从 128 KiB 涨到 320 KiB——所以选型该看「参数 × 层数」的总量，不是压缩比。MLA 换了个维度（压每份 K/V 而不是砍份数）才拿到同规模 MHA 的 1.7%，代价是与 RoPE 不兼容、必须解耦出 64 维专门分量。
**结论先行：四种结构的 Q 头数可以一样，差别在"多少组 K/V"。KV Cache 每 token 的字节数是** $2\times N_{layer}\times H_{kv}\times d_{head}\times \text{bytes}$**，所以砍** $H_{kv}$ **就是线性砍显存；MLA 换了个思路，砍的是每个 K/V 的维度而不是份数。**

| 结构 | Q 头数 | KV 头数 | 每 token KV Cache（相对 MHA） | 质量影响 | 代表 |
|-|-|-|-|-|-|
| MHA | h | h | 100% | 基线 | GPT-2、BERT |
| GQA | h | g（1<g<h） | g/h | 轻微，可 uptrain 恢复 | Llama-2 70B、Llama-3、Qwen2.5 |
| MQA | h | 1 | 1/h | 明显，需更多训练补偿 | PaLM、Falcon |
| MLA | h | 压缩潜向量 + RoPE 分量 | 约 2%\~7% | 论文口径基本无损 | DeepSeek-V2/V3 |

### 4.1 先把账算清楚

$$\text{KV bytes}=2\times N_{layer}\times H_{kv}\times d_{head}\times L\times B\times \text{bytes\_per\_elem}$$
系数 2 是 K 和 V 各一份。三个真实配置（bf16，2 字节）：

| 配置 | 层数 | KV 头 | d_head | 每 token | 4K 上下文、单序列 |
|-|-|-|-|-|-|
| 7B 级 MHA | 32 | 32 | 128 | 512 KiB | 2 GiB |
| 7B 级 GQA-8 | 32 | 8 | 128 | 128 KiB | 512 MiB |
| 70B 级 GQA-8 | 80 | 8 | 128 | 320 KiB | 1.25 GiB |

注意最后一行：70B 的每 token 开销只比 7B MHA 低 37%，因为层数从 32 涨到 80。**这就是"大模型必须用 GQA"的真实原因——不是绝对量小，而是把增长控制在可服务范围。** 若 70B 用 MHA（80 层×64 头），每 token 是 2.5 MiB，4K 单序列 10 GiB，batch=8 就 80 GiB，一张 80GB 卡直接被 KV 吃满，权重都没地方放。

再补一个推理侧的常识：**prefill 阶段是计算密集（compute-bound），decode 阶段是带宽密集（memory-bound）**。batch=1 时每生成一个 token 要把全部权重和全部 KV 从 HBM 读一遍，算术强度接近 1 FLOP/Byte，GPU 的算力完全用不上。所以 decode 的优化目标不是"少算"，而是"少读"——GQA/MLA 减少 KV 读取量，continuous batching 提高每字节的复用次数，两者是同一个目标的两条路。

### 4.2 GQA 的工程细节

GQA 把 h 个 Q 头分成 g 组，每组共享一套 K/V。实现上不是"复制 KV"，而是 K/V 投影矩阵直接输出 $g\times d_{head}$ 维，前向时用 `repeat_kv` 把 KV 扩到 h 份再算——扩的是计算图里的视图，不是显存里的存储。

从已有 MHA 检查点转 GQA，标准做法是对同一组内的 K/V 头做平均池化，再用约 5% 的原始预训练 token 继续训练（GQA 原论文口径，约数）。**不能只改配置加载权重就完事**：头被合并后表示空间变了，不 uptrain 会明显掉点。这一点在面试里常被用来区分"读过论文"和"调过模型"。

### 4.3 MLA：换一个维度砍

MHA→MQA→GQA 都是"少缓存几份"，数量降到 1 就没法再降。MLA 的思路是：**每份 K/V 本身也可以更小**。
DeepSeek-V2 的做法是把 K/V 联合压缩到一个低维潜向量：
$$c_t^{KV}=W^{DKV}h_t,\qquad k_t^C=W^{UK}c_t^{KV},\qquad v_t^C=W^{UV}c_t^{KV}$$
缓存的是 $c_t^{KV}$（维度 512 量级），而不是展开后的 K/V。问题随之而来：推理时若还要先算 $W^{UK}c_t$ 再和 Q 相乘，等于每步多做一次大矩阵乘，缓存就白省了。解法是**矩阵吸收**：

$$(W^Qh_t)^\top (W^{UK}c_t^{KV})=h_t^\top\big(W^{Q\top}W^{UK}\big)c_t^{KV}$$
把 $W^{Q\top}W^{UK}$ 在加载时预计算成一个矩阵，decode 时直接用它乘 $c_t$，计算量几乎不增加。V 侧同理，把 $W^{UV}$ 吸收进输出投影 $W^O$。

MLA 还有一个坑：**它与 RoPE 不兼容**。RoPE 作用在 K 上是对维度成对旋转，而 MLA 缓存的是压缩向量，旋转后再解压无法保持等变性。DeepSeek 的解法是给 Q/K 额外加 64 维"专供 RoPE"的分量（decoupled RoPE），这部分单独缓存。所以 MLA 的实际缓存是"512 维潜向量 + 64 维 RoPE 分量 = 576 维/层"，而不是纯 512。

按 61 层、576 维、bf16 估算：$2\times61\times576\times2\approx140$ KB/token？注意这里 2 已经在维度里算过（K/V 合并进同一个 c），实际是 $61\times576\times2\approx70$ KB/token。对照同规模 MHA（61 层×128 头×128 维）约 4 MB/token，压缩到 1.7%。DeepSeek-V2 论文声称 KV Cache 降低 93.3%、吞吐提升 5.76 倍——**口径依赖基线配置，别把 93.3% 当成放之四海皆准的常数**。

### 4.4 四者的取舍边界

- **小模型（<3B）不要盲目上 MQA**：参数量本来就少，KV 头砍到 1 会实打实掉点，而显存压力并不大。GQA-4 或干脆 MHA 更稳。
- **GQA 的 g 不是越小越好**：Llama-2 70B 用 g=8，Llama-3 8B 也用 g=8。经验上 g/h 在 1/4 到 1/8 之间是质量与显存的甜点（经验值，视模型与训练量而定）。
- **MLA 的代价在训练侧**：多了一套压缩/解压投影，反向图更复杂，且矩阵吸收只在推理时成立；训练时仍要显式算 $W^{UK}$。另外 MLA 与张量并行的切分方式要重新设计，不是改个 config 就能上。
- **四种结构都是架构选择，不是部署开关**。线上把 MHA 模型的 KV 头"改小"只会得到错误结果。

## 五、因果掩码：训练能并行、推理必须串行的根源

**结论先行：掩码让每个位置只能看** $j\le t$**，于是"训练时一次性算完所有位置"和"推理时逐个生成"在数学上等价。并行的前提是标签已经存在，而不是模型能预知未来。**
$$M_{t,j}=\begin{cases}0,&j\le t\\-\infty,&j>t\end{cases}$$
训练时输入 `[BOS] 我 喜欢 AI`，一次前向就能同时构造三个监督信号：`[BOS]→我`、`我→喜欢`、`喜欢→AI`。因为每个位置的可见集合被掩码严格限制，位置 t 的表示不依赖 t 之后的 token，所以并行计算不造成信息泄漏。这就是 teacher forcing。

推理时下一个 token 还不存在，必须先采样 $x_t$ 才能把它作为条件，串行性无法消除。工程上能做的是"减少串行步数"：KV Cache 让每步只算新 token（复杂度从 O(L²) 降到 O(L)），投机解码让小模型一次草拟多个 token 再并行验证，MTP（多 token 预测）让主模型一次输出多个候选。
三个容易混的掩码：

| 掩码 | 解决什么 | 加在哪 |
|-|-|-|
| causal mask | 不能看未来 | 注意力 logits，上三角 $-\\infty$ |
| padding mask | 不能看补齐的无效位 | 同上，按 key 维广播 |
| loss mask | 哪些 token 不算损失 | 标签侧，置 `-100` |

三者互相独立。**loss mask 不影响注意力可见性**：SFT 里 user 段不参与 loss，但模型仍然能通过 attention 读到它，否则就无法"根据问题作答"。这个点后面第四篇还会展开。

## 六、FlashAttention 优化的是 IO，不是数学

标准实现的数据流：

```Plaintext

QK^T → 写 L×L 到 HBM → 读回来做 Softmax → 写 L×L 回去 → 读回来乘 V

```

L=8192 时这个矩阵是 64M 元素，bf16 下 128 MB/头。它不是"算不动"，是"搬不动"：H100 的 HBM 带宽约 3 TB/s，SRAM 带宽高一个数量级以上但只有 228 KB/SM。
FlashAttention 的三件事：

1. **Tiling**：把 Q、K、V 切成能塞进 SRAM 的块（典型 $B_r\times B_c$ 如 128×64），块内算分数、Softmax、累加输出。
2. **Online softmax**：维护 running max $m$ 和 running normalizer $\ell$，每来一个新块就修正旧结果：$m_{\text{new}}=\max(m,\max(z))$，$\ell_{\text{new}}=e^{m-m_{\text{new}}}\ell+e^{m-m_{\text{new}}}\sum e^{z-m_{\text{new}}}$。因为 Softmax 只依赖"减最大值后的指数和"，可以流式更新。
3. **不落盘**：$L\times L$ 矩阵只存在于片上，HBM 只写最终 $L\times d$ 输出。

它改变了什么、没改变什么：

- **没有改变数学定义**：不是稀疏近似，不是低秩近似，是精确注意力的另一种执行顺序。
- **没有降低 O(L²) 的 FLOPs**：理论计算量不变。
- **降低了激活显存**：从 O(L²) 降到 O(L)，这是能开更长序列、更大 batch 的直接原因。
- **减少了 HBM 读写**：这是实际加速的主因，长序列下常见 2\~4 倍（经验值，强依赖 GPU 型号、头维度、序列长度）。

FlashAttention-2 的三点改进（来自原文整理）：减少非矩阵乘 FLOPs（把 rescale 从每次迭代挪到循环末尾，A100 上 Tensor Core 吞吐约为 CUDA Core 的 16 倍，所以省非 matmul 很值）、在序列长度维并行（长序列、小 batch 时能把 SM 吃满）、调整循环顺序让 Q 走外循环以减少跨 block 通信。官方口径是 A100 上前向约 2 倍于 v1，达到峰值算力的 50%\~73%。FlashAttention-3 进一步用异步执行和低精度，具体倍数看硬件。

**什么时候不该用/用了也没用**：

- 序列很短（<512）时，注意力本来就不是瓶颈，分块调度反而增加开销。
- decode 阶段 batch=1、L 很大时，瓶颈是逐 token 读 KV 的带宽，FA 能省中间矩阵但省不了读历史 KV；这时该上 PagedAttention / GQA / 投机解码。
- 需要显式拿到注意力矩阵做分析或可视化的场景，FA 默认不返回 $L\times L$ 权重。
- 训练时若同时开 activation checkpointing，FA 的显存优势会被部分重复计算抵消，要实测。

## 七、手写注意力的代码骨架

面试要求"手撕"时，评分点通常不是代码多短，而是：**shape 对不对、mask 加没加、缩放有没有、Softmax 是否减最大值、多头拆分和合并是否对称**。下面这份带 GQA 支持，能同时覆盖 MHA/GQA/MQA。

```Python

import math
import torch
import torch.nn as nn
import torch.nn.functional as F
def repeat_kv(x: torch.Tensor, n_rep: int) -> torch.Tensor:
    """(B, H_kv, L, D) -> (B, H_kv * n_rep, L, D)，用 view+expand 避免真实复制"""
    if n_rep == 1:
        return x
    B, H_kv, L, D = x.shape
    x = x[:, :, None, :, :].expand(B, H_kv, n_rep, L, D)
    return x.reshape(B, H_kv * n_rep, L, D)
class Attention(nn.Module):
    def __init__(self, d_model=4096, n_heads=32, n_kv_heads=8, dropout=0.0):
        super().__init__()
        assert d_model % n_heads == 0
        self.n_heads = n_heads
        self.n_kv_heads = n_kv_heads
        self.n_rep = n_heads // n_kv_heads
        self.d_head = d_model // n_heads          # 4096/32 = 128
        self.wq = nn.Linear(d_model, n_heads * self.d_head, bias=False)
        self.wk = nn.Linear(d_model, n_kv_heads * self.d_head, bias=False)
        self.wv = nn.Linear(d_model, n_kv_heads * self.d_head, bias=False)
        self.wo = nn.Linear(n_heads * self.d_head, d_model, bias=False)
        self.dropout = dropout
    def forward(self, x, kv_cache=None, use_cache=False):
        B, L, _ = x.shape
        # 1) 投影 + 拆头: (B, L, H*D) -> (B, H, L, D)
        q = self.wq(x).view(B, L, self.n_heads, self.d_head).transpose(1, 2)
        k = self.wk(x).view(B, L, self.n_kv_heads, self.d_head).transpose(1, 2)
        v = self.wv(x).view(B, L, self.n_kv_heads, self.d_head).transpose(1, 2)
        # 2) 推理时拼接历史 KV（训练时 kv_cache 为 None）
        if use_cache:
            if kv_cache is not None:
                k = torch.cat([kv_cache[0], k], dim=2)
                v = torch.cat([kv_cache[1], v], dim=2)
            kv_cache = (k, v)
        # 3) GQA: 把 KV 头复制到与 Q 头数一致（视图，不新增存储）
        k = repeat_kv(k, self.n_rep)
        v = repeat_kv(v, self.n_rep)
        # 4) 缩放点积 + 因果掩码
        scale = 1.0 / math.sqrt(self.d_head)
        attn = (q @ k.transpose(-2, -1)) * scale        # (B, H, L_q, L_k)
        L_q, L_k = q.size(2), k.size(2)
        if L_q > 1:  # 训练 / prefill 才需要掩码；单 token decode 时 L_q=1 天然合法
            causal = torch.ones(L_q, L_k, dtype=torch.bool, device=x.device).tril(
                diagonal=L_k - L_q
            )
            attn = attn.masked_fill(~causal, torch.finfo(attn.dtype).min)
        # 5) Softmax（内部已减最大值）+ 加权求和
        attn = F.softmax(attn, dim=-1, dtype=torch.float32).to(q.dtype)
        attn = F.dropout(attn, p=self.dropout, training=self.training)
        out = attn @ v                                   # (B, H, L_q, D)
        # 6) 合并头 + 输出投影
        out = out.transpose(1, 2).reshape(B, L_q, -1)
        out = self.wo(out)
        return (out, kv_cache) if use_cache else out

```

几个容易被扣分的细节：

- `masked_fill` 用 `finfo.min` 而不是 `-1e9`；bf16/fp16 混用时后者可能失效。
- Softmax 用 fp32 累加再转回，长序列下能避免精度塌陷。
- `diagonal=L_k - L_q` 是 KV Cache 场景的关键：query 只有最后一个 token，但它要能看到全部历史，掩码不能从 0 开始。
- 拆头用 `view + transpose`，不要用 `reshape` 后再 `permute` 混着写，dim 顺序一错就静默算出错误结果（shape 还对）。
- 参数上 MHA 是 4 个大矩阵；GQA 时 K/V 是 $d\times (g d_{head})$，参数量已经按 g/h 缩小，不需要额外处理。

如果面试官要求"不用框架"，把 `Linear` 换成 `x @ W`、`softmax` 手写减最大值即可，结构不变。

## 八、从手写实现到生产实现，中间隔着什么

**结论先行：面试手写版本为了可读性，牺牲了融合、内存布局和数值优化。生产环境用的是 `scaled_dot_product_attention` 或专用 kernel，差别不在算法，在"少 launch 几次 kernel、少读写几次显存"。**

手写版有四个明显的低效点：

1. **四次独立 kernel**：QKᵀ、scale、mask、Softmax、AV 各是一次 kernel launch，每次都要把中间结果写回 HBM。融合 kernel 把整个 attention 放进一个 kernel，中间量留在寄存器/共享内存。
2. **显式物化 L×L 矩阵**：手写版必然生成完整分数矩阵；`F.scaled_dot_product_attention` 在满足条件时会自动走 Flash/Memory-Efficient 后端，不物化。
3. **`repeat_kv` 的真实复制**：示例里用 `expand` 避免了复制，但很多实现直接 `repeat`，GQA 的显存优势在训练时被抵消。推理框架通常用"按组索引"的 kernel，连视图都不建。
4. **dtype 与布局**：手写版常在 fp32 里算 Softmax 再转回，生产 kernel 会在寄存器里做数值稳定处理；`contiguous()` 调用不当还会触发隐式拷贝。

生产写法通常是一行：

```Python

out = F.scaled_dot_product_attention(
    q, k, v,
    attn_mask=None,
    dropout_p=0.0,
    is_causal=True,          # 自动选后端，避免手写 mask
    scale=1.0 / math.sqrt(d_head),
)

```

要注意的坑：

- `is_causal=True` 只适用于"q 和 k 等长"的训练/prefill；KV Cache 场景 q 长度为 1、k 长度 >1，必须显式传 mask，或用框架的 `cu_seqlens` 变长接口。
- `scaled_dot_product_attention` 的后端选择依赖 GPU 架构、dtype、head_dim、是否 causal。**同一个模型在不同卡上可能走不同后端，性能差 2 倍以上**（经验值），所以 benchmark 必须在目标硬件上跑。
- 训练时若要用注意力权重做辅助 loss（如注意力蒸馏），Flash 后端默认不返回权重，得切回 math 后端，性能会掉。

## 九、长上下文的三条结构路线

**结论先行：滑动窗口改"可见连接"，稀疏注意力改"参与计算的连接"，Ring Attention 改"计算的摆放位置"。前两者会改变模型语义，第三者不改语义只改分布式实现。别把它们和 FlashAttention 混为一谈——FA 是执行优化，不是结构改动。**

| 路线 | 改什么 | 复杂度 | 代价 | 代表 |
|-|-|-|-|-|
| 滑动窗口 | 每个 token 只看前 w 个 | O(Lw) | 单层看不到远处，靠堆层传播 | Mistral 的 4096 窗口 |
| 稀疏/动态稀疏 | 只保留选定连接 | O(Lk) + 索引成本 | 可能漏关键证据；索引本身可能很贵 | NSA、DSA、QSA |
| Ring Attention | 序列切块分到多设备 | 总计算不变 | 设备间通信，受带宽限制 | 长序列训练 |
| 线性/状态空间 | 用固定状态替代 KV | O(L) | 精确回溯能力弱 | Mamba、GLA、DeltaNet |
| 混合架构 | 多数层用线性，少数层全局 | 介于两者 | 结构复杂，训练配方要重调 | Kimi Linear、Qwen-Next |

三个判断：

1. **滑动窗口不是"免费的长上下文"**。窗口 4096、堆 32 层，理论感受野很大，但信息要经过 32 次变换才能从第 1 个 token 传到第 32K 个 token，中间会被反复覆盖。实际有效感受野远小于理论值。
2. **稀疏注意力的瓶颈常常在"选哪 k 个"**。动态稀疏要先算一个轻量索引（可能仍是 O(L²/r)），索引器本身可能成为新瓶颈；而且块级选择会漏掉块内的细粒度证据。
3. **混合架构是当前最务实的路线**。绝大多数层用固定状态的线性注意力承担"便宜的持续记忆"，少数层保留全局注意力做"精确寻址"。这也是为什么前沿模型频繁出现"3 层线性 + 1 层全局"这类配比。

对应用开发者的意义：**你不需要自己实现这些结构，但要知道"标称 1M 上下文"的模型，可能大部分层只有固定状态记忆，精确回溯能力弱于全注意力模型。** 长文档里"找出某个具体数字"和"跨 10 个章节做一致性校验"是两种难度，前者靠检索，后者才考验架构。

## 十、Encoder-only / Encoder-Decoder / Decoder-only

**结论先行：三者不是先进与落后，而是"可见范围 + 训练目标"的不同组合。生成式大模型选 Decoder-only，是因为它用一套目标统一了续写、问答、代码和工具调用，训练信号最密、工程接口最简。**

| 架构 | 注意力 | 目标 | 擅长 | 代表 |
|-|-|-|-|-|
| Encoder-only | 双向 | MLM / 对比学习 | 分类、检索、NER、句向量 | BERT、RoBERTa、BGE |
| Encoder-Decoder | Encoder 双向 + Decoder 因果 + Cross-Attention | 条件序列生成 | 翻译、摘要、语音转写 | T5、BART、Whisper |
| Decoder-only | 因果 | next-token prediction | 对话、代码、通用助手 | GPT、Llama、Qwen、DeepSeek |

为什么 Decoder-only 赢了，四条理由按重要性排序：

1. **训练信号密度**：长度 L 的序列能提供 L 个预测目标，且标签免费。MLM 只监督被 mask 的 15%，同样 token 预算下信号少一个数量级。
2. **训练与推理一致**：预训练做 next-token，推理也是 next-token，没有 train/test 目标错配。Encoder-Decoder 的 Decoder 还要额外学 cross-attention，参数和调参空间都更大。
3. **接口统一**：指令、示例、检索结果、工具返回全都是 token 序列，不需要为每个任务加专用 head。这是"一个模型干所有事"的工程基础。
4. **Scaling 行为可预期**：同一套目标、同一套架构，扩大规模时超参和稳定性策略可以复用；多目标架构的扩展曲线更难预测。

反过来说，**Encoder 并没有被淘汰**：检索（embedding）、rerank、分类、NER 这些"理解型"任务上，双向注意力仍然更省算力也更准。RAG 系统里检索器几乎都是 Encoder-only，生成器才是 Decoder-only。面试时说"BERT 已经过时"是明显的减分项。

## 十一、什么时候不该用 / 常见坑

1. **短序列、小模型不要迷信注意力**。序列 <128、模型 <10M 时，CNN 或轻量 RNN 往往更准也更省；注意力的归纳偏置弱，需要更多数据才能学到"局部性"。
2. **不要用注意力权重当解释**。同一语义关系可能分散在多个头、多层；注意力高也不代表因果贡献大。要做归因至少得看梯度×输入、或做消融。
3. **不要忽略 padding 与 packing 的交互**。多个样本 pack 进一个序列时，若只用 causal mask 而不加 block-diagonal 隔离，后一个样本会"看到"前一个样本，训练和推理分布直接错位。
4. **head 数不是越多越好**。h 增大则 $d_{head}=d/h$ 变小，单头表达力下降；h=128、d_head=32 时点积维度太低，注意力区分度不够。常见配置是 d_head 取 64 或 128（经验值）。
5. **长上下文不要只改 `max_position_embeddings`**。位置能编码、模型能利用、系统能承载是三个门槛，第一篇只解决第一个，第二篇展开。
6. **KV Cache 的显存要按并发算，不是按单条算**。单条 4K 只占 512 MiB 看着不多，batch=32、序列 8K 就是 32 GiB，直接把可用 batch 压到个位数。
7. **FlashAttention 不是"开了就快"**。短序列、小 head_dim、非 NVIDIA 硬件上收益可能为负；上线前要在目标硬件和目标长度分布上实测 P50/P99，而不是看论文倍数。
8. **MLA 不能与任意 RoPE 变体自由组合**。解耦 RoPE 的维度、位置插值方式、矩阵吸收的预计算都要一起改，改一半会得到"能跑但效果掉"的模型。

## 面试怎么答

**Q1：Self-Attention 为什么比 RNN 强？**

30 秒：RNN 任意两位置的路径长度是 O(L)，梯度要连乘 L 次，且时间维不能并行；注意力把路径压到 O(1)，所有位置一次矩阵乘算完。代价是 O(L²d) 计算和 O(L²) 中间矩阵。所以严格说不是"全面更强"，是"用算力换并行和长程建模"。

追问：那为什么长文本反而容易丢信息？→ 因为有效上下文受位置外推、注意力稀释和 lost-in-the-middle 影响，不是"能看见就等于能用"。
加分：补一句 decode 阶段是带宽瓶颈，不是算力瓶颈。

**Q2：Q、K、V 分别是什么？为什么要三个矩阵而不是一个？**

30 秒：Q 是查询、K 是索引、V 是内容。如果共用一个投影，匹配分数和传递内容被绑死，模型没法表达"我关心的是 A 类特征，但要取回 B 类信息"。三个投影让"匹配空间"和"内容空间"解耦。

追问：Q 和 K 一定要同维度吗？→ 点积要求同维，所以 $d_k$ 相同；V 的维度可以不同，输出维度由 $d_v$ 决定。
加分：提到 QK-Norm 是在这个解耦之上再加一层尺度控制。

**Q3：为什么除以 √d_k？不除会怎样？**

30 秒：假设 q、k 各维独立同分布、方差 1，点积方差是 d_k，标准差 $\sqrt{d_k}$。d_k=128 时 logits 标准差 11 以上，Softmax 接近 one-hot，雅可比 $p_i(\delta_{ij}-p_j)$ 趋近 0，梯度消失。

追问：那除以 d_k 行不行？→ 会把方差压到 1/d_k，分布过平，模型学不到尖锐的对应关系。

加分：说清"归一的是标准差不是方差"，并提 QK-Norm 是结构化的同类解法。

**Q4：MHA、MQA、GQA、MLA 的区别？**

30 秒：Q 头数都一样，区别在 KV 有几组。MHA 每组 Q 独立 KV，MQA 全共享 1 组，GQA 分 g 组共享，MLA 把 KV 压成低维潜向量再靠矩阵吸收避免解压开销。

追问：GQA 为什么能省显存？→ KV Cache 每 token 字节数正比于 $H_{kv}$，g/h 就是压缩比；但注意力分数计算没同比例下降，因为 Q 仍要和全部历史 K 匹配。

追问：MLA 和 GQA 谁更好？→ 不是同类比较。GQA 是减少份数、实现简单、生态成熟；MLA 是减少每份维度、压缩率更高，但训练和并行实现复杂，还要解耦 RoPE。
加分：给出 7B/70B 的每 token KV 字节数，直接报数。

**Q5：FlashAttention 为什么快？改变了注意力的结果吗？**

30 秒：标准实现要物化 $L\times L$ 矩阵并多次读写 HBM，长序列下是 IO 瓶颈。FA 分块加载到 SRAM，用 online softmax 流式累加，从不落盘完整矩阵。数学上等价，FLOPs 不变，省的是显存和带宽。

追问：那它降低了复杂度吗？→ 没有，仍是 O(L²) 计算；显存从 O(L²) 降到 O(L)。

追问：decode 阶段有用吗？→ 有用但有限，decode 的主瓶颈是读历史 KV，要靠 PagedAttention、GQA、投机解码。
加分：提 FA2 的 rescale 外提和序列维并行。

**Q6：训练能并行、推理为什么不能？**

30 秒：训练时整段标签已存在，因果掩码保证位置 t 看不到 t 之后，所以一次前向能同时监督所有位置；推理时下一个 token 还没产生，必须先采样再作为条件，串行性来自数据依赖而不是实现。

追问：投机解码不是并行了么？→ 它是"草拟 + 并行验证"，验证阶段确实并行，但接受长度受草稿质量限制，最坏情况退化成逐 token。

加分：提 MTP 把"预测多个未来 token"做进训练目标，推理时草稿模块复用主干。

**Q7：为什么现在都用 Decoder-only？**

30 秒：目标统一（next-token）、信号密度高（每个位置都是标签）、训练推理一致、接口统一（一切皆序列）。Encoder-only 在检索分类上仍然更优，Encoder-Decoder 在输入输出边界明确的任务上仍有价值，不是被淘汰。

追问：那 BERT 为什么不能生成？→ 双向注意力在生成时等于偷看答案，且没有因果分解，无法逐 token 采样。
加分：指出 RAG 里检索器仍是 Encoder，生成器才是 Decoder。

**Q8：现场手写注意力，你会怎么保证不错？**

30 秒：先写 shape 注释，再写五步：投影拆头 → 拼 KV Cache → 缩放点积 → 掩码 Softmax → 合并投影。每步 print shape，最后断言输出 shape 等于输入。

追问：mask 用什么值？→ `finfo.min`，并说明 KV Cache 下 `tril` 的 diagonal 要偏移。

加分：主动提 GQA 的 `repeat_kv` 用 expand 而不是 repeat，避免真实复制显存。

---

## 延伸阅读

> 这一篇是**深度讲解**。想按知识点逐个翻阅，看本主题的 356 篇知识点文件；想查具体问法与现成答案，看 题库。

**本主题知识点（部分）**

- 1. DeepSeek-V1
- 2. DeepSeek-Math
- 3. DeepSeek-V2
- 4. DeepSeek-V3
- 5. DeepSeek-R1
- 6. DeepSeek-Prover-V2
- 7. DeepSeek-V3.2
- 8. DualPath
- 9. DeepSeek Engram
- 总结：DeepSeek的核心设计哲学
- 15. 如何估算大语言模型的训练资源与成本？
- 16. 如何搜集和处理大语言模型的训练数据？
- 17. 如何治理和评估大语言模型预训练数据质量？
- 18. 如何组织预训练数据配比、版本和样本构造？
- 19. 如何预训练大语言模型？
- 20. 如何组织大语言模型预训练样本与训练批次？
- 21. 如何保证大语言模型预训练的优化稳定性？
- 22. 怎么优化和加速大语言模型训练过程？
- 本主题题库：30-统一题库
- 本主题导读：00-导读

> 本主题共 **356** 篇知识点（上表列出 18 篇有独立标题的），完整清单见 `_索引.csv`。