<title>04-Agent核心原理-定义·边界·组件-4</title>

# Agent核心原理 · 题库（定义·边界·组件）

> 本文件 **125 题**｜多来源命中 0 题｜有成型答案 0 题。  
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。  
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. Loop Engineering是什么

> 被问 **1** 次｜来源：zero2Agent｜答案 189 字

这道题问的是Agent循环控制。
我的回答：
Loop Engineering指的是对Agent循环执行过程的精细化控制工程。
核心要素：
循环条件：什么时候继续、什么时候终止
步数限制：最大迭代次数
状态管理：每次迭代更新上下文
异常处理：工具超时、返回错误时的策略
观察裁剪：工具返回内容太长时如何截断
其实就是把Agent的循环从"while true"变成一个可控、可观测、可终止的工程系统。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-08-03-DeepSeek-Agent开发岗三面，再面一轮就offer啦！！！.md`

## 2. Loop Engineering是什么

> 被问 **1** 次｜来源：zero2Agent｜答案 189 字

这道题问的是Agent循环控制。
我的回答：
Loop Engineering指的是对Agent循环执行过程的精细化控制工程。
核心要素：
循环条件：什么时候继续、什么时候终止
步数限制：最大迭代次数
状态管理：每次迭代更新上下文
异常处理：工具超时、返回错误时的策略
观察裁剪：工具返回内容太长时如何截断
其实就是把Agent的循环从"while true"变成一个可控、可观测、可终止的工程系统。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 3. 能够回忆起来的最近一次冲突是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 182 字

**回答：**
选最近一次确实发生的分歧，明确你和对方分别担心什么。例如接口字段变更引发兼容问题，你可以展示如何确认影响范围、约定版本和回滚方案、安排验证。
回答应包含自己做得不足的部分，以及冲突是否真正解决。谈事实、决策和后续协作，避免披露敏感信息或将冲突归咎于他人能力。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/京东高频面试题.md`

## 4. 三者的关系与区别

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 182 字

1. **损失函数（Loss Function）**：

   - 衡量单个样本的误差。
   - 是代价函数的组成部分。

2. **代价函数（Cost Function）**：

   - 衡量所有训练样本的整体误差（通常是损失函数的平均值或总和）。
   - 用于评估模型的整体性能。

3. **目标函数（Objective Function）**：

   - 包括代价函数和其他优化目标（如正则化项）。
   - 指导模型的整体优化过程。

> 出处：`AIGC-Interview-Book/机器学习基础/损失函数知识点.md`

## 5. Boss-Worker 和 Pipeline 有什么本质差异

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 181 字

**A：**Pipeline 强调 **固定的阶段顺序与数据形态**；Boss-Worker 强调 **动态任务图**——Boss 可按需增删子任务、并行派发。Pipeline 更像工厂流水线；Boss-Worker 更像项目经理排期。
**追问应对：**若问「能混合吗？」——答：非常常见，例如 **Boss 定阶段**，阶段内 **Pipeline**，阶段间 **讨论**。

---

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/06-多智能体.md`

## 6. 什么时候升级到框架

> 被问 **1** 次｜来源：AgentGuide｜答案 176 字

| 触发条件 | 可以考虑 |
|-|-|
| 状态分支变多，需要可视化和恢复 | LangGraph |
| 需要 handoff、guardrail、tracing 一体化 | OpenAI Agents SDK |
| 强依赖结构化输出和类型校验 | Pydantic AI |
| 需要多个角色协作 | AutoGen / CrewAI |
| 需要接很多外部工具 | MCP server/client |

> 出处：`AgentGuide/examples/minimal-agent-loop.md`

## 7. 它对历史思考和 Agent 框架比较挑

> 被问 **1** 次｜来源：llm-master｜答案 175 字

官方明确提醒，K3 对历史思考内容敏感。
如果 Agent 框架没有按要求回传完整思考历史，或者会话中途从其他模型切到 K3，生成质量可能不稳定。
当前更稳的选择，是直接用适配过的 Kimi Code。
而且 K3 在意图模糊时比较主动，可能替用户多做决定。
所以项目里的 `AGENTS.md`、验收条件、禁止修改范围和操作权限要写清楚。
**模型越能干，边界越要写明白。**

> 出处：`llm-master/docs/llm/news/kimi-k3.md`

## 8. 数据可视化这个部分主要使用的技术是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 174 字

**回答：**
先区分图表类型和数据流：ECharts 等声明式图表适合业务仪表盘，D3 适合高度定制的 SVG/Canvas 可视化。工程上处理数据清洗、坐标与单位、响应式 resize、增量更新、空态和大数据抽样；图表结论应保留筛选条件与时间范围，避免视觉误导。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/京东高频面试题.md`

## 9. 主流 Agent 框架对比

> 被问 **1** 次｜来源：agent-interview-hub｜答案 172 字

