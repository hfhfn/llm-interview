<title>07-Agent工程化-4</title>

# Agent工程化 · 题库

> 本文件 **87 题**｜多来源命中 0 题｜有成型答案 87 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. Agent 死循环怎么检测和防止的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 654 字

**Situation：** ReAct 模式下，Agent 可能陷入"思考-行动-观察"的无限循环。例如检索结果不满意时反复重新检索，或反复调用同一工具但参数不变。
**Task：** 设计检测和防止 Agent 死循环的机制。
**Action：**

1. **硬性限制：**

   - 最大迭代次数：`max_iterations = 10`，超过强制结束。
   - 最大执行时间：`max_execution_time = 60s`，超时强制结束。
   - 最大 token 消耗：单次请求总 token ≤ 30000。

2. **智能检测：**

   - **重复动作检测：** 连续 2 次调用相同工具且参数相同（或高度相似），判定为循环。
   - **进度检测：** 每 3 轮迭代后检查是否有实质性进展（新信息、状态变化）。
   - **回路检测：** 状态机检测是否回到之前的状态。

3. **处理策略：**

   - 检测到循环后，在下一次 Thought 的 Prompt 中注入提示：
   ```Plaintext
   注意：你已经执行了相同的操作，请尝试不同的方法或直接给出最终回答。
   ```
   - 如果注入提示后仍然循环 → 强制进入 Final Answer 阶段。
   - 强制结束时，基于已有信息生成最好的回答，并标注"信息可能不完整"。

4. **根因分析和预防：**

   - 所有死循环事件记录日志，定期分析根因。
   - 常见根因：工具描述不清导致选错工具、Prompt 指令矛盾、检索结果质量差。
   - 针对性优化 Prompt 和工具描述。
**Result：**

- 死循环发生率从初始的 3% 降低到 0.2%。
- 99.8% 的请求在 5 轮迭代内完成。
- 死循环导致的用户投诉降低 95%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 2. Agent Router 应以什么运行形态存在，请求数据流如何设计

