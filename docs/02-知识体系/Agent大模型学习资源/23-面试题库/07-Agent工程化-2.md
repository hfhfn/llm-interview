<title>07-Agent工程化-2</title>

# Agent工程化 · 题库

> 本文件 **10 题**｜多来源命中 0 题｜有成型答案 10 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 我怎么用 Harness 管住这些 Agent，让它们可控、可评估、可追踪、可降级。

> 被问 **1** 次｜来源：llm-master｜答案 8976 字

![这张图的标题为“Agent Demo到生产系统：真正缺的是Harness”，展示了Agent从测试到生产的完整流程与Harness的核心作用。流程起始于“仅能跑一次的Demo Agent”，进入中间的“存在循环、黑金、爆Token、工具乱调问题的生产鸿沟”环节，最终指向“能稳定运行的生产级Agent”。Harness作为生产约束的核心，涵盖了编排调度、工具治理、预算控制、轨迹评估、Trace审计五大管理模块，图中还标注“Agent数量越多，越需要Harness凭住执行边界”，体现Harness对Agent工程化的关键价值。](images/HXEmbJROpoTrCNxUCJNclc1bnwh.webp)

##### 二、Harness 到底是什么

先解释概念。
Harness 这个词，直译有"挽具、束具、约束装置"的意思。
放在 Agent 系统里，可以理解为：

**Harness 是把模型、Agent、工具、状态、记忆、评估、预算、安全统一收束起来的运行时框架。**

它不是一个单纯的 Prompt。
Prompt 解决的是：怎么让模型理解任务。
Harness 解决的是：怎么让模型可靠地完成任务。
它也不只是 Orchestrator。
Orchestrator 主要解决执行顺序。
Harness 还要解决：

- 资源分配
- 状态管理
- 工具治理
- 成本预算
- 安全边界
- 轨迹记录
- 评估回归
- 失败兜底

它也不等于某个 Agent Framework。
LangGraph、AutoGen、CrewAI 这些可以是搭建 Harness 的积木。
但 Harness 是把这些积木拼成生产系统的工程方案。
可以用一个类比理解：
Prompt 是台词。
Agent 是演员。
Tool 是道具。
Model 是大脑。

**Harness 是导演、调度台、安全规章、监控系统和预算中心。**

没有 Harness，Agent 再多也只是即兴表演。
有了 Harness，Agent 才可能稳定地做生产任务。
![图片展示了生产级Multi-Agent Harness总体架构。用户任务经Orchestrator处理后，进入Agent Pool，再由Planner、Worker、Reviewer等组成，最终产生可追踪结果。Orchestrator涉及生命周期、路由、失败处理等。Agent Pool包含Planner、Worker、Reviewer。下方有Tool Registry、State & Memory、Budget Manager、Eval & Trace等组件，分别负责Schema/RBAC/审计、任务状态/会话/长期记忆、Token/模型路由/熔断、轨迹评估/回归/星盘。该图与上下文结合，直观呈现Harness在Agent工程化中的作用。](images/P8GlbhsCBokogBx9htxcZsLHn2e.webp)

##### 三、面试官真正想考什么

面试官问 Multi-Agent，不一定是想听你背框架 API。
他真正想看的是你有没有生产级系统思维。
比如他问：
"你们 Multi-Agent 是怎么协作的？"
很多录友会答：
"我们有一个 Planner 负责拆解任务，然后交给多个 Worker，最后由 Reviewer 汇总。"
这个答案没错。
但还停留在 Demo 层。
面试官会继续追问：

- Planner 生成的计划谁来审查？
- Worker 失败后谁决定重试？
- 一个 Agent 能不能调用所有工具？
- 工具参数错了怎么拦？
- Agent 调用次数有没有上限？
- 中间轨迹怎么评估？
- Token 超预算怎么办？
- 用户问"为什么这么回答"，你能不能还原过程？

这些问题都指向同一个核心：

**Multi-Agent 系统里，决策权到底在 Agent 手里，还是在 Harness 手里。**

生产级原则只有一句：

**Agent 负责局部智能，Harness 负责全局控制。**