| 框架 | 特点 | 适用场景 |
|-|-|-|
| LangChain | 生态丰富，组件多 | 快速原型 |
| LangGraph | 状态机式编排，可控性强 | 生产级应用 |
| AutoGen | 多 Agent 对话框架 | 多智能体协作 |
| MetaGPT | SOP 驱动的多 Agent | 软件工程任务 |
| CrewAI | 角色化多 Agent | 团队协作模拟 |

> 出处：`agent-interview-hub/通用知识/技术知识点汇总.md`

## 10. ACP 是什么？Agent Canvas 如何用 ACP 拉起第三方代理

> 被问 **1** 次｜来源：agent-interview-hub｜答案 166 字  
> ACP（Agent Client Protocol）是客户端与编码代理之间基于 JSON-RPC over stdio 的标准协议。Agent Canvas 的 Agent Server 把 Codex / Claude Code / Gemini CLI 等作为子进程拉起，通过 JSON-RPC 转发会话消息；代理自己管理 LLM、工具与执行，Canvas 只渲染与管控。  
> 出处：`agent-interview-hub/通用知识/Agent Harness与编码代理测评.md`

## 11. 压缩摘要的弊端是什么？怎么缓解

> 被问 **1** 次｜来源：zero2Agent｜答案 165 字  
> 弊端：摘要会丢失细节（具体代码行号、精确数字）。缓解方案：1) 把关键信息持久化到 MEMORY.md（不依赖摘要）；2) 压缩时用 LLM 判断哪些细节必须保留；3) 保留最近 N 轮完整消息不压缩（近期信息最重要）。

---

下一篇：Multi-Agent：子进程隔离与多渠道路由

> 出处：`zero2Agent/learn-openclaw/05-memory/index.md`

## 12. Opset是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 159 字

Opset可以理解为ONNX算子规范的版本号。ONNX不是只定义一个固定不变的算子集合，而是会随着深度学习框架和模型结构的发展不断更新算子定义。
每个Opset版本都会规定：

- 支持哪些算子
- 每个算子有哪些输入和输出
- 算子有哪些属性
- 算子的具体计算语义

因此，ONNX文件中不仅有模型结构，也会记录模型依赖的Opset版本。

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.2传统模型部署：ONNX与TensorRT.md`

## 13. ReAct框架详细讲讲

> 被问 **1** 次｜来源：agent-interview-hub｜答案 158 字  
> 回答思路：

- Reasoning + Acting的交替循环
- 流程：Thought（推理当前状态和下一步行动）→ Action（执行工具调用）→ Observation（获取结果）→ 循环
- 优势：相比纯推理（CoT），可以动态获取外部信息；相比纯行动，有推理过程可追溯
- 局限：推理链路长时可能出错，需要设置最大步数限制

> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 14. ReAct 框架的工作原理

> 被问 **1** 次｜来源：agent-interview-hub｜答案 154 字

**参考答案：**
ReAct = Reasoning + Acting，交替执行思考和行动：

```Plaintext

Thought: 分析当前情况，决定下一步
Action: 调用工具/执行操作
Observation: 观察执行结果
Thought: 基于结果继续推理
...循环直到任务完成

```

优势：思维链可追溯，行动有依据，比纯 CoT 更实用。

> 出处：`agent-interview-hub/阿里巴巴/面试题与面经.md`

## 15. Conversation Buffer 和 Window Buffer 的区别与取舍

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 154 字

**A：**Buffer 强调**完整保留**（直到触顶）；Window 强调**只保留尾部**。取舍：若任务强依赖「很久以前的一条约束」，纯 Window 会丢信息，需要配合摘要或长期记忆检索。
**追问应对：**可以补充 **「关键句提取」+ Window**：先抽取硬约束进 profile，再对对话做窗口截断。

---

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/05-记忆系统.md`

## 16. L1，L2正则化的区别，岭回归是L1正则化还是L2正则化

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 152 字