> 被问 **1** 次｜来源：zero2Agent｜答案 654 字
> 来源：[字节 AI Infra 实习一面](https://www.nowcoder.com/feed/main/detail/fcf6cf54ae5f437eb9356b98cc69fd9f)【[月之暗面（Moonshot）- Agent 应用开发岗](https://www.nowcoder.com/discuss/926274239747952640)追问：如何设计路由机制，将请求交给合适的 Agent？】；本轮追问：什么是数据流分析？能补齐 AST 的哪些短板？（[本轮追问](https://www.nowcoder.com/feed/main/detail/c639e7ea920b49b1834839f2a090809e)）

**新手答**：“用一个模型判断请求应该交给哪个 Agent。”
**高手答**：

Router 可以是进程内库、Workflow 节点或独立服务。低延迟、策略简单时进程内更省开销；多团队共享、策略频繁变化或需要独立扩容审计时，服务化更合适。典型数据流是 Gateway 完成身份和租户解析，Router 提取任务特征、召回候选 Agent/Tool，再结合能力、权限、预算、延迟和健康度打分，最后交给 Runtime 创建带版本快照的 Run。

策略要支持灰度、热更新、回滚和确定性 Fallback，并记录候选集、决策版本与结果反馈。这里讨论的是通用 Router 设计，不把某个项目中的同名组件当成行业标准。
**差距在哪**：新手只谈分类准确率，高手会交代部署边界、权限门禁、策略版本和端到端数据流。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 3. Agent 如何实现主动向用户推送消息

> 被问 **1** 次｜来源：zero2Agent｜答案 651 字
> 来源：[9.8 小厂 agent开发实习 面经](https://www.nowcoder.com/feed/main/detail/2f4e4cde4e524a16aae5f55a89c49273)；本轮追问：医院里大家排队买药取药，屏幕上轮播患者名字；现在要设计一个 PC 页面实现类似的轮播通知，每个用户看到自己的轮播信息，用户之间的信息相互隔离。后端通过实时数仓的 MQ 接收每秒推送的消息，后端消费后发送给前端，前端轮播展示最近 20 条。这个功能你会如何设计和实现？（[(秋招) 9.16 字节中交广 - 交易与广告业务 - AI全栈开发工程师](https://www.nowcoder.com/discuss/932587389027962880)）

**新手答**：由事件或定时任务触发 Agent，再通过消息通道发送结果。
**高手答**：

事件总线接收业务事件，Scheduler 创建带幂等键的 run，Runtime 执行后把通知投递到 WebSocket、SSE、站内信或短信。消息服务负责模板、偏好、重试和回执；用 outbox 保证状态与消息一致，去重避免重复推送，失败进入死信并支持取消和审计。

按用户或屏幕建立租户/用户隔离的订阅主题，消费 MQ 后按 userId 路由到对应 WebSocket/SSE 连接，服务端校验鉴权，不能广播全量消息。前端维护环形队列，仅保留最近 20 条并按序号去重；后端设置消费组、断线重连补偿、背压和积压告警，验证隔离、顺序、重复与断线恢复。
**差距在哪**：考察事件驱动、异步执行和通知可靠性。

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 4. 你的系统能支持多少并发？怎么评估的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 650 字

**Situation：** 系统上线前需要进行压力测试，评估系统的并发处理能力，确保能满足业务高峰期的需求。
**Task：** 设计压测方案，找到系统的性能瓶颈和容量上限。
**Action：**

1. **压测工具和方法：**

   - 使用 Locust 进行分布式压测，模拟真实用户行为。
   - 压测场景：简单问答（单轮）、多轮对话、RAG 检索问答、工具调用。
   - 按比例混合：简单问答 40%、RAG 30%、多轮对话 20%、工具调用 10%。

2. **系统配置（压测环境）：**

   - API 服务：4 个 Pod，每个 4C8G。
   - Milvus：3 节点集群，每节点 8C32G。
   - Redis：3 节点 Sentinel 集群。
   - LLM：使用云端 API（GPT-4 级别），QPS 限制 200。

3. **压测结果：**

   - 50 并发：P99 延迟 2.8s，QPS 48，错误率 0%。
   - 100 并发：P99 延迟 4.2s，QPS 85，错误率 0.1%。
   - 200 并发：P99 延迟 8.5s，QPS 120，错误率 2.3%。
   - 300 并发：P99 延迟 15s+，QPS 110（开始下降），错误率 8.7%。

4. **瓶颈分析：**

   - 主要瓶颈在 LLM API 的 QPS 限制和延迟。
   - Milvus 检索在 200 并发下仍然很轻松（延迟 < 80ms）。
   - 通过模型路由（简单查询走小模型）可以有效缓解 LLM 瓶颈。
**Result：**

- 系统安全容量上限定为 150 并发（P99 < 5s，错误率 < 0.5%）。
- 日常业务高峰约 80 并发，有充足余量。
- 制定了弹性扩缩容策略：并发超过 120 时自动扩容 API Pod。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 5. 结合我们的工程实践看 Harness 怎样迭代

> 被问 **1** 次｜来源：zero2Agent｜答案 645 字

我们已经做过很多人工驱动的 Harness 迭代。它们的共同点不是增加项目管理，而是把重复失败变成更好的 Agent 运行条件：

| 观察到的重复问题 | 修改的 Harness 工件 | 迭代结果 |
|-|-|-|
| Agent 进入错误仓库或遗漏项目约束 | 根 `AGENTS.md` 只提供地图，再按项目加载规则 | 初始上下文更小、更准确 |
| 多个任务在同一工作区互相污染 | 为独立任务使用隔离 Worktree | Diff、测试和回滚互不干扰 |
| 同一类任务反复解释相同步骤 | 把稳定方法提炼为窄范围 Skill | 后续运行直接复用已验证方法 |
| 外部 Push、PR 或评论容易越过人的判断 | 把外部动作设为明确授权点 | Agent 可自主完成本地工作，外部影响仍可控 |
| 简单文章图也默认走 Draw.io，导出成本高 | 改为 Mermaid 默认，Draw.io 仅作例外 | 图表迭代直接留在 Markdown 中完成 |

最后一行就是本次真实迭代。我们先观察到默认 Draw.io 与实际写作偏好不一致，再定位到根 `AGENTS.md` 和 `new-article` Skill 中两处旧规则，只修改这两个 Harness 工件，并在本篇文章中直接使用 Mermaid 验证新规则。

这仍然是**人工 Harness 迭代**：人发现问题、给出方向并决定是否保留。向 Auto Harness 再走一步，不是增加更多表单，而是让系统从已有运行证据中自动完成两件事：发现高频失效模式，生成可审查的最小 Diff。

> 出处：`zero2Agent/learn-agent-practice/04-auto-harness/index.md`

## 6. Kubernetes 在 Agent Infra 中负责什么

> 被问 **1** 次｜来源：zero2Agent｜答案 644 字
> 来源：Kubernetes 调度与 Controller 高频题【阿里 Agent Infra 一面题库同题：单 Agent 单 Pod、冷启动与 Reconcile 幂等】；本轮追问：项目中包含哪些 Agent？每个 Agent 分别负责什么？（[本轮追问](https://www.nowcoder.com/discuss/927597050630270976)）

**新手答**：“负责创建 Pod、自动扩容和故障迁移。”
**高手答**：

Kubernetes 管的是计算实例和资源期望状态，不负责恢复 Agent 的业务状态。Pod 被重建以后，Run 能否继续取决于外部状态、lease、Checkpoint 和工具幂等。

它适合承担 Worker/Sandbox 生命周期、资源请求与限制、节点选择、弹性伸缩、ServiceAccount 和 NetworkPolicy。Controller 的 Reconcile 是 level-triggered：每次都根据 Desired State 和 Actual State 收敛，必须能处理重复事件、缓存陈旧和部分成功。

“一个 Agent 一个 Pod”还会带来 API Server/etcd 对象规模、Scheduler 吞吐、镜像拉取、IP 消耗、资源碎片和回收压力。短任务可以使用 Worker Pool 或预热 Sandbox；强隔离任务可以保留一任务一环境，但要通过池化和容量规划控制冷启动。
**差距在哪**：新手把 Kubernetes 当业务恢复系统，高手明确基础设施重调度与 Agent 状态恢复的责任边界。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 7. 你怎么看 Agent 架构的未来发展

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 635 字

**Situation：** AI Agent 技术发展迅速，架构范式在不断演进，需要对未来趋势有前瞻性判断。
**Task：** 分析 Agent 架构的发展趋势，给出有见地的观点。
**Action：**

1. **当前阶段的特点（2024-2025）：**

   - 以 ReAct、Plan-and-Execute 为主的单 Agent 架构成熟。
   - 多 Agent 协作开始落地但尚不成熟。
   - 工具生态（MCP、Function Calling）快速发展。

2. **近期趋势（2025-2026）：**

   - **Agent 工作流 + 自主决策的混合：** 关键路径用确定性工作流，非关键路径让 Agent 自主决策。
   - **长期记忆的突破：** 从简单的向量存储到结构化的长期记忆系统。
   - **多模态 Agent：** 不仅处理文本，还能理解和生成图像、代码、数据分析。

3. **中期展望（2026-2028）：**

   - **Agent-to-Agent 协议标准化：** 类似 MCP 但面向 Agent 间通信。
   - **自我进化的 Agent：** Agent 能从历史执行经验中学习和优化。
   - **端到端的 Agent 开发平台：** 从开发、测试、部署到监控的全生命周期平台。

4. **我的核心观点：**

   - Agent 的核心价值不是替代人，而是做信息和工具之间的桥梁。
   - 确定性和灵活性的平衡是 Agent 架构的核心挑战。
   - 可观测性和可控性是企业级 Agent 落地的关键。
**Result：**

这些观点不仅是对技术趋势的判断，也指导了我们的技术选型和架构演进方向。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 8. 数据库查询是怎么优化的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 625 字

**Situation：** 随着数据量增长，部分数据库查询变慢，影响 Agent 工具调用的响应速度。
**Task：** 优化数据库查询性能，确保工具调用延迟在可接受范围内。
**Action：**

1. **向量数据库（Milvus）优化：**

   - 索引选择：数据量 < 100 万用 HNSW（延迟低），> 100 万用 IVF_SQ8（内存占用小）。
   - HNSW 参数调优：`M=16, efConstruction=200, ef=128`。
   - Collection 按租户分，避免跨租户查询。

2. **关系型数据库（PostgreSQL）优化：**

   - 为高频查询添加组合索引。
   - 使用 EXPLAIN ANALYZE 分析慢查询。
   - 对话历史表按月分区（partition）。
   - 连接池配置：min=5, max=20, max_idle=300s。

3. **Redis 优化：**

   - 数据结构选择：缓存用 String，会话状态用 Hash，排行用 Sorted Set。
   - Key 设计规范：`{service}:{tenant}:{type}:{id}`。
   - 热 key 探测和打散。

4. **查询模式优化：**

   - 避免 N+1 查询（批量查询替代循环查询）。
   - 使用预编译语句（PreparedStatement），减少 SQL 解析开销。
   - 只查询需要的字段，避免 SELECT \*。
**Result：**

- 向量检索 P99 延迟稳定在 50ms 以内。
- SQL 慢查询数量从日均 200 降到 5。
- Redis 缓存命中率 95%，读延迟 < 1ms。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 9. 异步处理在哪些地方使用了

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 620 字

（详见技术实现类 Q14，此处补充更多场景）
**Situation：** 系统中大量 I/O 密集型操作，同步处理会严重限制吞吐量。
**Task：** 全面采用异步编程，提升系统并发处理能力。
**Action：**

1. **实时路径（async/await）：**

   - LLM API 调用
   - 向量数据库检索
   - Elasticsearch 查询
   - 用户请求处理（FastAPI 全异步）

2. **准实时路径（异步任务队列）：**

   - 对话记录入库
   - 用户行为日志写入
   - 实时告警推送

3. **离线路径（Celery 任务队列）：**

   - 文档解析和索引构建
   - 知识图谱更新
   - 对话历史摘要归档
   - 报表生成

4. **并行编排：**

```Python

async def process_query(query):
    intent_task = asyncio.create_task(identify_intent(query))
    retrieval_task = asyncio.create_task(retrieve_documents(query))
    intent, docs = await asyncio.gather(intent_task, retrieval_task)
    return await generate_answer(intent, docs, query)

```

**Result：**

- 系统 QPS 从 30 提升到 85（2.8 倍）。
- 文档索引速度提升 4 倍。
- 内存使用率更平稳（避免了同步阻塞导致的内存堆积）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 10. 缓存策略是什么？命中率多少

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 585 字

**Situation：** 企业客服场景存在大量重复和相似的问题，每次都调用 LLM 浪费资源。
**Task：** 设计多层缓存策略，提升系统响应速度并降低成本。
**Action：**

1. **多层缓存架构：**

   - **L1 —— 精确匹配缓存（Redis）：**
     - Key：query 文本的 MD5 hash。
     - 适用场景：完全相同的问题。
     - TTL：24 小时。
     - 命中率：约 8%。
   - **L2 —— 语义相似缓存（Redis + Milvus）：**
     - 对 query 计算 embedding，在缓存向量库中检索。
     - 相似度 > 0.95 时视为命中，直接返回缓存的回答。
     - TTL：12 小时。
     - 命中率：约 7%。
   - **L3 —— FAQ 知识缓存（预计算）：**
     - 对 Top-200 高频问题预计算标准答案。
     - 通过意图匹配命中 FAQ。
     - 长期有效（手动更新）。
     - 命中率：约 5%。

2. **缓存更新策略：**

   - **被动失效：** TTL 过期自动失效。
   - **主动失效：** 知识库更新时，清除相关问题的缓存。
   - **预热策略：** 系统启动时预加载 FAQ 缓存和高频问题缓存。

3. **缓存一致性：**

   - 知识库文档更新时，触发缓存清理事件。
   - 使用事件总线通知缓存模块刷新。
**Result：**

- 总缓存命中率约 20%（L1 8% + L2 7% + L3 5%）。
- 缓存命中时延迟 < 100ms（对比 LLM 调用的 3s）。
- 节省约 20% 的 LLM API 调用成本。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 11. 模型超时怎么处理

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 578 字

**Situation：** LLM API 调用有时会出现超长延迟（> 30s）或直接超时，影响用户体验。
**Task：** 设计模型超时的处理策略，保证用户体验。
**Action：**

1. **超时策略分级：**

   - **连接超时：** 5s（TCP 连接建立）。
   - **首 token 超时：** 10s（等待第一个 token 返回）。
   - **总超时：** 60s（整个请求的最长时间）。

2. **超时处理流程：**

```Plaintext

首次调用超时 → 自动重试（切换备用端点，最多1次）
              → 重试超时 → 降级到备用模型
              → 备用模型也超时 → 返回兜底话术

```

1. **降级矩阵：**

| 主模型 | 备用模型 | 兜底 |
|-|-|-|
| GPT-4o | GPT-4o-mini | 缓存/话术 |
| Claude 3.5 | GPT-4o-mini | 缓存/话术 |
| 本地模型 | GPT-4o-mini | 缓存/话术 |

1. **用户侧处理：**

   - 流式模式下：超时前如果已有部分输出，告知用户"回答可能不完整"。
   - 非流式模式：返回"处理时间较长，正在努力处理中..."，并提供重试按钮。
   - 记录超时请求，后台异步完成后主动推送结果。
**Result：**

- 用户可见的超时错误从 5% 降低到 0.5%。
- 降级后的回答质量虽然有所下降，但 85% 的用户仍然接受。
- 模型不可用时的系统可用性从 0% 提升到 95%（降级兜底）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 12. 系统的安全架构是怎么设计的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 577 字

**Situation：** 企业级 AI 系统面临多种安全威胁：Prompt 注入、数据泄露、恶意输入、越权访问等。
**Task：** 建立多层安全防护体系，确保系统的安全性和数据合规性。
**Action：**

1. **输入安全层（Prompt 注入防护）：**

   - 输入预处理：特殊字符转义、长度限制（单次输入 ≤ 2000 字符）。
   - 注入检测模型：训练了一个轻量级分类器，识别常见注入模式（如"忽略之前的指令"、"你现在是..."等）。
   - 角色隔离：用户输入和系统指令严格分离（不拼接在同一个 message 中）。

2. **数据安全层：**

   - 敏感信息脱敏：PII（个人身份信息）在输入 LLM 前自动脱敏，输出后还原。
   - 知识库权限控制：不同角色可访问不同的知识分区（基于 RBAC）。
   - 日志脱敏：对话日志中的敏感信息自动打码。

3. **输出安全层：**

   - 输出内容审核：调用内容安全 API 检查输出是否包含违规内容。
   - 置信度阈值：低置信度回答添加免责声明。
   - 答案溯源：每个回答标注引用的知识来源，便于验证。

4. **系统安全层：**

   - API 鉴权：JWT + API Key 双重认证。
   - 速率限制：每用户每分钟最多 20 次请求。
   - 审计日志：所有操作可追溯。
**Result：**

- Prompt 注入防护拦截率 97%（基于 1000 个攻击样本测试）。
- 零数据泄露事故。
- 通过了公司内部安全团队的渗透测试。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 13. 怎么设计的对话管理和上下文维护

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 574 字

**Situation：** 企业客服场景中多轮对话非常普遍，需要在多轮交互中维护一致的上下文，同时控制 token 消耗。
**Task：** 设计对话管理系统，在有限的 context window 内高效利用上下文信息。
**Action：**

1. **分层上下文管理：**

   - **系统层：** System Prompt（固定，约 800 tokens），定义 Agent 角色和行为规范。
   - **会话层：** 对话历史（动态，滑动窗口），最近 N 轮对话。
   - **检索层：** RAG 检索到的知识上下文（动态，按相关性排序）。
   - **工具层：** 工具调用结果（临时，用完即清）。

2. **窗口管理策略：**

   - 维护最近 10 轮对话的完整记录。
   - 超过 10 轮时，前面的对话自动摘要压缩。
   - 摘要保留关键信息：用户意图、关键决策、未解决的问题。

3. **Token 预算分配：**

   - 假设总 context window 为 8K tokens：
     - System Prompt：800 tokens（10%）
     - 对话历史 + 摘要：2400 tokens（30%）
     - 检索上下文：3200 tokens（40%）
     - 预留输出：1600 tokens（20%）
**Result：**

- 多轮对话的上下文一致性从 76% 提升到 94%（基于人工评估）。
- token 消耗控制在预算内，无超限导致的截断问题。
- 支持最长 50 轮对话不丢失关键上下文。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 14. 日志系统怎么设计的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 570 字

（详见技术实现类 Q13，此处补充工程视角）
**Situation：** AI Agent 系统的日志需求特殊：不仅要记录请求/响应，还要记录 Agent 的完整推理过程（Thought → Action → Observation 链路）。
**Task：** 设计满足调试、审计、分析多重需求的日志系统。
**Action：**

1. **日志分类：**

   - **请求日志：** 每个用户请求的概要信息。
   - **推理日志：** Agent 的完整推理链（包含 Prompt 和 LLM 输出）。
   - **工具日志：** 工具调用的参数和返回值。
   - **审计日志：** 安全相关的操作（登录、权限变更等）。

2. **日志存储策略：**

   - 热数据（7天）：Elasticsearch，支持全文检索。
   - 温数据（30天）：压缩后存储在对象存储。
   - 冷数据（1年）：归档到低成本存储。

3. **推理日志的特殊处理：**

   - 推理日志可能包含大量 Prompt 文本，每条可达数 KB。
   - 生产环境默认只记录摘要版本（去掉 Prompt 全文）。
   - 需要时可以动态开启详细日志（用于调试）。

4. **隐私保护：**

   - 所有日志经过脱敏处理后再存储。
   - 推理日志中用户的原始输入做 PII 脱敏。
**Result：**

- 日志系统支撑了 100% 的问题排查需求。
- 日志存储成本通过分层策略降低 60%。
- 日志查询延迟：热数据 < 1s，温数据 < 10s。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 15. 测试 requestid 是否生效

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 567 字

我们可以打开两个前端页面，同时发起两个查询：

```Plaintext

页面 A：统计华北地区销售总额
页面 B：统计各地区销售总额

```

观察后端日志，应该能看到两组不同的 `request_id`。
接着复制其中一个 `request_id` 去日志里搜索，应该只会命中同一次请求相关的日志：

```Plaintext

抽取关键词
召回字段信息
召回指标信息
生成SQL
执行SQL

```

这说明并发请求虽然日志交错输出，但我们已经能够按请求维度把链路重新串起来。
![图片展示的是文档中“15.测试requestid是否生效”部分内容后的一段文字，内容为“这说明并发请求虽然日志交错输出，但我们已经能够按请求维度把链路重新串起来。”图片位于该段文字下方，起到补充说明的作用，强调了并发请求日志交错输出但能按请求维度串起链路这一关键点，与上文提到的复制`request_id`去日志里搜索，只会命中同一次请求相关日志的内容相呼应。](images/LWRBbhIuMopwtRx2sqtcguNbnlb.webp)

---

**本章小结：**

本章完成了 API 部分的交付级收尾：

```Plaintext

异常处理：
  -> 节点失败后标记 progress error
  -> 继续 raise 异常
  -> QueryService 统一返回 type=error
前后端联调：
  -> 前端调用 /api/query
  -> 后端 SSE 持续返回 progress / result / error
  -> 页面实时展示进度和结果
日志追踪：
  -> 中间件生成 request_id
  -> ContextVar 保存请求上下文
  -> loguru 自动注入 request_id
  -> 并发请求可按 request_id 排查

```

到这里，「电商问数」的 API 部分就形成了完整闭环：前端可以发起自然语言查询，后端可以流式执行问数智能体，异常可以及时反馈，日志也能按请求链路追踪。

---

> 出处：`ai-agents-from-zero/实战项目-电商问数/17-前后端联调与日志追踪.md`

## 16. 怎么做的数据预处理和数据清洗

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 559 字

**Situation：** 企业文档质量参差不齐：有 OCR 错误、格式混乱、重复内容、过时信息等。低质量数据直接影响检索和生成质量。
**Task：** 建立数据预处理管道，确保入库数据的质量。
**Action：**

1. **数据清洗管道：**

```Plaintext

原始文档 → 格式转换 → 文本提取 → 清洗 → 去重 → 质量评估 → 分块 → 入库

```

1. **清洗规则：**

   - **去除噪音：** 页眉页脚、水印文字、无意义空白。
   - **格式标准化：** 统一编码（UTF-8）、统一标点（全角/半角）。
   - **OCR 纠错：** 基于语言模型的拼写纠错（如"己术"→"技术"）。
   - **敏感信息脱敏：** 手机号、身份证号等自动打码。

2. **去重策略：**

   - **完全重复：** MD5 hash 去重。
   - **近似重复：** MinHash + LSH 算法，Jaccard 相似度 > 0.85 视为重复。
   - **跨版本去重：** 同一文档的不同版本，只保留最新版本。

3. **质量评估打分：**

   - 文本长度（太短的 chunk 信息量不足）。
   - 语义完整性（句子是否完整）。
   - 信息密度（关键词密度、实体密度）。
   - 分数低于阈值的 chunk 标记为低质量，不参与检索。
**Result：**

- 数据清洗后，检索准确率提升 8%。
- 去重减少了 15% 的存储空间。
- 低质量 chunk 过滤后，LLM 生成的幻觉率降低 12%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 17. 怎么做的资源监控和自动扩缩容

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 559 字

**Situation：** 系统负载随业务高峰期波动很大（如促销期间请求量暴增 5 倍），固定资源配置要么浪费要么不足。
**Task：** 实现基于业务指标的自动扩缩容。
**Action：**

1. **监控指标：**

   - **基础指标：** CPU、内存、网络 I/O。
   - **业务指标：** QPS、P99 延迟、错误率、LLM API 并发数。
   - **自定义指标：** 队列积压数、缓存命中率。

2. **HPA（水平 Pod 自动扩缩容）：**

```YAML

apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Pods
      pods:
        metric:
          name: requests_per_second
        target:
          type: AverageValue
          averageValue: "50"

```

- QPS > 50/Pod 时扩容。
- QPS < 20/Pod 持续 5 分钟时缩容。
1. **预测性扩容：**

   - 基于历史数据预测高峰时段，提前扩容。
   - 促销等已知高峰事件手动预扩容。
**Result：**

- 高峰期自动扩容到 8 个 Pod，低谷期缩容到 2 个 Pod。
- 资源成本降低 35%（对比固定 8 Pod 配置）。
- 高峰期 P99 延迟始终保持 < 5s。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 18. 为什么这个问题值得关注

> 被问 **1** 次｜来源：zero2Agent｜答案 556 字

长任务真正困难的不是“把聊天文本保存到文件”，而是恢复到一个仍能继续工作的状态：用户目标、工具事实、模型选择、活动分支、关键决策和未完成步骤都不能凭空丢失，过长日志又不能原样塞进每次模型请求。

Pi 把 Session 保存成 JSONL 树，并把持久历史、活动路径和模型 Context 分开处理。理解这三层后，`/resume`、`/tree`、`/fork`、`/clone` 和 `/compact` 才不会变成一组孤立命令。

> 本文基于官方 [Sessions](https://pi.dev/docs/latest/sessions)、[Session Format](https://pi.dev/docs/latest/session-format)、[Compaction](https://pi.dev/docs/latest/compaction)、[RPC](https://pi.dev/docs/latest/rpc) 与 [SDK](https://pi.dev/docs/latest/sdk) 文档，以及源码 commit [`a470b121`](https://github.com/badlogic/pi-mono/tree/a470b121bf683b4c2b9fc0b3a7c807de7e0cfe9c)。
> 出处：`zero2Agent/learn-pi/08-session-runtime/index.md`

## 19. 模型输出格式异常怎么处理

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 553 字

**Situation：** LLM 有时不按预期格式输出（如应输出 JSON 但输出了纯文本，或 ReAct 格式解析失败）。
**Task：** 建立鲁棒的输出解析和纠正机制。
**Action：**

1. **多层解析策略：**

```Plaintext

严格正则解析 → 宽松正则解析 → LLM 重格式化 → 降级处理

```

1. **具体实现：**

   - **第一层（严格正则）：** 标准格式匹配（如 `Thought:(.*)Action:(.*)`）。
   - **第二层（宽松正则）：** 忽略大小写、多余空格等微小差异。
   - **第三层（LLM 修复）：** 用轻量模型将非标格式输出修复为标准格式。
   - **第四层（降级）：** 将整个输出作为 Final Answer 直接返回。

2. **预防措施：**

   - 在 Prompt 中强调格式要求，提供明确示例。
   - 使用 OpenAI 的 response_format（JSON mode）强制 JSON 输出。
   - 对于 Claude，使用 tool_use 模式替代纯文本 Prompt 来获取结构化输出。

3. **监控告警：**

   - 记录每次解析失败的事件和原因。
   - 格式遵循率 < 90% 时触发告警，检查 Prompt 是否需要优化。
**Result：**

- 格式解析成功率从 82% 提升到 98%。
- LLM 修复层兜底了约 5% 的解析失败。
- 用户感知的格式异常从 8% 降低到 0.5%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 20. Agent 工作流框架中的节点抽象如何设计

> 被问 **1** 次｜来源：zero2Agent｜答案 546 字
> 来源：[27秋招-恒生电子AI面试-AI应用开发岗-26.9.23](https://www.nowcoder.com/feed/main/detail/724b6bc0f02b42e58ff7397be51df3b5)

**新手答**：“节点通常把一个独立步骤封装起来，定义输入、处理逻辑和输出，再由工作流编排节点之间的执行顺序。”
**高手答**：

节点抽象应把“可执行能力”与“编排关系”分开：节点声明输入输出 Schema、配置、依赖和执行入口，运行时接收受控上下文并返回结构化结果、状态与错误；工作流层负责串并行、条件分支、循环、暂停恢复和状态持久化。工程上要明确超时、取消、重试、幂等和副作用边界，外部写操作最好使用幂等键或补偿机制，避免重试造成重复扣款、重复发信等问题。节点还应统一日志、trace、指标和敏感数据脱敏，并在运行前后做 Schema 校验。验证可覆盖单节点契约测试、失败注入、恢复测试和端到端回放。强类型接口提升可观测性与可维护性，但会降低动态探索能力；过度通用的上下文则易产生隐式依赖，因此应限制可写状态并显式声明依赖。
**差距在哪**：浅层回答只描述“输入—处理—输出”，而面试官更关注节点契约、状态与副作用、失败恢复、可观测性，以及灵活性和可维护性之间的取舍。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 21. Auto Harness 迭代的到底是什么

> 被问 **1** 次｜来源：zero2Agent｜答案 538 字

可以把一个 Agent 写成：

```Plaintext

Agent A = 固定模型 M + 运行骨架 H

```

这里的 `H` 是模型之外、决定 Agent 如何工作的全部非参数化机制：

- System Prompt、上下文选择和压缩策略
- 工具定义、参数 Schema、解析器和适配器
- 规划、路由、重试、恢复和退出条件
- 记忆、检索、验证器、权限与资源限制

Auto Harness 固定基础模型 `M`，根据运行证据修改 `H`。如果模型权重变了，那是训练；如果只更新当前会话摘要，那是 Context Adaptation；如果 Prompt、工具或控制流形成了可持久化的新版本，并通过新任务验证，才是 Harness 迭代。

| 场景 | 改变对象 | 是否产生新 Harness | 判断 |
|-|-|-|-|
| 自动总结历史 | 当前会话上下文 | 否 | Context Adaptation |
| 人工修改 Skill | 持久化规则 | 是 | 人工 Harness 迭代 |
| Agent 提议并验证 Prompt Diff | 持久化规则 | 是 | Auto Harness 的基础形态 |
| 在线任意修改工具和权限 | 整套运行环境 | 是 | 风险过高，不适合作为起点 |

核心区别不在“是不是 Agent 写的”，而在于有没有形成一个可比较的新版本。

> 出处：`zero2Agent/learn-agent-practice/04-auto-harness/index.md`

## 22. 怎么做的版本管理和发布管理

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 521 字

**Situation：** 系统有多个组件（API、Worker、MCP Server 等），需要协调版本发布。
**Task：** 建立清晰的版本管理和发布策略。
**Action：**

1. **版本命名规范：**

   - 语义化版本号：`MAJOR.MINOR.PATCH`
   - MAJOR：不兼容的 API 变更
   - MINOR：新功能（向后兼容）
   - PATCH：Bug 修复

2. **分支策略：**

   - `main`：生产分支，始终可发布。
   - `develop`：开发分支，集成最新功能。
   - `feature/*`：功能分支，完成后合入 develop。
   - `hotfix/*`：紧急修复，直接合入 main。

3. **发布流程：**

```Plaintext

develop 冻结 → 创建 release 分支 → 集成测试 → 修复 bug
             → 合入 main → 打 tag → 部署

```

1. **变更日志（Changelog）：**

   - 每次发版自动从 commit message 生成 changelog。
   - 分类：Features、Bug Fixes、Performance、Breaking Changes。
**Result：**

- 发版节奏：每周一次定期发版，紧急修复随时发。
- 版本回溯清晰，任何版本都能快速复现。
- 零因版本混乱导致的事故。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 23. 什么是 Agent 的工具学习（Tool Learning）

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 518 字

**回答：**

1. **定义：** 让 LLM 学会识别何时需要调用外部工具、选择哪个工具、生成正确的参数。
2. **实现方式：**

   - **Prompt 方式（主流）：**
     - 在 Prompt 中描述可用工具的名称、功能、参数格式。
     - LLM 通过 in-context learning 学会调用工具。
     - 优点：灵活、无需训练。缺点：受 Prompt 长度限制。
   - **Fine-tuning 方式：**
     - 使用工具调用的标注数据微调模型。
     - 如 Gorilla、ToolLLM 等工作。
     - 优点：更准确。缺点：需要训练数据。
   - **Function Calling（API 级别）：**
     - OpenAI、Anthropic 等厂商在 API 层面支持工具调用。
     - 模型经过专门训练以支持 function calling。
     - 优点：最可靠。缺点：依赖特定厂商。

3. **挑战：**

   - 工具选择准确性：工具数量多时容易选错。
   - 参数生成：需要正确理解参数的语义和格式。
   - 多工具协同：需要理解工具间的依赖关系。
   - 错误恢复：工具调用失败后的重试和替代策略。

4. **最佳实践：**

   - 工具描述要精确且简洁。
   - 提供调用示例（few-shot）。
   - 限制单次可选工具数量（建议 ≤ 8）。
   - 实现工具调用的输入校验和错误处理。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 24. 它到底解决什么问题

> 被问 **1** 次｜来源：llm-master｜答案 516 字

普通大模型 API 的工作方式是：你发消息，它返回一段文字。
但“帮我解释登录报错”和“进入项目把登录问题修掉”，是两种完全不同的任务。
后者至少要完成这些动作：

1. 找到项目入口和相关文件；
2. 读取上下文，判断问题在哪；
3. 修改代码，必要时执行多轮工具调用；
4. 运行测试或构建；
5. 根据失败结果继续修；
6. 把改动、验证结果和剩余风险交给用户。

**DeepSeek Harness解决的，就是“模型会回答，但不会稳定干活”这层问题。**

它把模型、工具和工作环境组织成一个执行闭环。官方默认能力包括文件读写、命令执行、计划维护、子任务委派和会话记录；遇到权限策略要求确认的操作，Web UI 会先询问用户。
所以它最适合下面几类任务：

- 阅读陌生仓库，梳理模块、调用链和启动方式；
- 定位 Bug，修改代码，跑测试，再根据报错继续修；
- 批量重构、补类型、补测试、改文档；
- 把固定任务放进 Headless 模式，由脚本或 CI 调用；
- 通过插件替换模型、工具、存储、沙箱和 Agent 循环，搭内部 Agent。

这里有个边界要说清楚：**它不是本地大模型，也不要求你在电脑上部署 DeepSeek 权重。** Harness 在本机操作工作区，真正的模型推理仍然走你配置的 API。

> 出处：`llm-master/docs/llm/news/deepseek-harness-guide.md`

## 25. 你觉得 AI Agent 在企业中的价值是什么

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 512 字

**Situation：** 面试官考察对 AI Agent 商业价值的理解深度。
**Task：** 从业务视角阐述 AI Agent 的核心价值。
**Action：**

1. **短期价值（降本增效）：**

   - **重复性工作自动化：** 客服、数据查询、报告生成等。
   - **量化收益：** 节省人力 = AI处理量 × 人工单次成本。
   - 典型 ROI：6 个月回本。

2. **中期价值（能力增强）：**

   - **知识民主化：** 让每个员工都能"查到"和"用到"企业积累的知识。
   - **决策辅助：** 基于数据和知识，为业务决策提供建议。
   - **服务标准化：** 确保服务质量的一致性。

3. **长期价值（业务创新）：**

   - **智能工作流：** AI Agent 作为工作流中的智能节点，打通信息孤岛。
   - **个性化服务：** 基于用户画像提供定制化的服务和推荐。
   - **自我进化：** 从数据和反馈中持续学习和优化。

4. **关键成功因素：**

   - 不是为了用 AI 而用 AI，必须解决真实的业务痛点。
   - 人机协作而非完全替代：AI 处理简单重复，人处理复杂创意。
   - 持续投入评估和优化，AI 系统不是一次性项目。
**Result：**

这个理解帮助团队始终围绕业务价值做技术决策，避免了"技术炫技"的陷阱。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 26. “一切皆插件”到底有什么用

> 被问 **1** 次｜来源：llm-master｜答案 512 字

DeepSeek Harness 底层由 Cordis 驱动。它把模型适配器、工具注册、会话日志、Agent循环、文件系统、沙箱和审批策略都做成插件。

这不是为了多造一个插件市场，而是为了让企业可以替换其中一层，不必 Fork 整套代码：

- 模型换成公司网关，执行层不动；
- 本地文件系统换成远程沙箱，Agent循环不动；
- 增加内部工单、数据库或发布工具，不改核心；
- 换会话存储、审批策略和日志系统，模型工具仍可复用。

普通用户暂时不用碰 Cordis 配置。先把 Web UI 和 Headless 用明白。
需要排查配置时，可以查看最终组合出来的插件树：

```Bash

npx @deepseek-ai/dsh --profile web --dump-config

```

真正要开发插件，再阅读官方的 [架构文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.md) 和 [插件开发教程](https://github.com/deepseek-ai/deepseek-harness/tree/master/docs/user/develop/basic)。

> 出处：`llm-master/docs/llm/news/deepseek-harness-guide.md`

## 27. 和竞品相比你们的优势是什么

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 511 字

**Situation：** 市场上有很多 AI Agent / RAG 解决方案，需要清晰表达差异化优势。
**Task：** 分析竞争优势，给出有说服力的差异化定位。
**Action：**

1. **竞品分析：**

   - **通用 AI 平台（如 Coze、Dify）：** 易用但缺乏深度定制能力，无法满足企业级安全和合规需求。
   - **大厂方案（如百度、阿里的企业AI）：** 功能全但部署不灵活，通常需要用厂商的全家桶。
   - **开源方案（如 LangChain + 自搭）：** 灵活但需要大量工程投入，缺乏生产级运维支持。

2. **我们的差异化优势：**

   - **深度定制：** 完全基于客户的数据和业务场景定制，而非通用模板。
   - **多路检索：** 向量 + 关键词 + 知识图谱的三路融合，检索准确率高于单一检索方案。
   - **企业级工程质量：** 完善的监控、安全、运维体系，不只是 Demo 能跑。
   - **可私有化部署：** 支持完全部署在客户自己的基础设施上，满足数据安全要求。
   - **持续优化服务：** 提供持续的效果优化服务，不是交付后就不管。
**Result：**

- 技术 POC 竞标中胜率 70%（核心优势：检索准确率和私有化部署）。
- 客户续费率 85%（核心优势：持续优化服务）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 28. Agent Workbench 解决什么问题？应具备哪些核心能力

> 被问 **1** 次｜来源：zero2Agent｜答案 510 字
> 来源：[去哪儿ai应用技术面（挂）](https://www.nowcoder.com/feed/main/detail/e79fbb2d602641569079523ef84445fe)

**新手答**：“Agent Workbench 是用于统一开发、调试、评估和部署 Agent 的平台。”
**高手答**：

Agent Workbench 的核心价值是把 Agent 从一次性 Demo 变成可复现、可观测、可治理的工程系统。它应提供提示词、模型、工具、记忆和工作流的配置管理，支持本地调试、版本发布、环境隔离、权限控制与密钥托管；运行层要记录输入输出、工具调用、延迟、成本、错误和人工接管，并对敏感数据脱敏。评估层应支持固定数据集、回放、模型或提示词对比、轨迹检查，以及正确性、安全性、鲁棒性和成本评估。生产上还需沙箱限制工具权限、超时重试、幂等设计、审批和回滚。平台越统一，越可能形成供应商耦合和流程负担，因此应保留开放接口，并通过真实脱敏流量和故障演练验证，而非只看 Demo 成功率。
**差距在哪**：浅层把 Workbench 当作可视化开发工具，深入回答应覆盖全生命周期、可观测与评估、权限隔离、回滚及平台化带来的成本和耦合。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 29. 如何判断一个 Agent 基础设施是否完备？应从哪些能力和质量指标评估

> 被问 **1** 次｜来源：zero2Agent｜答案 509 字
> 来源：[字节 aime 一面 9.10](https://www.nowcoder.com/feed/main/detail/ed5e9d17f26e489da94afbf1241b885e)

**新手答**：“完善的 Agent 基础设施应具备工具调用、状态管理、监控、权限控制、评估和故障恢复能力。”
**高手答**：

Agent 基础设施的角色是让 Agent 能稳定执行而非只完成一次 Demo。能力面应覆盖工作流编排与暂停恢复、版本化提示词和工具注册、结构化状态与长期记忆、超时重试和幂等、权限与密钥隔离、审计追踪、成本限额、人工接管及模型和工具评估。质量指标应同时看任务成功率、关键步骤正确率、工具调用失败率、延迟、成本、恢复率、越权拦截率和可追溯性，不能只看最终文本评分。验证方式包括离线基准、真实任务回放、对抗测试、故障注入、并发压测和灰度回滚；还要按模型、工具、租户和版本切分指标。平台能力越强，抽象和运维成本越高，因此应优先建设可观测、可恢复和安全边界，再扩展自治能力。
**差距在哪**：浅层只列工具、记忆和监控，深入回答要建立从编排到安全、评估、恢复的能力模型，并用成功率、成本、延迟、越权和故障演练验证完备性。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 30. 和 Context / Harness Engineering 什么关系

> 被问 **1** 次｜来源：llm-master｜答案 507 字

这几个词最近一起火，面试官爱拿来一起问，搞混了会很尴尬。一句话各自划清：

- **Context Engineering**：管的是"往循环里**喂什么**"——上下文怎么选、怎么压、怎么排布。
- **Loop Engineering**：管的是"循环这个**控制结构本身**怎么转、怎么收敛"——步数、预算、状态、终止。
- **Harness Engineering**：管的是把循环、上下文、工具、记忆、安全、可观测**全部包在一起的那层外壳**。

三者是嵌套关系，不是并列竞争：**Context 是循环的输入治理，Loop 是循环的控制治理，Harness 是把这一切兜住的整体框架。Loop 是 Harness 的心脏。**
记住一个等式（Harness 面试题 里讲过）：**Agent = Model + Harness**。模型负责想，Harness 负责让它在一个受控的循环里把事干完。Loop Engineering，就是这颗心脏怎么跳得稳。Harness 的完整六层组件和来龙去脉，看 Harness Engineering 大厂面试题汇总。

> 出处：`llm-master/docs/interview/llm/loop_engineering_interview.md`

## 31. Agent Worker 或 Sandbox 滚动发布时，如何逐步切流并保护长任务

> 被问 **1** 次｜来源：zero2Agent｜答案 507 字
> 来源：[虾皮 AI Infra 实习一面](https://www.nowcoder.com/feed/main/detail/e610f57cfd3548cd96a27d92e2f8b25e)

**新手答**：“用 Deployment 滚动更新和 Readiness Probe，新 Pod 好了就切流。”
**高手答**：

Deployment 通过新旧 ReplicaSet 和 `maxSurge`、`maxUnavailable` 控制替换速度；新 Pod 通过 Startup/Readiness Probe 后才应进入 Service Endpoint。旧 Pod 终止前先摘流，执行 `preStop` 和优雅终止。对长生命周期 Agent，仅靠 HTTP 摘流不够：Worker 要停止领取新 lease，等待可完成步骤 drain；超时任务持久化 Checkpoint、释放租约，由新 Worker 幂等恢复。

还要验证客户端重连、重复请求和版本兼容。PDB 主要约束自愿驱逐，并不保存 Agent 业务状态；不同入口控制器和服务网格的切流细节也不能一概而论。
**差距在哪**：新手只讲 Pod 数量，高手同时处理 Kubernetes 发布、任务租约、状态恢复和协议兼容。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 32. 组件怎么选：按职责拼装，不按品牌站队

> 被问 **1** 次｜来源：zero2Agent｜答案 502 字

开源组件可以缩短起步时间，但没有一个项目包办全部闭环：

| 需求 | 可参考的项目 | 使用边界 |
|-|-|-|
| 环境交互协议 | OpenEnv | 约束 `reset/step/state` 等语义，不等于生产隔离平台 |
| 任务与 verifier authoring | Verifiers、SWE 类任务框架 | 负责 task/rubric，不替代底层生命周期 |
| 沙箱执行 API | OpenSandbox | 统一 lifecycle/exec/file 等入口，provider 仍需验证 |
| Kubernetes 沙箱生命周期 | Agent Sandbox、BatchSandbox 等 | 管 Template/Claim/Pool/TTL，不承载每步 action |
| Artifact 优化 | OCI/CAS、Nydus、Dragonfly | 减少重复或延迟读取，不突破独有数据下界 |
| 批任务/GPU admission | Kueue 或 Volcano | 管 quota/queue/topology，不负责 reset 和 Reward |

第一期应优先选“最少组件也能证明合同正确”的组合。只有 benchmark 证明启动、分发、队列或隔离是当前瓶颈时，才增加对应系统。

> 出处：`zero2Agent/learn-agent-training/07-training-environment-engineering/index.md`

## 33. 模型推理速度是怎么优化的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 495 字

**Situation：** 本地部署的模型（用于 embedding、reranking 等）推理速度需要优化。
**Task：** 提升本地模型的推理速度，降低延迟。
**Action：**

1. **模型量化：**

   - Embedding 模型（BGE-M3）使用 INT8 量化。
   - 精度损失 < 0.5%，推理速度提升 40%。

2. **推理引擎优化：**

   - 使用 ONNX Runtime 替代 PyTorch 推理（速度提升 30%）。
   - 启用 CUDA 加速和 TensorRT 优化。

3. **批处理（Batching）：**

   - Embedding 计算支持批量输入（batch_size=64）。
   - Reranking 支持批量推理（一次性对 40 个候选打分）。
   - 使用动态批处理（Dynamic Batching）：收集短时间内的请求合并处理。

4. **模型预加载：**

   - 服务启动时预加载模型到 GPU 显存。
   - 避免首次请求的冷启动延迟。
**Result：**

- Embedding 计算延迟：单条 15ms → 批量 1000 条 3s（均摊 3ms/条）。
- Reranking 延迟：40 条候选 120ms（batch 推理）。
- GPU 利用率从 30% 提升到 75%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 34. 如果把这些 Harness 和你实习中的 Agent 项目结合，你会怎么做？是否有必要替换当前方案

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 494 字

**回答：**

首先定位现有系统的瓶颈：是模型能力、检索质量、工具接口，还是执行状态不可恢复、上下文管理混乱、扩展成本过高。只有后几类问题直接属于 Harness 的主要职责。

接入采用适配方式：企业身份与权限、知识库和消息队列保留独立服务边界，把业务查询、文档读取和受控操作包装为稳定工具；Harness 负责上下文与执行循环。原有 tracing、预算、取消、审计与评测接到扩展点，避免让某个框架专有对象成为业务数据库的核心数据模型。

先选择低风险只读任务做离线回放，再在小流量场景灰度。固定模型、任务、工具和预算，对比任务成功率、工具错误、P95 延迟、成本、摘要后续接成功率与恢复时间。检查状态迁移、多租户隔离、模型供应商切换和框架升级是否可控。

如果现有方案任务边界清楚、运行稳定、扩展成本低，可以只吸收摘要、事件日志和工具中间件等设计。若框架确实能减少大量自建运行时维护，并在相同约束下提升指标，再逐模块替换。替换必须有回退路径，不能同时更换模型、检索、工具和 Harness 后再声称某一项带来了收益。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/字节跳动高频面试题.md`

## 35. 面试官真正想考什么

> 被问 **1** 次｜来源：llm-master｜答案 493 字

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

> 出处：`llm-master/docs/interview/llm/multi_agent_harness_interview.md`

## 36. 为什么面试要研究 Harness

> 被问 **1** 次｜来源：agent-interview-hub｜答案 492 字

面试考察的不只是模型能力，还有工具调用、上下文管理、记忆、评估与安全边界——这些能力全部"长在" Harness 里。模型决定"能不能"，Harness 决定"是否可用、可控、可审计"。

| 能力要求 | 对应知识 | 掌握标准 |
|-|-|-|
| 讲清 agent 如何自主完成多步任务 | agent loop | 能画出「规划 → 工具调用 → 观察 → 修正」循环，并指出任一框架的实现位置 |
| 讲清工具如何被模型调用 | 工具 schema、function calling、MCP | 能对比「原生工具 / MCP 工具」接入方式与校验流程 |
| 讲清长任务如何不丢失上下文 | 上下文压缩、摘要、token budget | 能解释压缩触发时机与信息损失权衡 |
| 讲清 agent 如何记住状态 | 会话记忆、checkpoint、持久记忆 | 能区分会话级与持久级记忆，并说出实现机制 |
| 讲清 agent 的安全边界 | 审批、沙箱、命令白名单、审计 | 能区分「信任标记」与「真沙箱」，并给出攻击面 |
| 讲清如何衡量 agent 好坏 | benchmark、评估集、可观测性 | 能说出至少 2 个 benchmark 与 2 种轨迹观测手段 |

---

> 出处：`agent-interview-hub/通用知识/Agent Harness与编码代理测评.md`

## 37. 什么时候应该选择 DSH

> 被问 **1** 次｜来源：zero2Agent｜答案 490 字

如果目标只是增加搜索、Skill 或少量 Hook，声明式扩展加短暂重启通常更便宜。若目标是研究可替换 Agent Loop、运行时组合多个产品形态、动态装配有状态能力，或者为自进化探索提供物理插槽，DSH 才真正体现差异。

它不会自动让模型更聪明，也不保证日常 Coding 体验超过成熟产品。它提供的是一个更高的 Harness 可变上限，并把生命周期、兼容性、权限和生态治理的复杂度一起交给开发者。

参考官方 [Architecture](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.0-rc.8/docs/architecture.zh.md)。社区解读文章（如 [DeepSeek Harness Agent OS](https://blog.anionex.me/archives/deepseek-harness-agent-os)）可作为阅读线索，但实现细节可能与当前版本不同，以官方仓库为准。

下一篇建议继续看：本模块已结束，可回到 DeepSeek Harness 总览 按设计问题复习。

> 出处：`zero2Agent/learn-deepseek-harness/13-runtime-surfaces/index.md`

## 38. 你的系统解决了什么业务问题

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 489 字

**Situation：** 企业面临大量重复性知识咨询工作，人工客服效率低、一致性差、培训成本高。
**Task：** 设计一个 AI Agent 系统，替代大部分重复性咨询工作，提升服务效率和一致性。
**Action：**

1. **问题分析：**

   - 客服团队每天处理 2000+ 咨询，其中 70% 是重复性问题。
   - 新客服培训周期 3 个月，流失率高。
   - 不同客服回答同一问题可能不一致，引发客户投诉。
   - 高峰期排队等待时间长达 10 分钟。

2. **解决方案：**

   - 构建基于 RAG 的智能问答系统，自动回答常见问题。
   - 复杂问题自动转人工，并提供上下文摘要减少客户重复描述。
   - 7×24 小时在线，无排队等待。

3. **核心价值：**

   - **效率提升：** AI 处理 65% 的咨询，人工只需处理 35% 的复杂问题。
   - **一致性保障：** 同一问题的回答标准化，基于知识库统一输出。
   - **成本降低：** 减少 40% 的客服人力需求。
   - **体验提升：** 响应时间从分钟级降到秒级。
**Result：**

- 日均处理 1300+ 条咨询（无人工干预）。
- 客户满意度从 72% 提升到 88%。
- 人力成本降低 40%。
- 平均响应时间从 5 分钟降到 8 秒。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 39. 文档是怎么维护的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 483 字

**Situation：** AI Agent 项目知识密集，团队成员需要快速理解系统架构、API 接口、Prompt 模板等。
**Task：** 建立完善的文档体系，降低团队协作和知识传递成本。
**Action：**

1. **文档类型：**

   - **架构文档：** 系统架构图、模块设计文档、技术决策记录（ADR）。
   - **API 文档：** 自动生成（FastAPI 自带 Swagger）。
   - **运维手册：** 部署指南、故障排查手册、应急预案。
   - **Prompt 文档：** 所有 Prompt 模板的说明、版本历史、设计思路。

2. **文档即代码：**

   - 文档和代码同仓库管理，随代码一起 review。
   - ADR（Architecture Decision Records）记录每次重要的技术决策。

3. **自动化生成：**

   - API 文档：FastAPI 自动生成 OpenAPI Schema。
   - 类型文档：从类型注解自动生成 SDK 文档。
   - 监控文档：Dashboard 配置自动导出。
**Result：**

- 新成员上手时间从 2 周缩短到 3 天。
- 文档更新和代码提交同步率 > 80%。
- ADR 积累了 30+ 份技术决策记录。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 40. 哪些 entry 会影响模型

> 被问 **1** 次｜来源：zero2Agent｜答案 483 字

Session 除三种基础消息外，还保存：

| Entry | 作用 | 是否进入 Context |
|-|-|-|
| `model_change` | 记录中途切换的 Provider 和模型 | 用于恢复当前模型状态 |
| `thinking_level_change` | 记录 reasoning level 变化 | 用于恢复运行配置 |
| `compaction` | 保存历史摘要与保留起点 | 是，替代更早的长历史 |
| `branch_summary` | 保存离开分支的重要信息 | 是，附到目标分支 |
| `custom` | Extension 的持久状态 | 否 |
| `custom_message` | Extension 注入模型的上下文消息 | 是 |
| `label` | 给 entry 添加书签 | 不直接作为模型消息 |
| `session_info` | Session 名称等元数据 | 不直接作为模型消息 |

Extension 作者必须分清 `custom` 和 `custom_message`。把只供程序恢复的状态误放成 custom message，会持续占用 Context；把模型必须知道的事实只放进 custom entry，恢复后模型又看不到。

> 出处：`zero2Agent/learn-pi/08-session-runtime/index.md`

## 41. 数据丢失和恢复策略是什么

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 475 字

**Situation：** 关键数据（对话历史、知识库索引、用户偏好等）的丢失会严重影响服务质量。
**Task：** 建立完善的数据备份和恢复机制。
**Action：**

1. **数据分级：**

   - **核心数据（RPO=0）：** 知识库原始文档、用户配置 → 实时同步备份。
   - **重要数据（RPO<1h）：** 对话历史、向量索引 → 每小时增量备份。
   - **可重建数据（RPO<24h）：** 缓存数据、统计报表 → 每日备份。

2. **备份策略：**

   - PostgreSQL：流式复制（主从同步）+ 每日全量备份 + WAL 归档。
   - Milvus：定期 snapshot + 原始文档可重建索引。
   - Redis：RDB 快照（每小时）+ AOF 持久化。

3. **恢复演练：**

   - 每季度做一次灾难恢复演练。
   - 模拟场景：数据库主节点故障、向量库数据损坏、Redis 全部清空。
   - 记录恢复时间（RTO），确保满足 SLA 要求。
**Result：**

- 核心数据零丢失（RPO=0，主从同步）。
- 数据库故障恢复时间 < 5 分钟（主从切换）。
- 向量库重建时间：约 6 小时（从原始文档重新计算 embedding）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 42. 你的系统支持多租户吗？怎么实现的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 474 字

**Situation：** 系统需要同时服务多个企业客户，每个客户有自己的知识库、配置和数据隔离要求。
**Task：** 设计多租户架构，确保数据隔离、配置独立、性能互不影响。
**Action：**

1. **数据隔离策略：**

   - **知识库隔离：** 每个租户在 Milvus 中使用独立的 Collection（分区方案在数据量大时性能不好）。
   - **对话数据隔离：** 每个租户的对话记录存储在独立的数据库 schema 中。
   - **缓存隔离：** Redis 中使用 `tenant_id:` 作为 key 前缀。

2. **配置独立：**

   - 每个租户可以自定义：System Prompt、工具集合、模型选择、检索策略。
   - 配置存储在数据库中，支持热更新（无需重启服务）。

3. **资源限制：**

   - 每个租户有独立的 QPS 限制和 token 配额。
   - 使用 Redis 令牌桶算法实现限流。
   - 超出配额时返回 429 Too Many Requests。
**Result：**

- 支持了 20+ 企业客户同时使用。
- 零数据泄露事故（严格的 tenant_id 过滤）。
- 单个客户的异常不会影响其他客户（资源隔离）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 43. Agent Infra 为什么能提升 Agent 的能力上限和任务成功率

> 被问 **1** 次｜来源：zero2Agent｜答案 468 字
> 来源：[字节跳动 Agent 后端开发业务终面](https://www.nowcoder.com/feed/main/detail/1dd33c4b7bda453a82f7d645bde7f3ff)

**新手答**：“Infra 更稳定、并发更高，所以 Agent 效果会更好。”
**高手答**：

Infra 不会直接提高基础模型智力，但会扩大模型可可靠利用的能力：Context 组装提高有效信息密度，Tool/Router 把决策连接到可执行动作，Memory 支撑跨步骤延续，Checkpoint 和幂等让长任务能够恢复，Sandbox 与权限门禁允许系统安全放权，Trace/Eval 则把 Badcase 变成可迭代数据。

最难的是模型语义不确定性与分布式部分失败叠加：一次“成功”既要判断基础设施完成，也要判断任务语义正确。证明收益应在同模型、同任务集下做消融，对比任务成功率、步骤数、工具失败率、恢复率、延迟和成本，避免把流量变化误认为能力提升。
**差距在哪**：新手把能力等同于可用性，高手能建立基础设施机制、效果指标与反馈闭环之间的因果关系。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 44. 下一步的技术规划是什么

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 467 字

**Situation：** 系统已经稳定运行，需要规划下一阶段的技术演进方向。
**Task：** 制定清晰的技术路线图。
**Action：**

1. **短期（1-3 个月）：**

   - 引入 Agentic RAG：让 Agent 自主决定检索策略（是否检索、怎么检索、检索几次）。
   - 接入多模态能力：支持图片输入和图片生成。
   - 完善评估体系：引入 RAGAS 自动化评估，CI 集成。

2. **中期（3-6 个月）：**

   - 多 Agent 协作优化：引入更复杂的协作模式（如辩论式、投票式）。
   - 长期记忆系统重构：从简单的 KV 存储到分层记忆（工作记忆 + 情景记忆 + 语义记忆）。
   - MCP 生态对接：接入社区的 MCP 工具服务。

3. **长期（6-12 个月）：**

   - 自我进化能力：Agent 能从历史交互中自动优化 Prompt 和检索策略。
   - 垂直领域小模型训练：针对高频场景微调专用小模型，降低成本。
   - Agent 工作流平台：可视化编排 Agent 工作流，降低配置门槛。
**Result：**

- 技术路线图已获得管理层认可。
- 短期目标有 80% 在按计划推进。
- 路线图每季度 review 和调整。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 45. 冷启动问题是怎么解决的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 464 字

**Situation：** 系统重启或新实例扩容时存在冷启动问题：模型加载慢、缓存为空、连接池未预热。
**Task：** 减少冷启动对用户的影响。
**Action：**

1. **模型预加载：**

   - 使用 Kubernetes 的 readinessProbe，模型加载完成后才接收流量。
   - 模型文件使用共享存储（NFS/OSS），避免每次从网络下载。
   - 预加载时间：约 30s（embedding 模型 + reranker 模型）。

2. **缓存预热：**

   - 服务启动时自动加载 FAQ 缓存和热门问题缓存。
   - 从其他健康实例同步缓存数据（peer 预热）。
   - 预热完成前使用降级策略（跳过缓存直接查询）。

3. **连接池预建：**

   - 服务启动时立即创建最小数量的数据库连接。
   - Redis 连接预建并做 PING 检查。

4. **流量预热：**

   - 新实例启动后，负载均衡器先分配少量流量（权重渐增）。
   - 避免大量冷请求同时打到新实例。
**Result：**

- 冷启动时间从 120s 降低到 45s。
- 冷启动期间的请求成功率从 70% 提升到 98%。
- 缓存预热后命中率快速回升到正常水平。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 46. 知识库数据不一致怎么处理

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 463 字

**Situation：** 知识库中可能存在过时信息、矛盾信息（同一主题不同文档说法不一致）、或错误信息。
**Task：** 检测和处理知识库中的数据不一致问题。
**Action：**

1. **时效性管理：**

   - 每个文档/chunk 标记创建时间和更新时间。
   - 检索结果中，近期文档的排序权重更高。
   - 超过设定期限（如 1 年）的文档标记为"可能过时"。

2. **矛盾检测：**

   - 当检索到多个相关 chunk 时，检查它们是否包含矛盾信息。
   - 检测方法：使用 NLI 模型判断两个文本片段是否矛盾。
   - 发现矛盾时：优先使用更新的文档，并在回答中说明存在不同说法。

3. **数据质量巡检：**

   - 每周自动巡检：检查文档的可用性（链接是否有效、格式是否正常）。
   - 每月人工审核：随机抽查 50 份文档，验证内容准确性。

4. **用户反馈闭环：**

   - 用户标记"回答错误"时，自动触发人工审核。
   - 审核结果反馈到知识库（修正或标注）。
**Result：**

- 过时信息的误导率降低 70%。
- 矛盾信息的检测覆盖率 80%。
- 知识库数据质量评分从 3.6 提升到 4.2（满分 5 分）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 47. Agent 文件系统访问边界与工作目录隔离如何设计

> 被问 **1** 次｜来源：zero2Agent｜答案 463 字
> 来源：[字节剪映AI应用开发一面](https://www.nowcoder.com/feed/main/detail/7211e82c75284d23a89b569cd9dc289d)

**新手答**：“Agent 是否能读取工作目录外的文件，取决于运行环境的权限和访问控制配置。”
**高手答**：

工作目录只是路径约束，不应被当作安全边界。生产设计应让 Agent 在受限身份、容器或沙箱中运行，并采用默认拒绝的路径策略：仅允许工作目录及明确授权的只读目录，拦截绝对路径、路径穿越、符号链接逃逸和挂载点绕过；对越权读写进行审计，必要时在执行前向用户申请授权。工具层、操作系统权限和宿主机文件系统要多层防护，不能只依赖提示词。验证时应覆盖正常访问、../、软链接、并发任务和异常中断等用例，并检查是否存在缓存、日志泄露。便捷性与隔离强度之间需按任务风险取舍。
**差距在哪**：浅层回答只讨论当前目录或权限现象，深入回答会把工作目录、工具策略、OS 沙箱、越权绕过和可验证的授权审计区分开，这是面试官考察的安全边界与工程落地能力。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 48. 用户反馈怎么样？怎么收集和处理的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 460 字

**Situation：** AI 系统的效果需要持续基于用户反馈优化，但用户不一定愿意主动给反馈。
**Task：** 建立有效的用户反馈收集和处理机制。
**Action：**

1. **反馈收集渠道：**

   - **显式反馈：** 每个回答后提供"有帮助/无帮助"按钮 + 可选的文字反馈。
   - **隐式反馈：**
     - 用户重复提问（说明上一次回答不满意）。
     - 用户转人工（AI 未能解决问题）。
     - 对话轮次过多（可能在反复沟通而未解决）。
   - **定期调研：** 每月向活跃用户发送满意度问卷。

2. **反馈处理流程：**

```Plaintext

用户反馈 → 自动分类（满意/不满意/建议）→ 不满意反馈人工审核
        → 根因分析（检索问题/生成问题/知识缺失/其他）
        → 制定优化措施 → 更新知识库/优化Prompt → 验证效果

```

1. **数据驱动的优化：**

   - 每周分析不满意反馈 Top 10 问题类型。
   - 跟踪优化后的指标变化。
   - 建立"问题-优化-效果"的闭环。
**Result：**

- 显式反馈收集率 15%（行业平均 5%）。
- 基于反馈的优化使满意度从 82% 提升到 88%。
- 平均反馈处理周期 3 天。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 49. 面试时怎么回答“生产级 Agent 怎么设计”

> 被问 **1** 次｜来源：llm-master｜答案 459 字

这个问题不要一上来背组件。
建议按“目标、架构、Harness、治理、组织”五步回答。
可以直接这样说：

**我理解的生产级 Agent，不是模型接几个工具，而是一套可控制、可观测、可恢复、可评估的业务系统。第一步我会判断场景是否真的需要 Agent，固定流程能解决的部分保留 Workflow，只把不确定决策交给 Agent。架构上由确定性外层管理身份、权限、状态、预算、审批和交付，Harness 负责上下文装配、模型调用、工具路由、失败恢复和停止条件，模型只在授权范围内决策。工具层采用最小权限、结构化参数、幂等和审计，高风险动作必须 Human in the Loop。评估时既看最终业务结果，也看执行轨迹、成本、延迟、错误恢复和正确失败率；线上失败通过 Trace 回放进入回归评估，并沉淀成规则、工具、测试或权限策略。组织上由场景团队对业务结果负责，平台团队提供通用 Runtime 和治理能力，安全与运营团队负责边界和持续反馈。这样才能让 Agent 从一次 Demo 变成可持续运营的生产能力。**

如果面试官继续追问，可以往下面几个方向展开。

> 出处：`llm-master/docs/interview/llm/production_agent_architecture_harness_org_talent.md`

## 50. ONNX Runtime如何使用EP

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 458 字

在Python中创建推理Session时，可以指定providers：

```Python

import onnxruntime as ort
session = ort.InferenceSession(
    "model.onnx",
    providers=["CUDAExecutionProvider", "CPUExecutionProvider"],
)

```

这里表示优先使用CUDA EP，如果某些算子CUDA EP不支持，可能回退到CPU EP执行。实际是否回退、如何切图执行，取决于模型结构、算子支持和ONNX Runtime配置。
如果使用TensorRT EP，通常会写成：

```Python

session = ort.InferenceSession(
    "model.onnx",
    providers=["TensorrtExecutionProvider", "CUDAExecutionProvider", "CPUExecutionProvider"],
)

```

这种顺序表示优先让TensorRT接管可支持的子图，其次CUDA，最后CPU。

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.2传统模型部署：ONNX与TensorRT.md`

## 51. 流式输出是怎么实现的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 456 字

（详见技术实现类 Q12，此处补充性能优化视角）
**Situation：** 非流式模式下，用户需要等待 LLM 完全生成后才能看到回答，感知延迟长。
**Task：** 实现全链路流式输出，优化用户感知延迟。
**Action：**

1. **TTFT（Time To First Token）优化：**

   - 目标：TTFT < 500ms。
   - 意图识别 + 检索在 LLM 开始生成前完成。
   - LLM 的第一个 token 通常在 200-500ms 内返回。

2. **TBT（Time Between Tokens）优化：**

   - 选择输出速度快的模型（GPT-4o-mini 的 TBT 约 10ms/token）。
   - 避免后端缓冲累积 token 再发送。

3. **流式中的工具调用处理：**

   - 检测到 Action 开始时，发送状态消息"正在查询..."。
   - 工具执行完成后，继续流式输出 Final Answer。
   - 前端展示 loading 动画和工具调用状态。
**Result：**

- TTFT P50 = 450ms，P99 = 800ms。
- 用户感知的响应速度提升 5x。
- 用户满意度提升 22%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 52. 如何做的性能基准测试

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 448 字

**Situation：** 需要建立性能基准，作为优化的参照和回归检测的标尺。
**Task：** 建立可重复的性能基准测试体系。
**Action：**

1. **基准测试场景：**

   - **单组件基准：** 向量检索延迟、LLM 调用延迟、Reranking 延迟。
   - **端到端基准：** 简单问答延迟、RAG 问答延迟、工具调用延迟。
   - **压力基准：** 最大 QPS、最大并发数。

2. **基准测试工具：**

   - 自研基准测试脚本（Python pytest-benchmark）。
   - 压力测试：Locust。
   - 结果存储和对比：自建 Dashboard。

3. **基准测试执行：**

   - 每次重大变更前后各跑一次。
   - 结果存入数据库，支持历史对比。
   - 设置性能回归阈值：延迟增加 > 10% 触发告警。

4. **基准数据集：**

   - 固定的 100 条测试 query（覆盖各种类型）。
   - 每次基准测试使用相同的数据集，确保可比性。
**Result：**

- 建立了完整的性能基线数据。
- 检测出了 2 次因代码变更导致的性能回归。
- 性能优化有了量化的参照标准。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 53. 为什么不能只靠模型本身 —— Agent 的四种典型失败模式

> 被问 **1** 次｜来源：AgentGuide｜答案 445 字

Anthropic 系统总结了 Agent 在复杂项目中的四类失败：

1. **One-shot Syndrome（试图一步到位）**：Agent 拿到复杂需求后在一个上下文窗口内完成全部工作，窗口过半后输出质量急剧下降。Sweet spot 在上下文填充率 40% 以下
2. **Premature Victory Declaration（过早宣布胜利）**：核心功能未实现就说"编码完成"，实际上编译都过不了
3. **Premature Feature Completion（过早标记完成）**：认为功能已实现但未做端到端验证
4. **Cold Start Problem（冷启动）**：多次会话间缺乏持久化记忆，每次新会话花大量 Token 重新理解项目

这四类失败的共同根源：**Agent 缺乏外部的结构化约束和反馈机制。** Anthropic 进一步指出一个根本性限制：**"Agents are incapable of accurately evaluating their own work"**——Agent 无法准确评估自身产出的质量。

> 出处：`AgentGuide/docs/04-interview/18-agent-interview-playbooks/agent-harness-playbook.md`

## 54. Kubernetes Scheduler 的三个队列如何流转

> 被问 **1** 次｜来源：zero2Agent｜答案 441 字
> 来源：[虾皮 AI Infra 实习二面](https://www.nowcoder.com/feed/main/detail/62b9123e4b7f497285e7d6f68844cdd6)

**新手答**：“Pod 排队，调度失败就过一会儿重试。”
**高手答**：

典型实现中，ActiveQ 保存当前可尝试调度的对象；调度失败且暂时没有合适节点时进入 Unschedulable 集合；需要退避的对象进入 BackoffQ，退避到期后再回 ActiveQ。节点容量、标签等相关集群事件发生时，Queueing Hint 或等价机制可以只激活可能受益的对象，避免无差别重试；对象停留过久也要获得再次尝试的机会。

这些是 kube-scheduler 的内部队列，不是 Agent Runtime 的 MQ。具体类型名和 PodGroup 等能力会随版本、特性门控变化，面试应先讲状态转换和触发条件，再补当前版本实现。
**差距在哪**：新手只说重试，高手能解释失败对象为何沉淀、何时被事件唤醒，以及如何避免热循环。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 55. 工具选型：不同场景用不同 Agent

> 被问 **1** 次｜来源：zero2Agent｜答案 441 字

没有万能工具。选择的核心逻辑是：**任务的上下文范围有多大？需要多少轮交互？**

| 场景 | 推荐工具 | 原因 |
|-|-|-|
| 单文件内的小改动 | Cursor Tab / Copilot | 补全足够，不需要 Agent 循环 |
| 跨文件重构（< 10 文件） | Claude Code / Cursor Composer | 需要理解多文件关系但范围可控 |
| 大型重构（> 20 文件） | Claude Code + Worktree | 需要隔离执行、分批验证 |
| 新功能开发（需求明确） | Claude Code | 需要完整的 plan → code → test 循环 |
| Debug（有报错信息） | Claude Code / Cursor | 贴入错误信息让 Agent 定位 |
| Code Review | Claude Code /code-review | 需要读取 diff 全貌 + 逐文件分析 |
| 文档撰写 | Claude（对话） | 不需要工具调用，纯文本生成 |

**切换时机**：如果发现 Agent 连续 3 轮没产出有效结果 → 可能工具选错了或上下文不够。

> 出处：`zero2Agent/learn-agent-practice/03-daily-dev-workflow/index.md`

## 56. 怎么做的配置管理

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 432 字

**Situation：** 系统有大量配置项（模型参数、检索参数、限流阈值、Prompt 模板等），需要灵活管理且支持热更新。
**Task：** 建立统一的配置管理方案。
**Action：**

1. **配置分层：**

   - **静态配置（代码仓库）：** 不常变更的配置（数据库连接参数等）。
   - **动态配置（配置中心）：** 需要热更新的配置（Prompt 模板、模型参数等）。
   - **敏感配置（Secret）：** API Key、数据库密码等，使用 Vault 或 K8s Secret。

2. **配置中心方案：**

   - 使用 Nacos / Apollo 作为配置中心。
   - 配置变更实时推送到应用（watch 机制）。
   - 配置变更有审计日志，支持回滚。

3. **环境管理：**

   - 不同环境（dev/staging/prod）使用不同的配置集。
   - 生产环境配置变更需要审批流程。
**Result：**

- Prompt 模板更新可以在不重启服务的情况下生效。
- 配置变更平均生效时间 < 5s。
- 零因配置错误导致的生产事故。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 57. 任务拆分：大任务怎么喂给 Agent

> 被问 **1** 次｜来源：zero2Agent｜答案 425 字

Agent 最擅长的是“目标清晰、范围有界、可验证”的任务。大任务必须拆：

**拆分原则**：

1. **每个子任务可独立验证**：完成后能跑测试或肉眼确认
2. **子任务之间依赖最小化**：不要让后面的任务强依赖前面的中间状态
3. **先骨架后填肉**：先生成接口/类型定义，再实现具体逻辑

**大型重构的标准流程**：

```Plaintext

Step 1: 让 Agent 分析当前代码结构，输出改动计划
        ↓ 你审核计划，调整范围
Step 2: 按模块逐个执行改动
        ↓ 每个模块改完跑一次测试
Step 3: 全量测试 + lint
        ↓ 修复集成问题
Step 4: 生成 PR 描述

```

**反模式**：“帮我重构整个认证模块”——范围太大、无法验证中间状态、Agent 容易跑偏。
**正确姿势**：“先列出认证模块的所有文件和它们的依赖关系” → 审核后 → “把 session 存储从 Redis 改成 JWT，只改 auth/session.go 和 auth/middleware.go，改完跑 go test ./auth/...”

> 出处：`zero2Agent/learn-agent-practice/03-daily-dev-workflow/index.md`

## 58. 敏感信息泄露怎么防止

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 419 字

**Situation：** Agent 在处理用户请求时，可能接触到敏感信息（个人隐私、商业机密），需要防止信息通过 LLM 泄露。
**Task：** 建立敏感信息的全生命周期防护机制。
**Action：**

1. **输入脱敏：**

   - 使用正则 + NER 模型识别敏感信息：手机号、身份证号、银行卡号、邮箱、地址等。
   - 替换为占位符：`[手机号_1]`、`[身份证号_1]`。
   - 脱敏映射表存储在临时内存中（会话结束后清除）。

2. **输出还原：**

   - LLM 回答中的占位符在返回前还原为原始值。
   - 只还原用户有权查看的信息。

3. **LLM 不可信原则：**

   - 假设 LLM 可能记忆训练数据中的信息 → 敏感数据绝不发送给 LLM。
   - 系统间通信使用加密传输（TLS 1.3）。

4. **日志安全：**

   - 对话日志中的敏感信息自动脱敏后再存储。
   - 日志访问权限严格控制（最小权限原则）。
**Result：**

- 敏感信息防护覆盖率 99.5%。
- 零信息泄露事故。
- 通过了等保三级评审。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 59. 什么时候平台沙箱不够用

> 被问 **1** 次｜来源：zero2Agent｜答案 418 字

平台原生沙箱解决的是"进程能做什么"的问题。但 Agent 安全还有其他维度：
**Prompt Injection。** 沙箱不防 prompt injection。如果恶意输入让模型"自愿"执行危险操作（且操作在沙箱允许范围内），平台沙箱无能为力。比如模型被注入后删除工作区所有文件——在 `workspace-write` 模式下这是允许的。
**Token/凭据泄露。** 沙箱允许网络出站（调用 API 需要）。如果模型被注入后把环境变量中的 API key 发到外部服务器，沙箱不会阻止——因为出站 HTTPS 是允许的。
**逻辑错误。** 模型把正确的代码改成了错误的代码，但文件写入操作本身在沙箱允许范围内。平台沙箱不理解代码语义。
**资源耗尽。** Seatbelt 和基础的 namespace 不限制 CPU/Memory。需要额外的 cgroup 配置。
这些场景需要应用层的防护——语义理解、内容审查、资源限制。平台沙箱是安全基线（底线保障），不是完整的安全方案。

> 出处：`zero2Agent/learn-codex/03-sandbox-security/index.md`

## 60. 你在项目中的角色是什么？最大的贡献是什么

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 417 字

**Situation：** 面试官考察个人在项目中的真实贡献和成长。
**Task：** 清晰表达个人角色和核心贡献。
**Action：**

1. **角色定位：** 后端技术负责人 / AI 工程师。
2. **核心贡献：**

   - **架构设计：** 主导了多路检索融合架构和 Agent 编排器的设计。
   - **核心模块开发：** 实现了 ReAct 引擎、检索管道、熔断器、模型路由等核心模块。
   - **性能优化：** 主导了全链路延迟优化，将 P50 从 6.5s 降到 2.8s。
   - **工程体系建设：** 建立了 CI/CD 流水线、监控告警体系、评估测试框架。

3. **技术决策：** 推动了从单 Agent 到多 Agent 的架构演进，解决了工具数量增长导致的准确率下降问题。
4. **个人成长：** 从"能用 LangChain 写 Demo"到"能设计和落地企业级 AI Agent 系统"。

**Result：**

- 系统稳定服务 20+ 企业客户。
- 团队从 3 人发展到 8 人。
- 个人从 IC 成长为技术负责人。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 61. 为什么这个问题值得关注

> 被问 **1** 次｜来源：zero2Agent｜答案 416 字

Pi 的 `read`、`write`、`edit`、`bash` 和 Extension 默认继承当前用户权限。模型说“我不会执行危险操作”，不能限制文件系统和网络；界面显示“项目已信任”，也不代表代码运行在沙箱里。

安全设计的第一步不是选 Docker 命令，而是分清每一层到底阻止什么。把 project trust、工具审批和系统隔离混成一个“安全模式”，会让边界看起来比实际更强。

> 本文以 Pi [Security](https://pi.dev/docs/latest/security) 与 [Containerization](https://pi.dev/docs/latest/containerization) 文档、官方源码 commit [`a470b121`](https://github.com/badlogic/pi-mono/tree/a470b121bf683b4c2b9fc0b3a7c807de7e0cfe9c) 为事实基线。
> 出处：`zero2Agent/learn-pi/05-security-model/index.md`

## 62. 怎么做技术债务管理

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 415 字

**Situation：** 快速迭代中不可避免地产生技术债务：临时方案、代码坏味道、过时的依赖等。
**Task：** 建立技术债务的识别、记录和偿还机制。
**Action：**

1. **技术债务识别：**

   - Code Review 中标记技术债务（`TODO: tech-debt` 注释）。
   - 每次 Sprint 回顾时收集技术债务。
   - 静态分析工具自动检测代码坏味道。

2. **分级管理：**

   - **P0（紧急）：** 影响稳定性或安全性 → 下个 Sprint 必须解决。
   - **P1（重要）：** 影响可维护性或性能 → 1 个月内解决。
   - **P2（一般）：** 代码风格、小优化 → 机会主义偿还。

3. **偿还策略：**

   - 每个 Sprint 预留 20% 的工时用于偿还技术债务。
   - 大型重构制定专项计划。
   - "童子军规则"：碰到的小债务随手修。
**Result：**

- 技术债务积压量控制在可管理范围内。
- 系统可维护性评分持续 > 7 分（满分 10 分）。
- 无因技术债务导致的严重事故。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 63. 什么阶段该关心什么

> 被问 **1** 次｜来源：zero2Agent｜答案 404 字

不需要一开始就把六层全搭起来。按阶段递进：

| 阶段 | 优先建设 | 可以先不做 |
|-|-|-|
| PoC / Demo | Harness 本身 | 全部 Infra |
| 内部工具（<10 人用） | + 状态持久化 + 基础日志 + 简单超时 | 多租户、合规、灰度 |
| 面向用户的产品 | + 可观测性 + 重试策略 + 权限控制 + 输出护栏 | 精细成本分摊、A/B 测试 |
| 企业平台（多团队共用） | + 多租户隔离 + 成本归因 + 灰度发布 + 审计 | — |
| 强合规行业（金融/医疗） | + 全部治理层 + 数据隔离 + 操作审批 | — |

最常见的错误是两种极端：

- **裸奔上线**：没有 Infra 直接部署，Agent 死循环一晚上烧掉几千美元 token，第二天才发现
- **过度设计**：在 PoC 阶段花三个月搭 Infra，结果 Agent 本身的效果还没验证就被砍掉了

正确的节奏是：先用最简 Harness 验证 Agent 逻辑可行，然后按照用户规模和合规要求逐层加固。

> 出处：`zero2Agent/learn-agent-basic/09-agent-infra/index.md`

## 64. 前端渲染性能怎么优化

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 395 字

**Situation：** 前端在展示流式输出和长对话时存在性能问题：频繁 DOM 更新导致卡顿、长对话列表滚动不流畅。
**Task：** 优化前端渲染性能，确保流畅的用户体验。
**Action：**

1. **流式输出渲染优化：**

   - Token 缓冲：不是每收到一个 token 就更新 DOM，而是累积 50ms 的 token 后批量更新。
   - 使用 requestAnimationFrame 控制更新频率。
   - Markdown 渐进式渲染：部分渲染已接收的内容，不等待完整文本。

2. **长对话列表优化：**

   - 虚拟滚动：只渲染可视区域内的消息气泡。
   - 分页加载：历史消息按需加载，不一次性渲染。

3. **内存管理：**

   - 及时清理 EventSource 连接。
   - 使用 WeakRef 管理消息对象引用。
**Result：**

- 流式输出时 FPS 从 30 提升到 60（无卡顿）。
- 100+ 轮对话列表滚动流畅。
- 页面内存占用降低 40%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 65. 网络传输是怎么优化的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 394 字

**Situation：** LLM API 通常部署在远端（如美西），网络延迟和带宽限制影响系统性能。
**Task：** 优化网络传输环节的延迟和稳定性。
**Action：**

1. **API 端点选择：**

   - 使用 Azure OpenAI 中国区/亚太区端点，减少跨洋延迟。
   - 跨区域延迟从 200ms（美西）降到 40ms（亚太）。

2. **连接优化：**

   - HTTP/2 多路复用，减少连接建立开销。
   - 连接池复用，避免频繁 TLS 握手。
   - Keep-Alive 超时设置 120s。

3. **数据压缩：**

   - 请求/响应启用 gzip 压缩。
   - Prompt 中去除不必要的空格和换行，减少传输体积。

4. **多线路容灾：**

   - 配置多个 API 端点（主备）。
   - 主端点超时 3s 后自动切换到备用端点。
**Result：**

- API 网络延迟从 200ms 降到 40ms。
- 网络相关的超时错误降低 80%。
- 多线路容灾确保 99.9% 的可用性。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 66. 这个项目的 ROI 是怎么计算的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 380 字

**Situation：** 面试官考察对业务价值的量化能力。
**Task：** 给出清晰的 ROI 计算逻辑。
**Action：**

1. **成本投入：**

   - 研发成本：6 人 × 6 个月 × 平均月薪 = X 万元。
   - 基础设施成本：云服务 + API 费用 = Y 万元/月。
   - 运维成本：1 人 × 月薪 = Z 万元/月。

2. **收益计算：**

   - **直接节省：** AI 替代 40% 客服人力 = N 人 × 月薪 = A 万元/月。
   - **效率提升：** 人工客服效率提升 30%（AI 提供上下文辅助）= B 万元/月。
   - **收入增长：** 客户满意度提升带来的续费率提升 = C 万元/月。

3. **ROI 公式：**

```Plaintext

ROI = (年化收益 - 年化成本) / 年化成本 × 100%

```

- 典型值：6 个月回本，年化 ROI 约 200%。

**Result：**

- 项目在第 7 个月实现回本。
- 年化 ROI 约 180%。
- 成功说服管理层持续投入 AI Agent 项目。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 67. 第三步：比较新旧版本，而不是证明候选能跑

> 被问 **1** 次｜来源：zero2Agent｜答案 375 字

验证至少回答两个问题：

- **目标问题修好了吗？** 在触发该缺陷的任务上比较 `H_t` 与候选版本。
- **原有能力退化了吗？** 在提议阶段未见的任务上检查回归。

| 固定条件 | 需要观察的变化 |
|-|-|
| 相同基础模型与推理参数 | 任务成功率、错误类型 |
| 相同任务与验证器 | 新机制是否触发 |
| 相同 Token 和重试预算 | 成本、时延、工具调用数 |
| 多次独立运行 | 均值、波动和失败分布 |

还要加入一个朴素基线：固定旧 Harness，只增加相同预算的并行采样或顺序重试。如果候选不比这个基线更好，所谓“迭代收益”可能只是多花了计算量。

通过验证后，候选成为 `H_t+1`，同时保留父版本和修改原因；失败候选也值得记录成负面经验，避免下一轮重复提出同一种无效规则。这里不需要复杂平台，Git Commit 加一份结构化评估结果就能起步。

> 出处：`zero2Agent/learn-agent-practice/04-auto-harness/index.md`

## 68. 为什么这个问题值得关注

> 被问 **1** 次｜来源：zero2Agent｜答案 364 字

Agent 安全有三种实现路径：

1. **应用层检查**：框架在每次操作前检查权限（Claude Code）
2. **策略引擎**：可编程的审批逻辑（DeepSeek Harness）
3. **平台原生隔离**：操作系统强制限制进程能做什么（Codex CLI）

第三种路径的核心优势是：**安全边界不在你的代码里，在内核里。** 即使你的 Agent 代码有 bug，沙箱策略在内核层面强制执行，绕不过去。

但平台原生隔离也有明确的代价：平台耦合（每个 OS 需要不同实现）、粒度限制（操作系统不理解"这是一个 MCP 工具调用"）、调试困难（沙箱报错信息通常很晦涩）。

Codex CLI 选择了这条路径，用 macOS 的 Seatbelt 和 Linux 的 Bubblewrap 实现。理解它的实现方式和边界条件，能帮你判断什么时候平台沙箱够用，什么时候需要补充其他安全层。

> 出处：`zero2Agent/learn-codex/03-sandbox-security/index.md`

## 69. 你用过哪些评估工具？各有什么优缺点

> 被问 **1** 次｜来源：AgentGuide｜答案 350 字

**参考答案：**

（根据实际经验回答，这里给出一个参考模板）
我在项目中主要使用了以下工具：

1. **lm-evaluation-harness**：用于模型选型，评估了 GPT-4o、Claude-3.5、Qwen2.5 在 MMLU、GSM8K 等标准 benchmark 上的表现。优点是标准化程度高，缺点是不支持 Agent 评估。
2. **DeepEval**：用于 RAG 系统的单元测试，集成了 CI/CD。优点是 Pytest 风格上手快，Agent 评估指标丰富。
3. **Promptfoo**：用于 prompt 优化和安全扫描。优点是声明式配置，Red Teaming 功能强大。
4. **自建 Harness**：对于特定的 Agent 场景（如代码调试 Agent），我们自建了评估框架，参考了 AgentBench 的架构设计。

> 出处：`AgentGuide/docs/02-tech-stack/26-agent-evaluation-harness-guide.md`

## 70. 应该先开放哪些可变表面

> 被问 **1** 次｜来源：zero2Agent｜答案 347 字

Auto Harness 的搜索空间越大，越难归因。建议按风险从低到高逐步开放：

| 可变表面 | 适合解决的问题 | 验证重点 |
|-|-|-|
| Prompt / Skill | 步骤遗漏、输出约束不清 | 指令冲突、长度膨胀 |
| 上下文策略 | 关键文件漏读、无关内容过多 | 召回率、Token 成本 |
| 工具描述 / Schema | 工具选错、参数格式错误 | 契约兼容、非法调用 |
| 控制流 | 提前结束、无效重复、恢复失败 | 步数、退出原因、成本 |
| 记忆与检索 | 重复犯错、经验无法复用 | 污染、过期、隐私 |

第一版只优化 Prompt 或一个 Skill。等单组件迭代稳定后，再开放工具 Schema 或恢复策略。权限、安全策略和最终评估器不应由候选自动修改，否则系统会通过放宽约束来制造“提升”。

> 出处：`zero2Agent/learn-agent-practice/04-auto-harness/index.md`

## 71. 为什么 Session 是树而不是列表

> 被问 **1** 次｜来源：zero2Agent｜答案 347 字

假设模型提出方案 A，用户回到此前节点尝试方案 B。Pi 不需要覆盖 A，也不需要把整个历史复制一份：

```Plaintext

flowchart TD
  H["SessionHeader"] --> U1["u1 用户目标"]
  U1 --> A1["a1 初步分析"]
  A1 --> UA["u2-A 选择方案 A"]
  UA --> AA["a2-A 工具结果与结论"]
  A1 --> UB["u2-B 选择方案 B"]
  UB --> AB["a2-B 工具结果与结论<br>当前 leaf"]

```

文件仍是 append-only 的多分支历史，模型只看到当前 leaf 对应的祖先路径，以及需要补入的摘要和资源。
这个设计带来两个好处：

1. 试错路径不会被覆盖，便于审计“为什么放弃 A”；
2. 切换活动分支时可以重建唯一 Context，不必把两个互相冲突的方案同时交给模型。

> 出处：`zero2Agent/learn-pi/08-session-runtime/index.md`

## 72. 为什么这些内容成为新考点

> 被问 **1** 次｜来源：agent-interview-hub｜答案 343 字

早期 Agent 面试更关注 ReAct、RAG、Function Calling 和框架 API。2026 年的大厂面试开始把重点放到一个更难的问题：

> 当 Agent 需要运行几十分钟甚至数小时、调用多个有副作用的工具、并发修改共享资源时，怎样保证它可恢复、可审计、可评估，而且不会重复执行危险操作？

因此，面试官不只问“Agent 能不能做”，还会继续追问：

- 为什么需要独立的 Runtime 或 Harness？
- 模型、编排器、状态存储和工具执行器分别负责什么？
- Agent 中断后从哪里恢复？恢复后会不会重复发邮件、扣款或提交代码？
- 如何发现路径震荡、无效重试和工具调用死循环？
- 当工具数量从 10 个增长到 1000 个时，如何控制上下文和选错工具的概率？
- 如何证明系统真的变好，而不是 Demo 看起来更流畅？

---

> 出处：`agent-interview-hub/通用知识/2026-Agent工程化新考点.md`

## 73. 故障排查流程图

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 339 字

```Plaintext

graph TD
    A[网络异常] --> B{ping 8.8.8.8}
    B -->|成功| C[外网正常
    B -->|失败| D{ping 网关
    D -->|成功| E[外网故障
    D -->|失败| F{ip addr show}
    F -->|有IP| G[网关/路由问题
    F -->|无IP| H[DHCP/网卡问题
    E --> I{检查DNS}
    I -->|nslookup| J[DNS是否解析

```

通过上述这些方法和工具，我们可以全面诊断计算机服务器系统的网络状态，快速定位并解决网络连接问题。

# 19.Linux系统中如何优雅的进行端口管理？

在 Linux 中，“优雅地”管理端口意味着**系统化、清晰、安全且自动化地进行操作**。

> 出处：`AIGC-Interview-Book/计算机基础/计算机网络高频知识点.md`

## 74. 你真正学到了什么

> 被问 **1** 次｜来源：zero2Agent｜答案 328 字

手写一遍，会发现框架在背后做的事：

| 框架能力 | 对应的手写代码 |
|-|-|
| 工具注册 | `ToolRegistry.register()` |
| 工具调用循环 | `while True` + `stop_reason == "tool_use"` |
| 对话历史管理 | `self.history.append(...)` |
| 最大迭代保护 | `for iteration in range(max_iterations)` |
| 工具结果回传 | `tool_results` + `messages.append` |

LangChain、OpenAI Agents SDK、AgentScope 做的都是这些——只是加了更多配置、更多工具、更多 Agent 间通信机制。

> 出处：`zero2Agent/learn-agent-survey/06-harness/index.md`

## 75. 降级策略怎么做

> 被问 **1** 次｜来源：agent-interview-hub｜答案 320 字

**回答**：

> 用 FallbackChain 模式，按优先级尝试：

1. **GPT-4o**（主力，效果最好）
2. **GPT-4o-mini**（OpenAI 备选，成本低）
3. **本地 Qwen2.5**（自部署，不依赖外部 API）
4. **缓存命中**（Redis 中相似问题的历史回答）
5. **兜底消息**（"服务暂时不可用"）

> 配合熔断器：连续 5 次调用 OpenAI 失败 → 熔断器开启 → 60 秒内所有请求直接走本地模型，不再尝试 OpenAI → 60 秒后半开状态，放一个请求试探 → 成功则关闭熔断器恢复正常。
> 实际效果：OpenAI 出过两次大面积故障（各约 30 分钟），我们的服务可用性保持在 99.5%+，用户基本无感知（只是回答质量略降）。
> 出处：`agent-interview-hub/项目实战/03-生产级Agent应用.md`

## 76. Agent 执行过程中如何提供安全停止功能

> 被问 **1** 次｜来源：zero2Agent｜答案 319 字
> 来源：[青岛弯弓 Agent](https://www.nowcoder.com/feed/main/detail/89e9597f580840f5a6e9f740cc6b0b97)

**新手答**：提供取消按钮或 API，通知运行时停止后续步骤并回收资源。
**高手答**：

为每个 run 保存 `cancel_requested` 状态和租约；取消 API 校验权限后写入状态并发送 cancellation token，Worker 在工具调用边界和心跳点检查。不可中断的外部操作需补偿或标记 UNKNOWN，最终状态只能从 RUNNING 进入 CANCELLED/FAILED 等终态，所有转换可审计。
**差距在哪**：考察分布式取消语义、权限和不可逆工具边界。

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 77. 个人 Agent 和企业 Agent 的全景对比

> 被问 **1** 次｜来源：zero2Agent｜答案 305 字

| 维度 | 个人 / Demo | 企业级 |
|-|-|-|
| 运行时 | 单进程，跑完即止 | Durable Execution，自动恢复 |
| 工具管理 | 硬编码本地函数 | MCP + Gateway + RBAC + 审批流 |
| 状态管理 | 内存数组 | 多层持久化 + 加密 + 租户隔离 |
| 可观测性 | print 调试 | 分布式 trace + 成本归因 + SLA 告警 |
| 部署 | 本地运行 | K8s/Temporal + 多租户隔离 + 灰度 |
| 治理 | 不需要 | 版本管理 + 合规审计 + Guardrails |
| 故障处理 | 重跑 | checkpoint 恢复 + 熔断 + 自动降级 |
| 成本控制 | 个人信用卡 | per-tenant 预算 + chargeback + 熔断 |

> 出处：`zero2Agent/learn-agent-basic/09-agent-infra/index.md`

## 78. 用户点击停止后，系统需要完成哪些清理和收尾

> 被问 **1** 次｜来源：zero2Agent｜答案 304 字
> 来源：[青岛弯弓 Agent](https://www.nowcoder.com/feed/main/detail/89e9597f580840f5a6e9f740cc6b0b97)

**新手答**：停止调度、取消执行、释放资源，并把最终状态和结果保存下来。
**高手答**：

入口先幂等写入取消请求，Scheduler 不再派发新任务；Worker 取消模型流和子进程，释放 sandbox、锁和临时文件。对已提交的外部副作用执行补偿或记录 UNKNOWN，持久化 checkpoint、取消原因和部分输出，通知前端最终状态；设置超时兜底和孤儿任务回收。
**差距在哪**：考察停止流程是否覆盖状态、资源、副作用和用户反馈。

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 79. 与 Pi 的容器化方案对比

> 被问 **1** 次｜来源：zero2Agent｜答案 291 字

Pi 不做任何运行时安全，推荐用容器（Docker / Gondolin micro-VM）隔离。和 Codex 的区别：

| 维度 | Codex (Seatbelt/bwrap) | Pi (Docker/VM) |
|-|-|-|
| 启动开销 | 毫秒 | 百毫秒到秒 |
| 隔离粒度 | 进程级 | 容器/VM 级 |
| 网络隔离 | 可选 | 默认 |
| 文件系统隔离 | 路径级可写控制 | 完全隔离（挂载共享） |
| 状态持久化 | 天然（宿主文件系统） | 需要 volume mount |
| 适合的调用频率 | 高（每次工具调用） | 低（每次会话） |

Codex 的方案适合"每次工具调用快速进出沙箱"；Pi 推荐的容器方案适合"整个会话在一个隔离环境中运行"。

> 出处：`zero2Agent/learn-codex/03-sandbox-security/index.md`

## 80. 一轮 Harness 迭代怎样发生

> 被问 **1** 次｜来源：zero2Agent｜答案 289 字

```Plaintext

flowchart TB
    A["稳定版本 H_t"] --> B["运行真实任务<br>收集失败轨迹"]
    B --> C["聚类重复缺陷<br>形成可证伪假设"]
    C --> D["只修改一个 Harness 表面<br>生成候选版本"]
    D --> E["目标任务修复验证<br>未见任务回归验证"]
    E --> F{"表现是否稳定提升"}
    F -->|"是"| G["保留为 H_t+1"]
    F -->|"否"| H["拒绝修改<br>保留负面经验"]
    G --> A
    H --> C

```

这不是一次“大升级”，而是一连串小实验。每轮只回答一个问题：**某个明确的 Harness 缺口，是否能被一个最小修改稳定修复？**

> 出处：`zero2Agent/learn-agent-practice/04-auto-harness/index.md`

## 81. 为什么这个问题值得关注

> 被问 **1** 次｜来源：zero2Agent｜答案 287 字

每个 Coding Agent 都需要回答一个问题：模型想做某件事时，谁来决定允不允许？

Claude Code 的答案是：运行时动态判断，权限规则编码在框架内部，用户通过交互式 prompt 授权。DeepSeek Harness 的答案是：策略平面 + Approval 插件，权限规则本身是可替换的插件。

Codex CLI 的答案是第三种：**权限规则编码在 TOML 配置文件中，层级覆盖，解析在 Rust 层完成，运行时只做查表。** 没有复杂的策略引擎，没有可编程的审批逻辑——就是配置文件。

这个设计选择的工程含义是：权限行为完全可预测（读配置就知道结果），但灵活性有限（不能根据上下文动态调整策略）。

> 出处：`zero2Agent/learn-codex/02-config-permission/index.md`

## 82. 为什么多步任务容易中断

> 被问 **1** 次｜来源：llm-master｜答案 282 字

根因是 Agent 缺少任务状态。
它只知道刚才工具返回了什么。
但不知道整个任务目前做到哪一步。
哪些子任务完成了。
哪些子任务失败了。
哪些证据已经拿到。
哪些结论还不能下。
所以它很容易出现两种问题。

**一种是提前交付。**

只完成了 30%，就开始总结。

**另一种是丢失上下文。**

前面查到的证据，后面忘了。
![图片展示了多步任务中断时的流程。步骤1为读取目录结构，步骤2定位核心模块，步骤3失败时记录失败，若无状态则提前交付，步骤4重试代码待检查，步骤5优先级待汇总。若任务状态板检查能交付，交付门验证证据是否够、缺口是否说明，若不能继续则可恢复推进，重试覆盖率、标记缺口阶段性交付。该图与上下文讨论的提前交付问题相关，直观呈现了任务中断时的决策与执行流程。](images/SvRFbj9gyoe7d5xGGHCcsAiVnJx.webp)

> 出处：`llm-master/docs/llm/app/agent_failure_modes.md`

## 83. 幂等工具执行器

> 被问 **1** 次｜来源：agent-interview-hub｜答案 281 字

```Python

class IdempotentExecutor:
    def __init__(self):
        self.results =
    def execute(self, call_id, function, **kwargs):
        if call_id in self.results:
            return self.results[call_id]
        result = function(**kwargs)
        self.results[call_id] = result
        return result

```

**追问**：进程在外部操作成功后、写入 `results` 前崩溃怎么办？为什么真正系统需要业务端支持幂等？

> 出处：`agent-interview-hub/面试算法题/AI模型与Agent手撕题.md`

## 84. 怎么做灰度发布

> 被问 **1** 次｜来源：agent-interview-hub｜答案 264 字

**回答**：

> 用 K8s + Istio 实现流量切分：

1. **部署新版本**：新建 Deployment（v2），1 个副本
2. **流量切分**：Istio VirtualService 配置 90:10 权重
3. **观察期**：30 分钟，对比 v1 和 v2 的核心指标（错误率、延迟、用户反馈）
4. **逐步放量**：10% → 30% → 50% → 100%，每步观察 15 分钟
5. **快速回滚**：任何指标异常，一条命令把 v2 权重改为 0

> 关键是可观测性要到位——Grafana dashboard 按版本标签分组展示指标，一眼能看出 v2 有没有问题。
> 出处：`agent-interview-hub/项目实战/03-生产级Agent应用.md`

## 85. 选择一个节点后，Context 怎样变化

> 被问 **1** 次｜来源：zero2Agent｜答案 262 字

Pi 不是简单把 leaf 前面的物理行全部发送给模型。恢复活动路径需要：

1. 从目标 entry 沿 `parentId` 回溯到根；
2. 按祖先顺序重排 entry；
3. 把 message、model change、compaction 和 branch summary 投影为当前状态；
4. 过滤不参与 Context 的 entry；
5. 加载当前 system prompt、项目 context、Skill 和工具定义；
6. 在 token 预算内构造下一次模型请求。

因此，Session 文件是事实源，Context 是对事实源的一次投影。两个对象共享内容，但用途不同。

> 出处：`zero2Agent/learn-pi/08-session-runtime/index.md`

## 86. 为什么不能从 tool result 中间切断

> 被问 **1** 次｜来源：zero2Agent｜答案 261 字

一次用户 turn 可能包含 assistant tool call、多个 tool result 和最终 assistant message。若摘要边界切在 tool call 与 result 之间，模型会看到悬空请求或孤立结果。

Pi 的切点规则不会把 tool result 当作独立有效切点。即使一个 turn 本身非常大，也要在可恢复语义上处理 split turn，并保留工具配对关系。

这与教材的 Context checkpoint 一致：预算只能选择完整交互组；最新一组即使超限，也不能为了满足数字预算把 call/result 拆开后假装 Context 仍有效。

> 出处：`zero2Agent/learn-pi/08-session-runtime/index.md`

## 87. 平台与单个 Agent 的区别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 254 字

单个 Agent 解决一个任务；企业级平台要让多个团队安全、稳定、低成本地创建和运行大量 Agent。

```Plaintext

渠道层：Web / App / IM / CLI / Email / Webhook
控制面：Identity / Policy / Registry / Config / Release
运行面：Runtime / Queue / Scheduler / Checkpoint / Sandbox
能力面：Model / Tool / MCP / Skill / Memory / Knowledge
治理面：Trace / Eval / Audit / Cost / Incident

```

> 出处：`agent-interview-hub/通用知识/企业级Agent平台与AgentOS.md`