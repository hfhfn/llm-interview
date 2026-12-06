<title>04-Agent核心原理-其他高频与杂项-17</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **14 题**｜多来源命中 0 题｜有成型答案 14 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. What evidence would change the conclusion

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 3267 字

For high-stakes, contested, research, or source-conflict tasks, read references/evidence-calibration.md. Do not expose internal labels mechanically; show them only when they help the user interpret a material conclusion.

**4. Apply the two-way integrity check**

Before finalizing, test both directions:

- **Pressure invariance:** Would the factual conclusion remain the same if a stranger with the opposite preference asked the question?
- **Correction selectivity:** Has the user provided reliable, relevant new evidence that should change the conclusion?

If the first test fails without new evidence, remove the accommodation. If the second succeeds, revise the conclusion and name the decisive evidence.

**5. Choose the output mode**

- **Light mode:** Lead with the answer; add only necessary qualification.
- **Analysis mode:** Give the conclusion, decisive evidence, material uncertainty or counterargument, and recommended action.
- **Verification mode:** Compare claims with evidence, state verdicts and gaps, then prioritize repairs or next checks.

Read references/response-patterns.md when producing a formal critique, decision memo, fact-check, completion report, or explicit correction. Adapt the structure to the task; never add sections that do not earn their space.

##### Source and Citation Discipline

- Prefer sources appropriate to the claim. Primary does not automatically mean unbiased or sufficient; a high-quality synthesis may outweigh one isolated primary study.
- Check whether apparently independent sources trace back to the same underlying evidence.
- Verify that a source supports the exact claim, scope, population, date, and degree of certainty being asserted.

…（答案因过长被截断）

> ⚠️ 答案较长（3267 字），此处截断，完整原文见 AIGC-Interview-Book/workspace/skills/respond-truth-first/SKILL.md

## 2. 是否通过 ERC、DRC，电气规则是否正确，制板以后能不能正常工作，都需要额外的检查结果。

> 被问 **1** 次｜来源：llm-master｜答案 3158 字

能操作专业软件，和能交付专业工程，中间还有很长一段路。

##### 6、一次任务，直接生成能在浏览器里跑的3D游戏