**L1正则化和L2正则化都是用来约束模型的复杂度，以避免过拟合。** L1正则化通过将模型参数的**绝对值之和**作为正则项，使得一些参数变为0，
从而达到特征选择的目的；L2正则化通过将模型参数的**平方和**作为正则项，使得参数的值都变小，从而使模型更加稳定。岭回归是一种使用L2正则化的线性回归模型。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/华为高频面试题.md`

## 17. 如何设计通用 Agent 框架

> 被问 **1** 次｜来源：agent-interview-hub｜答案 151 字

**参考答案：**
分层设计：

1. **接口层**：统一输入输出协议
2. **编排层**：任务分解、Agent 调度、流程控制
3. **能力层**：LLM 推理、工具调用、RAG 检索、记忆管理
4. **工具层**：标准化工具接口（MCP 协议）、工具注册发现
5. **兜底机制**：超时处理、错误恢复、人工介入触发

---

> 出处：`agent-interview-hub/阿里巴巴/面试题与面经.md`

## 18. 这个 (7, 7) 矩阵是什么意思

> 被问 **1** 次｜来源：llm-master｜答案 151 字

- 每一行代表一个 token
- 每一列也代表一个 token
- 位置 `[i, j]` 的值表示:第 i 个 token 对第 j 个 token 的"关注程度"

比如 `attention_scores[2, 0]` 就是"有"这个字对"远"这个字的关注分数。

##### 第三步:缩放(Scaled)

这是 Attention 论文里一个关键的小技巧。

> 出处：`llm-master/docs/llm/transformer/attention_code.md`

## 19. TCP和UDP的区别？HTTP/1.1和HTTP/2的区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 150 字  
> 回答思路：

- TCP：面向连接、可靠传输、拥塞控制；UDP：无连接、不可靠、低延迟
- HTTP/1.1：长连接、管道化；HTTP/2：多路复用、头部压缩、服务器推送、二进制帧

**Q5：代码题 - 反转链表（LeetCode 206）**

> 回答思路：迭代法，O(n)。追问了递归解法。

**二面（45分钟）**

> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 20. 为什么框架里的 scheduler 容易混淆

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 150 字

不少框架把“时间步离散 + 更新公式”一起封装为 scheduler，因此工程名称与理论概念不总是一一对应。替换 scheduler 或 sampler 也并非必然即插即用：prediction type、时间或 $\sigma$ 约定、输入缩放和终点处理必须与训练配置匹配，否则即使代码能运行，生成分布也可能已经错位。

> 出处：`AIGC-Interview-Book/AI视频基础（精华版）/02_AI视频生成核心架构.md`

## 21. 分类问题的交叉熵是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 150 字

**分类问题的交叉熵（cross-entropy）** 是一种用来衡量分类模型输出与真实标签之间差异的指标。在二分类问题中，交叉熵可以表示为以下公式：
$H(p, q) = -\sum_{c=1}^{2} p(c) \log(q(c))$
其中， $p$ 表示真实标签， $q$ 表示模型预测的标签， $N$ 表示样本数量。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/联想高频面试题.md`

## 22. 华为的昇腾芯片和NVIDIA GPU有什么区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 149 字  
> 回答思路：这题有点出乎意料。讲了CANN计算架构、与CUDA生态的差异、MindSpore框架的特点。坦诚说对昇腾了解不够深入，但表示很愿意学习。

**Q5：代码题 - LRU Cache（LeetCode 146）**

> 回答思路：双向链表+哈希表，O(1)的get/put。

**三面（主管面，35分钟）**

> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 23. DPO的loss是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 149 字

- 难度：⭐⭐⭐⭐
- 标签：#DPO #损失函数
- 公司：字节、阿里

**考点**：

- L = -E[log σ(β log(π_θ(y_w|x)/π_ref(y_w|x)) - β log(π_θ(y_l|x)/π_ref(y_l|x)))]
- y_w是chosen，y_l是rejected
- β控制偏离参考模型的程度

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 24. AI Agent的核心组件有哪些？ReAct框架讲一下

> 被问 **1** 次｜来源：agent-interview-hub｜答案 147 字  
> 回答思路：

- 核心组件：LLM大脑、规划器、记忆、工具、观察器
- ReAct = Reasoning + Acting，交替执行思考和行动
- 流程循环：Thought → Action → Observation → Thought → ...
- 与CoT的区别：CoT只思考不行动，ReAct能调用工具获取外部信息

> 出处：`agent-interview-hub/美团/真实面经-网络实录.md`

## 25. Agents中对于神经记忆网络的稀疏激活的步骤是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 147 字

仿生海马体的三阶段检索：
（1）模式完成：输入线索→激活相关记忆片段；
（2）模式分离：相似记忆差异化编码（如"咖啡杯"vs"茶杯"）；
（3）模式精炼：前额叶调控最终召回内容；
（4）性能：在LegalBot法律咨询系统中，检索准确率提升至89%，误检率降低至2.1%

> 出处：`AIGC-Interview-Book/AI多模态基础/多模态-前沿技术.md`

## 26. 灾难性遗忘怎么解决？EWC、LwF、重放机制分别是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 146 字  
> 回答思路：

- EWC（弹性权重巩固）：计算Fisher Information Matrix，对重要参数施加正则约束
- LwF（Learning without Forgetting）：用旧模型输出做知识蒸馏
- 重放机制：保留部分旧数据在新任务训练中混入
- 实际中最常用的是重放+LoRA的组合方案

> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 27. ToT 和 CoT 有什么区别

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 142 字