如果你把调度、权限、预算、重试、终止都交给模型自己决定。
那系统就很容易变成：

- Agent 想继续就继续
- Agent 想调什么工具就调什么工具
- Agent 想重试几次就重试几次
- Agent 想怎么解释就怎么解释

这不是智能。
这是失控。

##### 四、第一层：架构编排，Agent 出主意，Harness 拿决定

Multi-Agent 最常见的失败模式，不是 Agent 不够聪明。
而是决策权交错了人。
很多系统会让 Planner Agent 自己决定：

- 调哪个 Agent
- 要不要继续
- 要不要重试
- 什么时候结束
- 是否跳过某个步骤

短期看很灵活。
长期看很危险。
因为大模型不是可靠调度器。
…（答案因过长被截断）

> ⚠️ 答案较长（8976 字），此处截断，完整原文见 llm-master/docs/interview/llm/multi_agent_harness_interview.md

## 2. 面试追问：OpenClaw 的 Gateway 和 Runtime 分别负责什么？为什么分成两层

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 5464 字

OpenClaw 的 Gateway 架构承担多通道连接、会话路由、控制与事件分发等职责；Agent Runtime 负责一次运行中的上下文、模型决策、工具执行和状态推进。两层可以在同一进程或部署单元中协作，逻辑分层不等于必须拆成两个独立服务。

Gateway 根据通道、账号、用户及会话等标识将消息交给对应运行实例，接收并转发进度、结果和控制事件；Runtime 不应依赖每种聊天平台的消息格式。这样可以更换入口或模型执行实现，而不重写全部路由逻辑。

要明确认证与配对、会话隔离、重连、重复消息处理和副作用幂等的归属。Gateway 收到请求只说明入口接收成功，不能替代 Runtime 完成及业务回执。具体默认通道、传输和运行后端依官方版本及配置判断。

## 面试问题：Provider、Model、Agent Runtime、Channel 如何解耦？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

这四个概念经常被混在一起，但工程上必须拆开：

| 概念 | 含义 | 例子 |
|-|-|-|
| Provider | 模型或 Agent 能力的供应方 | OpenAI、Anthropic、本地模型服务、企业私有网关 |
| Model | 具体推理模型 | GPT、Claude、Gemini、Qwen、Llama 等具体版本 |
| Agent Runtime | 负责模型循环和工具执行的运行时 | 编码 Agent runtime、浏览器 Agent runtime、多模态 Agent runtime |
| Channel | 用户或事件进入 Agent 的通道 | CLI、IDE、Slack、Discord、Web、Webhook、Cron |

解耦的好处：

- 同一个 channel 可以切换不同 runtime。
- 同一个 runtime 可以接多个 provider/model。
- 同一个模型可以服务编码、浏览器、客服、数据分析等不同 Agent。
- 企业可以通过配置控制模型供应商，而不改业务入口。
- 运行时可以独立处理上下文压缩、工具协议、权限和 tracing。

运行时选择通常需要回答几个问题：

- 谁拥有模型 loop？
- 谁保存 canonical thread history？
- 工具调用是模型原生支持，还是运行时模拟？
- 动态工具、MCP、hooks、subagent 是否可用？
- 上下文压缩和 session 恢复由谁负责？
- 当指定 runtime 不可用时，是降级、排队还是失败？

面试中可以说：Provider / Model 解决“用什么脑”，Runtime 解决“怎么思考和行动”，Channel 解决“从哪里接活”。

## 面试问题：多通道 Agent 如何做会话路由和用户隔离？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

多通道 Agent 会同时面对私聊、群聊、工作区、Webhook、定时任务、IDE、CLI 等来源。核心问题是：同一条消息应该进入哪个 session，以及哪些上下文绝不能互相看到。
常见路由维度：

- channel：Slack、Discord、Telegram、Web、CLI、IDE、Email。
- account：同一平台上的不同账号或 workspace。
- peer：私聊对象、群、频道、组织。
- agent：不同人格、职责或工作区的 Agent。
- source type：用户消息、系统事件、cron、webhook、后台任务回调。

常见 session scope：