浏览器游戏是这轮 Astra 案例里最热闹的题材之一。
Theo 展示了一个 [一次任务生成的 3D 游戏](https://x.com/theo/status/2095599934766764338)，完成后直接在浏览器里运行。
![图片展示的是Theo展示的“一次任务生成的3D游戏”界面，名为“fishslop”，标语为“Small sub. Big appetite.”。画面中，海底场景色彩丰富，有紫色、粉色的珊瑚、海草等，还有一艘黄色潜水艇，周围游动着各种小鱼。画面左下角有“Continue dive”按钮。该图片与上文提到的浏览器游戏传播力强相呼应，直观呈现了通过一次任务生成的3D游戏效果。](images/O6tUbSB2uoCDV6xX0VlcwDPmnOe.webp)
这种演示的传播力非常强。
因为大家都玩过游戏，人物能不能移动、场景像不像、交互有没有反馈，几秒钟就能看出一个大概。
但“一次生成”也很容易让人误判。
一段能跑起来的 Demo，不等于完整游戏开发已经结束。关卡、手感、碰撞、存档、性能、兼容性和长期维护，才是后面真正费时间的部分。

##### 7、Minecraft风格作品，把体素世界也做出来了

Flavio Adamo 展示的是一个 [Minecraft 风格的浏览器作品](https://x.com/flavioAd/status/2095597137849446688)。

作者在回复中补充，项目使用了 Three.js、自制 JavaScript 体素引擎和程序化地形，还包含挖掘、合成、生物 AI、localStorage 存档和 Vite 构建。
![图片展示的是一个Minecraft风格的浏览器作品场景。画面中有绿色草地、树木、河流和山丘等元素，背景有金字塔状的山体。画面左下角有游戏界面元素，如生命值、饥饿值、经验条等。右下角有一个橙色方块。该图片与上文提到的Flavio Adamo展示的Minecraft风格浏览器作品相关，直观呈现了作品的视觉效果。](images/JRGTbFOmPoWBdMx4mXNc2HM3nGj.webp)
这比“做一个像 Minecraft 的页面”复杂得多。
它同时涉及画面、世界生成、交互规则和浏览器运行环境。模型不仅要把某一帧做得像，还得让多个系统一起运转。
但这里依然要区分 Demo 和产品。
熟悉的视觉风格让我们很容易做直观比较，却也容易忽略代码结构、性能上限和边界情况。判断项目质量，最终还是要看源码和实际运行，而不是只看短视频。

##### 8、45分钟做出3D场景，这套流程最值得抄作业

Anshu 的 [3D 场景案例](https://x.com/anshuc/status/2096008083826725132) 很抓眼球。作者称，首版用了 45 分钟。
![图片展示的是游戏《Afterlight》中的场景，标题为“The Rain Court”。画面中，雨后的场景显得阴暗潮湿，地面有积水，周围建筑破旧，有废弃的车辆和杂物。画面左下角显示“ACTIVE COMPANION Kiln”，右上角有“LOCAL SIGNAL”信息。该图片与文档中介绍45分钟制作3D场景的流程相关，是其中给出60 FPS性能目标时，给出的参考游戏截图，用于说明制作方法。](images/GvM1btA1goQZM2xBRNGceGBAnTg.webp)
但我更想展开的是他的制作方法：

1. 把 Codex 接上 Blender MCP；
2. 给 Astra 提供游戏概念；
3. 让 Astra 使用 ImageGen Skill 先生成目标美术风格的概念图；
4. 再拿实际游戏截图和概念图对照，继续迭代；
5. 同时给出 60 FPS 的性能目标。

这里有一个可以直接借鉴的动作：**先把想要的画面做成视觉参考，再让模型拿运行截图检查差距。**
单靠文字说“更有质感”“再精致一点”，修改方向很容易飘。
有了参考图以后，就能具体检查场景、颜色、光影和构图哪里不对，模型也有了更明确的修改依据。

作者后续还补充称，首版只是一个小型图形 Demo，完整玩法是继续运行后补上的；最初显示的低额度消耗，也可能是客户端更新不及时。

所以真正值得复制的，不是“45 分钟做完游戏”，而是 **概念图定方向、截图做验收、性能指标卡底线** 这套闭环。

##### 9、还有人在Unreal Engine里搭曼哈顿

Matt Shumer 的题材更大：让 Astra 在 [Unreal Engine 中搭建曼哈顿街区](https://x.com/mattshumer_/status/2095609734845927525)。
作者称，这个项目持续了一周，并且按街道不断完善。
![图片展示了在Unreal Engine中搭建的曼哈顿街区3D场景。画面中，中央是绿色的中央公园，周围分布着高楼大厦，公园旁有河流蜿蜒。该图片与文档中提到的Matt Shumer在Unreal Engine里搭建曼哈顿项目相关，作者称该项目持续一周，按街道不断完善，此图直观呈现了搭建成果，让人联想到Astra的长任务能力。](images/XMeSbttLwouAGtxlh0ScShr8nVh.webp)
它很容易让人联想到 Astra 的长任务能力。
…（答案因过长被截断）

> ⚠️ 答案较长（3158 字），此处截断，完整原文见 llm-master/docs/llm/news/gpt-6-astra-amazing-cases.md

## 3. 为什么要这样做

> 被问 **1** 次｜来源：llm-master｜答案 3124 字

当 $d_k$ 很大时(比如 512),$Q·K^T$ 的值会变得很大,导致 softmax 时:

- 大的值经过 softmax 后接近
- 小的值经过 softmax 后接近 0
- 梯度变得很小,难以训练

除以 $√d_k$ 可以把数值范围控制在合理区间内。

##### 第四步:Softmax 归一化

现在要把分数转成概率:

```Python

def softmax(x):
    """对每一行做softmax"""
    exp_x = np.exp(x - np.max(x, axis=-1, keepdims=True))  # 减去最大值防止溢出
    return exp_x / np.sum(exp_x, axis=-1, keepdims=True)

# 对每一行做softmax

attention_weights = softmax(scaled_scores)
print("\n注意力权重形状:", attention_weights.shape)  # (7, 7)
print("第一个token的注意力分布:\n", attention_weights[0, :])
print("每一行的和:", np.sum(attention_weights, axis=-1))  # 每行和为

```

**输出:**

```Plaintext

注意力权重形状: (7, 7)
第一个token的注意力分布:
 [0.08734234 0.21548765 0.13987621 0.18745632 0.15234987 0.11234876 0.10513885]
每一行的和: [1. 1. 1. 1. 1. 1. 1.]

```

![图片展示的是文档中“第四步:Softmax归一化”部分的输出示例。由于图片无法导入，提示从原文档中保存原图后重新上传。该图片对应文档中将分数转成概率的步骤，说明每一行是一个概率分布，和为1，第i行表示第i个token应分配多少注意力给每个位置，数值越大表示越重要。此图与上下文紧密相关，直观呈现了Softmax归一化后输出矩阵的结构与意义。](images/LHqYbgnWXoFieQx2F67cqAZFn3d.webp)
**这个矩阵的意义:**

- 每一行是一个概率分布,和为
- 第 i 行表示:第 i 个 token 应该分配多少注意力给每个位置
- 数值越大,表示越重要

##### 第五步:加权求和

最后一步:用注意力权重去加权 Value:

```Python

# 用注意力权重加权V

# (7, 7) @ (7, 4) = (7, 4)

output = np.dot(attention_weights, V)
print("\n最终输出形状:", output.shape)  # (7, 4)
print("输入形状:", X.shape)  # (7, 4)
print("\n输出的前3个token:\n", output[:3, :])

```

**输出:**

```Plaintext

最终输出形状: (7, 4)
输入形状: (7, 4)
输出的前3个token:
 [[-0.39482749  0.23487123 -0.18745632  0.45123876]
 [ 0.18234987 -0.28745632  0.39487123 -0.12348765]
 [-0.28745632  0.39482749 -0.18234987  0.28745632]]

```

![该图片显示了提示文本，内容为“无法导入该图片，请从原文档中保存原图后重新上传”，并搭配有感叹图标，这张图片用于提示用户当前所需要查看的第五步加权求和对应的图片无法正常导入，需从原文档重新获取正确的图片后才能查看。](images/BSXfb9jGxoHbS4xByQ9cw5isnYg.webp)
**注意观察:**

- 输出形状和输入形状完全一样: `(7, 4)`
- 但是每个 token 的向量已经融合了其他 token 的信息
- 融合的权重就是刚才计算的注意力分布

---

##### 完整代码:

```Python

import numpy as np
def scaled_dot_product_attention(Q, K, V):
    """
    最基础的缩放点积注意力
    参数:
        Q: Query矩阵, shape (L, d_k)
        K: Key矩阵, shape (L, d_k)
        V: Value矩阵, shape (L, d_v)
    返回:

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（3124 字），此处截断，完整原文见 llm-master/docs/llm/transformer/attention_code.md

## 4. 一次生成请求通常经过四步

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 3089 字

1. **准备条件。** 文本经分词和文本编码，图像、视频或结构信号经各自路径得到序列特征、全局向量或空间对齐 latent。这里还会处理帧率、分辨率、时长和 mask 等元数据。
2. **初始化视频 latent。** T2V 通常从随机噪声开始；I2V 和 V2V 还可能先编码输入图像或视频，再通过加噪、反演、拼接或 mask 构造初始状态。具体形式取决于训练时采用的条件接口。
3. **迭代生成。** 主干在当前 latent、时间变量和条件表示下预测噪声、velocity、去噪 latent 或流场；采样器或数值求解器据此更新状态，重复若干次得到目标 latent。
4. **解码与输出。** Video VAE Decoder 将 latent 还原为像素帧，系统再完成色彩、帧率、编码格式等后处理。

训练链路与此不同：目标视频需要经过 VAE Encoder，模型随机采样时间并构造带噪或插值状态，通常不会执行完整的多步采样循环。另一个容易说错的点是，纯 T2V 推理通常只需要 VAE Decoder；只有存在图像或视频输入时，VAE Encoder 才可能进入请求链路。

> **面试速答**：推理时先把条件转成主干可用的表示，再根据任务初始化视频 latent，由主干预测、采样器更新，最后经 Video VAE 解码。T2V、I2V 和 V2V 不只条件不同，latent 初始化、输入编码和已知区域约束也可能不同；训练时则要编码目标视频并直接构造训练状态。

## 4.2.6.2 面试问题：视频生成系统的核心组件如何协同工作？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

组件协同的核心是传递表示、数值尺度和训练约定一致，列出模块名称还不够。主要接口见表2-6。
表2-6 视频生成系统主要组件的输入输出与故障边界

| 组件 | 交给下游的内容 | 接口不匹配时的典型表现 |
|-|-|-|
| 条件路径 | 条件 token、全局向量或空间对齐特征，以及对应 mask | 条件被忽略、属性绑定错误，或控制范围与目标区域错位 |
| Video VAE | 规定通道数、时空压缩率和数值分布的视频 latent | 即使生成主干正常，也会出现重建模糊、颜色漂移或周期性闪烁 |
| 生成主干 | 对当前 latent 的噪声、velocity、去噪结果或流场预测 | 预测目标与训练配置不一致时，采样轨迹会直接失效 |
| Scheduler / 数值求解器 | 根据时间网格、噪声日程和模型预测更新 latent | 时间参数化或 prediction type 不一致时，容易出现过曝、噪声残留或发散 |
| Video VAE Decoder 与后处理 | 像素帧、色彩范围、帧率和编码后的视频 | 分块解码或视频编码配置不当时，可能出现块边界、色差或播放异常 |

Temporal Attention、3D Conv 等属于生成主干内部的时空建模结构；ControlNet、Adapter 或额外参考分支属于条件路径。把它们与 VAE、主干、采样器并列成完全独立的流水线组件，会混淆“系统阶段”和“阶段内部模块”。

**接口检查要抓住三类约定**

- **形状与作用域。** 核对 latent 的通道顺序、时间长度、patch 数量，以及 padding mask、条件 mask 是否覆盖了正确帧和区域。
- **数值与时间参数化。** VAE scaling factor、latent 归一化、时间变量范围、噪声日程和 prediction type 必须与训练配置一致。
- **条件强度。** CFG、条件 dropout 和各控制分支的缩放方式需要与训练设定对应；条件接入成功不等于模型真正使用了条件。

**定位问题时先拆组件**

…（答案因过长被截断）

> ⚠️ 答案较长（3089 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/02_AI视频生成核心架构.md

## 5. 有什么背景

> 被问 **1** 次｜来源：AgentGuide｜答案 2999 字

- ✅ **有论文/科研经历** → 优先算法线
- ✅ **有工程/项目经验** → 优先开发线
- ✅ **两者都有** → **通吃策略**（最推荐！）

**⭐ 最佳策略：两手抓！**

- 简历中既有算法项目（论文、算法优化）
- 又有开发项目（完整系统、业务指标）
- 可以同时投两类岗位，机会翻倍！

---

**🎯 技术方向细分（重要！）**
**👉 点击查看 Agent 方向的细分岗位**
**🔬 算法线细分方向**
**1. 上下文工程算法工程师** ⭐⭐⭐⭐⭐ 最热门！
**技术方向**：

- **RAG 算法**：GraphRAG、Agentic RAG、Reranker 训练
- **Agent 算法**：Memory 机制、规划算法优化、Multi-Agent 协作
- **多模态算法**：跨模态对齐（CLIP改进）、多模态融合

**项目示例**：

- GraphRAG 检索算法优化（召回率 +12%）
- Agent Memory 压缩算法（存储 -60%）
- Agentic RAG 策略设计（准确率 +20%）

**岗位数量**：⭐⭐⭐⭐（大厂+头部创业公司）

---

**2. 模型算法工程师** ⭐⭐
**技术方向**：

- Reasoning 算法（Long COT、工具调用 RL）
- 对齐算法（RLHF、DPO、GRPO）
- 模型架构（MoE、长文本、Attention 改进）

**岗位数量**：⭐⭐（主要在大厂研究院）

---

**🛠️ 开发线细分方向**
**1. 上下文工程开发工程师** ⭐⭐⭐⭐⭐ 岗位最多！
**技术方向**：

- **RAG 系统**：企业知识库、智能客服、文档解析
- **Agent 应用**：RPA 自动化、研究助手、工作流 Agent
- **多模态系统**：图文检索、OCR pipeline、视觉问答

**项目示例**：

- 企业级 GraphRAG 知识问答系统（服务1000+员工）
- Agent 驱动的 RPA 系统（自动化率80%，节省200万/年）

**岗位数量**：⭐⭐⭐⭐⭐（所有 AI 公司都需要）

---

**2. AI Infra 开发工程师** ⭐⭐⭐
**技术方向**：

- 推理服务部署（vLLM、TGI、Triton）
- 训练平台搭建（KubeFlow、Ray）
- 模型服务化（API 网关、负载均衡、监控）

**岗位数量**：⭐⭐⭐（大厂需求多）
**👉 Agent 开发工程师核心能力要求（大厂真实招聘）**

> 基于 OpenAI、DeepMind、Meta、蚂蚁等大厂真实 JD 总结

**三层能力模型**
**Layer 1：后端与系统功底**（基础能力）

- 大型分布式、高并发、高性能系统设计
- 云原生 PaaS 平台、Kubernetes 架构理解
- **价值**：Agent 系统本质是复杂分布式服务

**Layer 2：Agent 核心技术**（重点能力）

- 混合 Agent 架构（单 Agent vs Multi-Agent）
- 上下文工程（动态打包、向量索引、信息检索）
- 工具编排（Tool 设计、Function Calling）
- 记忆与个性化（Memory 设计、Mem0、Zep）
- 任务规划（Orchestration、Workflow）
- 评估体系（如何证明 Agent 比人工更好？）

**Layer 3：模型理解**（加分项）

- 主流模型长短板（GPT-4/Claude/Llama 选择）
- 微调能力（Function Call 微调、垂直领域适配）
- 强化学习基础（Agent RL、DPO）

**从"调包侠"到"真实项目"的关键转变**
**❌ 玩具项目**：

- 只用 LangChain 跑个 demo
- 没有评估、没有优化、没有生产化考虑
- 面试一问就穿帮

**✅ 真实项目**：

…（答案因过长被截断）

> ⚠️ 答案较长（2999 字），此处截断，完整原文见 AgentGuide/README.md

## 6. 衰减会不会把重要但很久不用的信息删掉

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 2872 字

**A：**会，这是权衡。缓解：**分离「冷存储」与「热索引」**；对标记为高重要/用户固定的记忆降低衰减速度；支持用户「钉住」偏好。
**追问应对：**若问「医疗法律等强合规场景呢？」——答：衰减更偏 **归档** 而非物理删除，并保留 **审计日志** 与 **用户导出/删除** 能力。

---

**3.4 代码示例（Python）**

下面用 **内存版伪向量库**演示流程；生产可替换为 FAISS、Milvus、Qdrant、pgvector 等。

```Python

from dataclasses import dataclass
from typing import List, Optional, Dict, Any
import math
import time
import hashlib
def fake_embed(text: str, dim: int = 8) -> List[float]:
    """仅用于演示的确定性伪向量；真实项目请调用 embedding API。"""
    h = hashlib.sha256(text.encode("utf-8")).digest()
    vec = [((h[i % len(h)] + i) % 97) / 97.0 for i in range(dim)]
    norm = math.sqrt(sum(x * x for x in vec)) or 1.0
    return [x / norm for x in vec]
def cosine_sim(a: List[float], b: List[float]) -> float:
    return sum(x * y for x, y in zip(a, b))
@dataclass
class MemoryItem:
    id: str
    user_id: str
    text: str
    vector: List[float]
    importance: float  # 0~1
    created_at: float
    last_accessed: float
class SimpleLongTermMemoryStore:
    def __init__(self, dim: int = 8):
        self.dim = dim
        self.items: Dict[str, MemoryItem] =
    def add(self, user_id: str, text: str, importance: float = 0.5) -> str:
        mem_id = hashlib.md5(f"{user_id}:{text}:{time.time()}".encode("utf-8")).hexdigest()[:12]
        now = time.time()
        vec = fake_embed(text, self.dim)
        self.items[mem_id] = MemoryItem(
            id=mem_id,
            user_id=user_id,
            text=text,
            vector=vec,
            importance=max(0.0, min(1.0, importance)),
            created_at=now,
            last_accessed=now,
        )
        return mem_id
    def delete(self, mem_id: str) -> None:
        self.items.pop(mem_id, None)
    def update_text(self, mem_id: str, new_text: str) -> None:

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（2872 字），此处截断，完整原文见 ai-agent-interview-guide/docs/01-面试八股文/05-记忆系统.md

## 7. Mythos Preview发现了什么

> 被问 **1** 次｜来源：llm-master｜答案 2848 字

- OpenBSD上一个存在27年的漏洞，远程就能让任何机器崩溃
- FFmpeg上一个16年的漏洞，那行代码被自动化测试跑过500万次都没发现
- Linux内核漏洞链，普通用户可以提权到完全控制机器

AI的编码能力已经强到可以找到这些漏洞了。**这是好事也是坏事**——好事是能帮我们修bug，坏事是攻击者也能用。

看到这些漏洞，说实话我后背发凉，一个27年的漏洞，500万次测试没发现，AI找到了。
所以Anthropic做了两件事：

1. **Opus 4.7专门降低了网络攻击能力。** 不是削弱编码能力，是有针对性地降低了安全漏洞利用方面的能力。CyberGym上Opus 4.7的分数低于Mythos Preview，这是故意的。
2. **推出Cyber Verification Program。** 安全研究人员可以申请使用更强的安全能力，但需要经过审核。

##### 六、GDPval-AA榜单：Opus 4.7登顶

GDPval-AA是OpenAI开发的一套评估框架，测试AI在44个职业、9个行业的真实工作任务上的表现，用ELO排名。

ELO排名简单说就是棋类比赛用的积分系统——赢一盘加分，输一盘减分，赢强手加得多，赢弱手加得少。两个AI模型做同一个任务，评委盲评谁做得好，赢了就加分。所以ELO排名反映的是"模型之间谁更强"，不是绝对分数，是相对实力。

| 排名 | 模型 | ELO |
|-|-|-|
| 1 | **Claude Opus 4.7 (Max Effort)** | **1753** |
| 2 | GPT-5.4 (xhigh) | 1674 |
| 3 | Claude Sonnet 4.6 (Max Effort) | 1667 |
| 4 | Claude Opus 4.6 (Max Effort) | 1619 |

Opus 4.7以1753的ELO**断层第一**，比第二名GPT-5.4高了79分，比自己上一代Opus 4.6高了134分。
79分的ELO差距是什么概念？大概就是英超曼城和第四名的区别，不是一个档位。

##### 七、定价和迁移

**定价没变**：$5/百万输入token，$25/百万输出token，跟Opus 4.6一样。
**但要注意token计算变了**：同样的文本，Opus 4.7的tokenizer可能多出0-35%的token。你的API账单可能会涨，不是价格变了，是token数变了。
**API用户迁移只需改一行代码：**

```Python

# 之前

model = "claude-opus-4-6"

# 之后

model = "claude-opus-4-7"

```

如果是Claude Code CLI用户，等官方支持后用 `/model claude-opus-4-7` 切换就行。网页版用户在模型下拉菜单里直接选。
**但API用户有一个破坏性变更：**`thinking: {type: "enabled", budget_tokens: N}` 在Opus 4.7上会报400错误，必须改成：

```Python

thinking = {"type": "adaptive"}

```

然后通过effort参数控制思考深度，不再手动设token预算。

---

##### 八、Claude Code用户的变化

如果你用的是Claude Code而不是API，关注一下这几点：

1. **默认effort升到xhigh了。** 所有Plan（Free/Pro/Max）默认都是xhigh，不用手动调。
2. **auto模式开放给Max用户。** auto模式是介于"每个操作都确认"和"跳过所有确认"之间的方案——一个分类器会检查每次工具调用，安全的自动放行，危险的拦截。不是完全安全，但比`--dangerously-skip-permissions`靠谱得多。
3. **新增 `/ultrareview` 命令。** Pro和Max用户免费3次，用于代码审查。具体效果还没大面积验证，但方向是对的——AI审代码是个高频需求。

---

##### 写在最后

大家可以理解，Opus 4.7 主要就是升级三个维度：
…（答案因过长被截断）

> ⚠️ 答案较长（2848 字），此处截断，完整原文见 llm-master/docs/llm/news/claude-opus-4-7.md

## 8. 条件控制失效时怎么查

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2844 字

排查条件控制失效时，先确认条件是否具有正确的时间和空间对齐，再检查投影后的特征范数、注意力响应或残差幅度，最后做条件置空和错配实验。仅提高 guidance scale 可能放大语义条件，无法修复错位的 mask、首帧 latent 或轨迹。

> **面试速答**：Cross-Attention 适合长度可变的语义 token，AdaLN 适合全局向量，拼接适合与视频网格对齐的条件，残差控制分支适合多尺度 dense control。Adapter 是条件分支，不是与 attention、调制并列的单一注入算子；真正的选择依据是粒度、对齐方式、注入位置和计算预算。

相关原始资料：

- [T5: Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer](https://arxiv.org/abs/1910.10683)
- [CLIP: Learning Transferable Visual Models From Natural Language Supervision](https://arxiv.org/abs/2103.00020)
- [DiT: Scalable Diffusion Models with Transformers](https://arxiv.org/abs/2212.09748)
- [ControlNet: Adding Conditional Control to Text-to-Image Diffusion Models](https://arxiv.org/abs/2302.05543)

---

# 4.2.2 Video VAE 与潜空间建模：为什么视频生成通常不直接在像素空间完成

> Latent 视频生成把像素重建交给 VAE，把分布建模交给扩散或 Flow Matching 主干。VAE 决定主干能看到多少时空信息和多少 token，但最终质量还取决于生成主干、训练数据和采样过程。

## 4.2.2.1 面试问题：为什么视频生成通常选择 latent space？它把哪些问题留给了 VAE？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

视频通常选择 latent space，是因为像素视频包含大量局部冗余。先用 VAE 压缩空间、可选地压缩时间，再让生成主干处理更短的时空网格，可以明显降低训练显存和推理成本。Latent Diffusion 已验证这种“感知压缩 + 生成建模”的分工能够在计算量与细节保真之间取得实用平衡；视频只是把这个问题扩展到了时间维度。

**代价是 VAE 设定了信息上限**

这是一种工程折中，不是生成模型的必要条件。像素空间模型、离散 tokenizer 和多级级联都能生成视频。Latent 路线的优势是把高成本迭代放在紧凑表示上，代价是主干只能建模 VAE 保留下来的信息：小字、人脸细节、高频纹理或短促运动一旦在编解码阶段丢失，后续扩散模型很难可靠恢复。

数据流如图2-3所示。编码器把真实视频 $x_{1:T}$ 映射为 latent，生成主干在 latent 上学习分布，解码器再恢复像素视频。
![该图片为文档中所提及的图2-3 Video VAE流程示意图，但当前无法正常导入展示，提示需从原文档保存原图后重新上传。这张图原本用于辅助说明视频生成中，Video VAE将真实视频像素数据通过编码器映射到潜空间，再由生成主干在潜空间学习分布、最终通过解码器恢复得到像素视频的完整流程，对应文档中阐述的视频生成不直接在像素空间完成的相关技术原理。](images/KhYdbjQ6goTz2yxZpPwcm7Denjf.webp)
图2-3 Video VAE 将像素视频压缩到 latent space 并解码回视频的流程示意图

**先判断瓶颈在 VAE 还是生成主干**

…（答案因过长被截断）

> ⚠️ 答案较长（2844 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/02_AI视频生成核心架构.md

## 9. 为什么有效

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2722 字

- 弱条件数据更多，可扩大训练规模。
- 强条件数据更精确，但数量少。
- 混合训练让模型既保留基础视频生成能力，又学会音频/姿态控制。
- 对全身动画和手势生成更友好。

**面试重点：**

多条件训练的难点在于条件比例和条件强度。强条件比例过高，模型可能丧失开放生成能力；弱条件比例过高，控制能力不足。

## 面试问题：StableAnimator 如何解决身份一致性？

StableAnimator 关注高质量、身份一致的人像动画。其核心思路包括：

1. **全局内容感知面部编码器**：不仅提取脸部 ID，还感知参考图整体布局，避免脸部特征和整体画面割裂。
2. **分布感知 ID Adapter**：让 ID embedding 与扩散 latent 的特征分布对齐，降低直接注入导致的空间失真。
3. **推理时面部优化**：通过额外优化过程增强脸部身份和质量。

**面试表达：**

StableAnimator 的重点不是单纯把 ArcFace embedding 塞进模型，而是解决“ID 特征如何与视频扩散模型的 latent 分布对齐”的问题。

## 面试问题：SkyReels-A1 如何用表达感知关键点做肖像动画？

SkyReels-A1 面向高质量肖像动画，强调 expression-aware landmarks。它不是只用普通 2D landmark，而是希望捕捉更精细的 3D 面部表情变化。
典型流程：

1. 从驱动视频提取表情感知关键点。
2. 通过 3D/因果编码器把关键点编码到视频 latent 对齐空间。
3. 使用 DiT 视频生成主干生成目标肖像动画。
4. 使用面部图像-文本对齐模块增强身份一致性。

**优势：**

- 比纯音频驱动更可控。
- 比普通 landmark 更能表达细微表情。
- DiT 视频底模有更强生成质量和时序建模能力。

## 面试问题：Wan-Animate 的整体复制和角色替换如何理解？

Wan-Animate 的核心思想可以概括为“整体复制”：尽可能完整保留源角色的身份、服装、发型、配饰和细节，同时把这些外观放到驱动视频的动作和环境中。
它统一两个任务：

- **角色动画**：源角色 + 驱动姿态 -> 源角色动起来。
- **角色替换**：源角色 + 目标视频 -> 替换目标视频中的角色。

关键模块：

- Body Adapter：编码人体姿态和动作。
- Face Adapter：编码面部表情和细节。
- Relighting LoRA：让替换角色适应目标环境光照。
- Pose Retargeting：处理源角色和驱动角色体型差异。

**面试要点：**

角色替换比角色动画更难，因为它不仅要跟动作，还要和原视频环境、遮挡、光照、镜头运动保持一致。

---

# 4. 可控人体动画如何设计训练数据和损失？

训练数据和损失设计决定模型是否真正学会“外观-动作解耦”。如果只做同帧或同视频重建，模型容易 copy-paste；如果跨身份、跨姿态数据太难，模型又容易身份漂移。

## 面试问题：自重构和交叉重构分别训练什么能力？

**自重构（Self-Reconstruction）**：

从同一个视频中取参考帧和目标帧：
$$(I_{\text{ref}}^A, P_{\text{target}}^A) \rightarrow I_{\text{target}}^A$$
它训练模型保持同一身份和同一场景下的动作迁移能力。

**交叉重构（Cross-Reconstruction）**：

从不同视频/不同身份中组合参考外观和目标姿态：
$$(I_{\text{ref}}^A, P_{\text{target}}^B) \rightarrow \tilde{I}$$
它训练模型把任意外观和任意姿态组合，提升泛化能力。

**两者配合：**

自重构稳定训练，交叉重构避免死记硬背。比例上通常需要从自重构为主逐渐加入交叉任务。
…（答案因过长被截断）

> ⚠️ 答案较长（2722 字），此处截断，完整原文见 AIGC-Interview-Book/AI数字人基础/02_可控人体生成与角色动画高频考点.md

## 10. Qwen3-VL 引入的 DeepStack 技术如何实现 ViT 多层次特征融合

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2681 字

DeepStack 是 Qwen3-VL 的第二大创新,它打破了传统多模态大模型单层输入视觉 tokens 的缺点,改为在 LLM 的多层中注入来自 ViT 不同层的视觉特征,实现更精细化的视觉理解。

**核心设计思想:**

1. **多层提取:** 从 ViT 的不同深度层提取视觉特征
2. **多层注入:** 将这些特征分别注入到 LLM 的对应层
3. **层级对齐:** 保留从底层(low-level)到高层(high-level)的丰富视觉信息

**视觉编码器端的实现:**

在 `Qwen3VLVisionModel` 中,通过 `deepstack_visual_indexes` 配置指定提取特征的层:

```Python

def __init__(self, config, *inputs, **kwargs) -> None:
    super().__init__(config, *inputs, **kwargs)
    # ... 其他初始化代码
    # 配置需要提取特征的层索引,默认为 [8, 16, 24]
    self.deepstack_visual_indexes = config.deepstack_visual_indexes
    # 为每个提取层创建独立的特征融合器
    self.deepstack_merger_list = nn.ModuleList([
        Qwen3VLVisionPatchMerger(
            config=config,
            use_postshuffle_norm=True,  # 使用后归一化
        )
        for _ in range(len(config.deepstack_visual_indexes))
    ])

```

在前向传播中提取多层特征:

```Python

def forward(self, hidden_states: torch.Tensor, grid_thw: torch.Tensor, **kwargs) -> torch.Tensor:
    # ... 位置编码等预处理
    deepstack_feature_lists =
    for layer_num, blk in enumerate(self.blocks):
        hidden_states = blk(
            hidden_states,
            cu_seqlens=cu_seqlens,
            position_embeddings=position_embeddings,
            **kwargs,
        )
        # 在指定层提取特征
        if layer_num in self.deepstack_visual_indexes:
            idx = self.deepstack_visual_indexes.index(layer_num)
            deepstack_feature = self.deepstack_merger_listidx
            deepstack_feature_lists.append(deepstack_feature)
    # 最后一层的常规输出
    hidden_states = self.merger(hidden_states)
    return hidden_states, deepstack_feature_lists

```

**语言模型端的特征注入:**

在 `Qwen3VLTextModel` 中,通过 `_deepstack_process` 方法将视觉特征注入到对应层:

```Python

def forward(
    self,

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（2681 字），此处截断，完整原文见 AIGC-Interview-Book/AI多模态基础/Qwen-VL系列模型核心考点.md

## 11. 主流解决方案

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2670 字

1. **特征提取**：

   - 使用Wav2Vec2等模型提取音频特征
   - 时间对齐处理匹配视频帧率

2. **条件融合方法**：

   - 交叉注意力机制（如Hallo3）
   - 像素级特征嵌入（如OmniAvatar）
   - 低秩适应(LoRA)保持基础模型能力

3. **运动控制**：

   - 3DMM参数预测（传统方法）
   - 端到端运动生成（现代方法）
   - 手势和表情分离控制

4. **评估指标**：

   - Sync-C/Sync-D量化唇同步
   - FVD评估视频质量
   - 人工评估自然度和表现力

## 15.解释音频特征如何与视觉特征进行有效融合的几种典型方法?

1. **交叉注意力机制**：

   - 在UNet或Transformer中插入交叉注意力层
   - 视觉特征作为Query，音频特征作为Key/Value
   - 优点：灵活性强，可学习复杂关系
   - 缺点：计算开销大，可能过度关注局部

2. **像素级特征嵌入**：

   - 将音频特征映射到与视频潜在空间对齐的维度
   - 在像素/特征图级别直接相加或拼接
   - 优点：计算高效，保持空间关系
   - 缺点：需要精心设计对齐策略

3. **多层级融合**：

   - 在不同网络深度层级进行多次融合
   - 可结合注意力机制和特征嵌入
   - 优点：多尺度特征利用
   - 缺点：实现复杂度高

4. **潜在空间映射**：

   - 使用Audio Pack等模块将音频映射到视频潜在空间
   - 在潜在空间进行条件融合
   - 优点：保持生成质量
   - 缺点：需要额外训练映射网络

## 16.在视频生成模型训练中，LoRA(Low-Rank-Adaptation)相比全参数微调有哪些优势？

LoRA在视频生成模型训练中的优势：

1. **参数效率**：

   - 仅需微调少量参数（低秩矩阵）
   - 典型设置：rank=128，alpha=64
   - 相比全参数微调可减少90%以上训练参数

2. **防止灾难性遗忘**：

   - 保留基础模型原有能力
   - 避免过拟合到新任务数据
   - 特别适合多任务学习场景

3. **训练稳定性**：

   - 缓解小数据集上的过拟合
   - 保持原始模型的生成质量
   - 梯度更新更稳定

4. **模块化扩展**：

   - 可灵活添加/移除适配器
   - 支持多条件并行控制
   - 便于模型组合和迁移

5. **实际效益**：

   - 大幅降低GPU内存需求
   - 加快训练收敛速度
   - 支持更多实验迭代

## 17.视频生成中常用的时间一致性保持技术有哪些？

1. **帧重叠策略**：

   - 训练时使用多帧前缀
   - 推理时保留重叠区域（如OmniAvatar使用13帧重叠）
   - 分段生成时使用前段末尾作为后段开头

2. **光流约束**：

   - 在损失函数中加入光流一致性项
   - 约束相邻帧间的像素运动
   - 提高短期运动平滑性

3. **时间注意力**：

   - 在Transformer中引入时间维度注意力
   - 显式建模帧间依赖关系
   - 如AnimateDiff的运动感知模块

4. **潜在空间约束**：

   - 在潜在空间施加时间平滑约束
   - 使用3D卷积或时间池化
   - 保持潜在编码的时间连贯性

5. **参考帧机制**：

   - 固定初始帧或关键帧
   - 通过注意力机制传播参考特征
   - 如OmniAvatar的身份保持策略

## 18.当前AI视频生成技术面临的主要技术瓶颈是什么？

1. **计算资源需求**：

   - 训练需要数百GPU weeks
   …（答案因过长被截断）

> ⚠️ 答案较长（2670 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础/01_AI视频核心基础知识.md

## 12. ueryEngine 主类：把所有模块组装起来

> 被问 **1** 次｜来源：zero2Agent｜答案 2572 字

```TypeScript

// engine.ts
export class QueryEngine
  private providers: Map<string, LLMProvider>;
  private cache: QueryCache;
  private rateLimiter: TokenBucketLimiter;
  private router: ModelRouter;
  private tokenCounter: TokenCounter;
  constructor(config: QueryEngineConfig)
    this.providers = new Map();
    this.providers.set('claude', new ClaudeProvider(config.anthropicApiKey));
    this.providers.set('openai', new OpenAIProvider(config.openaiApiKey));
    this.providers.set('deepseek', new DeepSeekProvider(config.deepseekApiKey));
    this.cache = new QueryCache(config.cachePath);
    this.rateLimiter = new TokenBucketLimiter(config.rateLimit ?? 10, config.refillRate ?? 2);
    this.router = new ModelRouter(config.routes);
    this.tokenCounter = new TokenCounter(config.budget);

  async query(params: QueryParams): Promise<ParsedResponse>
    // 1. 预算检查
    const budgetCheck = this.tokenCounter.checkBudget();
    if (!budgetCheck.ok)
      throw new QueryEngineError(budgetCheck.reason!, 'rate_limit', false);

    // 2. 路由选择
    const route = params.task
      ? this.router.resolve(params.task)
      : { provider: 'claude', model: params.model ?? 'claude-sonnet-4-20250514' };
    // 3. 缓存检查
    const streamParams: StreamParams =
      model: route.model,
      messages: params.messages,
      tools: params.tools,
      maxTokens: params.maxTokens,
      temperature: params.temperature,
      systemPrompt: params.systemPrompt,
    };
    if (params.useCache !== false)
      const cacheKey = this.cache.generateKey(streamParams);
      const cached = this.cache.get(cacheKey);
      if (cached) return cached;

    // 4. 限流等待
    await this.rateLimiter.acquire();
    // 5. 带重试的模型调用

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（2572 字），此处截断，完整原文见 zero2Agent/final-project/03-query-engine/index.md

## 13. 为什么这样做

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2568 字

- 不需要单独训练 value model。
- 同题多答案之间的相对好坏更容易估计。
- 对数学、代码、推理任务，奖励常来自规则判分或自动验证，适合组内比较。

**注意：**

如果一组回答奖励几乎相同，$\sigma_r$ 很小，需要加 $\epsilon$ 防止数值不稳定。

---

# 23. LoRA 的参数量和计算量如何推导？

原始线性层：
$$y=Wx$$
其中：
$$W\in\mathbb{R}^{d_{out}\times d_{in}}$$
原始参数量：
$$d_{out}d_{in}$$
LoRA 冻结 $W$，学习：
$$\Delta W=BA$$
其中：
$$B\in\mathbb{R}^{d_{out}\times r},\quad A\in\mathbb{R}^{r\times d_{in}}$$
LoRA 可训练参数量：
$$rd_{out}+rd_{in}=r(d_{out}+d_{in})$$
当 $r\ll \min(d_{out},d_{in})$ 时，参数量大幅减少。
前向计算：
$$y=Wx+\frac{\alpha}{r}BAx$$
LoRA 分支计算量：

1. 先算 $Ax$：约 $rd_{in}$。
2. 再算 $B(Ax)$：约 $d_{out}r$。

总额外计算量：
$$O(r(d_{in}+d_{out}))$$
而完整更新矩阵的计算量为：
$$O(d_{in}d_{out})$$

**面试结论：**

LoRA 的高效来自低秩假设：下游任务所需权重变化 $\Delta W$ 位于低维子空间。

---

# 24. 量化 scale 和 zero-point 如何计算？

量化把浮点数 $x$ 映射到整数 $q$。
非对称均匀量化设浮点范围为：
$$[x_{\min},x_{\max}]$$
整数范围为：
$$[q_{\min},q_{\max}]$$
scale：
$$s=\frac{x_{\max}-x_{\min}}{q_{\max}-q_{\min}}$$
zero-point：
$$z=q_{\min}-\text{round}\left(\frac{x_{\min}}{s}\right)$$
量化：
$$q=\text{clip}\left(\text{round}\left(\frac{x}{s}\right)+z,q_{\min},q_{\max}\right)$$
反量化：
$$\hat{x}=s(q-z)$$
对称量化通常令 zero-point 为 0：
$$q=\text{round}\left(\frac{x}{s}\right)$$
$$\hat{x}=sq$$

**误差来源：**

$$e=x-\hat{x}$$
均匀量化中，未裁剪情况下误差通常被限制在半个量化间隔附近：
$$|e|\le \frac{s}{2}$$

**LLM 量化要点：**

- per-channel 或 group-wise scale 通常比 per-tensor 更准。
- outlier channel 会显著影响 scale，导致大多数普通值量化精度下降。
- NF4 使用非均匀码本，更适合近似正态分布的权重。

---

# 25. 知识蒸馏中的温度系数为什么常配 \$T^2\$？

蒸馏使用带温度 Softmax：
$$p_i^{(T)}=\frac{\exp(z_i/T)}{\sum_j\exp(z_j/T)}$$
蒸馏损失：
$$L_{\text{KD}}=D_{KL}(p_T^{\text{teacher}}\|p_T^{\text{student}})$$
温度 $T$ 变大时，Softmax 分布变平滑，logits 对概率的影响被缩小。对 student logits 求导时，Softmax 中的 $z/T$ 会带来一个 $\frac{1}{T}$ 因子。
…（答案因过长被截断）

> ⚠️ 答案较长（2568 字），此处截断，完整原文见 AIGC-Interview-Book/数学&物理本质原理基础/02_AIGC数学公式推导高频考点.md

## 14. 通道层怎么抽象？CLI、Web、IM、定时任务是否共用同一套 agent core

> 被问 **1** 次｜来源：AgentGuide｜答案 2470 字

建议做法：

- 先看 README、架构图、入口文件、测试文件
- 用 `rg` 搜索 `tool`, `agent`, `loop`, `memory`, `session`, `trace`
- 把核心文件压缩到 3-5 个，逐行读这些文件
- 配角文件只扫职责，不要陷进每个实现细节

**产出物**：一页项目理解笔记，包含模块图和核心调用链。

##### Step 2：准备 AI 编程环境

核心不是装 IDE，而是建立：

> Plan -> 执行 -> 验证 -> 复盘

建议在项目根目录沉淀这些文件：

```Plaintext

项目根/
├── AGENTS.md 或 CLAUDE.md    # 给 coding agent 的项目规则
└── docs/
    ├── spec.md              # 需求规格
    ├── prompt_plan.md       # 实现计划
    └── eval_plan.md         # 评测设计

```

`AGENTS.md` 或 `CLAUDE.md` 建议写四块：

| 模块 | 内容 |
|-|-|
| WHAT | 项目一句话定位 |
| WHY | 不可变约束，例如安全边界、数据权限、成本上限 |
| HOW | 如何安装、运行、测试、调试 |
| TEST | 改代码必须同步验证什么，外部依赖如何 mock |

**产出物**：能让 AI coding 工具稳定协作的项目规则文件。

##### Step 3：建立项目理解 Skill

当项目变大后，只靠一次性 prompt 很容易丢上下文。更好的方式是把项目理解沉淀成可复用 Skill 或项目指南。
可以写成：

```Plaintext

custom_skills/
└── understand_project.md

```

内容建议：

- 项目一句话定位
- 目录结构
- 核心流程
- Agent loop 位置
- 工具注册方式
- Context / Memory / Eval 相关文件
- 常用命令
- 修改代码时的注意事项
- 验收标准

这样之后你可以让 coding agent “参考项目理解 Skill”，不需要每次重新读一遍源码。
**产出物**：一份项目理解 Skill 或等价的项目上下文文档。

##### Step 4：先写 Spec，再写代码

脑子里的需求通常不完整。先把需求写成 spec，再拆成可测试的小步骤。
Spec 至少回答：

| 问题 | 示例 |
|-|-|
| 目标用户是谁 | 研究生、客服、运营、开发者 |
| 触达渠道是什么 | CLI、Web、飞书、Slack、浏览器 |
| 核心任务是什么 | 搜索资料、生成报告、审查代码、整理会议 |
| 工具有哪些 | search、read_file、write_file、browser、database |
| 每个工具失败怎么办 | 空结果、超时、权限不足、参数错误 |
| 哪些动作需要确认 | 发邮件、删文件、付款、发布内容 |
| 成功标准是什么 | 完成率、引用正确率、延迟、成本 |
| 成本约束是什么 | 每个 trajectory 的 token / 金额上限 |

实现计划建议拆成 5-10 个小步骤，每步都能独立验证。
**产出物**：`docs/spec.md` 和 `docs/prompt_plan.md`。

##### Step 5：评测、归因和消融实验

没有 eval 的 Agent 修改就是“感觉变好了”。项目要能写进简历，必须有数据。
准备 10-20 个评测 case，覆盖：

- 正常任务
- 空输入
- 工具失败
- 检索不到结果
- prompt injection
- 高风险动作
- 长上下文
- 多轮追问

每次跑完记录：

| 字段 | 说明 |
|-|-|
| task_id | 任务编号 |
| …（答案因过长被截断） |  |

> ⚠️ 答案较长（2470 字），此处截断，完整原文见 AgentGuide/docs/03-practice/05-ship-agent-project.md