| 维度 | CoT | ToT |
|-|-|-|
| 推理结构 | 单路径链式推理 | 多路径树状搜索 |
| 适用任务 | 多步但路径较明确 | 搜索空间大、需要比较候选 |
| 成本 | 相对较低 | 较高 |
| 工程复杂度 | 简单提示即可实现 | 需要候选生成、评分、选择和回溯 |

ToT 的重点把候选路径显式化，并引入评估机制。

> 出处：`AIGC-Interview-Book/大模型基础/05_提示工程：应用大模型的高级方法.md`

## 28. Engram不是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 139 字

- **不是RAG**：Engram整个过程发生在模型内部，不需要外部文档，不返回原文片段
- **不是KV Cache**：KV Cache是当前上下文的运行时状态；Engram查的是预先训练好的静态记忆表
- **不是取代MoE**：MoE负责组合推理，Engram负责知识检索，两者互补

> 出处：`AgentGuide/docs/01-theory/10-deepseek-series.md`

## 29. ReAct 框架里三个字母代表什么？解决什么问题

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 139 字

**A：Reasoning + Acting**：在生成中交替进行 **推理（Thought）** 与 **行动（Action）**，并接收 **观察（Observation）**。它解决的是：模型仅「空想」容易偏离事实；通过 **显式推理 + 工具反馈** 把推理锚定在真实环境上。

---

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/01-基础概念.md`

## 30. 与传统检测器的区别

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 139 字

```Plaintext

特性传统检测器Grounding DINO
类别固定类别(如80类)开放类别(无限)
输入仅图像图像 + 文本
泛化需要重新训练零样本检测

```

**意义:** Grounding DINO 代表了目标检测向"视觉-语言多模态"方向的重要进展,为实现真正理解人类意图的智能视觉系统奠定了基础。

> 出处：`AIGC-Interview-Book/经典模型/目标检测高频知识点.md`

## 31. 你怎么看Agent的安全边界问题

> 被问 **1** 次｜来源：agent-interview-hub｜答案 136 字  
> 回答思路：

- 定义清晰的Action Space：Agent只能执行预定义的操作
- 分级权限：读操作自由，写操作需确认，危险操作需人工审批
- 沙箱执行：代码执行类Agent在隔离环境运行
- 输入验证：防止Prompt注入和越权操作
- 审计日志：所有Agent操作记录可追溯

> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 32. ZeRO Stage 1、2、3 分别分片什么？Stage 3 与 TP 有什么区别，为什么不必总选最高阶段

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 136 字

**参考思路：** Stage 1 分片优化器状态，Stage 2 再分片梯度，Stage 3 再分片参数。ZeRO 组织训练状态的分片与按需获取，TP 拆分同一层的计算。更高阶段可能带来更多通信，激活占用也仍需处理；LoRA 可训练参数较少时，部分状态原本已较小，应根据实际显存与耗时选择。

> 出处：`ai-agents-from-zero/33-微调显存优化与多卡训练.md`

## 33. LLaMA2和LLaMA1的主要区别和改进

> 被问 **1** 次｜来源：agent-interview-hub｜答案 135 字  
> 回答思路：

- GQA替代MHA：降低KV Cache显存占用
- 上下文长度从2048扩展到4096
- 训练数据量增加40%（2T tokens）
- RMSNorm替代LayerNorm
- SwiGLU激活函数替代ReLU
- 增加了RLHF对齐训练（LLaMA2-Chat）

> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 34. 什么是 AI Agent？与传统 AI/自动化脚本的核心区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 135 字

**参考答案：**
AI Agent 是具备自主感知环境、决策规划和执行行动能力的智能系统。与传统 AI 的区别：

- 传统 AI：输入→输出的单次映射（如分类器）
- 自动化脚本：预定义流程，无决策能力
- Agent：具备**自主循环**——感知→思考→行动→观察→再思考，能处理开放域任务

> 出处：`agent-interview-hub/阿里巴巴/面试题与面经.md`

## 35. 三个概念各自回答什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 135 字

- **Spatial：画面里有什么、在哪里。** 包括对象、纹理、形状、布局和局部结构。
- **Temporal：前后如何衔接。** 包括帧序、持续时间、状态依赖和事件展开过程。
- **Motion：内容怎样变化。** 包括目标位移、姿态与表情变化、形变、遮挡关系变化和相机运动。

> 出处：`AIGC-Interview-Book/AI视频基础（精华版）/01_AI视频基础概念.md`

## 36. PPO和DPO的区别？各自的优缺点

> 被问 **1** 次｜来源：agent-interview-hub｜答案 133 字  
> 回答思路：

- PPO需要Reward Model + Critic Model，训练流程复杂但效果天花板更高
- DPO直接从偏好对学习，不需要额外RM，更简单高效
- DPO通过重参数化技巧把RM目标转化为策略优化
- 讨论了GRPO（DeepSeek用的）作为两者的折中方案

> 出处：`agent-interview-hub/快手/真实面经-网络实录.md`

## 37. SFT的核心流程是什么？数据集怎么构建

> 被问 **1** 次｜来源：agent-interview-hub｜答案 127 字  
> 回答思路：

- 流程：数据准备→格式化（instruction/input/output）→选择基座模型→设置超参→训练→评估
- 数据构建：人工标注+合成数据+开源数据集，强调数据质量>数据量，多样性很重要
- 提到了数据去重、去毒、难度分级等数据清洗步骤

> 出处：`agent-interview-hub/快手/真实面经-网络实录.md`

## 38. NTK长度外推方法是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 126 字

- 难度：⭐⭐⭐⭐
- 标签：#NTK #长度外推
- 公司：字节、阿里

**考点**：

- Neural Tangent Kernel启发的ROPE外推
- 调整ROPE的base频率：base' = base × scale
- 低成本扩展上下文窗口

---

##### 第九部分：模型评估（2题）

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 39. 这个项目最大的技术难点是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 125 字

推荐答法：

```Plaintext

