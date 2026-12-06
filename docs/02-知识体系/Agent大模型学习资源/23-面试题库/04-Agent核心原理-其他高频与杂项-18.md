<title>04-Agent核心原理-其他高频与杂项-18</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **18 题**｜多来源命中 0 题｜有成型答案 18 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 如何做公平比较

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2443 字

公平比较至少要固定 VAE、训练数据、生成目标、输出分辨率与时长，并在相近训练计算量和采样 NFE 下观察生成质量。只对齐参数量不够：两类主干的 token 或 feature map 数量、激活显存、每步延迟和硬件利用率并不相同。实践中应同时记录训练吞吐、峰值显存、单步推理延迟，以及单帧质量、运动和时序一致性。

> **面试速答**：U-Net 的多尺度和局部先验较强，也便于复用已有图像扩散资产；视频 DiT 的 block 更规则，更适合按深度、宽度和 token 数扩展。Transformer 并不天然胜出，最终要在相同 VAE、数据、训练计算量和采样预算下比较质量、显存与延迟。

相关原始资料：

- [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239)
- [Video Diffusion Models](https://arxiv.org/abs/2204.03458)
- [Lumiere: A Space-Time Diffusion Model for Video Generation](https://arxiv.org/abs/2401.12945)
- [Scalable Diffusion Models with Transformers](https://arxiv.org/abs/2212.09748)
- [Latte: Latent Diffusion Transformer for Video Generation](https://arxiv.org/abs/2401.03048)
- [VDT: General-purpose Video Diffusion Transformers via Mask Modeling](https://arxiv.org/abs/2305.13311)

---

# 4.2.5 时空建模模块：Temporal Layer、3D Conv、时空注意力与位置编码

> 图像主干解决单帧内容生成，时空模块解决帧间信息如何交互。本节重点讨论三个问题：为什么必须建立跨帧依赖、局部卷积与全局注意力如何取舍，以及视频 Transformer 如何表示时空位置。

## 4.2.5.1 面试问题：为什么不能把图像生成主干简单复制到每一帧？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

问题不在于图像主干不会生成高质量画面，而在于它看不到其他帧。主体外观、运动轨迹和相机变化都需要跨帧信息，只做逐帧预测无法直接约束这些关系。

**先看概率分解**

如果各帧使用相同的图像主干，但推理过程没有任何跨帧交互，并且每帧噪声彼此独立，那么条件分布会退化为：

```LaTeX

\prod_{t=1}^{T}p(x_t\mid c)

```

此时，每一帧只需要符合文本或图像条件，不必与相邻帧保持一致。因此，单帧可能都清晰，连续播放时却会出现纹理闪烁、主体身份漂移或运动跳变。
视频生成真正需要逼近的是多帧联合分布：

```LaTeX

p(x_{1:T}\mid c)

```

落实到网络里，就是让某一帧、某一位置的预测能够依赖其他帧的信息。Temporal Conv、时序 Attention、3D Conv 和全时空 Attention 都是在建立这种依赖，只是连接范围和成本不同。

**但时序模块不是充分条件**

加入时序模块不代表视频一定连贯。Video VAE 的时间压缩、训练视频质量、噪声初始化和条件信号同样会影响一致性。工程上可以固定输入和噪声，关闭时序分支或打乱帧序；如果输出几乎不变，通常说明时序路径没有被模型有效利用。
…（答案因过长被截断）

> ⚠️ 答案较长（2443 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/02_AI视频生成核心架构.md

## 2. StyleGAN1的核心原理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2421 字

StyleGAN1 是系列的开山之作，首次提出了**基于风格向量** $w$ **空间和分层AdaIN调制的生成器架构**，彻底重构了传统GAN的生成器设计。新架构为GAN带来了编辑能力，解决了传统 GAN 生成器的黑盒特性、隐空间纠缠、分层可控性缺失、随机细节与高层语义无法解耦的问题。

**【StyleGAN1的整体架构】**

StyleGAN1的生成器分为**映射网络（Mapping Network）**、**合成网络（Synthesis Network）**两大核心模块，辅以**显式噪声输入**、**AdaIN(自适应实例归一化)风格调制** 和 **混合正则化（Mixing Regularization）** 三大关键机制，整体结构如下：

```Plaintext

输入z(512维高斯) → 映射网络(8层MLP) → 中间隐向量w(512维)
                                 ↓
                         仿射变换(A模块) → 风格向量y
                                 ↓
常量输入(4×4×512) → 合成网络(18层卷积) → 生成图像(1024×1024)
                                 ↑
                        逐层高斯噪声输入(B模块)

```

映射网络 $f: z → w$ 包含8层全连接MLP，输入输出均为512维，将服从标准高斯分布的输入隐向量 $z$ 映射到中间隐空间 $w$ 。
**为什么使用** $w$ **空间，而不是原始** $z$ **空间呢 ？**
经典GAN的输入 $z$ 直接从高斯分布采样，存在严重的 **特征纠缠** 。StyleGAN1论文中通过实验证明：
$z$ 空间是**纠缠的**：单个维度的变化会同时影响多个语义属性
$w$ 空间是**部分解耦的**：不同维度的变化更倾向于对应独立的语义属性

- 映射网络能够一定程度上"拉直"隐空间，将扭曲的高斯分布 $z$ ，映射为更均匀、更线性的 $w$ 分布

合成网络 $g$ 摒弃了传统GAN将 $z$ 直接输入的设计，**从一个固定的4×4×512可学习常量张量开始生成**，完全通过风格向量控制（编辑精度的核心）生成过程。合成网络 $g$ 共18层卷积，每一层都接收独立的风格向量 $w_i$ ，通过AdaIN注入风格信息。对应从4×4到1024×1024的9个分辨率，每个分辨率包含2层卷积；每层的核心执行模块为：`3×3卷积 → 显式噪声注入 → AdaIN风格调制 → 非线性激活`，低分辨率层后接2倍上采样。
其中**AdaIN风格调制** 的具体公式如下：

```LaTeX

AdaIN\left( x_{i},y\right) =y_{s,i} \frac {x_{i}-\mu (x_{i})}{\sigma (x_{i})}+y_{b,i}

```

其中 $x_i$ 是卷积输出的第 $i$ 个特征图， $y=(y_s, y_b)$ 是风格向量，由 $w$ 通过仿射变换得到：
$y_i = A_i \cdot w + b_i$ 。
接着将 $y_i$ 按通道维度拆分为两部分，即得到该层的风格参数：

```LaTeX

y_i = \begin{bmatrix} y_{s,i} \\ y_{b,i} \end{bmatrix}

```

总的来说，先对每个特征图做实例归一化，消除原有特征的统计信息；再用风格向量的缩放 $y_s$ 和偏置 $y_b$ 重新调制特征，实现风格对图像特征的控制。
![该图片显示无法导入的提示，内容为“无法导入该图片，请从原文档中保存原图后重新上传”，出现在介绍StyleGAN1核心原理的文档中，该部分内容此前围绕风格参数拆分、特征调制的风格控制展开，后续还提及显式噪声输入的设计，这张图片所处位置的上下文内容与StyleGAN的特征处理、噪声设计相关。](images/Q2qgbYuGQo29ACx3U0qc1Yicn1c.webp)
**显式噪声输入** 同样是StyleGAN精妙的设计之一，为合成网络的每一层都注入独立的单通道高斯噪声，通过可学习的通道级缩放因子，加到卷积输出的特征图上。

```LaTeX

x_i' = x_i + \sigma_i \odot n_i

```

其中：
…（答案因过长被截断）

> ⚠️ 答案较长（2421 字），此处截断，完整原文见 AIGC-Interview-Book/AIGC图像创作&AI绘画基础/06_GAN系列模型基础.md

## 3. 为什么需要标识符保留

> 被问 **1** 次｜来源：zero2Agent｜答案 2412 字

```Plaintext

// 不保留标识符的压缩结果：
"之前分析了认证模块，发现了几个安全问题。"
→ Agent 无法继续工作（哪个文件？哪个函数？哪一行？）
// 保留标识符的压缩结果：
"分析了 src/auth/login.ts:42-78 的 validateToken() 函数，
发现 JWT 验证缺少 exp 字段检查（第 56 行）。"
→ Agent 可以直接定位并继续操作

```

Compaction 还支持**双模式**：

- **自动模式**：token 使用率超过阈值时自动触发
- **手动模式**：用户显式请求（如 Claude Code 的 `/compact` 命令）

压缩前会执行 **auto-flush**——把关键信息写入 MEMORY.md，确保压缩不会导致知识丢失。

---

##### 记忆后端：可插拔存储

OpenClaw 支持多种记忆后端：

| 后端 | 适用场景 | 特点 |
|-|-|-|
| **SQLite**（默认） | 个人使用、本地部署 | 零配置、单文件、够用 |
| **LanceDB** | 需要向量检索 | 嵌入式向量库，无服务 |
| **Honcho** | 多用户、大规模 | 专为 AI Agent 设计的记忆服务 |
| **GBrain** | 生产级、企业级 | Postgres + pgvector，功能最全 |

---

##### 第三层：Session 管理

```TypeScript

// src/sessions/index.ts
export interface Session
  id: string                    // 唯一标识
  createdAt: Date
  lastActiveAt: Date
  transcript: TranscriptEvent[] // 完整事件记录
  config: SessionConfig         // 模型、级别等覆盖配置
}

```

Session 管理解决的问题：

- **多用户隔离**：不同用户的会话互不干扰
- **断点续传**：`agentLoopContinue()` 从 transcript 恢复
- **审计追踪**：所有交互都有记录

---

##### GBrain：外部记忆宿主（高级）

[GBrain](https://github.com/garrytan/gbrain) 是 OpenClaw 的生产级外部记忆系统，解决 MEMORY.md 无法处理的大规模记忆场景：

**架构**

```Plaintext

Postgres + pgvector
    ├── 混合检索（向量 + BM25 + RRF 融合）
    ├── Compiled Truth 页（当前理解，可被更新）
    ├── Timeline 条目（追加式证据链，不可变）
    └── 知识图谱（实体引用 + 类型化链接）

```

**Compiled Truth + Timeline 模式**

传统做法：每次新信息来了就追加一条记忆。问题：记忆越来越多，检索越来越难。
GBrain 的做法：

```Plaintext

Page: "用户的技术栈偏好"
├── Compiled Truth: "偏好 TypeScript + pnpm，讨厌 Python 类型系统"
└── Timeline:
    ├── 2025-03-01: 用户说 "我主要写 TypeScript"
    ├── 2025-03-15: 用户说 "Python 的类型注解太弱了"
    └── 2025-04-02: 用户在项目中使用了 pnpm workspace

```

Compiled Truth 是 Agent 直接使用的结论；Timeline 是支撑这个结论的原始证据。当新信息到来时，更新 Compiled Truth。

**Dream Cycle（夜间合成）**

GBrain 运行定时任务进行知识整理：

- 合并相似主题的 Pages
- 检测过时信息并标记
- 从 Timeline 中提取新的 Compiled Truth
- 丰富知识图谱的链接关系

…（答案因过长被截断）

> ⚠️ 答案较长（2412 字），此处截断，完整原文见 zero2Agent/learn-openclaw/05-memory/index.md

## 4. 面试追问：用户发来一个请求后，Agent 从接收请求到完成任务，整体经过哪些步骤

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2404 字

典型链路是：入口认证与去重 → 解析用户目标 → 绑定会话及任务 → 加载状态、记忆与必要知识 → 构建工具清单和上下文 → 模型提出答案或行动 → 策略校验 → 执行工具 → 回填结果 → 检查完成条件。缺字段就澄清，需确认就暂停，达到预算或不可恢复错误就明确结束。

长任务要以事件记录 `tool_started、tool_finished、confirmation_required、run_completed` 等变化。客户端断开与后台任务取消是不同事件；恢复时查询任务真实状态，不能因为前端断线就再次提交同一写操作。

会话可采用单写入者或版本化并发控制。状态快照保存计划、工具结果引用、待确认信息和预算，日志提供回放证据；外部写操作另存幂等键和结果。最终返回成功、部分完成或失败及相应证据，不能把“模型停止生成”当作业务完成。

权限请求需要独立 ID、有效期、取消状态与审计，重连后仍能定位原请求。长工具输出压成可取回摘要，后台任务按结束或状态变化通知。心跳异常先触发状态核查，再按明确的超时协议处理孤儿任务；暂时没有新输出不能直接证明任务已经停止。

---

##### 高频速记

1. 编码 Agent 是能读仓库、改文件、跑命令、验证结果的软件工程执行器。
2. 工具系统必须包含 Schema、权限、执行、进度、错误和审计。
3. Bash 和写文件工具必须强权限控制。
4. 项目记忆文件让 Agent 理解仓库规则和构建测试方式。
5. 上下文压缩要保留目标、进度、变更、失败尝试和下一步。
6. 子 Agent 适合并行探索和独立模块任务，不适合抢同一文件。
7. Skills 是按需加载的方法论和资源包，工具是可执行动作。
8. IDE Bridge 提供选区、诊断、diff 和可视化交互。
9. 远程 Agent 要处理 session、权限回调、interrupt、resume 和 reconnect。
10. 企业编码 Agent 应从只读、建议、受控写入逐步上线。
11. AgentOS 要统一入口、Gateway、Session、Runtime、Context Engine、工具、安全和后台任务。
12. Gateway 是控制平面，负责连接、路由、事件流、认证、状态和断线恢复。
13. Provider、Model、Runtime、Channel 要解耦，避免把模型供应商和产品入口绑死。
14. 多通道 Agent 的核心风险是 session 串线，私聊、群聊、Webhook、Cron 必须明确隔离。
15. Sandbox 控制执行环境，Tool Policy 控制工具授权，Elevated 控制临时提权，三者不能混用。
16. Context Engine 管理 ingest、assemble、compact、after-turn，是比简单 RAG 更完整的上下文生命周期系统。
17. Hooks 解决生命周期扩展，Cron/Webhook 解决外部触发，Background Task 解决异步状态追踪。

##### 参考资料

- Anthropic, [**Claude Code Documentation**](https://docs.anthropic.com/en/docs/claude-code/overview).
- agentsmd, [**AGENTS.md: A Simple Open Format for Guiding Coding Agents**](https://github.com/agentsmd/agents.md).
- OpenAI, [**Codex Documentation**](https://developers.openai.com/codex/).
- Jimenez et al., [**SWE-bench: Can Language Models Resolve Real-World GitHub Issues?**](https://www.swebench.com/), 2024.

…（答案因过长被截断）

> ⚠️ 答案较长（2404 字），此处截断，完整原文见 AIGC-Interview-Book/AI Agent基础/02_编码Agent与AgentOS工程高频考点.md

## 5. 如何做 Token 预算分配才不容易翻车

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 2350 字

**A：**建议顺序：**system 指令 > 安全/策略 > 工具定义（若必须）> 高优先级记忆（用户偏好/任务状态）> 近期对话 > 其他**。并预留 **10%～20%** 给模型输出与格式冗余。对长工具返回要**压缩、引用 ID、存外部**而不是全文塞入。
**追问应对：**若问「工具 schema 特别长怎么办？」——答：**工具分层**（核心工具常驻 + 动态加载）、**摘要版 schema**、或 **工具路由** 先选子集再展开。

---

**2.4 代码示例（Python）**

下面示例展示：**会话缓冲 + 滑动窗口 + tiktoken 计数**（示意）。

```Python

from dataclasses import dataclass
from typing import List, Dict, Literal
import tiktoken
Role = Literal["system", "user", "assistant"]
@dataclass
class ChatMessage:
    role: Role
    content: str
class WindowedConversationMemory:
    """滑动窗口 + Token 预算（示意）。"""
    def __init__(self, model: str = "gpt-4o", max_tokens: int = 3000, window_messages: int = 20):
        self.max_tokens = max_tokens
        self.window_messages = window_messages
        # 不同模型请换对应 encoding
        self.enc = tiktoken.encoding_for_model(model)
        self.messages: List[ChatMessage] =
    def add(self, role: Role, content: str) -> None:
        self.messages.append(ChatMessage(role=role, content=content))
        # 先限制消息条数
        if len(self.messages) > self.window_messages:
            self.messages = self.messages[-self.window_messages :]
        # 再按 token 预算从尾部往前保留
        self._shrink_to_budget()
    def _count_tokens(self, messages: List[ChatMessage]) -> int:
        text = "\n".join(f"{m.role}: {m.content}" for m in messages)
        return len(self.enc.encode(text))
    def _shrink_to_budget(self) -> None:
        while self.messages and self._count_tokens(self.messages) > self.max_tokens:
            # 简单策略：丢弃最早一条（生产可改为优先丢 tool 大 payload）
            self.messages.pop(0)
    def as_openai_messages(self) -> List[Dict[str, str]]:
        return [{"role": m.role, "content": m.content} for m in self.messages]

# 使用示例

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（2350 字），此处截断，完整原文见 ai-agent-interview-guide/docs/01-面试八股文/05-记忆系统.md

## 6. 为什么还要乘 WO

> 被问 **1** 次｜来源：llm-master｜答案 2263 字

Concat 之后，8 维向量的前 4 维来自 Head 0，后 4 维来自 Head 1。它们各自是独立计算的，彼此之间还没有"交流"过。

$W_O$ 做的事，就是让不同头的信息能够**互相混合**，产生一个统一的表示，传给后续的 FFN 子层。

##### 完整代码：把五步打包成一个函数

```Python

import numpy as np
def multi_head_attention(X, W_Q, W_K, W_V, W_O, h):
    """
    Multi-Head Attention 完整实现
    参数:
        X:    输入矩阵, shape (L, d_model)
        W_Q, W_K, W_V: 线性投影矩阵, shape (d_model, d_model)
        W_O:  输出投影矩阵, shape (d_model, d_model)
        h:    注意力头数
    返回:
        output: shape (L, d_model)
    """
    L, d_model = X.shape
    d_k = d_model // h
    # ① 线性映射
    Q = X @ W_Q
    K = X @ W_K
    V = X @ W_V
    print(f"[①线性映射] Q/K/V: {Q.shape}")
    # ② 拆分成 h 个头: (L, d_model) → (h, L, d_k)
    def split_heads(M):
        return M.reshape(L, h, d_k).transpose(1, 0, 2)
    Q_h = split_heads(Q)
    K_h = split_heads(K)
    V_h = split_heads(V)
    print(f"[②Head拆分] Q_h/K_h/V_h: {Q_h.shape}")
    # ③ 每个头独立计算 Attention
    def softmax(x):
        e = np.exp(x - np.max(x, axis=-1, keepdims=True))
        return e / e.sum(axis=-1, keepdims=True)
    head_outs =
    for i in range(h):
        scores = Q_h[i] @ K_h[i].T / np.sqrt(d_k)
        attn = softmax(scores) @ V_h[i]
        head_outs.append(attn)
    print(f"[③并行Attention] 每个head输出: {head_outs[0].shape}")
    # ④ Concat 拼接: (h, L, d_k) → (L, d_model)
    concat = np.stack(head_outs, axis=0).transpose(1, 0, 2).reshape(L, d_model)
    print(f"[④Concat拼接] 拼接后: {concat.shape}")
    # ⑤ 输出投影
    output = concat @ W_O
    print(f"[⑤输出投影] 最终输出: {output.shape}")
    return output

# ——— 运行测试 ———

if __name__ == "__main__":
    np.random.seed(42)
    L, d_model, h = 7, 8, 2
    X   = np.random.randn(L, d_model)
    W_Q = np.random.randn(d_model, d_model)
    W_K = np.random.randn(d_model, d_model)

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（2263 字），此处截断，完整原文见 llm-master/docs/llm/transformer/mha_code.md

## 7. 如何检查整段保持能力

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2256 字

排查时先分开看：第1帧是否真的按输入写入；第1帧与第2帧是否连续；主体相似度和背景结构随时间如何变化；提高图像 guidance 后，保持度与运动幅度是否此消彼长。只检查首帧重建误差，无法证明模型具备整段 I2V 保持能力。

> **面试速答**：首帧可通过对齐 latent 直接锚定，任意参考图更多通过视觉 token 或多尺度特征提供外观条件。锁住第1帧像素并不难，难的是让身份和结构在运动、遮挡与新内容生成中持续保持，同时不过度压制运动。

参考资料：[Stable Video Diffusion](https://arxiv.org/abs/2311.15127)、[I2VGen-XL](https://arxiv.org/abs/2311.04145)

# 4.3.4 闭源前沿模型路线：Sora、Veo 与 Movie Gen

> 本节关注闭源前沿模型。由于完整训练细节并未开源，分析时不应过度推断实现细节，而应基于官方明确披露的表示方式、主干范式、条件接口、音视频能力和系统边界进行判断。

## 4.3.4.1 面试问题：Sora 如何通过 spacetime patches 和 Diffusion Transformer 统一建模图像与视频？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

Sora 用一条统一链路处理图像和视频：视觉压缩网络先把输入编码到低维时空 latent，再将 latent 切成 spacetime patches，交给 Diffusion Transformer 做条件去噪。图像可以视为时间长度为 1 的视频，因此也能进入这套表示。

**统一的是视觉 token 接口**

```Plaintext

图像 / 视频 -> 时空压缩 latent -> spacetime patches -> Diffusion Transformer -> latent -> 解码视频

```

若压缩后的 latent 尺寸为 $T'\times H'\times W'$，patch 尺寸为 $p_t\times p_h\times p_w$，token 数近似为：

```LaTeX

N \approx \frac{T'}{p_t}\frac{H'}{p_h}\frac{W'}{p_w}

```

**Patch 粒度决定信息与成本**

两部分解决的问题不同：spacetime patches 把不同视觉数据转成统一 token，并决定计算粒度；DiT 负责在带噪 token 与文本等条件之间建立时空依赖，预测干净 token。patch 越细，细节和快速运动保留得越充分，但序列更长；patch 越粗，计算量下降，压缩损失也更明显。

**统一表示不等于任务自动统一**

统一 token 接口还便于复用生成主干。I2V、视频延展和插值都可以抽象为部分 token 已知或受到约束，其余 token 待生成；但它们仍需要各自的条件编码、训练样本和采样策略，不能因为主干相同就视为同一个任务。

**公开资料没有披露具体加速实现**

这条路线的主要代价是长序列计算。时长或分辨率增加会推高 token 数，注意力、显存和通信成本随之上升。OpenAI 没有公开 Sora 的具体并行和注意力优化，因此不能从 DiT 架构继续推断其稀疏化实现。

> **面试速答**：Sora 先把图像和视频压缩并切成统一的 spacetime patch token，再由 DiT 完成条件去噪。patch 统一了表示和计算接口，DiT 负责时空建模；代价是 token 数随时长和分辨率快速增长。

…（答案因过长被截断）

> ⚠️ 答案较长（2256 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/03_视频生成与编辑技术路线.md

## 8. 三条主线对比

> 被问 **1** 次｜来源：AgentGuide｜答案 2236 字

- **方向一：长程任务 + Harness 工程**，门槛相对较低，最快形成可复现结果。
- **方向二：自进化 / Fully Self-Training**，潜力最高，但首先受制于可靠评估。
- **方向三：Agentic RL + 可扩展奖励/验证器**，后训练杠杆最大，环境与奖励可信度是关键。

---

##### 方向一：长程任务 + Harness 工程

**一句话定位**：智能上界现在由 `模型 × Harness` 的乘积决定，而 Harness 这一侧的边际收益远未榨干、门槛远低于预训练。
$\mathrm{Agent} = \mathrm{Model} \times \mathrm{Harness}$
**总纲文献**（这三篇读完就有全局坐标系）：

- **《Towards Long-Horizon Agents: A Survey》**（人大 GAIR 牵头，联合北大/清华/中山/港科大/NUS，149 页，2026-07）。核心框架：**外化的 Harness Engineering ↔ 内化的 Model Optimization 双线协同进化**；提出 H1–H3 任务难度层级与 C1–C3 能力层级；测得任务跨度每 4–7 个月翻倍。六个视角：Foundation / Evolution / Harness / Optimization / Application / Frontier。主页 `long-horizon-agents.github.io`。
- **《From Question Answering to Task Completion: A Survey on Agent System and Harness Design》**（2606.20683）
- **《The Last Harness You'll Ever Build》**（2604.21003）：给出了 harness 的规范定义（系统提示 / 工具与技能 / 打包基础设施 / 编排逻辑），以及 `Agent = Model + Harness` 的形式化。
- 配套 repo：`RUC-NLPIR/Awesome-Long-Horizon-Agents`（路线图持续更新）

**1.1 任务状态外置（Task-State Externalization）—— 目前最"干净"的可发论文切口**
**问题**：现有 harness 把"任务执行 / 任务状态 / 完成度自评"全都塞在同一个不断增长的上下文里。结果是状态难追踪，而且**错误的自我评估会传播进后续决策**——agent 认为自己做完了某一步，后面所有推理都基于这个错误前提。
**代表工作**：

- **LongHorizon-Harness**（2608.01964，2026-08-03）：把长程执行**重新形式化为任务状态管理问题**，把任务状态显式维护在执行上下文之外，且只用与执行过程独立的事实来更新它。这是今年这个切口最完整的一篇。
- **IterResearch**（2511.07327）：马尔可夫式状态重构，用交互扩展替代上下文堆积。
- **A Task-State Representation for Long-Horizon Mobile GUI Agents**（2026）：同样思路迁移到移动 GUI。

**具体切口**：

1. 状态 schema 设计：什么该进状态、什么该留在上下文、什么该 offload 到磁盘。目前没有共识，做一个系统性 ablation 就是贡献。
2. **状态更新的"事实独立性"**：如何保证写进状态的只有可验证事实，而不是 agent 的自我评价？这里可以接可执行 verifier。
3. 状态与 compaction 的交互：compaction 时状态怎么保留（见 1.3）。

**验证**：LHTB（Long-Horizon-Terminal-Bench）、SWE-EVO、OSWorld 2.0、RoadmapBench。指标除最终分外，必须报**早停率、循环次数、错误状态传播长度**。
…（答案因过长被截断）

> ⚠️ 答案较长（2236 字），此处截断，完整原文见 AgentGuide/docs/06-research-frontiers/01-ai-research-directions-expanded.md

## 9. 您好，请问面向2020届cv岗暑期实习的招聘信息可以去哪里关注呢？或者您这边后续会总结和分享么？谢谢您

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2206 字

答：这个问题非常好，暑期实习的招牌信息如何获取，我给出几个途径，希望可以帮助到大家
【0】牛客网求职专栏：[求职_内推_百度阿里腾讯网易谷歌小米笔试面试分享_牛客网_牛客网](https://www.nowcoder.com/recommend)。首先牛客网是IT类校招必上的网站，这个求职专栏的好处是告诉你有哪些公司开始招人，给你一种提示/提醒。我当初实习和校招的时候，没有注意到这个专栏，很可惜。这个专栏很全很及时，我估计排在前面的公司都是花了钱给牛客网的，但没有关系，整个页面有很多公司。

【1】牛客网讨论区：[讨论区_百度阿里腾讯网易京东谷歌小米笔试面试分享_牛客网](https://www.nowcoder.com/discuss)。我这边可以提供的内推资源是有限的，那么怎么尽可能得到内推的资源呢？牛客网讨论区是最好的方式，不一定是最有效的内推，但是范围最广的。因为每个公司都会有在职员工会在这个讨论区里上传内推资源（有的公司内推成功是有奖励的），所以建议大家多看看这个讨论区，而且到后面会有很多面经。

【2】求职公众号。我们关注公众号，只是为了获取信息。我推荐几个我常关注的公众号吧，里面很多招聘信息发布的很及时，而且很多都跟各大公司有合作。比如：OfferShow、招聘信息汇总、逆行求职和互联镖局。注意除了OfferShow之外，其它公众号都有一种特别的套路，比如给你内推机会，但需要你转发到朋友圈或者200人以上的微信群。

【3】官方公众号/官方招聘网站。这个是主动获取招聘信息的方式。大多数公司，都有自己的招聘公众号，比如小米招聘等。你关注了公众号，然后置顶，这样就可以看到定向公司的招聘信息。另外，官方招聘网站也很好，而且大多数简历都是在官网上投递了。你百度关键字：阿里巴巴+校招，就能进入官网了。比如：阿里巴巴校招，这时候通常置顶的链接就是官方的校园招聘网站。

**8.72 学长，我没有竞赛经历，想在暑期的校招前参加kaggle竞赛，丰富简历内容，实在有点虚。 学习了近一年，我之前的研究方向是image caption类的，主要用过pytorch和LSTM, 请问能分享下如何学习，备战竞赛吗，比如分享下你的第一次比赛从0到比赛结束的经历，花的时间，以及我应该选择图像类的还是机器学习类的比较快获得名次？**

答：1.关于如何备战竞赛，其实今天CVer就分享了一个大佬写的计算机视觉方向的Kaggle备忘录：[6 次 Kaggle 计算机视觉类比赛赛后感](https://mp.weixin.qq.com/s/XPD6S2MfSA_Y40VKsIUk3Q)。包括里面有很多超链接，你也可以都看一下，会有很大的收获。

2.之前在秋招攻略里，我写了一个公司：刷题+背题+项目+实习(可选)+竞赛(可选)+顶会/顶刊(可选)。其实我校招的时候，是没有竞赛的，我的状态是：刷题+背题+项目+实习。后面抱学长大腿，拿了国内一个比赛的第一名。但这个比赛没有写到我简历里，所以这里说一下，竞赛是加分项，没有也可以，有当然最好。

3.我个人觉得现在图像类的比赛蛮多的，之前分享了几个DataFountain上的竞赛，你可以看一下：[100万奖金：六大热门赛题（含目标检测、场景文字识别和医学影像分析等方向）](https://mp.weixin.qq.com/s/fC0uwq3C3G4drG0XI7G71w)。最近还有很多CVPR 2019 Workshop，还有很多计算机视觉方向的竞赛，比如：ICDAR 2019。纯机器学习方面，我个人不太了解了。我建议是视自己擅长的方向去选择。

**8.73 师兄你好，我今年研二，现在很多企业都开始招实习生了，而我就卡在这简历第一关了。因为我本科是其他专业的，基础比较薄弱，研一也主要是上课，所以对机器学习以及深度学习的理解也十分有限，同时没有什么可以拿出来的项目，比赛也没有弄，感觉自己平平无奇，简历什么都没法写。老板对我的态度也是能毕业就行的那种，所以我还是希望能通过实习增强一下自己的实力。不知道我这种情况，简历该怎么写呢？**

答：情况：
1.本科非相关专业
2.没有实战项目
3.没有比赛经历
4.简历没法写
…（答案因过长被截断）

> ⚠️ 答案较长（2206 字），此处截断，完整原文见 AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md

## 10. 工程上如何确认时间模块生效

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2178 字

出现运动很弱、身份漂移或跨帧闪烁时，先在验证样本上关闭时间模块，或打乱带噪 latent 的帧序，观察模型预测是否明显变化；再检查时间层的梯度、输出幅度和训练数据中的运动分布。预测几乎不变，通常说明时间路径没有被有效利用，继续堆训练步数未必能解决问题。

> **面试速答**：U-Net 通过多尺度编码、解码和跳跃连接同时处理整体结构与局部细节。扩展到视频后，必须让中间特征跨帧交互；可以在图像 U-Net 中插入时间模块，也可以直接构建时空 U-Net，取舍点是预训练复用、时间建模范围和计算成本。

## 4.2.4.2 面试问题：视频 DiT 如何处理时空 latent？为什么更适合规模化？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

视频 DiT 先把 Video VAE 输出的时空 latent 切成 3D patch，再投影为 token。时间步、文本等条件通过 AdaLN、Cross-Attention 或联合 token 序列进入 Transformer blocks；输出头把每个 token 映射为对应 patch 的噪声、干净 latent 或 velocity，最后还原成原时空网格。数据流见图2-5。
![该图片标注内容为“无法导入该图片，请从原文档中保存原图后重新上传”，对应文档中关于视频DiT处理时空latent相关内容的图示位置，原文图注为“图2-5视频DiT的时空token化、条件注入与输出还原流程”，该图示本应展示视频DiT处理时空相关的技术流程内容，实际因无法导入仅显示提示信息。](images/MrIfb295vozmK6x1nObcHzNxncf.webp)
图2-5 视频 DiT 的时空 token 化、条件注入与输出还原流程

**规模化优势来自规则化 block**

规则、重复的 block 使 DiT 可以通过深度、宽度和 token 数较直接地增加计算量，也便于采用 Transformer 已有的并行与算子优化。原始 DiT 工作验证的是图像 latent diffusion 中质量随计算量扩展的经验规律；把这一结论迁移到视频时，还要处理更长的 token 序列，不能直接推出“同等算力下视频 DiT 一定更好”。

**视频侧的瓶颈是 token 预算**

视频长度或分辨率增加后，token 数会快速增长，全时空 attention 的计算和显存可能成为主瓶颈。实际模型往往采用空间与时间分解、局部窗口或稀疏 attention。具体注意力方案与位置编码属于 4.2.5，本题只需抓住一条主线：patch 大小决定 token 预算，attention pattern 决定 token 之间如何交换信息。

**实现先检查 patchify 与 unpatchify**

实现中最先核对 patchify 与 unpatchify 是否严格互逆，包括维度顺序、时间 patch、padding 和位置索引。这里一旦写错，常见现象是帧顺序异常、周期性块状伪影，或者改变帧数后质量突然下降，这些问题无法靠增加训练步数可靠修复。

“Video Transformer”是更宽泛的名称，也可能指自回归或掩码预测模型。本节所说的视频 DiT，特指在视频时空 token 上预测扩散或流模型训练目标的 Transformer 主干。

> **面试速答**：视频 DiT 把时空 latent 切成 3D patch token，经 Transformer 预测每个 patch 的去噪量或速度场，再还原为视频 latent 网格。规则化 block 便于扩大深度、宽度和 token 数，但视频 token 很长，规模化收益要和 attention 成本、数据量及训练算力一起判断。

## 4.2.4.3 面试问题：U-Net 与视频 DiT 应如何选择？Transformer 一定更优吗？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

…（答案因过长被截断）

> ⚠️ 答案较长（2178 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/02_AI视频生成核心架构.md

## 11. GAN的技术原理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2137 字

接下来，我们开始进行GAN本质原理的详细推导，在此之前，我们先定义一下相关符号和公式，如下表所示：

| 符号 | 定义 |
|-|-|
| $p_{data}(x)$ | 真实数据的概率分布，是生成器需要拟合的目标分布 |
| $p_z(z)$ | 生成器输入的噪声分布（通常为均匀分布/高斯分布） |
| $G(z;\theta_g)$ | 生成器网络，可训练参数为 $\theta_g$ ，将噪声 $z$ 从隐空间映射到数据空间，生成样本为 $x=G(z)$ |
| $p_g(x)$ | 生成器生成样本的概率分布，由 $G(z)$ 与 $p_z(z)$ 隐式定义 |
| $D(x;\theta_d)$ | 判别器网络，可训练参数为 $\theta_d$ ，输入样本 $x$ ，输出0或1的标量。1代表 $x$ 来自真实数据，0代表 $x$ 是生成样本 |

**极小极大目标函数**

GAN的训练过程被构造成一个零和极小极大博弈，目标函数定义为：

```LaTeX

\min_{G} \max_{D} V(D,G)=\mathbb{E}_{x\sim p_{data}(x)}[\log D(x)]+\mathbb{E}_{z\sim p_{z}(z)}[\log (1-D(G(z)))]

```

- 对判别器D：目标是**最大化**$V(D,G)$。对于真实样本 $x\sim p_{data}$ ，希望 $D(x)$ 尽可能接近1， $\log D(x)$ 尽可能大（趋近0）；对于生成样本 $G(z)$ ，希望 $D(G(z))$ 尽可能接近0， $\log(1-D(G(z)))$ 尽可能大（趋近0）。
- 对生成器G：目标是**最小化**$V(D,G)$，即最大化判别器的错误率，希望 $D(G(z))$ 尽可能接近1，让 $\log(1-D(G(z)))$ 尽可能小（趋近 $-\infty$ ）。

**工程优化：目标函数修正**

原始目标函数在训练早期存在严重的梯度消失问题：训练初期生成器 $G$ 性能很差，判别器 $D$ 能以高置信度区分生成样本，此时 $D(G(z))\approx0$ ， $\log(1-D(G(z)))$ 的梯度趋近于0，导致生成器在训练一开始便无法获得有效梯度。

因此工程上可以对生成器的目标函数进行修正，将 $G$ 的优化目标从**最小化**$\log(1-D(G(z)))$ 替换为**最大化**$\log D(G(z))$ 。该修正能在训练早期为生成器提供更强的梯度信号，大幅缓解梯度消失问题。

## 面试问题：GAN的训练流程是什么样的？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

GAN采用**交替优化**的训练策略：先固定生成器G，优化判别器D；再固定判别器D，优化生成器G，循环迭代直至收敛。完整训练流程如下图所示：
![这张图片是文档中用于说明GAN完整训练流程的示意图，然而当前图片无法正常导入，显示提示文字“无法导入该图片，请从原文档中保存原图后重新上传”。结合上下文可知，这张图本应配合GAN训练流程的相关步骤说明呈现，流程内容包含从噪声先验采样噪声样本、从训练数据分布采样训练数据，以及对判别器参数执行随机梯度上升更新等环节。](images/GP6UbEktAoKJwnxButWcq5YvnUd.webp)

> 超参数：迭代更新步数 $k$ （原文实验取 $k=1$ ，每训练1次判别器D，再同步训练1次生成器G）
> **1. 训练迭代次数：**
> **1. 循环** $k$ **次，优化判别器D：**

- 从噪声先验 $p_z(z)$ 中采样 $m$ 个噪声样本 $\{z^{(1)}, ..., z^{(m)}\}$
- 从训练数据分布 $p_{data}(x)$ 中采样 $m$ 个训练数据 $\{x^{(1)}, ..., x^{(m)}\}$
- 对判别器D的参数 $\theta_d$ 执行随机梯度上升更新：

> …（代码块因答案过长被截断）
> ⚠️ 答案较长（2137 字），此处截断，完整原文见 AIGC-Interview-Book/AIGC图像创作&AI绘画基础/06_GAN系列模型基础.md

## 12. 三类任务分别解决什么问题

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2095 字

- **视频生成**从文本、图像、音频或视频前缀等条件出发合成新视频，输出的主要内容原本并不存在。评价重点包括条件遵循、单帧质量、运动和时序稳定性。
- **视频编辑**以完整源视频为已知内容，按照指令修改指定对象、区域或时间段，同时尽量保持未授权修改的部分。它同时受到“改对”和“保留住”两类约束。
- **视频理解**以视频为主要输入，输出标签、文本、时间区间、对象轨迹或判断结果。它的目标是提取和推理视频中的语义与时序关系，不以合成新视频为必要条件。

**容易混淆的边界**

I2V 通常仍属于生成，因为输入图像只提供外观或起始状态，模型需要合成后续动态内容。V2V 只是输入接口名称：若任务要求围绕完整源视频定向修改并保持其余内容，更接近编辑；若源视频只作为宽松参考，输出可以整体重写，则更接近条件生成。同一个 backbone 也可能同时支持三类任务，任务边界不由架构是否共享决定。

> **面试速答**：生成是在条件约束下合成新视频；编辑以完整源视频为基础，修改指定内容并保持其余部分；理解则从视频中输出语义、位置、时间或判断。I2V、V2V 只描述输入接口，最终分类还要看源内容是否需要被精确保留，以及输出目标是什么。

参考资料：[Video Diffusion Models](https://arxiv.org/abs/2204.03458)、[TokenFlow](https://arxiv.org/abs/2307.10373)、[ViViT](https://arxiv.org/abs/2103.15691)

## 4.1.3.2 面试问题：视频编辑相对图像编辑新增了哪些约束？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

视频编辑在单帧修改之外，还要处理**随时间变化的编辑作用域、源视频保持和跨帧连续性**。

**编辑作用域会随运动变化**

图像编辑中的 mask 是固定二维区域，视频中的对象会移动、形变、被遮挡后再次出现。编辑区域必须沿时间传播，并在遮挡关系变化时重新判断可见区域。简单复制同一个 mask，常会留下漏改、边缘抖动或误伤背景。

**修改正确与源视频保持要同时满足**

目标区域既要符合编辑指令，非编辑区域又要维持原有身份、纹理、动作、光照和镜头运动。约束过弱会出现漏改或编辑结果不稳定；约束过强则可能压制合理变化，使结果僵硬，甚至把源视频压缩伪影一并锁住。

**先查重建，再查编辑传播**

工程排查通常先做无编辑或空指令重建，确认源视频能否稳定恢复；再检查动态 mask、对象轨迹和遮挡位置；最后比较编辑区是否生效、非编辑区是否发生非预期变化，以及播放时是否出现闪烁和漂移。若基础重建已经不稳定，直接调大编辑条件通常解决不了问题。

> **面试速答**：视频编辑新增了动态作用域、跨帧传播和源视频保持约束。编辑区域要随对象运动和遮挡变化，目标内容要改对，未编辑内容还要保持稳定。排查时先测无编辑重建，再看 mask 与轨迹，最后分别检查编辑区生效和非编辑区变化。

参考资料：[TokenFlow](https://arxiv.org/abs/2307.10373)

## 4.1.3.3 面试问题：不同模态条件分别解决什么控制问题？条件越多越好吗？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

不同模态条件提供的信息粒度不同：文本适合表达语义，参考图约束外观，姿态和深度约束空间结构，轨迹和相机参数约束运动，音频提供时间事件。条件数量增加并不自动提高可控性，关键是它们能否对齐并在各自作用范围内生效。

原始模态与信息作用并非一一对应。同一段参考视频既能提供外观，也能提供运动；音频既可能携带语义，也可能提供节奏。按条件实际提供的信息划分，作用边界见表1-2。

**表1-2 多模态条件的信息作用与对齐要求**

| 信息作用 | 主要解决的问题 | 常见输入 | 关键对齐要求 |
|-|-|-|-|
| …（答案因过长被截断） |  |  |  |

> ⚠️ 答案较长（2095 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/01_AI视频基础概念.md

## 13. 这里的“秩”与原矩阵有什么关系

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 2066 字

`B × A` 的秩不超过 `r`，不保证恰好等于 `r`。这个小宽度限制了增量能表达的变化，并不要求原矩阵本身的秩就是 8。
**实际模型更新了多少参数？** 本次清洗版训练使用 `r=8`，启动日志记录：

```Plaintext

trainable params: 5,046,272
all params: 601,096,192
trainable%: 0.8395

```

也就是约 505 万个参数参与更新，占日志统计全部参数的约 0.8395%；分母包含基础模型与新增 Adapter。

教学层的 1.6% 与整模型的 0.8395% 不矛盾：真实模型有多层、不同矩阵尺寸和不同的作用位置。完整启动记录见第 31 章的训练日志 `案例与源码-4-微调/results/keywords-clean/training/train.log`。

**6.4 alpha 与增量缩放**
**alpha 控制新增分支的结果怎样缩放后相加。** 在本课程的标准 LoRA 中，缩放倍数是 `alpha/r`。课程 `rank=8、alpha=16`，所以分支结果先乘以 2，再与原路径结果相加。
先分清两个环节：**学习率控制训练时权重怎样更新，alpha/r 控制计算时分支结果怎样加入。** alpha 不直接改变矩阵尺寸，也不能当作学习率的替代项。

首次保持 `rank=8、alpha=16`。以后改 rank 时，要连同这个比值一起看：只把 rank 改为 16，alpha 仍为 16，比值就从 2 变成 1。需要做配套对照时，再展开下面的例子。
进阶选读：alpha 的数值例子、与 rank 的配套变化及公式
沿用第 6.2 节的教学数字，暂时固定输入与 A、B：原路径输出 `[1, 2]`，新增分支算出 `[0.1, 0.2]`。当 `alpha/r` 为 1，两路相加得到 `[1.1, 2.2]`；保持 rank 不变，将 alpha 加倍，使系数变为 2，分支先乘 2，再相加得到 `[1.2, 2.4]`。**矩阵尺寸没有变，改变的是同一份分支结果加入时的大小。**
这也解释了为什么修改 rank 时需要一起看 alpha：

| 设置 | rank | alpha | alpha/r | 发生了什么 |
|-|-|-|-|-|
| 课程起点 | 8 | 16 | 2 | 当前分支宽度与缩放 |
| 只增加 rank | 16 | 16 | 1 | 分支变宽，缩放系数同时减半 |
| 增加 rank，并维持系数 | 16 | 32 | 2 | 分支变宽，缩放系数仍为 2 |

如果实验要比较“分支宽度变化、相加前的缩放倍数保持一致”，第三行就是一种配套安排。它仍不保证两组梯度、训练过程或输出相同。第二行也可以作为实验，只是结论要承认它同时改变了容量和缩放，不能全部归因于 rank。

本节使用标准 LoRA 的 `alpha/r` 规则，其他变体可能不同。[本次 PEFT 0.18.1 的缩放实现](https://github.com/huggingface/peft/blob/v0.18.1/src/peft/tuners/lora/layer.py)
分支参与计算的方式变化，也会影响随后求出的梯度。比较 alpha 时，应先固定 rank 与作用位置，核对配置中的系数，再比较验证表现。

**选读：把 alpha/r 放回公式中计算**

```Plaintext

权重增量：ΔW = (alpha / r) × B × A
线性层输出：h = W₀ × x + (alpha / r) × B × (A × x)

```

…（答案因过长被截断）

> ⚠️ 答案较长（2066 字），此处截断，完整原文见 ai-agents-from-zero/30-模型训练原理与高效微调.md

## 14. 只做强相关性检索会有什么问题

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 2020 字

**A：**会漏掉**仍然有效但表述不相似**的硬约束；也会过度偏向「像」但错误的片段。需要 **时间**与**重要性**补足。
**追问应对：**若问「三路召回怎么融合？」——答：**RRF（倒数排名融合）**、或统一打分后 **线性加权 / Learning to Rank**，线上 AB 调参。

---

**6.4 代码示例（Python）：三因子打分骨架**

```Python

from dataclasses import dataclass
import math
import time
from typing import List
@dataclass
class Mem:
    id: str
    text: str
    importance: float      # 0~1
    last_access_ts: float  # 上次被访问/发生时间
def norm_minmax(values: List[float]) -> List[float]:
    if not values:
        return
    lo, hi = min(values), max(values)
    if hi - lo < 1e-9:
        return [1.0 for _ in values]
    return [(v - lo) / (hi - lo) for v in values]
def generative_agent_style_scores(
    rel_scores: List[float],
    memories: List[Mem],
    w_rel: float = 0.5,
    w_rec: float = 0.3,
    w_imp: float = 0.2,
    decay_per_hour: float = 0.2,
) -> List[float]:
    """演示：相关性 + 指数近期性 + 重要性 的加权融合。"""
    now = time.time()
    recency_raw =
    for m in memories:
        hours = max(0.0, (now - m.last_access_ts) / 3600.0)
        recency_raw.append(math.exp(-decay_per_hour * hours))
    rel_n = norm_minmax(rel_scores)
    rec_n = norm_minmax(recency_raw)
    imp_n = [m.importance for m in memories]  # 已 0~1
    out =
    for i in range(len(memories)):
        out.append(w_rel * rel_n[i] + w_rec * rec_n[i] + w_imp * imp_n[i])
    return out

```

---

##### 7. 高级记忆框架

**7.1 概念解释**

当对话与工具轨迹变复杂后，会出现「上下文装不下、长期记忆难组织」的问题，业界提出更接近操作系统的记忆架构。

**7.2 原理详解**
**7.2.1 MemGPT / MemOS**

- **MemGPT 核心思想**：把 LLM 上下文当作「**有限 RAM**」，把外部存储当作「**磁盘**」，通过 **分页/换入换出** 与 **事件驱动** 控制信息进出上下文。典型流程包括：当上下文将满时，由**控制逻辑**（可外挂函数）决定把哪些内容**外溢**到外部归档，并在需要时再**加载**回上下文；这与「每次用户提问都做一次相似度检索」的被动 RAG 不同，更强调**对记忆载体的主动管理**。
- **你要能讲清的点**：外溢策略（FIFO、重要性、摘要）、**主上下文 vs 外部上下文** 的边界、以及为何能缓解长对话的 **lost-in-the-middle** 与成本问题。

…（答案因过长被截断）

> ⚠️ 答案较长（2020 字），此处截断，完整原文见 ai-agent-interview-guide/docs/01-面试八股文/05-记忆系统.md

## 15. 如何读条件消融结果

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1990 字

如果目标属性几乎不变，条件可能没有被模型利用；如果无关区域同步大幅变化，条件作用域没有控制好。整体画质分数无法替代这类条件消融。

> **面试速答**：输入接口只解决“条件能不能送进去”；任务能力还取决于条件信息是否被保留、是否在正确范围内生效、训练数据是否提供对应监督，以及替换条件后输出是否按预期响应。

# 4.3.2 从图像扩散到视频扩散：经典技术路线如何演进

> VAE、LDM、DiT、时序建模和条件注入已经在 4.2 中介绍。本节从模型路线角度出发，分析这些模块如何组合成不同的视频生成系统。

## 4.3.2.1 面试问题：分析一条视频生成技术路线时，应该抓住哪些决定性设计？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

分析技术路线时，沿视频在系统中的实际数据流往下看，比记模型名称更可靠：训练视频先被压缩成 latent 或 token；生成时，主干在采样循环中反复预测噪声或速度，外部条件通过特定路径参与每一步预测，最终得到的干净表示再由解码器还原成视频。
这条分析链路如图3-1所示。
![这张图片显示的内容为“无法导入该图片，请从原文档中保存原图后重新上传”，该图片对应的是文档中关于视频生成技术路线核心链路与故障定位的配图，该图片原本应辅助说明视频生成技术的相关设计环节与故障排查内容，但因导入失败无法呈现原图的核心信息，仅保留了提示异常的文字内容。](images/YOFGbafsJoJ3uRxG89ZcpGaFnrd.webp)
图3-1 视频生成技术路线的核心链路与故障定位

**沿四个环节看设计，也沿四个环节查故障**

- **视频表示**：看空间、时间压缩率，以及重建质量。压缩过强会提前丢掉小物体、快速运动和短时事件；压缩过弱则会让 token 数量和显存开销迅速增加。重建视频本身已经模糊或运动断裂时，先检查 Video VAE / tokenizer。
- **时空主干**：看不同帧之间如何交换信息，以及时序感受野能覆盖多长。2D 主干外挂 temporal layer、分解注意力、局部窗口和全时空注意力的主要差别，就在这里。单帧质量正常但动作不连贯时，优先检查时间通路、训练 clip 的长度分布和帧率。
- **条件路径**：看参考图、文本、轨迹或源视频在什么网络层、去噪阶段和时空区域生效。条件没有被遵循，可能是表示丢失、注入太弱，也可能是训练数据没有建立稳定的条件—结果对应关系。
- **训练与推理匹配**：看视频长度、帧率、分辨率和任务分布。训练只见过短 clip 的模型，即使推理接口允许输入更长序列，也可能在长时间范围内出现状态漂移。

> **面试速答**：沿数据流看四件事：视频如何压缩、跨帧依赖在哪里建立、条件在哪里生效、训练分布能否覆盖推理设定。这样既能读懂架构，也能判断故障首先该查哪一层。

## 4.3.2.2 面试问题：图像模型视频化与原生时空建模的核心取舍是什么？

**难度评分：⭐⭐⭐⭐⭐ (5/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

核心取舍是复用成熟的图像先验，还是让视频表示和生成主干更早地在视频数据上联合学习时空分布。
两条路线的主要差异见表3-3。
表3-3 图像模型视频化与原生时空建模的主要取舍

| 比较维度 | 图像模型视频化 | 原生时空建模 |
|-|-|-|
| **初始化与训练** | 复用 T2I 权重，新增或扩展时间结构，再用视频数据训练 | 直接以视频时空分布为主要学习对象，也可以用图像权重初始化 |
| **时序建模** | 时间能力附加在已有图像特征之上 | 空间外观、运动、遮挡和镜头变化在统一目标中学习 |
| …（答案因过长被截断） |  |  |

> ⚠️ 答案较长（1990 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/03_视频生成与编辑技术路线.md

## 16. 与其他教程的差异

> 被问 **1** 次｜来源：AgentGuide｜答案 1978 字

1. **✅ 求职导向**：不只教技术，更教如何拿 Offer
2. **✅ 岗位优先**：先确定岗位（算法 vs 开发），再学习
3. **✅ 双线并进**：同时适合算法岗和开发岗
4. **✅ 实战项目**：双版本简历写法
5. **✅ 模块化设计**：细分到每个技术点

---

##### 📊 当前状态（2025-11-03）

**文档完成度**

| 类别 | 文档数 | 完成度 | 状态 |
|-|-|-|-|
| **核心文档** | 5个 | 100% | ✅ 完成 |
| **学习路线** | 2个 | 100% | ✅ 完成 |
| **求职指南** | 2个 | 100% | ✅ 完成 |
| **技术教程** | 1个 | 5% | 🚧 填充中 |
| **资源文档** | 8个 | 70% | 🚧 填充中 |
| **实战项目** | 0个 | 0% | 📅 待开发 |

**总计**：18个文档，约 6000+ 行内容
**内容亮点**
**🎯 求职指南系列**（5篇，已完成）：

- `docs/04-interview/06-career-transition.md`（949行）- 转行指南
- `docs/04-interview/07-job-hunting-guide.md`（191行）- 秋招攻略
- `docs/04-interview/08-salary-negotiation.md`（259行）- 谈薪指南
- `docs/04-interview/09-hr-interview.md`（394行）- HR面试
- `docs/04-interview/10-mindset.md`（104行）- 心态调整

**📚 学习路线系列**（2篇，已完成）：

- `docs/learning-roadmap-algorithm.md` - 算法岗每日计划
- `docs/learning-roadmap-development.md` - 开发岗每日计划

**🛠️ 技术教程系列**（1篇）：

- `docs/02-tech-stack/14-context-engineering.md`（779行）- 上下文工程

**📂 资源文档系列**（模块化，8个文件）：

- `resources/agent/` - Agent 方向资源（3个文件）
- `resources/rag/` - RAG 方向资源（3个文件）
- `resources/frameworks.md` - 框架总览
- `resources/tools.md` - 工具箱

---

##### 🎯 核心优势

**1. 求职导向的6步法**

```Plaintext

🎯 第一步：确定岗位（算法 vs 开发）
    ↓
💡 第二步：学方法论（如何准备）
    ↓
📚 第三步：选学习路线（学什么）
    ↓
💼 第四步：做实战项目（最重要！）
    ↓
🎓 第五步：学技术细节（深入学习）
    ↓
🎯 第六步：准备面试（冲刺Offer）

```

**2. 差异化学习策略**
**算法岗**（6-8周）：

- 理论深度 + 实验设计
- 论文阅读 + 算法实现
- 产出：论文 + 开源项目

**开发岗**（4-6周）：

- 框架速通 + 系统实战
- 性能优化 + 工程实践
- 产出：完整系统 + 业务指标

**3. 双版本简历写法**

每个项目都提供：

- 🔬 算法岗版本：强调创新、实验、论文
- 🛠️ 开发岗版本：强调系统、性能、业务

---

##### 📈 项目指标

**GitHub 数据**

- **Stars**：2（刚上线）
- **Forks**：0
- **目标**：第一周 100+，第一月 1000+

**内容数据**

- **文档数**：18个
- **代码行数**：6000+
- **求职指南**：1140行
- **学习路线**：每日详细计划

---

##### 🔗 关联项目

**Awesome-Awesome-LLM**

- **链接**：https://github.com/adongwanai/Awesome-Awesome-LLM

…（答案因过长被截断）

> ⚠️ 答案较长（1978 字），此处截断，完整原文见 AgentGuide/PROJECT_SUMMARY.md

## 17. 选型取决于最终要复用什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1891 字

选型时看目标资产。需要把一套运动能力快速装到多个同源个性化模型上，AnimateDiff 更合适；需要继续开发 I2V、多视角或其他视频任务，SVD 式视频基座更有扩展空间。

> **面试速答**：AnimateDiff 冻结图像主干，重点训练可插拔 Motion Module；SVD 同样复用图像预训练，但继续进行大规模视频预训练和高质量微调，最终得到可支持多种下游任务的视频基座。

参考资料：[AnimateDiff](https://arxiv.org/abs/2307.04725)、[Stable Video Diffusion](https://arxiv.org/abs/2311.15127)

## 4.3.3.5 面试问题：I2VGen-XL 的 cascaded diffusion 为什么适合 I2V？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

I2V 同时要求语义和输入图像一致，还要保证视频清晰、细节连续。I2VGen-XL 没有把这些目标全部压给一个高分辨率去噪器，而是采用基础生成与细化两阶段级联，流程如图3-3所示。
![该图片对应文档中4.3.2章节里关于I2VGen-XL的两阶段级联生成流程的内容，作为该流程相关的说明图。但图中显示“无法导入该图片，请从原文档中保存原图后重新上传”的提示内容，未呈现I2VGen-XL两阶段级联生成流程的具体相关内容，该流程相关的上下文内容介绍了此技术采用基础生成与细化两阶段级联的方式，基础阶段先确定内容与整体视频结构，两个阶段承担不同目标，且基础阶段依靠两个层级图像编码器提供互补的图像条件，保障生成内容的一致性与语义连贯性。](images/LQKYbjdrCoRCU6xHIAicGE4PnTf.webp)
图3-3 I2VGen-XL 的两阶段级联生成流程

**两个阶段承担不同目标**

- **基础阶段先确定内容与整体视频结构**：两个层级图像编码器提供互补的图像条件，使生成结果保持输入内容并维持语义连贯。这里不能简单概括成“专门负责运动”，运动只是基础视频结构的一部分。
- **细化阶段提升质量**：在基础视频上补充细节，并结合额外的简短文本提高分辨率和视觉质量。它主要做条件增强的视频细化，不负责重新决定主体身份或完整运动轨迹。

**级联错误要从前级开始排查**

级联的价值是把语义一致性与高分辨率细节的优化压力分开，但代价是误差会跨阶段传播。基础阶段若已经出现身份错误、运动断裂或构图漂移，细化阶段通常只会把错误变清晰。因此排障时应先检查基础视频，再判断细化模型是否引入纹理闪烁或条件偏移。

> **面试速答**：I2VGen-XL 用基础阶段保证语义连贯和输入内容保持，再由细化阶段补细节、升分辨率。它降低了单阶段同时处理语义与画质的难度，但基础阶段的结构性错误也会传给后级。

参考资料：[I2VGen-XL 原论文](https://arxiv.org/abs/2311.04145)

## 4.3.3.6 面试问题：I2V 模型如何注入图像条件？为什么首帧对齐不等于全程保持？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

图像条件有两种常见语义，回答时要先区分：首帧是与 $t = 0$ 对齐的时空锚点，任意参考图则主要提供主体、外观或场景信息。两者可以共用视觉编码器，但约束强度和注入位置并不相同。

**三类常见图像条件路径**

- **对齐 latent 拼接**：把首帧编码到与视频相同的 latent 空间，在首个时间位置或沿时间维复制后与噪声视频拼接。它保留空间结构较直接，但后续帧是否保持仍取决于主干的时间传播能力。
- **视觉 token 交叉注意力**：用图像编码器提取全局或局部 token，让视频特征在去噪过程中读取图像条件。它适合主体和外观语义，细粒度文字、纹理和几何不一定能完整保留。
- **多尺度参考特征注入**：让后续帧访问首帧或参考图的多层特征，增强局部外观保持。注入过强时，模型容易复制输入或压低运动幅度。

**运动控制不能替代图像条件**

…（答案因过长被截断）

> ⚠️ 答案较长（1891 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/03_视频生成与编辑技术路线.md

## 18. 为什么能加速

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1866 字

小模型一次生成多个 draft token，大模型并行验证这些 token。若接受率高，大模型一次前向能确认多个 token，平均每 token 成本下降。

**收益取决于：**

- draft 模型与 target 模型分布接近程度。
- 一次 draft 的 token 数。
- 大模型并行验证效率。
- 任务难度和解码温度。

## 面试问题：Tree of Thoughts、Beam Search、MCTS 在推理搜索中有什么数学区别？

Beam Search 在每一步保留分数最高的 $B$ 条部分序列：
它偏向高概率路径，适合翻译、摘要等任务，但可能缺乏探索。
Tree of Thoughts 把中间思路作为搜索节点，用生成器扩展候选，用评价器打分，再选择继续展开的节点。其核心是把推理从单链生成变成树搜索：

$$\text{state} \rightarrow \text{thought candidates} \rightarrow \text{evaluation} \rightarrow \text{selection}$$
MCTS 使用上置信界平衡探索和利用，常见 UCB 形式：
$$\text{UCB}(s,a)=Q(s,a)+c\sqrt{\frac{\log N(s)}{N(s,a)+1}}$$
其中 $Q$ 是当前动作价值估计，$N$ 是访问次数，$c$ 控制探索强度。

**对比：**

- Beam Search：以模型概率为主，结构简单。
- Tree of Thoughts：显式搜索中间思路，依赖评价器。
- MCTS：有探索-利用机制，适合可逐步评估的决策问题。
- 对数学、代码、规划任务，搜索质量常由 evaluator/verifier 决定。

---

# 3. 视觉语言模型和多模态生成为什么依赖对齐空间？

多模态模型需要把图像、文本、音频、视频等不同模态映射到可比较、可交互的表示空间。数学上，它要学习跨模态条件分布：

$$p(y|x_{\text{text}},x_{\text{image}},...)$$
或者学习共享 embedding 空间，使匹配图文相似度高，不匹配图文相似度低。
对齐空间解决三个问题：

- 检索：图搜文、文搜图、跨模态召回。
- 理解：视觉 token 能被语言模型解释。
- 生成：文本条件能控制图像、视频或音频生成。

## 面试问题：CLIP/InfoNCE 对比学习损失如何实现图文对齐？

给定 batch 中 $N$ 对图文样本，图像编码为 $v_i$，文本编码为 $t_i$，通常做归一化：
$$\|v_i\|_2=1,\quad \|t_i\|_2=1$$
相似度：
$$s_{ij}=\frac{v_i^Tt_j}{\tau}$$
其中 $\tau$ 是温度系数。
图到文损失：
$$L_{i2t}=-\frac{1}{N}\sum_i\log\frac{\exp(s_{ii})}{\sum_j\exp(s_{ij})}$$
文到图损失：
$$L_{t2i}=-\frac{1}{N}\sum_i\log\frac{\exp(s_{ii})}{\sum_j\exp(s_{ji})}$$
总损失：
$$L=\frac{1}{2}(L_{i2t}+L_{t2i})$$

**数学直觉：**

正样本对 $(v_i,t_i)$ 被拉近，batch 内其他图文组合被推远。温度 $\tau$ 控制分布尖锐程度，越小越强调 hard negatives。

## 面试问题：Patch Embedding、视觉 Token 与文本 Token 如何进入同一 Transformer？

图像可被切成 patch。若图像大小为 $H\times W$，patch 大小为 $P\times P$，则 patch 数为：
\$\$

> ⚠️ 答案较长（1866 字），此处截断，完整原文见 AIGC-Interview-Book/数学&物理本质原理基础/03_大模型与多模态最新数学专题.md