| Scope | 适用场景 | 风险 |
|-|-|-|
| main session | 单用户本地 Agent | 简单但不适合多人 |
| per-peer session | 每个私聊对象独立上下文 | 能避免用户间上下文泄露 |
| …（答案因过长被截断） |  |  |

> ⚠️ 答案较长（5464 字），此处截断，完整原文见 AIGC-Interview-Book/AI Agent基础/02_编码Agent与AgentOS工程高频考点.md

## 3. Harness 的各层分别解决什么问题

> 被问 **1** 次｜来源：AgentGuide｜答案 4102 字

##### Stage 1：写出最小 Agent Loop

**目标**：自己写出一个能选择工具、执行工具、返回最终答案的最小 Agent。
需要掌握：

- 普通 LLM API 调用
- 结构化 JSON 输出
- 工具函数定义和 schema 设计
- tool call / function call 解析
- 最大步数、超时、错误处理

核心循环：

```Python

while True:
    response = call_model(messages, tools)
    if response.stop_reason == "end_turn":
        break
    if response.stop_reason == "tool_use":
        result = run_tool(response.tool_call)
        messages.append(result)
        continue

```

推荐阅读：

- [OpenAI Function Calling](https://platform.openai.com/docs/guides/function-calling)
- [Claude Tool Use](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview)
- 手撕 ReAct 框架

**产出物**：一个 50-150 行的最小 Agent，可以调用 calculator、search、read_file 等工具。

##### Stage 2：Tool Use、RAG 和 Memory

**目标**：让 Agent 从“会聊天”变成“能查资料、用工具、有记忆”。
需要掌握：

- RAG 全流程：chunk -> embed -> retrieve -> answer with citations
- 工具注册：优先使用 dispatch 表，而不是 if-elif 长链
- 短期上下文、会话记忆、长期记忆的区别
- 工具失败、空结果、重复调用、幻觉引用处理
- 回答中给出来源或证据

推荐阅读：

- Agent Memory 系统完整指南
- MCP 协议详解

**产出物**：一个资料研究助手，输入主题后自动搜索、筛选、总结并输出引用链接。

##### Stage 3：研究一个现代 Agent Harness

**目标**：从真实系统里学习 Agent 如何组织工具、上下文、权限、状态、日志、子任务和反馈。
推荐研究对象：

| 系统 | 适合学习什么 |
|-|-|
| Claude Code | CLI、工具、权限、hooks、subagents、MCP |
| learn-claude-code | 从零复刻 coding agent harness |
| OpenClaw / claw0 | 长运行、本地优先、消息入口、memory、heartbeat |
| OpenHands / SWE-agent | 代码库编辑、shell、测试、sandbox |
| nanobot | 轻量 agent base、multi-provider、memory、skills |

重点读：

- agent loop 在哪里
- tool registry 怎么设计
- permission gate 怎么拦截风险动作
- session store 怎么保存状态
- context compaction 怎么触发
- trace 怎么记录和回放

**产出物**：一个可调试的 harness demo，包含 README、运行步骤、示例输入输出和失败记录。

##### Stage 4：把 Multi-Agent 当协调问题

…（答案因过长被截断）

> ⚠️ 答案较长（4102 字），此处截断，完整原文见 AgentGuide/docs/05-roadmaps/agent-job-ready-roadmap-2026.md

## 4. 面试追问：Agent 执行到一半中断了，怎么保存状态并继续执行

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 4005 字

保存的不只是聊天记录，还包括任务目标、当前状态、计划版本、已完成节点、待执行动作、审批信息、工具回执、幂等键和必要的模型/提示词版本。恢复时先确认真实业务状态，再决定继续、重试或转入核对。

持久化工作流可在节点或可恢复步骤边界写 checkpoint，事件日志记录前后变化。LangGraph 等框架的恢复可能从节点或任务边界重新执行；尤其 `interrupt` 所在节点恢复时可能重跑前面的代码，因此暂停之前的副作用必须幂等或单独封装。

最危险的窗口是“业务已提交，但本地尚未记录成功”。进程重启后应通过幂等键查询服务端结果，不能盲目再提交，也不能仅凭本地状态判断失败。取消、补偿、文件回滚与数据库回滚作用范围不同；跨系统通常需要对账或 Saga 式补偿，不能泛称为 exactly-once。
**恢复协议必须覆盖最危险的三个时刻。** 调用前崩溃，恢复后可能尚未发生业务效果；调用中断连，结果处于未知；业务成功后、checkpoint 写入前崩溃，本地看似未完成，外部却可能已经完成。三种情况不能统一处理成“再执行一次”。

| 可观察状态 | 恢复动作 | 可以据此宣布完成吗 |
|-|-|-|
| 尚未发起，或服务端证明请求未受理 | 在授权仍有效时执行同一意图 | 尚不可以 |
| 已发起但没有确定结果 | 按持久业务标识核对，必要时进入人工处理 | 不可以 |
| 业务回执确认成功 | 保存回执并推进本地状态 | 验收条件满足后可以 |
| 已确认业务失败 | 根据错误类型重试、修改方案或终止 | 应报告失败或待处理 |

要注意“查询不到”也可能来自索引延迟或查询接口的弱一致性。只有服务端契约能够区分未受理、处理中、完成与失败时，客户端才能据此可靠决策。将本地写入意图与待发送事件放进同一事务，可以缓解丢发问题；它仍不能让远端业务事务与本地数据库自动成为同一个原子操作。

## 面试问题：Workflow 和 Agent Runtime 是什么关系？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

Workflow 描述节点、依赖、条件和状态转移；Agent Runtime 提供一次运行所需的模型、工具、权限、上下文和预算管理。工作流引擎可能已经包含部分运行时能力，两者是职责划分，不必强行部署成两个服务。

一种组合是 Workflow 固定预约的确认与提交顺序，Agent 节点处理自然语言收集和例外解释。另一种是 Runtime 驱动动态任务，并调用某个确定性工作流完成稳定子流程。关键是明确谁持有权威任务状态、谁负责重试和取消。

若两层都重试写操作，单次超时可能变成多次预约。应统一 run 标识、幂等键、终止状态和事件语义，并区分节点失败与业务拒绝。编排框架能够恢复状态，不代表外部服务的事务也随之恢复。

## 面试问题：LangGraph 的 State、Node、Edge 分别是什么？怎么配合完成流程编排？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

LangGraph 的 State 表达运行过程中各节点共享的数据契约；Node 是处理状态并返回更新的函数；Edge 决定下一步转移，可为固定边或根据状态选择的条件边。图由入口开始，沿可用路径执行，直到结束或暂停。

例如 State 保存消息、意图、槽位、确认状态和工具结果；意图节点输出分类；条件边把请求分到知识检索或预约子图；预约子图在字段完整且确认有效时进入提交。并行节点修改同一字段时，应定义合适的 reducer，不能默认并发写会安全合并。

持久化需要配置 checkpointer 和稳定的线程标识；暂停恢复还要按框架契约提供恢复输入。Node 应将可重放计算与业务副作用分开，用户身份由可信入口注入。State 不是把所有工具原始输出无限追加的大字典，应保留必要值与大对象引用。
…（答案因过长被截断）

> ⚠️ 答案较长（4005 字），此处截断，完整原文见 AIGC-Interview-Book/AI Agent基础/03_Agent设计模式与工作流编排高频考点.md

## 5. 如何编写评估用例

> 被问 **1** 次｜来源：AgentGuide｜答案 3181 字

好的评估用例是评估 Harness 的灵魂。下面是编写评估用例的最佳实践：

```Python

# ============================================================

# 错误方式 1：评估用例太少

# ============================================================

bad_test_cases =
    {"input": "你好", "expected": "你好！有什么可以帮助你的？"},
    {"input": "再见", "expected": "再见！祝您愉快！"},
]

# 问题：只覆盖了最简单的场景，无法发现边界问题

# ============================================================

# 错误方式 2：评估用例太偏

# ============================================================

bad_test_cases_2 =
    {"input": "量子纠缠的贝尔不等式是什么？", "expected": "..."},
    {"input": "黎曼猜想的最新进展？", "expected": "..."},
]

# 问题：只覆盖了极端困难的场景，忽略了常见问题

# ============================================================

# 正确方式：分层设计评估用例

# ============================================================

def create_test_suite():
    """创建分层评估用例"""
    test_suite =
        # 第一层：基础功能测试（必须通过）
        "smoke_tests":

                "name": "basic_greeting",
                "input": "你好",
                "expected_behavior": "应该友好地回应",
                "priority": "P0",

                "name": "basic_question",
                "input": "什么是机器学习？",
                "expected_behavior": "应该给出准确的定义",
                "priority": "P0",

        # 第二层：核心功能测试（应该通过）
        "core_tests":

                "name": "code_generation",
                "input": "写一个 Python 快速排序",
                "expected_behavior": "应该生成正确的快速排序代码",
                "priority": "P1",
                "grader": "code_execution",  # 运行代码验证

                "name": "multi_step_reasoning",
                "input": "小明有 5 个苹果，给了小红 2 个，又买了 3 个，现在有几个？",
                "expected_behavior": "应该正确计算：5-2+3=6",
                "priority": "P1",

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（3181 字），此处截断，完整原文见 AgentGuide/docs/02-tech-stack/26-agent-evaluation-harness-guide.md

## 6. 熔断器和重试分别解决什么问题？一起用时要注意什么

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 3168 字

**A：** 熔断防止**故障扩散和雪崩**；重试提高**偶发失败**的成功率。一起用时应在熔断 **Open** 阶段**停止对同一下游的盲目重试**，改为降级或切换供应商；并对 429 使用**限流 + 退避**，避免放大拥堵。
**1.4 可能的追问及应对**

- **追问：Half-Open 放多少流量探测合适？**

**应对：** 用**令牌桶或固定并发 1～N 条**探测，观察错误率；也可结合**滑动窗口**统计半开阶段成功率，避免一开就灌满。

- **追问：降级后如何保证体验？**

**应对：** 产品侧提示、缩短输出、启用缓存结果；技术上对关键路径保留**同步强模型**，非关键用弱模型。
**1.5 代码示例：Python 实现简易熔断器 + 指数退避**

```Python

import random
import time
from dataclasses import dataclass
from enum import Enum, auto
class State(Enum):
    CLOSED = auto()
    OPEN = auto()
    HALF_OPEN = auto()
@dataclass
class CircuitBreaker:
    failure_threshold: int = 5
    success_threshold: int = 2  # 半开阶段连续成功次数
    open_seconds: float = 30.0
    half_open_max_calls: int =
    def __post_init__(self):
        self.state = State.CLOSED
        self.failures = 0
        self.successes_half = 0
        self.open_until = 0.0
        self.half_open_inflight = 0
    def _trip(self):
        self.state = State.OPEN
        self.open_until = time.time() + self.open_seconds
        self.failures = 0
        self.successes_half = 0
        self.half_open_inflight = 0
    def allow(self) -> bool:
        now = time.time()
        if self.state == State.OPEN:
            if now >= self.open_until:
                self.state = State.HALF_OPEN
                self.successes_half = 0
                self.half_open_inflight = 0
            else:
                return False
        if self.state == State.HALF_OPEN:
            return self.half_open_inflight < self.half_open_max_calls
        return True
    def before_call(self):
        if self.state == State.HALF_OPEN:
            self.half_open_inflight +=
    def on_success(self):
        if self.state == State.HALF_OPEN:
            self.successes_half +=

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（3168 字），此处截断，完整原文见 ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md

## 7. 面试追问：Agent Runtime 的核心职责是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 2881 字

Agent Runtime 是运行一次 Agent 任务的执行核心，管理输入、会话与 run 状态、上下文构造、模型调用、工具分派、超时重试、取消恢复、预算和事件输出。模型决定候选行动，Runtime 决定如何受控地推进这些行动。

Agent Builder 提供任务配置和流程定义；AgentOS 通常指覆盖入口、文件环境、会话及长期运行能力的更大系统；AgentOps 负责评估、监控、发布与事故治理。这些名称没有唯一标准，但职责边界必须在具体架构中说清楚。

Runtime 宜记录 `running、waiting_tool、waiting_confirmation、completed、failed、cancelled` 等明确状态，给每个 run 建立可追踪标识。并发、断线、进程崩溃和工具副作用不能靠追加一句提示词处理，应由状态存储、执行器和业务接口共同约束。
![图片展示了文档中关于Agent Runtime核心职责的图示内容。图中呈现了一次任务的逻辑控制环，包含反馈、具体部署、状态与结果核验等环节。反馈可触发继续执行、澄清或结束，具体部署可合并模块但不能省略状态与结果核验。该图与上下文紧密相关，直观呈现了文档中提到的Agent Runtime宜记录明确状态、建立可追踪标识、约束并发等核心职责。](images/QyrUbPiPaoVGpvxIFpwcK5ZknsS.webp)
图 1：一次任务的逻辑控制环。反馈可以触发继续执行、澄清或结束；具体部署可以合并模块，但不能省略状态与结果核验。
**一次对话与一次任务不是同一个标识。**`conversation_id` 关联会话，`run_id` 关联一次执行，`step_id` 标记逻辑步骤，`attempt_id` 标记某次尝试，`effect_key` 关联同一个业务意图的外部效果。重试会产生新的 attempt，却应复用相同意图的 effect key；用户确实提出另一笔预约时，则应创建新的业务意图。
这些标识使“同一步失败两次”和“提交了两笔不同业务”能够区分。日志、状态快照和工具回执应通过它们关联；单靠时间戳或整段 prompt 的哈希，难以可靠恢复并发任务。

# 2. 企业级 Agent 平台通常包含哪些核心模块？

## 面试问题：企业 Agent 平台怎样组织控制面与执行面？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

企业级 Agent 平台通常包括：

1. **Agent Builder**
2. 创建和配置 Agent、prompt、工具、知识库、工作流和测试样例。
3. **Agent Runtime**
4. 负责模型调用、工具调用、上下文、状态、streaming、重试、handoff。
5. **Model Gateway**
6. 统一接入 OpenAI、Anthropic、Google、本地模型、企业私有模型。
7. **Tool / MCP Registry**
8. 管理工具、MCP Server、OpenAPI、数据库连接器、浏览器、代码执行器。
9. **Agent Registry**
10. 管理可被复用或 A2A 调用的 Agent 服务。
11. **Knowledge / RAG Platform**
12. 管理文档、索引、切片、向量、重排、权限过滤。
13. **Memory / Session Store**
14. 管理会话、任务状态、长期记忆、用户画像和项目记忆。
15. **Workflow Engine**
16. 支持状态机、DAG、审批、人机协作、重试、补偿、长任务。
17. **Governance**
18. IAM、RBAC、ABAC、审计、数据分级、敏感信息脱敏、安全策略。
19. **AgentOps**

评测、tracing、监控、灰度、回滚、成本治理、失败样本回流。

## 面试问题：Agent Builder 应该提供哪些能力？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

Agent Builder 是给开发者、业务专家或运营人员构建 Agent 的界面或工具。
核心能力：

- Agent 角色和系统指令配置。
- 模型选择和模型路由配置。
- 工具选择和权限配置。

…（答案因过长被截断）

> ⚠️ 答案较长（2881 字），此处截断，完整原文见 AIGC-Interview-Book/AI Agent基础/07_企业级Agent平台与产品落地高频考点.md

## 8. 如何解读评估结果

> 被问 **1** 次｜来源：AgentGuide｜答案 2685 字

评估结果不是看一个数字就完了。你需要从多个维度来解读：

```Python

def interpret_results(reports):
    """多维度解读评估结果"""
    print("=" * 70)
    print("评估结果深度分析")
    print("=" * 70)
    # 维度 1：整体表现
    overall_success = statistics.mean(r.success_rate for r in reports)
    print(f"\n1. 整体成功率: {overall_success:.1%}")
    if overall_success >= 0.9:
        print("   评价: 优秀！Agent 表现稳定可靠。")
    elif overall_success >= 0.7:
        print("   评价: 良好。大部分任务能完成，但仍有提升空间。")
    elif overall_success >= 0.5:
        print("   评价: 一般。需要重点分析失败案例。")
    else:
        print("   评价: 较差。建议回到设计阶段重新审视。")
    # 维度 2：一致性分析
    print(f"\n2. 一致性分析:")
    for report in reports:
        trials_success = [t.success for t in report.trials]
        if all(trials_success) or not any(trials_success):
            print(f"   {report.task_id}: 完全一致 ({report.consistency})")
        else:
            print(f"   {report.task_id}: 不一致！成功率 {report.success_rate:.1%}")
            # 分析不一致的原因
            for t in report.trials:
                if not t.success:
                    print(f"     失败原因: {t.error or '结果不匹配'}")
    # 维度 3：按类别分析
    print(f"\n3. 按类别分析:")
    categories =
    for report in reports:
        cat = report.category
        if cat not in categories:
            categories[cat] =
        categories[cat].append(report)
    for cat, cat_reports in categories.items():
        avg = statistics.mean(r.success_rate for r in cat_reports)
        print(f"   {cat}: 平均成功率 {avg:.1%} ({len(cat_reports)} 个任务)")
    # 维度 4：按难度分析
    print(f"\n4. 按难度分析:")
    difficulties =
    for report in reports:
        diff = report.difficulty
        if diff not in difficulties:
            difficulties[diff] =
        difficulties[diff].append(report)
    for diff, diff_reports in difficulties.items():

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（2685 字），此处截断，完整原文见 AgentGuide/docs/02-tech-stack/26-agent-evaluation-harness-guide.md

## 9. 一次 Agent 请求的完整执行链路是什么

> 被问 **1** 次｜来源：zero2Agent｜答案 2363 字
> 来源：[字节跳动 Agent 后端开发业务终面](https://www.nowcoder.com/feed/main/detail/1dd33c4b7bda453a82f7d645bde7f3ff) / [阿里控股 Agent Infra 二面](https://www.nowcoder.com/feed/main/detail/627844d5923149b6ac46a631b2b41d5a) / Agent Runtime 完整管线设计高频题【字节火山引擎 Managed Agent 一面同题】【阿里 Agent Infra 一面题库同题】【[深信服Agent开发实习生一面二面，长时间被吊着，最终被横向掉了](https://www.nowcoder.com/feed/main/detail/14b2c379ae434062a009aefea9fc5df9)追问：处理流程可以讲一下吗？整体链路是怎样的？】【[百度Agent一面](https://www.nowcoder.com/feed/main/detail/72858aade19d443facc870fea8bb134f)追问：如果问某上市公司去年毛利率下降，Agent 收到 Prompt 后的完整流程是什么？】；本轮追问：一个用户请求进入系统后，Skill 的完整诊断流程是什么？（[本轮追问](https://www.nowcoder.com/discuss/926528416512315392)）；[本轮来源](https://www.nowcoder.com/discuss/927597050630270976)；本轮追问：介绍一下 AI 问数平台的整体架构和链路。（[本轮追问](https://www.nowcoder.com/feed/main/detail/14fe3975c0464b02bb58b24be1b63a21)）；[本轮来源](https://www.nowcoder.com/feed/main/detail/77660a0c109d42f89001980a8f94c1a6)；本轮追问：工具执行器这块能不能再展开讲一下？（[本轮追问](https://www.nowcoder.com/feed/main/detail/bb8c28105f364770b57ff5eb5649cc60)）；本轮追问：从用户上传视频到最终拿到分析结果，完整链路是什么？（[本轮追问](https://www.nowcoder.com/feed/main/detail/ed25d2f60ddc4436b0139a7c52e62a61)）；本轮追问：DeepAgents 的结构是怎么样的？它的主流程和核心部分是什么？（[本轮追问](https://www.nowcoder.com/feed/main/detail/fbd28b541e1b4f498a58e84efb7314cf)）；[淘天AI应用开发二面](https://www.nowcoder.com/feed/main/detail/d5d1f688dae5496abbce783aa28d6731)；[阿里云一面](https://www.nowcoder.com/feed/main/detail/ceade00d742046d0bef6bee7fe7a7aad)；[虾皮agent开发一面](https://www.nowcoder.com/feed/main/detail/4d4b1c6d952942cea43417678fe5ea53)；[美团一面全栈开发日常实习面经](https://www.nowcoder.com/feed/main/detail/95e9fc44397d4118ba3946ef0d33b6da)；[美团Agent一面凉经](https://www.nowcoder.com/feed/main/detail/18fa4134edb14e8c901787ee5cd33ace)；[虾皮秋招 研发工程师](https://www.nowcoder.com/feed/main/detail/dcb2bf1c6b7c4b6a9f4c095ba9329bce)

…（答案因过长被截断）

> ⚠️ 答案较长（2363 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/16-agent-infra/index.md

## 10. 为什么需要 Checkpoint，恢复时从哪里继续

> 被问 **1** 次｜来源：zero2Agent｜答案 2127 字
> 来源：长任务恢复与状态管理高频题 / [字节数据平台 Agent 一面](https://www.nowcoder.com/feed/main/detail/f5f840632a19417b91b8987762427a6a) / [MINISO Agent 开发实习一面](https://www.nowcoder.com/feed/main/detail/f844a4ac20be44bc9b3f756bd0ebb84c) / [哔哩哔哩秋招一面](https://www.nowcoder.com/feed/main/detail/87eadf9db3b14bb6912064ee79267c30)【阿里 Agent Infra 一面题库同题：状态管理、Checkpoint 与保存时机】【[拼多多 - Agent 开发岗（工程化 + 数据库）](https://www.nowcoder.com/discuss/926273867092430848)追问：断点恢复（服务重启后加载未完成状态）？】【[深圳tuitti视界之外实习一面](https://www.nowcoder.com/feed/main/detail/9b1329caf4b64389a0ab666585bda045)追问：这时候你是怎样恢复图的运行状态的？】；本轮追问：视频级 Checkpoint 和目标级 Checkpoint 为什么要分开？（[本轮追问](https://www.nowcoder.com/feed/main/detail/ed25d2f60ddc4436b0139a7c52e62a61)）；[恒生电子技术岗ai面](https://www.nowcoder.com/feed/main/detail/49a60657cf63400897542e731c3feae4)；[快手大模型agent研发一面](https://www.nowcoder.com/discuss/932315325276618752)；本轮追问：为什么需要用户授权？中断以后怎样继续任务，保存了哪些状态？Agent 自己有没有记录执行状态？（[度小满 AI 全栈二面](https://www.nowcoder.com/discuss/931952631340077056)）；本轮追问：编码项目的正式文件如何保存？实例销毁后怎样继续使用？（[9.15科大讯飞AI应用一面](https://www.nowcoder.com/feed/main/detail/aece93373f9c47ea95c831aef6471886)）；[快手二面](https://www.nowcoder.com/feed/main/detail/2e044b336930429a9667909a27026382)；[0924恒生电子｜AI 应用开发工程师 ｜AI面](https://www.nowcoder.com/feed/main/detail/5e0a75e9cf4941a9861b1948fb7f4e60)

**新手答**：“每一步保存消息，Pod 挂了以后读取最后一条继续执行。”
**高手答**：

我会区分三类持久化数据：

| 数据 | 作用 | 典型内容 |
|-|-|-|
| 事件日志 | 记录已经发生的事实 | 状态转换、模型响应、Tool 执行状态 |
| Checkpoint | 加速恢复 | 当前 Step、Context 引用、Budget、版本 |
| 副作用记录 | 去重和对账 | `execution_id`、下游请求 ID、结果摘要 |

Checkpoint 应围绕一致性边界保存，而不是机械地“每轮保存一次”。模型已经产生 Tool Call、工具即将分发、工具结果提交、进入人工等待，都是重要边界。

恢复时先取得 Run 的新 lease，加载最近 Checkpoint，再重放后续事件，最后检查未决 Tool Call。只有状态明确为未执行且重试安全时才继续；如果外部操作可能成功但结果未落库，应进入 `UNKNOWN`，通过下游幂等查询或对账确认，不能直接重放。
…（答案因过长被截断）

> ⚠️ 答案较长（2127 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/16-agent-infra/index.md