最大的难点不是把链路跑通，而是让结果可评估、可迭代。
最初 Demo 能回答，但不知道哪里好哪里坏。所以我先构建测试集，
再拆分 Recall@5、引用准确率、答案相关性三个指标，最后根据失败样本
反推切分、召回和 rerank 策略。

```

> 出处：`AgentGuide/docs/04-interview/21-storytelling.md`

## 40. Agent 架构的演进路线

> 被问 **1** 次｜来源：agent-interview-hub｜答案 122 字

**参考答案：**

1. **v1 - Prompt 驱动**：单次 LLM 调用，提示词工程
2. **v2 - 工具调用 + RAG**：Function Calling + 知识检索
3. **v3 - 多智能体 + 动态 Context**：多 Agent 协同、状态管理、自适应上下文

> 出处：`agent-interview-hub/小红书/面试题与面经.md`

## 41. 不同的Normalization之间有什么区别

> 被问 **1** 次｜来源：AgentGuide｜答案 122 字

- 难度：⭐⭐⭐
- 标签：#归一化 #对比
- 公司：字节、阿里（总结题）

**考点**：

- BatchNorm/LayerNorm/RMSNorm/GroupNorm对比
- 归一化维度的选择
- 不同任务的适用场景

---

##### 第二部分：PEFT 参数高效微调（8题）

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 42. CLM和MLM分别是什么，有什么区别

> 被问 **1** 次｜来源：AgentGuide｜答案 122 字

- 难度：⭐⭐⭐
- 标签：#CLM #MLM #预训练
- 公司：字节、阿里（基础题）

**考点**：

- CLM（Causal LM）：GPT，自回归生成
- MLM（Masked LM）：BERT，完形填空
- 区别：CLM单向，MLM双向；CLM生成，MLM理解

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 43. 介绍一下你对Attention机制的理解，QKV变换的作用是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 120 字  
> 回答思路：

- Q(Query)代表查询、K(Key)代表键、V(Value)代表值
- QKV通过线性变换将输入投影到不同子空间
- Q·K^T计算相似度，Softmax归一化后加权V
- Scaling（除以√d_k）防止点积过大导致梯度消失

> 出处：`agent-interview-hub/快手/真实面经-网络实录.md`

## 44. 合成数据的优缺点是什么？你们项目里用了合成数据吗

> 被问 **1** 次｜来源：agent-interview-hub｜答案 118 字  
> 回答思路：

- 优点：低成本获取大量标注数据、可控制数据分布、覆盖长尾场景
- 缺点：可能存在分布偏移、质量不可控、"model collapse"风险
- 项目中用GPT-4生成了部分QA对作为SFT训练数据，通过人工抽检+自动过滤保证质量

> 出处：`agent-interview-hub/快手/真实面经-网络实录.md`

## 45. ALiBi (Attention with Linear Biases)思路是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 114 字

- 难度：⭐⭐⭐⭐
- 标签：#ALiBi #位置编码
- 公司：字节、阿里

**考点**：

- 不用位置编码，直接在attention score上加线性bias
- bias ∝ 距离，距离越远bias越负
- 外推能力强，BloomZ使用ALiBi

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 46. 简述 Planner-Executor 架构及优缺点。

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 114 字

**A：Planner** 产出步骤或 DAG；**Executor** 逐步执行并可把结果反馈给 Planner **重规划**。优点：结构清晰、易加校验；缺点：规划一次可能不准，需 **迭代重规划**；两阶段可能增加延迟。

---

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/01-基础概念.md`

## 47. ToT 的局限是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 114 字

ToT 成本高、实现复杂、延迟大，并且评估器本身可能出错。
如果候选路径质量差，树搜索也可能在错误空间中扩展。
因此 ToT 适合高价值复杂任务，不适合简单问答和低延迟场景。

> 出处：`AIGC-Interview-Book/大模型基础/05_提示工程：应用大模型的高级方法.md`

## 48. 和 TypedDict、Pydantic 的区别

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 112 字

可以简单这样记：

- **TypedDict**：最像 Python 内部的“结构说明书”。
- **Pydantic**：最像 Python 内部的“结构 + 校验模型”。
- **JSON Schema**：最像系统之间共享的“协议文档”。

---

> 出处：`ai-agents-from-zero/14-输出解析器.md`

## 49. 面试官问：任务完成率怎么定义

> 被问 **1** 次｜来源：llm-master｜答案 111 字

可以这样答：
“我不会只按成功失败二分类。会把任务结果分成完整完成、部分完成、正确失败和错误失败。比如缺少订单号时，Agent 追问用户是正确失败；如果它没查到却编一个订单状态，就是错误失败。这样更能反映 Agent 的可靠性。”

> 出处：`llm-master/docs/llm/app/agent_evaluation.md`

## 50. 不同Attention之间的区别是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 109 字

- 难度：⭐⭐⭐
- 标签：#Attention #对比
- 公司：字节、阿里（总结题）

**考点**：

- Self/Cross/Sparse/Linear Attention对比
- MHA/MQA/GQA的权衡
- 不同场景的选择依据

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 51. Agent 的"记忆"和"上下文"有什么区别

> 被问 **1** 次｜来源：zero2Agent｜答案 105 字  
> 上下文是单次 LLM 调用时传入的 messages——有 token 上限，会话结束就消失。记忆是跨会话持久化的信息——用户偏好、项目规则、关键决策。Context Engine 的工作就是把合适的记忆加载进当前上下文。  
> 出处：`zero2Agent/learn-openclaw/05-memory/index.md`

## 52. 全程围绕AI Agent展开。先说说你理解的AI Agent是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 103 字  
> 回答思路：具备感知、规划、决策、执行和记忆能力的自主AI系统。区别于传统chatbot的核心在于自主性和工具使用能力。列举了ReAct、Plan-and-Execute、Multi-Agent等常见范式。  
> 出处：`agent-interview-hub/快手/真实面经-网络实录.md`

## 53. 大海捞针测试和概率探针分别是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 103 字

- 难度：⭐⭐⭐⭐
- 标签：#评估 #长文本
- 公司：字节、阿里

**考点**：

- 大海捞针：在长文本中插入事实，测试检索能力
- 概率探针：评估模型对位置的注意力分布
- 评估长上下文能力

---

##### 第十部分：工程实践（6题）

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 54. 分析一下DPO和PPO的区别

> 被问 **1** 次｜来源：AgentGuide｜答案 102 字

- 难度：⭐⭐⭐⭐⭐
- 标签：#DPO #PPO #对比
- 公司：字节、阿里（高频）

**考点**：

- PPO：需要reward model，训练复杂
- DPO：直接优化偏好，训练简单
- PPO更灵活，DPO更稳定高效

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 55. JVM垃圾回收了解吗？G1和ZGC的区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 101 字  
> 回答思路：

- G1：分Region管理堆内存，Mixed GC，停顿时间可预测
- ZGC：着色指针+读屏障，几乎无停顿（<10ms），支持TB级堆
- G1适合中小堆（几GB），ZGC适合大堆和低延迟场景

> 出处：`agent-interview-hub/美团/真实面经-网络实录.md`

## 56. 与同步的区别

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 97 字

|  | 同步 | 异步 |
|-|-|-|
| 等待 I/O | 阻塞整线程 | `await` 让出事件循环 |
| 并发模型 | 多线程/多进程 | 单线程多协程 |
| 适合 | 脚本、CPU | API 调用、高并发网关 |

> 出处：`AIGC-Interview-Book/编程基础：Python/Python进阶知识高频考点.md`

## 57. 你觉得AI Agent的终极形态是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 94 字  
> 回答思路：终极形态是"数字员工"——能理解复杂目标、自主规划和执行、从经验中学习改进。但还需要解决可靠性、安全性、成本等问题。短期内更可能是human-in-the-loop的协作模式。  
> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 58. Group Normalization (GN) 和 Instance Normalization (IN)的区别是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 94 字

- 难度：⭐⭐⭐
- 标签：#归一化 #GN #IN
- 公司：美团、字节

**考点**：

- GN：在通道维度分组归一化
- IN：每个样本每个通道独立归一化
- 应用：GN用于小batch，IN用于风格迁移

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 59. Adam和动量优化的SGD效率上的区别

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 93 字

**Adam相对于动量优化的SGD有自适应性、速度快和可靠性高的优点。** Adam能够自适应地调整每个参数的学习率，从而在不同的参数空间下能够更加快速地收敛，
并且对超参数的选择不太敏感。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/联想高频面试题.md`

## 60. 生成器和迭代器的区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 92 字  
> 回答思路：

- 迭代器：实现\_\_iter\_\_和\_\_next\_\_方法的对象
- 生成器：用yield关键字的函数，是迭代器的简便实现
- 生成器惰性求值，节省内存
- 应用：处理大文件、数据流

> 出处：`agent-interview-hub/百度/真实面经-网络实录.md`

## 61. LCEL 帮你解决的不是“少写几行代码”，而是什么问题

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 85 字

**参考思路：** 它让输入格式化、模型调用、解析、分支、并行和后处理都变成可组合的 Runnable。重点是流程结构清楚、可复用、可流式、可批处理，而不是管道符看起来简洁。

> 出处：`ai-agents-from-zero/15-LCEL与链式调用.md`

## 62. 你有使用过哪些测试框架

> 被问 **1** 次｜来源：agent-interview-hub｜答案 79 字  
> 回答思路：pytest（Python）、JUnit（Java）、Selenium（Web自动化）。讲了pytest的fixture和parametrize。  
> 出处：`agent-interview-hub/美团/真实面经-网络实录.md`

## 63. 鞍点与局部最小值的区别

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 78 字

局部最小值是指在一个小范围内，函数值小于或等于该范围内其他点的值。鞍点虽然在某些方向上是最小值，但在其他方向上是最大值，因此既不是纯粹的最小值也不是最大值。

> 出处：`AIGC-Interview-Book/机器学习基础/机器学习优化方法知识点.md`

## 64. OpenHands 经典架构为什么可审计

> 被问 **1** 次｜来源：agent-interview-hub｜答案 77 字  
> 事件流架构（EventStream）把代理动作、观察、状态变化都记为事件，执行在 Docker 沙箱中发生；任何一步都可以全量回放，天然满足审计与调试需求。  
> 出处：`agent-interview-hub/通用知识/Agent Harness与编码代理测评.md`

## 65. 详细讲讲你的Agent项目架构

> 被问 **1** 次｜来源：agent-interview-hub｜答案 72 字  
> 回答思路：画了完整的架构图，从用户输入→意图识别→任务规划→工具调用→结果整合→输出的完整流程。讲了使用LangGraph做工作流编排的细节。  
> 出处：`agent-interview-hub/快手/真实面经-网络实录.md`

## 66. 的本质-智能涌现失败

> 被问 **1** 次｜来源：LLMForEverybody｜答案 63 字

大模型的本质是next-token prediction，是一个语言模型，而大模型之所以能冠以智能呢个，是因为它出现了智能涌现.

> 出处：`LLMForEverybody/08-第八章-大模型企业落地/大模型复读机问题.md`

## 67. Agent 的核心组件有哪些

> 被问 **1** 次｜来源：agent-interview-hub｜答案 50 字

**参考答案**：LLM（大脑）+ Memory（记忆）+ Tools（工具）+ Planning（规划）

> 出处：`agent-interview-hub/通用知识/Agent核心概念面试题-进阶篇.md`

## 68. 问Agent的工具tool的设计，是否是workflow形式

> 被问 **1** 次｜来源：AgentGuide｜答案 46 字

- 难度：⭐⭐
- 岗位：开发岗重点
- 标签：#工具设计 #Workflow
- 公司：字节(真题)

---

> 出处：`AgentGuide/docs/04-interview/03-agent-questions.md`

## 69. 你应聘这个岗位的优势和劣势是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 43 字  
> 回答思路：优势是有完整的RAG系统从0到1的经验，劣势是在大模型预训练方面实践较少。  
> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 70. DeepSeek-V3 的主要创新点是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 42 字

- 难度：⭐⭐⭐
- 要求：读过论文原文
- 标签：#论文解读 #DeepSeek #MoE

---

> 出处：`AgentGuide/docs/04-interview/05-algorithm-specialized.md`

## 71. 你遇到过的最大挫折是什么？怎么克服的

> 被问 **1** 次｜来源：agent-interview-hub｜答案 37 字  
> 回答思路：讲了一个项目延期的经历，如何通过调整方案和加班赶进度完成交付。  
> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 72. Parlant vs 其他框架：关键差异

> 被问 **1** 次｜来源：AgentGuide｜答案 33 字

在讨论总结前，我们先看看Parlant与主流Agent框架的对比：

> 出处：`AgentGuide/docs/02-tech-stack/22-parlant-agent-compliance-deep-dive.md`

## 73. Agentic AI vs 传统 AI vs 生成式 AI 的区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 29 字

**考察点**：理解 Agent 的自主性、工具使用、规划能力

> 出处：`agent-interview-hub/通用知识/Agent核心概念面试题-进阶篇.md`

## 74. 你理想的工作是什么样的

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 26 字

1. 关于你以后的工作打算，你有什么想法？
2. 职业规划

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试经验汇总.md`

## 75. API 框架选型：FastAPI vs Flask vs Django

> 被问 **1** 次｜来源：AgentGuide｜答案 24 字

- 难度：⭐⭐
- 标签：#API框架 #后端开发

---

> 出处：`AgentGuide/docs/04-interview/06-development-specialized.md`

## 76. Agent 的自主性边界应该如何定义

> 被问 **1** 次｜来源：agent-interview-hub｜答案 23 字

**考察点**：哪些操作需要审批、风险等级划分

> 出处：`agent-interview-hub/通用知识/Agent核心概念面试题-进阶篇.md`

## 77. 文档解析框架选型：LlamaParse vs Unstructured vs PyMuPDF

> 被问 **1** 次｜来源：AgentGuide｜答案 22 字

- 难度：⭐⭐
- 标签：#文档解析 #RAG

---

> 出处：`AgentGuide/docs/04-interview/06-development-specialized.md`

## 78. 了解过哪些 Agent 设计范式

> 被问 **1** 次｜来源：zero2Agent｜答案 22 字

7. 讲一下 Agent 里的长短期记忆分别是什么

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-07-23-滴滴-AI-Agent-后端面经.md`

## 79. 了解过哪些 Agent 设计范式

> 被问 **1** 次｜来源：zero2Agent｜答案 22 字

7. 讲一下 Agent 里的长短期记忆分别是什么

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 80. Causal Mask 是什么？为什么需要

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 19 字

1. Tokenizer 对模型性能的影响

> 出处：`LLM-Agent-Interview-Guide/10-RealQuestions/01-ByteDance-Questions.md`

## 81. ReAct Agent 的工作原理是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 12 字

**LangGraph**

> 出处：`agent-interview-hub/通用知识/LangChain与LangGraph深度解析.md`

## 82. Re-ranking 的原理？Bi-Encoder vs Cross-Encoder 的区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 83. Lost in the Middle 问题是什么？如何解决

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 84. AI Agent 的核心组件有哪些

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 85. 这个平台现在是什么状态？已经上线了吗

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 86. 为什么设计主从架构，而不是一个 Agent 直接完成所有任务

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 87. 自进化 Agent 与长期记忆 Agent 有什么区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 88. 用户目标是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 89. 为什么 workflow 不够

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 90. 最大步数和停止条件是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 91. 工具注册机制是什么？新增工具是加配置、加函数，还是改核心逻辑

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 92. Context 怎么组装？system、history、memory、retrieved context、tool result 的顺序是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 93. 项目中遇到的最大挑战是什么?你是如何解决模态异构性问题的

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 94. 架构对比:当前主流LLM(如 Llama、Qwen、ChatGLM)在架构设计上有何异同

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 95. 你的四层记忆架构在学术分类体系（Episodic / Semantic / Procedural）中分别对应什么

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 96. 你了解 MemGPT 吗？它和你的分层记忆有什么异同

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 97. Titans 的 Neural Memory 和外挂记忆系统有什么本质区别

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 98. OmniMem 的 MAU 原子化和你的记忆分层有什么异同

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 99. EvoSkills 和 Trace2Skill 的本质区别是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 100. Self-Instruct 和 Evol-Instruct 的区别是什么？各适合什么场景

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 101. AgenticRAGTracer 的 Dependency Irreducibility 是什么意思？为什么那么重要

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 102. DataFlow 和传统逐个写脚本的数据处理方式有什么本质不同

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 103. Hermes 和 OpenClaw 的本质区别是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 104. Hermes 的 Periodic Nudge 是什么？为什么重要

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 105. OpenClaw 的架构核心是什么

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 106. KTClaw 和 OpenClaw 是什么关系？你做了什么 OpenClaw 没有的事

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 107. Prefix cache 命中率高，但 P99 变差，可能是什么原因

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 108. Inpainting 为什么容易出现边界和光照不一致

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 109. 数据去重太强会不会损害长尾概念学习

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 110. 如何定位某个概念来自训练数据记忆还是组合泛化

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 111. 怎样为 Web / GUI Agent 构建环境模型？状态和动作如何定义

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 112. 我的场景为什么需要 Agent，而不是普通 workflow

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 113. 深层本质差异

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 114. 股票还是期权，授予数量与计价方式是什么，是否存在 cliff、逐年归属或交易限制

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 115. 它的核心机制是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 116. 当前系统更偏固定 Workflow、ReAct、Plan-and-Execute 还是混合架构？在什么条件下会从 Agent 退回确定性流程

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 117. KL散度和交叉熵的区别

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 118. Encoder-Decoder 架构适合什么任务

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 119. 短期记忆和长期记忆有什么区别

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 120. 漏桶算法是什么

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 121. 漏桶算法是什么

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 122. 短期记忆和长期记忆有什么区别

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 123. 它的来源是什么，能否验证

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 124. 与传统框架的对比

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 125. 输入、输出和失败终态是什么

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）