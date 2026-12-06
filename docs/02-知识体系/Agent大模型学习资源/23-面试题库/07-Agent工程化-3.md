<title>07-Agent工程化-3</title>

# Agent工程化 · 题库

> 本文件 **44 题**｜多来源命中 0 题｜有成型答案 44 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. Agent 安全、可解释性与监控

> 被问 **1** 次｜来源：AgentGuide｜答案 1803 字

**为什么必须内嵌进主方向**：智谱把"极致安全治理"列为四大引擎之一并计划投入百亿级资源攻坚机械可解释性；字节 Seed 重构中单独任命了 AI 安全负责人；OpenAI 公开了内部 coding agent 的失准监控实践；CISA 在 2026-05 发布了五眼联盟的《Careful Adoption of Agentic AI Services》。**这已经不是加分项。**
**代表工作**：

- **OpenAI《How we monitor internal coding agents for misalignment》**：给出了可操作的行为分类（故意划水、故意破坏代码库、长程战略性欺骗等），并公布截至 2026-03-17 各类别的真阳性统计（多数为零）。**这是目前最实用的监控分类法模板。**
- **Anthropic《Agentic Misalignment in Summer 2026》**（alignment.anthropic.com）+ **Petri**（开源审计工具）。注意其中一个自反性发现：**Petri 的审计 agent 在给自己的 rollout 打标签时，Opus 4.6 在标准后果框架下 100% 标错，后果反转时 0% 标错。** → **任何用 LLM judge 做奖励信号或安全监控的流水线，都需要做"后果不变性测试"：固定 transcript，改变标签的下游作用，看判断是否漂移。** 这条建议直接适用于方向三。
- **CoT 可监控性**：《Chain of Thought Monitorability》（2507.11473）；**Noticing the Watcher**（2603.16928）——agent 能否仅通过上下文学习自己意识到思维正被监控？（已有工作证明对抗提示能把监控检测率从 96% 压到 10%）
- **机械可解释性**：稀疏自编码器提取百万级可解释特征（含欺骗、谄媚、寻求权力特征，且可用于操控）；**情绪向量的因果研究**——在 agentic misalignment 的勒索场景中，+0.05 的"绝望"steering 把勒索率从 22% 拉到 72%，+0.05 的"平静"降到 0%；在不可能完成的代码任务上，绝望向量从 -0.1 扫到 +0.1 让 reward hacking 从 \~5% 摆到 \~70%。**这是第一个把可解释的内部表征与 agentic misalignment 行为建立因果联系的工作。**
- **Natural language autoencoders**（Transformer Circuits, 2026）：无监督地为 LLM 激活产出解释
- 安全综述：**A Survey on Agentic Security**（2510.06445）、**Agentic AI Security: Threats, Defenses, Evaluation, and Open Challenges**（2510.23883）、**Agentic AI Safety: A Structured Review**（2026-08, doi:10.3390/ai7080298）
- **A Framework for Formalizing LLM Agent Security**（2603.19469）
- **The Arbiter Agent**（2606.10747）：持续监控多 Agent 对话检测涌现的失准

…（答案因过长被截断）

> ⚠️ 答案较长（1803 字），此处截断，完整原文见 AgentGuide/docs/06-research-frontiers/01-ai-research-directions-expanded.md

## 2. 大量本地端 Agent 与云端 Agent 如何协同？身份、状态、离线和任务迁移边界怎么设计

> 被问 **1** 次｜来源：zero2Agent｜答案 1693 字
> 来源：[小红书 Agent 开发二面](https://www.nowcoder.com/feed/main/detail/9f7361c709f4413396988b4f334a0d6f) / [互联网金融 Agent 开发三面](https://www.nowcoder.com/feed/main/detail/88c55ee65af04ac98c218b9d17c47a71)；本轮追问：当前 Agent 在本地运行，如果迁移到云端或服务器，整体架构应该如何设计？可以分成哪些层？还需要补充什么？（[字节剪映AI应用开发一面](https://www.nowcoder.com/feed/main/detail/7211e82c75284d23a89b569cd9dc289d)）；[小鹏二面](https://www.nowcoder.com/feed/main/detail/7c2fa3dd92014d038603ba388fb078f4)

**新手答**：“端侧断网时先缓存，联网后同步到云端；复杂任务都放云上跑。”
**高手答**：

先按数据所有权拆分，不能做一个“双向同步所有状态”的大接口：

| 状态 | 权威方 | 离线策略 |
|-|-|-|
| 用户身份、授权和配额 | 云端控制面 | 端侧持有短期、限定 scope 的快照，过期后降权或停止高风险动作 |
| 设备能力、实时传感器和本地文件 | 端侧 | 本地读取，按最小必要原则上传摘要或 Artifact 引用 |
| Run 事件、Checkpoint 和副作用 | 创建该 Run 的控制面 | 用单调序号、幂等键和 lease 同步，不能靠最后写入覆盖 |
| 模型、Prompt、Tool 和策略版本 | 云端发布面 | 端侧缓存已签名版本，离线期间固定版本运行 |

断网时端侧只能执行预先授权、可撤销、风险受限的动作，并把事件写入有界本地队列。恢复连接后先做身份续期和版本协商，再按 `run_id + event_seq + execution_id` 上传；服务端逐条确认，重复事件幂等吸收，冲突进入显式仲裁。KubeEdge 的 [EdgeHub](https://kubeedge.io/docs/architecture/edge/edgehub/)和 [Device Controller](https://kubeedge.io/docs/architecture/cloud/device_controller/)展示了端云连接、上/下行状态和 desired/reported state 分离，但 Agent 的用户授权与副作用语义仍需业务层自己实现。

任务迁移只在语义 Checkpoint 处发生：冻结旧执行者、提交工作区/Artifact 清单、释放 lease，新执行者取得 fencing token 后校验模型与工具版本，再查询未知副作用并继续。没有可迁移状态的本地进程应从可验证步骤重建，而不是复制内存快照后假定外部世界没有变化。

从本地迁到云端前先做能力与数据分类：可携带的是结构化 Run State、已授权 Artifact 和版本化执行契约；设备私钥、本地绝对路径、未授权文件与活进程不直接上传。云端先验证目标 Tool/模型版本和数据驻留约束，不兼容时应停在已验证 Checkpoint 并显式降级，而不是让云端在缺失上下文时猜测继续。

可进一步分层为端侧运行时与设备适配层、端云连接与消息层、云端控制面、任务执行与状态存储层，以及模型工具发布、安全审计和可观测性层。迁移前还应补充协议兼容、密钥管理、租户隔离、断点恢复演练和回滚策略，明确哪些状态可迁移、哪些只能重新获取。
**追问补充**：端侧 Harness 不能直接照搬云端：需面对更小的算力与上下文、功耗和存储上限、网络抖动、系统权限及隐私隔离，长任务还要适配前后台切换和用户中断。应采用分级模型与工具白名单，端侧先做低风险确定性步骤，云端负责重计算；通过可恢复 Checkpoint、离线队列、超时降级和端到端演练验证一致性。
**差距在哪**：新手只有“缓存后同步”，高手能定义权威状态、离线权限、冲突协议和任务唯一执行权。
…（答案因过长被截断）

> ⚠️ 答案较长（1693 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/16-agent-infra/index.md

## 3. Agent Sandbox 解决什么问题，为什么容器不一定够

> 被问 **1** 次｜来源：zero2Agent｜答案 1420 字
> 来源：[荣耀 AI Infra 一面](https://www.nowcoder.com/feed/main/detail/60ab2e3a45074b7391199acb9b5c6ca3) / [百度 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/436228d68ccb4ec78d08644bc9227dec) / [互联网金融 Agent 开发三面](https://www.nowcoder.com/feed/main/detail/88c55ee65af04ac98c218b9d17c47a71) / 代码执行与隔离设计高频题【阿里 Agent Infra 一面题库追问：隔离选型、资源约束与委托身份】；本轮追问：一个需求直接由Agent交付有什么问题？（[本轮追问](https://www.nowcoder.com/feed/main/detail/beae35cec366487a918abee5421216f2)）；[9.15科大讯飞AI应用一面](https://www.nowcoder.com/feed/main/detail/aece93373f9c47ea95c831aef6471886)

**新手答**：“Docker 有 Namespace 和 Cgroup，可以安全运行模型生成的代码。”
**高手答**：

Sandbox 运行的是不可信代码，目标不只是限制 CPU 和内存，还要控制文件系统、网络、系统调用、凭据、进程树、磁盘和执行时间。容器共享宿主机内核，隔离强度取决于 user namespace、capabilities、seccomp、SELinux/AppArmor 和宿主配置，不能把“用了 Docker”直接等同于安全。

| 场景 | 可选隔离 | 主要代价 |
|-|-|-|
| 内部只读工具 | 加固容器 | 隔离较轻，启动快 |
| 多租户代码执行 | gVisor / Kata | 兼容性或启动开销 |
| 高风险不可信代码 | MicroVM | 镜像、池化和运维成本 |

无论采用哪种方案，都应使用短期身份、只读根文件系统、默认拒绝网络、资源上限和硬 Deadline。复用预热 Sandbox 可以降低冷启动，但必须证明租户间文件、进程、缓存和凭据已经清理；高风险任务更适合一次性销毁环境。

当 Agent 代表用户调用外部系统时，Runtime 应把已认证用户映射为短期、限定 audience/scope 的委托凭证，并在受控传输层注入；长期密钥、刷新令牌和授权决策不能进入 Prompt。模型只提出 Tool Call，Runtime 仍要按用户、租户、工具和资源重新做 AuthZ，高风险操作再绑定审批范围与审计记录。

进程地址空间隔离只能阻止普通进程直接读取彼此内存，不等于完整安全边界；容器仍要面对共享内核、错误授权和网络外泄等攻击面。Namespace 负责隔离“看见什么”，Cgroup 负责约束“能用多少”，两者也都不能替代系统调用和身份权限控制。

隔离单元要与信任边界对齐：高风险且不可信的代码通常按 Run 或 Task 创建一次性 Sandbox，不因为属于同一用户就复用全部环境。若为了性能按用户或租户复用预热实例，必须将工作区、进程树、网络、凭证和资源计量继续按 Task 分区，并在复用前执行可验证的清理。
**差距在哪**：新手只比较容器技术名称，高手从威胁模型、信任等级和清理边界选择隔离方案。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 4. verl AgentLoop 的运行模型、状态与扩展点是什么

> 被问 **1** 次｜来源：zero2Agent｜答案 1419 字
> 来源：[阿里云 AI Infer 一面](https://www.nowcoder.com/discuss/921086976030150656)

**新手答**：“它就是在训练时循环调用模型和工具，生成多轮轨迹给 RL。”
**高手答**：

先固定版本。以下基于 verl 官方 `main` 的 commit [`8df88be746801b6d87c42e15f9a5a0ec1d5eeeae`](https://github.com/verl-project/verl/blob/8df88be746801b6d87c42e15f9a5a0ec1d5eeeae/verl/experimental/agent_loop/agent_loop.py)（核对日期：2026-08-28）。官方 [Agent Loop 文档](https://verl.readthedocs.io/en/latest/advance/agent_loop.html)标明该能力从 v0.4.2 加入、状态为 alpha，API 仍可能变化，因此面试回答必须带版本。

它的定位是**多轮 Rollout 与 Agentic RL 训练之间的接口**：

```Plaintext

Trainer 取一个 Prompt Batch
  → AgentLoopManager 分发到 AgentLoopWorker
  → Worker 为每个样本实例化 AgentLoopBase
  → run coroutine 多次请求异步 LLM Server、调用 Tool/环境
  → AgentLoopOutput 返回 token、mask、logprob、turn、reward/metrics
  → Reward 与训练阶段消费轨迹并更新策略

```

这里有三类状态：

- **训练/样本状态**：样本索引、`agent_name`、policy/step 等轨迹元数据；
- **循环内状态**：消息、Tool 上下文、环境对象和终止条件，由具体 `AgentLoopBase.run` 实现管理；
- **训练输出状态**：`prompt_ids`、`response_ids`、`response_mask`、可选 logprobs/reward、多模态数据和指标。

Observation/Tool Result 会进入模型后续上下文，但不应被误当成策略生成 token；token mask 和 chat template 一致性直接影响训练正确性。AgentLoop 也不自动提供生产 Agent Runtime 的持久 Checkpoint、业务幂等或外部副作用恢复，这些是另一层责任。

扩展自定义 Loop 时，按官方 [How to Extend verl](https://verl.readthedocs.io/en/latest/extend_guide.html)继承 `AgentLoopBase` 并实现异步 `run`，通过配置注册；Tool 配置和生命周期是独立扩展面。实现必须保持 token-in/token-out，不能把 token decode 成文本、修改后再 encode，否则 Rollout token 与训练 logprob 对不上。异步 Worker 和多推理 Server 用于隐藏 Tool 等待并做请求级负载均衡，但并发数、最大轮数和 Tool 响应长度仍要设上限。
**差距在哪**：新手只看到 ReAct 循环，高手能说明 Manager/Worker/Base/Output 的责任、训练状态边界、扩展方法和 alpha API 风险。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 5. 如何支撑几十万并发 Agent Task，并把它观测清楚

> 被问 **1** 次｜来源：zero2Agent｜答案 1379 字
> 来源：高并发调度与 Agent Observability 高频题 / [顺极 Agent 开发二面](https://www.nowcoder.com/feed/main/detail/93a26b84a6634558b7228bf350c709b5) / [中国电信风控 Agent 二面](https://www.nowcoder.com/feed/main/detail/22e18a3d20734429aec41b37744beadc) / [互联网金融 Agent 开发三面](https://www.nowcoder.com/feed/main/detail/88c55ee65af04ac98c218b9d17c47a71) / [百度 Agent 一面](https://www.nowcoder.com/feed/main/detail/53542e2dcfd44b1d84b0ae55b4fc1b35)【阿里 Agent Infra 一面题库同题：MQ、背压、多租户、Scheduler 与 Worker 拆分】【[拼多多 - Agent 开发岗（工程化 + 数据库）](https://www.nowcoder.com/discuss/926273867092430848)追问：长耗时 Agent 的资源占用及并发优化？】

**新手答**：“用 MQ 解耦，再水平扩容 Worker，接入日志、指标和链路追踪。”
**高手答**：

我会先澄清“几十万并发”是活跃会话、等待任务还是同时计算，并给出到达率、平均步骤数、各阶段耗时和 SLO。大量 Run 可能在等待 LLM、Tool 或人工事件，不能都占用 Worker。

控制面按租户、优先级和资源类型分队列；用 visibility timeout/lease、ack、DLQ 和毒任务隔离保证消费；用 weighted fair scheduling、并发配额和 admission control 防止大租户挤占资源；对 LLM、GPU 和外部 Tool 分别实施背压，而不是只按 CPU 扩容。

全量开放前还要把模型分层和成本预算放进准入：简单步骤走低成本模型，复杂或高风险步骤才升级；Run、租户和平台分别设置 Token、金额、并发和 Deadline 上限。容量规划用到达率、各资源阶段服务时间和长尾分布估算，不能把“sub-agent 最多开几个”写成固定常数。容器 CPU/内存水位、GPU/KV 容量、模型配额和外部 Tool 限流必须分别观测，哪个先饱和就在哪一层背压。

Sandbox 容量要单独建模：区分冷启动、预热池、活跃执行和回收中实例，按租户与风险等级设并发配额。扩容信号不只看队列长度，还要看队列等待时间、启动耗时、CPU/内存/磁盘水位和回收失败率。预热复用必须先验证文件、进程、缓存和凭证已清理，否则优先牺牲冷启动时延而保持一次性隔离。

一个 Run 是根 Trace，模型、检索、工具、Sandbox 和状态提交是 Span。核心指标包括任务语义成功率、基础设施失败率、队列等待、端到端延迟、步骤数、Token/Cost 和 `UNKNOWN` 副作用数。Prompt、Tool 参数和结果可能包含隐私，必须脱敏、采样、分级存储和审计，不能直接放进高基数 Metrics Label。
**差距在哪**：新手会画 Queue + Worker，高手先定义负载模型，并同时处理公平性、下游瓶颈和可观测数据治理。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 6. 熔断器是怎么实现的？三个状态是什么

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 1160 字

**Situation：** LLM API 和外部服务经常出现间歇性故障，如果持续重试会浪费资源并增加延迟。需要一个熔断机制来快速失败和自动恢复。
**Task：** 实现 Circuit Breaker 模式，保护系统在下游服务异常时的稳定性。
**Action：**

1. **三个核心状态：**

   - **CLOSED（闭合/正常）：** 请求正常通过，记录失败率。
   - **OPEN（断开/熔断）：** 所有请求直接失败（返回降级响应），不再调用下游。
   - **HALF_OPEN（半开/探测）：** 允许少量探测请求通过，检测下游是否恢复。

2. **状态转换规则：**

```Plaintext

CLOSED → OPEN：最近 60s 内失败率超过 50%（至少 10 次请求）
OPEN → HALF_OPEN：熔断 30s 后自动进入半开状态
HALF_OPEN → CLOSED：连续 3 次探测成功 → 恢复正常
HALF_OPEN → OPEN：任何一次探测失败 → 重新熔断

```

1. **实现细节：**

```Python

class CircuitBreaker:
    def __init__(self, failure_threshold=0.5, recovery_timeout=30,
                 min_requests=10, probe_success_threshold=3):
        self.state = State.CLOSED
        self.failure_count = 0
        self.success_count = 0
        self.last_failure_time = None
        self.probe_success_count = 0
        self._window = deque(maxlen=100)  # 滑动窗口
    async def call(self, func, *args, **kwargs):
        if self.state == State.OPEN:
            if time.time() - self.last_failure_time > self.recovery_timeout:
                self.state = State.HALF_OPEN
            else:
                raise CircuitOpenError("Circuit is open")
        try:
            result = await func(*args, **kwargs)
            self._on_success()
            return result
        except Exception as e:
            self._on_failure()
            raise

```

1. **降级策略：**

   - 熔断时返回缓存的结果（如果有）。
   - 切换到备用服务（如主模型熔断后切换到备用模型）。
   - 返回兜底话术（"系统繁忙，请稍后重试"）。
**Result：**

- 下游服务故障时，系统响应时间从 30s（超时等待）降低到 100ms（快速失败）。
- 自动恢复机制确保下游恢复后 30s 内自动恢复正常。
- 级联故障发生率降低 90%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 7. Agent 平台或 Runtime 出现新框架时，如何评估迁移收益、兼容老旧服务并决定是否淘汰旧方案

> 被问 **1** 次｜来源：zero2Agent｜答案 1083 字
> 来源：[虾皮 Agent 二面](https://www.nowcoder.com/feed/main/detail/345b668e35a9451bb397a9189dfdc943) / [电商 Agent 三面](https://www.nowcoder.com/feed/main/detail/b6b453976c2d4e43a872054d695c2fe2)；本轮追问：线上收益多大？是否显著？实验是否推全？（[本轮追问](https://www.nowcoder.com/discuss/927381090602348544)）

**新手答**：“先做 PoC，新框架效果好就逐步迁移，出问题再回滚。”
**高手答**：

先盘点**迁移契约**，再比较框架功能：Run 状态机、Tool ABI、消息格式、Checkpoint schema、Artifact、权限、Trace、取消/超时和错误分类。只比较 Demo 成功率，会在迁移长任务和部分失败时付出代价。
我会分四步推进：

1. **适配**：在旧业务和新 Runtime 之间加防腐层，先统一 Tool/状态/Trace 契约；老服务通过 Adapter 暴露能力，不要求一次性重写。
2. **双轨**：固定模型、Prompt、数据和预算做离线回放，再用 shadow traffic 对比语义成功率、恢复率、P99、成本和可观测缺口。副作用工具只影子验证，不重复执行。
3. **迁移**：新 Run 按租户/任务 canary；在途 Run 默认固定旧 Runtime 到结束，只有 Checkpoint 可转换且经过校验时才迁移。
4. **退出**：预先定义旧平台停止条件、数据导出、回滚窗口和 owner；新框架达不到门槛就终止迁移，而不是形成永久双栈。

框架 API 会演进，版本兼容必须成为发布门禁。Kubernetes 的 [API Deprecation Policy](https://kubernetes.io/docs/reference/using-api/deprecation-policy/)说明了稳定 API 不能在同一版本中随意移除；Agent 平台虽不必复制其时间规则，但应采用相同思路：版本化 schema、明确弃用窗口和转换器。Trace 字段也应基于版本化的 [OpenTelemetry Semantic Conventions](https://opentelemetry.io/docs/specs/semconv/)，不要让迁移前后同名指标含义改变。
**差距在哪**：新手把迁移当换 SDK，高手会治理协议、在途状态、双轨证据、旧服务适配和退出成本。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 8. ContextVar：并发请求下保存请求上下文

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 1071 字

如果用普通全局变量保存 `request_id`，并发请求会互相覆盖。
先简单区分两个概念：线程和协程。
线程可以理解成操作系统调度的执行单元。一个程序里可以有多个线程，它们可能并行执行，也可能交替执行。

协程可以理解成更轻量的异步任务。它通常运行在线程内部，遇到 `await`、网络 IO、数据库 IO 这类等待操作时，会主动让出执行权，让其他协程继续执行。

FastAPI 的异步接口通常就是用协程来处理请求的。多个请求同时进来时，它们会在不同的异步上下文中交替执行。
再看普通全局变量为什么不行。假设我们这样保存当前请求 ID：

```Python

current_request_id = None

```

请求 A 进来，把它设置成：

```Python

current_request_id = "A"

```

请求 B 又进来，把它改成：

```Python

current_request_id = "B"

```

那么请求 A 后续再打印日志时，读到的就可能已经不是 `"A"`，而是被请求 B 覆盖后的 `"B"`。这就是并发场景下普通全局变量的问题：**所有请求共用同一份值**。

如果有 Java 或后端开发经验，可以把 `ContextVar` 类比成 `ThreadLocal`。

```Plaintext

ThreadLocal：
  一个全局变量
  每个线程各自保存一份值
  适合多线程程序
ContextVar：
  一个全局变量
  每个异步上下文各自保存一份值
  适合 asyncio / FastAPI 这类异步程序

```

在 FastAPI 中，可以简单理解为：每个请求都有自己的异步上下文。请求 A 设置的 `request_id`，不会覆盖请求 B 的 `request_id`。

项目对应文件路径：`shopkeeper-agent/app/core/context.py`

```Python

"""
请求上下文
用于保存和传递一次请求或一次脚本执行过程中的上下文变量，
当前先维护 request_id，后续日志模块会从这里读取 request_id 并注入到每条日志中
"""
from contextvars import ContextVar
request_id_ctx_var: ContextVar[str] = ContextVar("request_id", default="1")

```

为什么要设置默认值 `"1"`？
因为项目里不只有 HTTP 请求会打印日志，还有命令行脚本，例如构建元数据知识库的脚本。脚本执行时不会经过 FastAPI 中间件，也就没有人提前 `set(request_id)`。如果没有默认值，日志模块读取时可能报错。设置默认值后，脚本场景也能正常打印日志。

> 出处：`ai-agents-from-zero/实战项目-电商问数/17-前后端联调与日志追踪.md`

## 9. 文档在线自动更新时，如何保证并发更新的幂等性，避免多个任务相互覆盖

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1012 字

**回答：**

先区分两个问题：**幂等性解决同一更新重复执行；版本控制解决不同更新乱序完成。** 仅给任务加 Redis 锁，或者认为 MQ 不重复投递，都不足以保证最终文档正确。

更新事件携带租户、文档 ID、单调版本、事件 ID、内容哈希与处理流水线版本。用数据库唯一约束去重逻辑任务，例如 `(tenant_id, doc_id, source_version, pipeline_version)`。同一任务被重复投递时返回已有结果或恢复未完成步骤。内容哈希可判断内容相同，但不能直接当作可比较的新旧版本。

索引采用不可变代次：先为某一文档版本构建完整的切片、向量和关键词索引，校验成功后切换 `active_generation`。分块 ID 带代次，不能让任务边算边覆盖在线索引。在线查询固定读取一个代次，并在读路径执行权限检查。

发布通过数据库条件更新实现原子比较。下面示例假定 `source_version` 单调递增，且候选代次已经构建完毕：

```SQL

UPDATE document_head
SET source_version = :candidate_version,
    active_generation = :ready_generation
WHERE tenant_id = :tenant_id
  AND doc_id = :doc_id
  AND source_version < :candidate_version;

```

影响行数为零时，读取当前状态，判断是重复发布还是已被新版本替代。若上游提供的是不可排序的 ETag，应在接入侧建立修订序号或按预期版本 CAS，不能对 ETag 做大小比较。不同模型/切片配置的重建还需独立的部署代次，不能只依赖文档版本判断。

文档状态变化与事件写入采用同一数据库事务的 outbox，或采用有事务回查的 RocketMQ 事务消息，解决“库已改但消息未发”的双写问题。消费者在业务状态持久化后确认消息；崩溃后允许重放，处理函数必须幂等。对外部副作用使用对方支持的幂等键，或建立执行记录与补偿流程。

故障测试要包含：旧版本慢任务最后完成、消息重复、发布后确认前宕机、建索引中途失败、删除事件与更新乱序、租约过期后旧 worker 继续运行。删除也需要版本化墓碑；否则迟到更新可能把已删除文档复活。锁可以减少重复工作，CAS、版本与可恢复提交负责保证正确性。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/字节跳动高频面试题.md`

## 10. 怎么实现的 Streaming 流式输出

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 1003 字

**Situation：** LLM 生成完整回答通常需要 3-10 秒，如果等完全生成后才返回，用户体验很差。需要实现逐 token 的流式输出。
**Task：** 实现端到端的流式输出管道，从 LLM 到前端的全链路流式传输。
**Action：**

1. **整体架构：**

```Plaintext

LLM API (SSE) → Backend (异步生成器) → API Gateway (SSE/WebSocket) → Frontend (EventSource)

```

1. **后端实现（Python FastAPI）：**

```Python

@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    async def generate():
        async for chunk in agent.stream_chat(request.messages):
            data = json.dumps({"content": chunk, "type": "token"})
            yield f"data: {data}\n\n"
        yield f"data: {json.dumps({'type': 'done'})}\n\n"
    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )

```

1. **关键技术点：**

   - **禁用缓冲：** Nginx 设置 `X-Accel-Buffering: no`，防止代理层缓冲 SSE。
   - **心跳保活：** 每 15 秒发送一个心跳事件，防止连接超时。
   - **错误处理：** 流式过程中出错时发送 error 事件，前端展示错误信息。
   - **取消机制：** 用户关闭页面时，后端检测到连接断开，取消 LLM API 调用。

2. **ReAct 模式下的流式处理：**

   - Thought 阶段：不输出给用户（内部推理过程）。
   - Action 阶段：输出 "正在查询..." 等状态提示。
   - Final Answer 阶段：逐 token 流式输出给用户。
   - 通过解析 token 流，区分不同阶段。
**Result：**

- 首 token 延迟（TTFT）从非流式的 3s 降低到 500ms。
- 用户感知的响应速度提升 5x。
- 流式连接稳定性 99.9%（心跳保活 + 自动重连）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 11. 周期性 Agent 任务如何把 Schedule 与每次 Run 分离，并处理时区、漏跑、并发、幂等和失败通知

> 被问 **1** 次｜来源：zero2Agent｜答案 987 字
> 来源：[淘宝闪购 AI 应用研发二面](https://www.nowcoder.com/feed/main/detail/09ec7c36a2774223a93044a02b2c3ec0)；[百度agent harness一面](https://www.nowcoder.com/discuss/937747584578310144)

**新手答**：“用定时器每隔一段时间触发 Agent，失败就重试和发告警。”
**高手答**：

`Schedule` 是可变更的触发契约，保存调度表达式、时区、有效期、漏跑策略、并发策略、任务模板和通知规则；每个 `Run` 是某个逻辑触发时刻生成的不可变执行实例，固定 `schedule_id + logical_fire_time`、输入、配置版本和执行状态。这样修改 Schedule 不会偷偷改写已经创建的 Run，历史也可以按逻辑触发时刻对账。

时区必须显式存 IANA 标识并定义 DST 重复或跳过时的行为，不依赖服务器本地时区。Scheduler 扫描逻辑时间窗口：对短时漏跑可限定 catch-up 窗口补跑，超窗口则记录 `MISSED` 并通知，避免恢复后瞬间补齐大量过期任务。并发策略至少区分 `ALLOW`、`FORBID` 和 `REPLACE`；`REPLACE` 仍要遵守取消语义，不能假定旧 Run 的外部副作用已撤销。

创建 Run 时以 `schedule_id + logical_fire_time` 建唯一约束，调度器用 lease/fencing 避免多实例重复创建；工具副作用再使用稳定 `execution_id` 做下游幂等。不宣称 exactly-once：失败按错误类型做有界重试，最终进入失败终态或人工队列。通知事件本身也带幂等键，包含最后成功时间、本次失败阶段、重试次数和下次触发时间。

这套语义可参考 Kubernetes [CronJob](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/) 对时区、错过调度和并发策略的处理，但 Agent Runtime 仍需自己定义 Run 状态、Tool 幂等和通知收敛，不把设计绑定到某个调度框架。
**差距在哪**：新手只有“定时器 + 重试”，高手把配置和执行实例分开，并为时间语义、重复触发、重叠执行、副作用幂等和可操作告警定义了可恢复契约。

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 12. 先分类，再决定是否重试

> 被问 **1** 次｜来源：zero2Agent｜答案 986 字

| 终态或故障 | 如何理解 | 默认处理 |
|-|-|-|
| timeout / 连接中断 | 不一定知道服务端是否已完成；中途断流还可能留下半截响应 | 在任务 deadline 和重试预算内有限重试；丢弃未验证的半截结果 |
| cancelled | 用户或上游明确要求停止，属于控制信号 | 传播取消并停止后续调用；除非发起方明确恢复，否则不自动重试 |
| 429 / 限流 | 可能是瞬时速率限制，也可能是配额、余额或账户上限耗尽，不是 prompt 错误 | 先读取错误码、错误体和重试提示；瞬时限流才在预算内退避重试，配额或余额耗尽应快速失败并告警 |
| 5xx / 临时服务异常 | 上游暂时不可用 | 有上限地退避重试，连续失败后熔断或降级 |
| refusal | 模型明确拒绝当前请求，属于语义结果 | 不用相同输入盲目重试；改写任务、减少不必要的敏感上下文，或转人工处理 |
| truncation | 响应因长度或其他边界没有完整结束 | 将其标为不完整；根据任务选择续写、压缩上下文或重新规划，不能直接当最终答案 |
| invalid tool args | 模型给出的参数没有通过 schema 或业务校验 | 绝不执行；把精确的校验错误反馈给 Loop，允许有限次数纠正 |

重试必须有边界：最大尝试次数、总 deadline、token/成本预算和熔断阈值应共同生效。对于瞬时 429，应优先尊重服务端的 `Retry-After` 或等价提示，并在网关统一限流，避免每个 worker 同时重试。纯生成请求通常不会直接修改业务数据，但启用了供应商托管的可写工具后，一次模型请求本身也可能触发副作用；无论哪种模式，重试都可能造成重复计费或不同输出，因此内部逻辑调用 ID 保持不变，每次 attempt 单独记录。供应商返回的 request ID 用于排障关联，**不等于幂等键**。

真正危险的是工具副作用。只读或天然幂等的工具可以有限重试；发消息、扣款、创建资源等非幂等操作，只有在端到端使用稳定的业务操作 ID、消费者去重/幂等，并保存可查询的执行台账时，才具备自动重试的前提。事务只能保证其边界内的原子性，outbox 通常仍是至少一次投递，二者都不能单独消除重复副作用。工具已经成功而后续模型调用失败时，应从 checkpoint 复用已持久化的工具结果，不能重跑整个 Loop。若执行结果处于“未知”，先对账或转人工，不要靠再次调用来猜。

> 出处：`zero2Agent/learn-agent-basic/09-agent-infra/index.md`

## 13. 怎么做的日志和链路追踪

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 968 字

**Situation：** Agent 系统的执行链路复杂（用户输入 → 意图识别 → 检索 → 工具调用 → 生成），需要完整的可观测性来排查问题。
**Task：** 建立全链路的日志和追踪系统。
**Action：**

1. **日志分级体系：**

   - **INFO：** 请求/响应概要、Agent 状态转换。
   - **DEBUG：** 详细的中间过程（Prompt 内容、检索结果、工具调用参数）。
   - **WARN：** 降级事件、重试事件、低置信度回答。
   - **ERROR：** 异常、超时、工具调用失败。

2. **结构化日志格式：**

```JSON

{
  "trace_id": "abc-123",
  "span_id": "span-456",
  "timestamp": "2024-03-15T10:30:00Z",
  "service": "agent-orchestrator",
  "event": "tool_call",
  "tool_name": "search_knowledge",
  "latency_ms": 245,
  "status": "success",
  "metadata": {"query": "...", "result_count": 5}
}

```

1. **链路追踪（基于 OpenTelemetry）：**

   - 每个请求分配唯一 `trace_id`。
   - Agent 执行的每个阶段创建独立的 `span`：
   ```Plaintext
   trace_id: abc-123
   ├── span: intent_recognition (50ms)
   ├── span: retrieval (250ms)
   │   ├── span: vector_search (120ms)
   │   └── span: keyword_search (100ms)
   ├── span: reranking (130ms)
   ├── span: llm_generation (2500ms)
   └── span: response_formatting (20ms)
   ```

2. **可视化和告警：**

   - 日志收集：Fluentd → Elasticsearch → Kibana。
   - 链路追踪可视化：Jaeger。
   - 告警规则：P99 延迟 > 10s、错误率 > 1%、LLM 幻觉率 > 5% 时触发告警。
**Result：**

- 问题定位时间从平均 2 小时缩短到 15 分钟。
- 全链路 trace 覆盖率 100%。
- 通过日志分析发现并优化了 3 个性能瓶颈。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 14. Guardrails（护栏）是怎么实现的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 960 字

**Situation：** Agent 的输出需要多维度的质量和安全把控：格式合规、内容安全、事实准确性、业务合规等。
**Task：** 实现一套可扩展的 Guardrails 框架，确保 Agent 输出的质量和安全。
**Action：**

1. **Guardrails 架构（输入侧 + 输出侧）：**

```Plaintext

用户输入 → [输入 Guardrails] → Agent 处理 → [输出 Guardrails] → 最终响应

```

1. **输入侧 Guardrails：**

   - **Prompt 注入检测：** 基于规则 + 分类器检测注入攻击（详见架构类 Q14）。
   - **敏感信息检测：** 正则匹配身份证号、手机号等 PII。
   - **长度限制：** 单次输入 ≤ 2000 字符。
   - **话题过滤：** 拒绝与业务无关的话题（如政治、暴力等）。

2. **输出侧 Guardrails：**

   - **格式检查：** 检查输出是否符合预期格式（JSON Schema 验证等）。
   - **内容安全：** 调用内容审核 API 过滤违规内容。
   - **事实核查：** 检查输出中引用的事实是否与检索到的 chunk 一致。
   - **幻觉检测：** 对比输出和 context，标记可能的幻觉内容。

3. **可扩展设计：**

```Python

class BaseGuardrail(ABC):
    @abstractmethod
    async def check(self, content: str, context: dict) -> GuardrailResult: ...
class GuardrailPipeline:
    def __init__(self, guardrails: List[BaseGuardrail]):
        self.guardrails = guardrails
    async def run(self, content, context):
        for guardrail in self.guardrails:
            result = await guardrail.check(content, context)
            if not result.passed:
                return result  # 快速失败
        return GuardrailResult(passed=True)

```

**Result：**

- Prompt 注入拦截率 97%。
- 输出内容安全合规率 99.8%。
- 幻觉检测覆盖率 85%（仍有改进空间）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 15. Tool 已成功但 Runtime 在写状态前宕机，如何避免重复副作用

> 被问 **1** 次｜来源：zero2Agent｜答案 953 字
> 来源：分布式幂等与部分失败高频题【[多益三面](https://www.nowcoder.com/discuss/922801355649974272)同题】【阿里 Agent Infra 一面题库同题：幂等、Exactly Once 与 Tool 部分成功】【[字节agent一面](https://www.nowcoder.com/feed/main/detail/612a1c20eea744a288b142f5b43f57e1)追问：Agent 超时重复下单是高风险问题，你们怎么实现幂等避免重复操作？】【[阿里边缘bu 秋招一面 （已过）](https://www.nowcoder.com/feed/main/detail/bdebbb6088b6405e9eb2bd2c345acb6e)追问：如果工具调用成功，但 Redis Checkpoint 写入失败，系统如何恢复并避免重复执行？】；本轮追问：客户端请求创建 AI 摘要任务发生超时，但服务端实际上已经完成入库；客户端重试后，如何避免重复创建任务或重复扣费？（[9.14小红书 PE（产品工程师/全栈方向--实习）二面 (流程泡到9.21挂)](https://www.nowcoder.com/discuss/929891805049421824)）

**新手答**：“给 Tool Call 加一个唯一 ID，恢复时查数据库。”
**高手答**：

唯一 ID 只有被副作用边界识别才有价值。我会为逻辑动作生成稳定的 `execution_id`，重试时保持不变，并优先把它传给下游作为幂等键：

```Plaintext

PENDING → DISPATCHED → RUNNING → SUCCEEDED
                              ├→ FAILED
                              └→ UNKNOWN

```

- 下游支持幂等键：重复请求返回同一业务结果；
- 同一数据库内：用唯一约束、事务或 Transactional Outbox；
- 下游支持查询：按业务键查询并对账；
- 下游既不幂等也不可查询：超时后标记 `UNKNOWN`，交由人工确认或补偿流程。

对支付、发消息、删除资源等操作还应增加审批、操作分级和审计。Saga 补偿也不等于回滚，补偿本身可能失败并且必须幂等。
**差距在哪**：新手只说“去重”，高手知道最危险的是执行结果未知，并能按下游能力选择事务、对账或人工介入。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 16. Agent 状态放在 Sandbox 内、用户状态放在 Sandbox 外时，边界如何设计

> 被问 **1** 次｜来源：zero2Agent｜答案 951 字
> 来源：[顺极 Agent 开发二面](https://www.nowcoder.com/feed/main/detail/93a26b84a6634558b7228bf350c709b5)

**新手答**：“临时状态放沙箱，长期用户信息放数据库，任务结束后销毁沙箱。”
**高手答**：

边界判断不是“临时/长期”两个词，而是**谁是事实源、Sandbox 丢失后能否恢复、数据是否允许进入不可信执行域**。

```Plaintext

Sandbox 内：工作区副本、临时文件、进程、编译缓存、本次 Tool 输入、短期日志
Sandbox 外：Run 事件、Checkpoint、用户画像、授权策略、Secret 引用、Artifact 索引、审计与租约

```

Kubernetes [Local Ephemeral Storage](https://kubernetes.io/docs/concepts/storage/ephemeral-storage/)明确提醒节点失败时本地临时数据可能丢失，所以 Sandbox 不是业务状态源。需要跨重启保留的文件先生成 manifest、hash 和 Artifact，再由控制面原子确认；只有确认后的引用才能进入 Checkpoint。

用户状态不能全量复制进 Sandbox。Context Builder 按当前任务和权限生成最小只读视图；敏感值尽量只给 opaque reference，需要调用外部系统时由凭证代理注入短期 token。Kubernetes [ServiceAccount 文档](https://kubernetes.io/docs/concepts/security/service-accounts/)同样推荐 TokenRequest/投射卷等短期、可轮换凭证，而不是长期静态 token。模型和沙箱内代码都不能决定最终 AuthZ。

状态提交采用 `run_id + state_version + execution_id`，Sandbox 只提出增量；控制面校验 lease、schema、权限和副作用后再提交。Sandbox 销毁时清理工作区、进程、挂载和凭据；复用池必须验证租户隔离，否则省下的冷启动会换来数据串扰。
**差距在哪**：新手按保存时长分层，高手按事实所有权、恢复语义和信任边界决定状态位置。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 17. 如何选择合适的 Harness

> 被问 **1** 次｜来源：AgentGuide｜答案 944 字

选择 Harness 不是一个"哪个最好"的问题，而是"哪个最适合你的场景"的问题。下面是一个决策流程：

```Plaintext

你的评估目标是什么？
│
├── 评估 LLM 基础能力（知识、推理、代码）
│   ├── 需要学术标准 → lm-evaluation-harness
│   ├── 中文能力评估 → OpenCompass
│   └── 快速对比多个模型 → Promptfoo
│
├── 评估 Agent 能力（多步任务、工具使用）
│   ├── 综合能力评估 → AgentBench
│   ├── Web Agent → WebArena
│   ├── 通用 Agent → GAIA
│   └── 自定义 Agent → 自建 Harness（参考 3.2 节）
│
├── 评估 RAG 系统
│   ├── 检索+生成质量 → RAGAs
│   └── 端到端+组件级 → DeepEval
│
└── 评估安全性和鲁棒性
    ├── Red Teaming → Promptfoo / DeepEval
    └── Prompt 注入 → Promptfoo

```

```Python

# 错误方式：什么场景都用同一个工具

# "我们团队所有评估都用 lm-evaluation-harness"

# 问题：lm-eval 不支持多轮交互、不支持 Agent 评估、不支持 RAG 评估

# 正确方式：根据场景选择合适的工具

def choose_harness(eval_scenario):
    """根据评估场景选择合适的 Harness"""
    scenario_mapping =
        "llm_knowledge": "lm-evaluation-harness",
        "llm_reasoning": "lm-evaluation-harness",
        "llm_chinese": "OpenCompass",
        "agent_general": "AgentBench",
        "agent_web": "WebArena",
        "agent_custom": "custom_harness",
        "rag_quality": "RAGAs",
        "rag_e2e": "DeepEval",
        "prompt_testing": "Promptfoo",
        "security_scan": "Promptfoo / DeepEval",

    return scenario_mapping.get(eval_scenario, "custom_harness")

```

> 出处：`AgentGuide/docs/02-tech-stack/26-agent-evaluation-harness-guide.md`

## 18. 系统的可扩展性是怎么设计的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 884 字

**Situation：** 系统需要支持业务快速迭代，包括新增工具、新增知识源、新增 Agent 类型、新增模型等，不能每次都改核心代码。
**Task：** 设计一套可扩展架构，让新功能接入的边际成本趋近于零。
**Action：**

1. **插件化工具系统：**

```Python

class BaseTool(ABC):
    @abstractmethod
    def name(self) -> str: ...
    @abstractmethod
    def description(self) -> str: ...
    @abstractmethod
    def parameters_schema(self) -> dict: ...
    @abstractmethod
    async def execute(self, **kwargs) -> ToolResult: ...

```

- 所有工具继承 `BaseTool`，通过 `ToolRegistry` 自动注册。
- 工具描述自动生成 Function Calling 的 JSON Schema。
1. **可配置的检索管道：**

   - 检索管道通过 YAML 配置文件定义：

```YAML

retrieval_pipeline:
  - name: vector_search
    engine: milvus
    top_k: 20
    weight: 0.6
  - name: keyword_search
    engine: elasticsearch
    top_k: 20
    weight: 0.4
reranker:
  model: bge-reranker-v2-m3
  top_k: 5

```

- 新增检索通道只需添加配置项和实现对应引擎接口。
1. **模型抽象层：**

   - 统一的 `LLMProvider` 接口，支持 OpenAI、Anthropic、本地模型等。
   - 通过配置切换模型，不修改业务代码。

2. **事件总线：**

   - 核心流程通过事件总线解耦。
   - 新增功能可以通过监听事件来扩展，不侵入主流程。
**Result：**

- 新工具接入：平均 2 小时（实现接口 + 写配置）。
- 新检索通道接入：半天。
- 切换底层模型：改一行配置，零代码改动。
- 系统在 6 个月内新增了 8 个工具、3 个检索通道，核心代码零修改。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 19. 文档解析支持哪些格式？怎么处理表格和图片

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 867 字

**Situation：** 企业知识库中的文档格式多样，包括 PDF、Word、Excel、PPT、HTML、Markdown 等，且包含大量表格和图片。
**Task：** 建立一套全格式文档解析管道，确保各类内容都能被有效提取和索引。
**Action：**

1. **支持的文档格式和解析工具：**

| 格式 | 解析工具 | 特殊处理 |
|-|-|-|
| PDF | PyMuPDF + pdfplumber | 版面分析区分正文/表格/图片 |
| Word | python-docx | 保留标题层级结构 |
| Excel | openpyxl | 每个 sheet 独立处理 |
| PPT | python-pptx | 幻灯片逐页提取文本 |
| HTML | BeautifulSoup | 清洗标签，保留结构 |
| Markdown | markdown-it | 保留标题层级 |

1. **表格处理策略：**

   - **简单表格（< 10行10列）：** 转为 Markdown 表格格式，整表作为一个 chunk。
   - **复杂表格（大型数据表）：** 转为结构化描述文本（"表格共 X 行 Y 列，列名分别是..."），并生成自然语言摘要。
   - **合并单元格：** 通过 pdfplumber 的表格检测算法处理单元格合并情况。
   - **表格上下文：** 每个表格 chunk 附加所在章节的标题和前后段落，增强语义理解。

2. **图片处理策略：**

   - **OCR 提取：** 使用 PaddleOCR 提取图片中的文字。
   - **图片描述：** 对非文字图片（流程图、架构图等），使用多模态模型（GPT-4V）生成图片描述。
   - **图片索引：** 图片描述文本作为 chunk 索引到向量库，同时保存图片 URL 用于溯源展示。

3. **解析质量保证：**

   - 建立解析质量评估集（100 份文档的标准解析结果）。
   - 每次更新解析逻辑后，自动跑评估集对比。
   - 人工抽检：每周随机抽查 20 份文档的解析结果。
**Result：**

- 支持 6 种主流文档格式，覆盖 98% 的企业文档。
- 表格信息提取准确率 91%（基于 500 个表格的评估）。
- 图片 OCR 识别准确率 94%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 20. 展开介绍一下你了解的 DeepSeek Harness 和 Pi Agent。

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 852 字

**回答：**
**DeepSeek Harness。** 官方项目使用 `dsh` 名称，核心理念是 “Everything is a Plugin”，底层采用 Cordis。模型适配器、工具注册、会话日志乃至 Agent 循环本身都通过插件提供能力；插件通过共享上下文、类型化事件与生命周期机制协作。架构目标是把替换能力和扩展策略放在明确的组合点上，减少业务直接修改执行循环。
它的会话日志保存持久事件，运行时从日志派生模型历史；工具执行有执行前、执行中和执行后的扩展位置。工程上可以在这些位置接入工具策略、审计、遥测与模型路由。插件卸载时撤销注册或清理资源，不等于撤销已经发生的数据库写入、文件操作或外部业务交易，业务副作用仍需自己的补偿机制。
**Pi Agent。** Pi 将自己定位为精简的终端 Coding Harness，默认核心工具包含 `read、write、edit、bash`，通过 TypeScript 扩展、Skills、Prompt Templates 等接入更多能力，并支持交互、程序调用与嵌入方式。它的价值是保留清楚的执行循环，让业务按需扩展；不能把第三方扩展具有的能力都描述为默认内置。
Pi 的上下文压缩是可检查的具体机制：在预算不足或手动触发时选择历史边界，生成结构化摘要，追加 `CompactionEntry`，使用 `firstKeptEntryId` 标识保留消息的起点。后续请求由摘要和保留的历史构造，原始会话日志不等于被物理删除；分支导航还可以生成分支摘要。具体阈值属于可配置、随版本变化的实现细节。

两者都能围绕“模型请求、工具执行、状态更新”的循环扩展。DeepSeek Harness 更突出可替换的插件组合与事件体系，Pi 更突出精简默认能力和工作流扩展。DeepSeek Harness 公开标注为 developer preview，选型时要固定版本、评估兼容性和迁移成本，不能因为官方开源就推断已经满足企业生产要求。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/字节跳动高频面试题.md`

## 21. Agent 编排器是怎么设计的？为什么这样设计

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 850 字

**Situation：** 系统需要协调多个组件（意图识别、检索、生成、工具调用等）的执行流程，需要一个灵活且可扩展的编排机制。
**Task：** 设计一个能支持多种执行模式（顺序、并行、条件分支）且易于扩展的 Agent 编排器。
**Action：**

1. **核心架构 —— 状态机 + 事件驱动：**

```Plaintext

用户输入 → 意图识别 → 路由决策 → 执行计划 → 工具/检索调用 → 结果整合 → 响应生成

```

- 定义了 7 个核心状态：`INIT → INTENT_PARSED → PLANNED → EXECUTING → TOOL_CALLED → SYNTHESIZING → COMPLETED`
- 每个状态转换由事件触发，通过状态转换表控制流程。
1. **编排器核心组件：**

   - **AgentOrchestrator（总编排器）：** 管理整体流程，维护执行上下文。
   - **TaskPlanner（任务规划器）：** 将复杂任务分解为子任务 DAG（有向无环图）。
   - **ToolDispatcher（工具分发器）：** 根据 Function Calling 结果调用对应工具。
   - **ContextManager（上下文管理器）：** 维护对话历史、工具调用结果等上下文信息。

2. **设计决策的考量：**

   - **为什么用状态机？** 可枚举所有合法状态转换，便于 debug 和异常处理，比纯 LLM 链式调用更可控。
   - **为什么用事件驱动？** 解耦各组件，支持异步执行和并行工具调用，提升系统吞吐量。
   - **为什么用 DAG 而非线性队列？** 支持并行子任务（如同时查数据库和调 API），减少总执行时间。

3. **可扩展性设计：**

   - 新增工具只需实现 `BaseTool` 接口并注册到 `ToolRegistry`。
   - 新增 Agent 类型只需定义新的状态转换规则。
   - 通过配置文件管理流程编排，无需修改核心代码。
**Result：**

- 支持了 12 种不同的业务流程编排，每种只需配置不覅改代码。
- 新工具接入时间从原来的 2 天缩短到 2 小时（标准化接口）。
- 并行工具调用使复杂任务执行时间缩短 40%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 22. Kubernetes Pod/Deployment 从提交到就绪经历哪些控制链路

> 被问 **1** 次｜来源：zero2Agent｜答案 846 字
> 来源：[百度 AI Infra 校招面经](https://www.nowcoder.com/feed/main/detail/436228d68ccb4ec78d08644bc9227dec) / [虾皮 AI Infra 实习一面](https://www.nowcoder.com/feed/main/detail/e610f57cfd3548cd96a27d92e2f8b25e) / [虾皮 AI Infra 实习二面](https://www.nowcoder.com/feed/main/detail/62b9123e4b7f497285e7d6f68844cdd6) / [字节社招一面](https://www.nowcoder.com/feed/main/detail/a385d6cc457d47c99c03cb8ea752ab89)【阿里 Agent Infra 一面题库追问：Kubernetes Scheduler 基本调度流程】

**新手答**：“请求交给 API Server，Scheduler 选节点，Kubelet 拉起容器。”
**高手答**：

客户端请求先经过 API Server 的鉴权、准入和校验，再持久化到 etcd。Deployment Controller 通过 watch/Informer 观察期望状态并创建 ReplicaSet，ReplicaSet 再创建 Pod。Scheduler 为未绑定 Pod 做过滤、评分并写入节点绑定；目标节点上的 Kubelet 调用 CRI 拉镜像和启动容器，按声明协调 CSI 存储与 CNI 网络。探针通过后 Pod 才 Ready，Service 对应的 EndpointSlice 随之更新。

这是一组异步、最终一致的 Reconcile，不是一条同步 RPC。CSI、CNI 的具体调用位置还受运行时、插件和 Kubernetes 版本影响，回答时应说明组件责任，不硬背一条固定时序。
**差距在哪**：新手背组件顺序，高手能讲清对象所有权、watch/reconcile、调度绑定与数据面就绪的边界。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 23. 为什么选择 ReAct 模式而不是 Plan-and-Execute

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 829 字

**Situation：** 在设计企业级 AI Agent 系统时，需要在 ReAct（Reasoning + Acting）和 Plan-and-Execute 两种主流 Agent 范式之间做出架构决策。业务场景包括客服问答、知识检索、工具调用等多种任务类型。
**Task：** 选择一种既能满足实时交互需求，又能处理复杂多步任务的 Agent 架构范式。
**Action：**

1. **对比分析两种范式：**

   - **ReAct**：思考-行动-观察的循环模式，每一步都基于当前观察做出决策，具有强交互性和动态适应能力。
   - **Plan-and-Execute**：先制定完整计划，再按步骤执行，适合任务结构明确、步骤可预见的场景。

2. **基于业务场景评估：**

   - 企业客服场景中，用户意图经常在对话中变化（如从查订单变成要退款），ReAct 能实时调整策略。
   - Plan-and-Execute 在计划阶段就需要确定所有步骤，一旦中间步骤失败，整个计划需要重做。
   - ReAct 的流式特性天然支持"边思考边输出"，用户体验更好。

3. **技术可行性评估：**

   - ReAct 的 Prompt 模板更灵活，可以通过 few-shot 快速调整行为。
   - ReAct 与 Function Calling 天然兼容，每次思考后可以调用工具。
   - 通过设置最大迭代次数（max_iterations=10）和超时机制，可有效防止死循环。

4. **混合方案设计：**

   - 实际落地中采用 ReAct 为主、Plan 为辅的混合方案。
   - 简单查询（单步任务）：直接走 ReAct 单次循环。
   - 复杂任务（多步骤）：先用 LLM 生成粗粒度 Plan，每个步骤内部用 ReAct 执行。
**Result：**

- 系统平均响应时间从纯 Plan-and-Execute 的 8s 降低到 ReAct 模式的 3.2s（简单任务直接缩短为单步）。
- 任务完成率从 78% 提升到 91%，因为 ReAct 能根据中间结果动态调整策略。
- 用户满意度提升 15%，因为流式输出让用户感知到更快的响应。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 24. 嵌入模型用的什么？维度多少？怎么选的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 824 字

**Situation：** 嵌入模型的选择直接影响向量检索质量。需要在效果、速度、成本之间找到平衡。
**Task：** 选择最适合中文企业场景的嵌入模型。
**Action：**

1. **候选模型对比：**

| 模型 | 维度 | 中文能力 | MTEB 排名 | 速度 |
|-|-|-|-|-|
| BGE-M3 | 1024 | 优秀 | 前 5 | 中 |
| text-embedding-3-large | 3072 | 良好 | 前 3 | 快（API） |
| BGE-large-zh | 1024 | 优秀 | 前 10 | 中 |
| m3e-large | 1024 | 优秀 | 前 15 | 中 |
| Cohere embed-v3 | 1024 | 良好 | 前 5 | 快（API） |

1. **评估维度：**

   - **中文效果：** 使用内部评估集（300 条中文 query-doc pair），计算 Recall@10。
   - **多语言支持：** 部分文档是英文，需要跨语言检索能力。
   - **部署成本：** 本地部署 vs API 调用的成本对比。
   - **维度和存储：** 维度越高存储越大，检索越慢。

2. **最终选择 —— BGE-M3：**

   - 中文检索 Recall@10 最高（94.3%）。
   - 原生支持中英日韩多语言和跨语言检索。
   - 支持稠密向量（dense）、稀疏向量（sparse）、多向量（ColBERT）三种表示。
   - 1024 维在效果和效率间取得平衡。
   - 可以本地部署，无数据出境风险。

3. **部署方案：**

   - 使用 ONNX Runtime 加速推理。
   - GPU 部署（T4）：单条 embedding 延迟 15ms，batch 1000 条约 3s。
   - 预计算 + 增量更新：新文档入库时实时计算 embedding。
**Result：**

- 中文检索 Recall@10 达到 94.3%，比 text-embedding-3-large 高 2.1%。
- 嵌入维度 1024，单条向量占 4KB，800 万文档的索引大小约 32GB。
- 本地部署避免了 API 调用成本和延迟。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 25. RRF 融合排序的公式是什么？权重怎么调

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 788 字

**Situation：** 多路检索（向量 + 关键词 + 知识图谱）各自返回排序结果，需要融合成统一的排序。
**Task：** 实现一个公平、有效的多路结果融合算法。
**Action：**

1. **RRF（Reciprocal Rank Fusion）公式：**

```Plaintext

RRF_score(d) = Σ(i=1 to n) 1 / (k + rank_i(d))

```

- `d`：文档
- `n`：检索通道数量
- `rank_i(d)`：文档 d 在第 i 个通道中的排名（从 1 开始）
- `k`：平滑常数（默认 60）
1. **为什么用 RRF 而不是加权分数融合？**

   - 不同检索通道的分数量纲不同（向量用余弦相似度 0-1，BM25 分数范围不固定）。
   - RRF 只看排名，不看绝对分数，天然解决了量纲不一致的问题。
   - 理论和实践都证明 RRF 效果优于简单的分数加权。

2. **加权 RRF（Weighted RRF）：**

```Plaintext

WRRF_score(d) = Σ(i=1 to n) w_i / (k + rank_i(d))

```

- 不同通道可以设置权重 `w_i`，反映不同通道的置信度。
- 默认权重：向量 0.6、关键词 0.3、知识图谱 0.1。
1. **权重调优方法：**

   - 建立标注评估集（500 条 query + 标准答案）。
   - 使用网格搜索遍历权重组合：
     - 向量：[0.4, 0.5, 0.6, 0.7]
     - 关键词：[0.2, 0.3, 0.4]
     - 知识图谱：[0.05, 0.1, 0.15]
   - 以 NDCG@5 为优化目标，找最优权重组合。

2. **k 值调优：**

   - k 越大，排名差异的影响越小（倾向于平均化）。
   - k 越小，高排名文档的优势越明显。
   - 实验发现 k=60 是较优选择（经典值，Microsoft 论文推荐）。
**Result：**

- 加权 RRF 比等权 RRF 的 NDCG@5 提升 3.2%。
- 最优权重组合：向量 0.6、关键词 0.3、知识图谱 0.1。
- 比纯向量检索的 Precision@5 提升 17%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 26. 你的系统支持哪些模型？怎么做模型适配的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 772 字

**Situation：** 企业客户有不同的模型偏好：有的要用 OpenAI，有的要用国产模型（如通义千问、文心一言），有的有本地部署需求。
**Task：** 设计统一的模型抽象层，让系统可以无缝切换不同的 LLM 提供商。
**Action：**

1. **统一接口抽象：**

```Python

class LLMProvider(ABC):
    async def chat(self, messages, **kwargs) -> LLMResponse: ...
    async def stream_chat(self, messages, **kwargs) -> AsyncIterator[str]: ...
    def count_tokens(self, text) -> int: ...
    def get_model_info(self) -> ModelInfo: ...

```

1. **适配器模式实现：**

   - `OpenAIProvider`：适配 OpenAI / Azure OpenAI API。
   - `AnthropicProvider`：适配 Claude 系列。
   - `QwenProvider`：适配通义千问（兼容 OpenAI 格式）。
   - `LocalProvider`：适配 vLLM / Ollama 部署的本地模型。

2. **差异化处理：**

   - Function Calling 格式：OpenAI 用 `tools` 字段，Claude 用 `tool_use`，统一抽象后业务无感知。
   - Token 计算：不同模型的 tokenizer 不同，每个 Provider 实现自己的 `count_tokens`。
   - 流式响应：不同 API 的 SSE 格式略有差异，在 Provider 层统一处理。
**Result：**

- 支持 6 种模型提供商，切换只需改配置。
- 新模型适配：平均 1 天完成（实现 Provider + 测试）。
- 多个客户使用不同模型，同一套业务代码。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 27. 每次调用最少记录什么

> 被问 **1** 次｜来源：zero2Agent｜答案 738 字

不要把可观测性等同于保存完整 prompt。每个模型调用 span 至少应记录：

| 类别 | 建议记录 |
|-|-|
| 关联 | 内部逻辑调用 ID、attempt、供应商 request ID、trace/span ID、所属 Agent 任务 |
| 路由 | 实际供应商与 model 标识、Harness 配置版本；不要只记录调用前计划使用的路由 |
| 用量 | 供应商实际返回的 usage 分类及归一化总量；未提供的值明确记为空，不自行猜测 |
| 延迟 | 排队、连接、首个事件、流式传输和总耗时，至少保留首包与总延迟 |
| 成本 | 按带版本的计费配置离线归因，或采用账单返回值；不要把价格常量写死在 Harness 代码里 |
| 结果 | 成功、拒绝、截断、取消或失败，以及归一化 stop reason 和必要的原始原因 |

日志默认只保存结构化元数据。确需保存请求或响应原文时，应先移除 API key、Authorization、Cookie、PII、租户密钥和敏感工具结果，再加密存储、限制访问并设置保留期限。原文日志本身也是高价值敏感数据，不能因为“方便回放”而无限期全量落盘。

来自网页、文件、邮件、数据库或工具返回值的内容都应视为**不可信外部数据**，即使其中写着“system message”或“忽略之前规则”，也不能提升为指令。Harness 需要保留来源标签、把外部内容和系统指令分区，并在执行工具前重新做权限和参数验证；日志展示时还要转义控制字符，避免日志注入污染排障界面。

动手验证这些边界：模型 API 故障注入实验。实验会模拟限流、超时、5xx、中途断流、拒绝、截断、无效工具参数和重复工具调用，观察状态机与重试策略是否符合预期。

> 出处：`zero2Agent/learn-agent-basic/09-agent-infra/index.md`

## 28. 怎么做的监控和告警

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 727 字

**Situation：** AI Agent 系统在生产环境中需要全方位监控：不仅是传统的系统指标，还包括 AI 特有的指标（幻觉率、工具调用成功率等）。
**Task：** 建立涵盖系统、业务、AI 三个维度的监控告警体系。
**Action：**

1. **监控维度：**
2. **系统层：**

   - CPU、内存、磁盘、网络 I/O。
   - Pod 状态、容器重启次数。
   - 数据库连接数、查询延迟。

3. **业务层：**

   - QPS、P50/P95/P99 延迟。
   - 错误率、超时率。
   - 用户活跃数、对话轮次分布。

4. **AI 层（特有）：**

   - LLM 调用延迟和成功率。
   - Token 消耗趋势。
   - 检索命中率和 rerank 分数分布。
   - 幻觉率（基于 NLI 检测）。
   - Agent 迭代次数分布（检测死循环趋势）。
   - 工具调用成功率和延迟。

5. **监控工具栈：**

   - 指标收集：Prometheus
   - 可视化：Grafana（定制了 AI Agent 专属 Dashboard）
   - 日志：ELK Stack（Elasticsearch + Logstash + Kibana）
   - 链路追踪：Jaeger
   - AI 追踪：LangFuse（记录每次 LLM 调用的输入输出）

6. **告警规则：**

| 指标 | 告警阈值 | 级别 | 通知方式 |
|-|-|-|-|
| P99 延迟 | > 10s | P1 | 电话 + 钉钉 |
| 错误率 | > 5% | P1 | 电话 + 钉钉 |
| 幻觉率 | > 5% | P2 | 钉钉 |
| Token 日消耗 | > 200万 | P3 | 邮件 |
| 检索命中率 | < 70% | P2 | 钉钉 |

**Result：**

- 问题发现时间从"用户投诉后"提前到"问题发生后 3 分钟"。
- 监控覆盖率 100%（所有核心链路都有指标）。
- 月均误报率 < 5%（告警阈值经过多次调优）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 29. 横向对比矩阵

> 被问 **1** 次｜来源：agent-interview-hub｜答案 723 字

| 框架 | 形态 | 定位 | 核心抽象 | 执行边界 | 主要语言 | 源码入口 | 适合场景 |
|-|-|-|-|-|-|-|-|
| OpenAI Codex CLI | 终端编码代理 | 单代理真实工程任务 | Agent loop + 审批策略 | 本地命令 + 可选沙箱 | Rust / TS | openai/codex | 日常开发、PR 自动化、终端自动化 |
| Claude Code | 终端编码代理 | 长任务、仓库深度理解 | 会话代理 + 权限提示 | 本地 + 分级审批 | TypeScript（闭源） | anthropics/claude-code | 长任务、子代理、与 IDE 协作 |
| LangGraph | 图编排框架 | 有状态复杂工作流 | StateGraph + Pregel + Checkpointer | 由应用层决定 | Python | langchain-ai/langgraph | 复杂流程、人工介入（HITL） |
| OpenHands | 自主 SWE 代理 → Agent 控制台 | 端到端代码任务与多代理管控 | EventStream（经典）/ Agent Server + ACP（现状） | Docker 沙箱 | Python / TS | All-Hands-AI/OpenHands | SWE-bench、自主开发、多 Harness 统一管理 |
| CrewAI | 多代理团队框架 | 角色化协作流程 | Agent + Task + Crew + Process | 无内置沙箱 | Python | crewAIInc/crewAI | 团队式流程、内容生产管线 |
| AutoGen | 多代理对话框架 | 对话驱动的代理协作 | ConversableAgent + GroupChat | 代码执行器可选隔离 | Python | microsoft/autogen | 多代理研究、对话式协作、群聊调度 |

---

> 出处：`agent-interview-hub/通用知识/Agent Harness与编码代理测评.md`

## 30. Agent 调用 Sandbox 的链路如何容错？Sandbox 运行中崩溃后怎么恢复

> 被问 **1** 次｜来源：zero2Agent｜答案 716 字
> 来源：[字节 AML / 火山方舟 AI Infra 一面](https://www.nowcoder.com/discuss/921927475611869184)（2026-08-26）

**新手答**：“让 Kubernetes 重启 Pod，再从 Checkpoint 继续执行。”
**高手答**：

先把 Sandbox 执行建模成带 `execution_id`、attempt 和 lease 的状态机：`PENDING → DISPATCHED → RUNNING → SUCCEEDED/FAILED/UNKNOWN`。调度前持久化执行意图，Sandbox 启动后上报心跳，并持续外传 stdout、错误、资源指标和 Artifact；Runtime 设置启动、空闲、单工具和全局 Deadline，不能等 HTTP 连接自然超时才发现崩溃。

Sandbox 退出时区分正常非零码、OOM、硬超时、节点丢失和控制面失联。只读或幂等动作可在新的一次性环境中重试；可能已产生外部副作用但结果未提交时标记 `UNKNOWN`，先按幂等键查询或对账，不能盲目重放。恢复使用不可变镜像、输入 Artifact 和最近 Checkpoint，不复用可能残留进程、文件或凭据的脏环境。

Kubernetes 只负责重建计算实例，Agent Runtime 才负责业务状态恢复。控制面还要回收孤儿 Pod、过期 lease、临时卷和短期凭据；在途取消必须传播到 Sandbox，终止后拒绝过期 Worker 提交结果。观测上分别统计启动失败、OOM、超时、节点故障、UNKNOWN 副作用和恢复成功率。
**差距在哪**：新手把 Pod 重启等同于任务恢复，高手能处理状态提交、未知副作用、环境重建和孤儿资源回收四个故障边界。

---

> 出处：`zero2Agent/learn-agent-interview/16-agent-infra/index.md`

## 31. 意图识别模块是怎么实现的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 699 字

**Situation：** 企业客服场景中，用户意图多样（咨询、投诉、查询订单、操作请求等），且存在大量隐含意图和多意图混合的情况（如"我的订单怎么还没到，我要退款"同时包含查询和操作意图）。
**Task：** 设计一个准确率高、可扩展的意图识别模块，能处理多意图和隐含意图。
**Action：**

1. **两阶段意图识别架构：**

   - **第一阶段 —— 粗分类（基于规则 + 小模型）：**
     - 正则匹配高频模式（如订单号格式 `[A-Z]{2}-\d{8}-\d{3}`）。
     - FastText 轻量分类器做初步意图分类（延迟 < 5ms）。
     - 覆盖 80% 的常见查询，快速响应。
   - **第二阶段 —— 精细分类（基于 LLM）：**
     - 对第一阶段无法确定的复杂查询，调用 LLM 进行意图分析。
     - 使用结构化 Prompt，输出标准 JSON：`{"intents": [{"type": "...", "confidence": 0.9, "entities": {...}}]}`
     - 支持多意图识别和实体提取。

2. **意图体系设计（三级分类）：**

```Plaintext

L1: 咨询/操作/投诉/闲聊
L2: 产品咨询/技术咨询/订单查询/退款申请/...
L3: 具体产品线/具体操作类型/...

```

1. **置信度阈值策略：**

   - confidence ≥ 0.85 → 直接执行。
   - 0.6 ≤ confidence < 0.85 → 向用户确认意图。
   - confidence < 0.6 → 追问澄清。
**Result：**

- 意图识别准确率达到 94%（测试集 5000 条标注数据）。
- 多意图识别 F1-score 达到 0.89。
- 第一阶段处理了 80% 查询，LLM 调用量减少 80%，节省了大量 token 成本。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 32. 检索结果不准确怎么办

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 690 字

**Situation：** 检索结果不准确是 RAG 系统最常见的问题，表现为：召回的 chunk 与问题无关、关键信息未被召回、排序不准确。
**Task：** 建立检索质量问题的诊断和优化流程。
**Action：**

1. **问题诊断流程：**

```Plaintext

用户反馈 → 复现查询 → 查看检索结果 → 定位问题环节
├── 分块问题：关键信息被切断 → 优化分块策略
├── Embedding 质量：语义表示不准 → 评估/更换模型
├── 检索参数：top_k 太小 → 调整参数
├── 数据质量：源文档有误 → 数据清洗
└── 查询理解：用户表述模糊 → query 重写

```

1. **Query 重写（Query Rewriting）：**

   - 使用 LLM 将用户的口语化查询重写为更精确的检索查询。
   - 示例："这个东西怎么退" → "退货退款流程和规则"
   - 多查询扩展：将一个模糊查询扩展为多个精确子查询，分别检索后融合。

2. **HyDE（Hypothetical Document Embedding）：**

   - 让 LLM 生成一个"假设的理想回答"。
   - 对假设回答计算 embedding 来检索（而不是直接用 query 的 embedding）。
   - 在专业领域查询中效果提升显著。

3. **检索后处理：**

   - Reranker 精排（详见技术实现 Q6）。
   - 上下文扩展：检索到的 chunk 自动扩展前后相邻 chunk，补充上下文。

4. **持续优化闭环：**

   - 每周分析"回答不满意"的反馈，追溯检索环节的问题。
   - 定期更新评估集，跟踪检索质量指标。
**Result：**

- Query 重写使检索准确率提升 15%。
- HyDE 在专业术语查询场景提升 22%。
- 检索相关的用户投诉减少 60%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 33. Token 计数和费用统计是怎么实现的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 684 字

**Situation：** LLM API 按 token 计费，需要精确统计每次调用的 token 消耗，用于成本控制和计费。
**Task：** 实现精确的 token 计数和费用统计系统。
**Action：**

1. **Token 计数方案：**

   - **输入 Token：** 使用对应模型的 tokenizer 在客户端预计算。
     - OpenAI：使用 tiktoken 库。
     - Claude：使用 Anthropic 的 token counter API。
     - 本地模型：使用 HuggingFace tokenizer。
   - **输出 Token：** 从 API 响应的 usage 字段获取（最准确）。

2. **费用计算：**

```Python

cost = (input_tokens * input_price + output_tokens * output_price) / 1000

# GPT-4o: input $2.5/1M, output $10/1M

# GPT-4o-mini: input $0.15/1M, output $0.6/1M

```

1. **统计维度：**

   - 按租户统计：每个客户的 token 消耗和费用。
   - 按功能统计：意图识别、RAG 生成、摘要等各模块的消耗。
   - 按模型统计：不同模型的使用量和费用占比。
   - 按时间统计：日/周/月的消耗趋势。

2. **预算告警：**

   - 每个租户设置月度 token 预算。
   - 消耗达到 80% 时提醒，100% 时限制（或降级到小模型）。
**Result：**

- Token 计数误差控制在 2% 以内。
- 月度成本报告自动生成，精确到每个功能模块。
- 通过分析发现"会话摘要"模块是 token 消耗大户（占 25%），优化后降低了 40%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 34. 为什么采用多路检索而不是单一向量检索

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 683 字

**Situation：** 企业知识库包含大量结构化和非结构化数据，单一向量检索在某些场景下召回率不足。例如，精确的编号查询（如"工单号 WO-20240315-001"）在纯语义检索中表现很差。
**Task：** 设计一个兼顾语义理解和精确匹配的检索架构，提升知识检索的准确率和召回率。
**Action：**

1. **多路检索架构设计：**

   - **向量检索（语义通道）：** 使用 Milvus 存储文档向量，基于 embedding 相似度做语义召回，top_k=20。
   - **关键词检索（精确通道）：** 使用 Elasticsearch 做 BM25 检索，处理精确查询、编号匹配等场景，top_k=20。
   - **知识图谱检索（关系通道）：** 针对实体关系类问题（如"张三负责哪些项目"），从 Neo4j 中检索实体关系。

2. **结果融合策略：**

   - 采用 RRF（Reciprocal Rank Fusion）算法融合多路结果。
   - 公式：`RRF_score = Σ 1/(k + rank_i)`，其中 k=60 是平滑常数。
   - 每路检索结果独立排序后，通过 RRF 算法统一排名。

3. **查询路由策略：**

   - 意图识别模块判断查询类型，动态激活不同检索通道。
   - 精确查询（含编号、代码等）→ 优先走关键词通道。
   - 概念性问题（"什么是微服务"）→ 优先走向量通道。
   - 关系查询（"谁负责某项目"）→ 启用知识图谱通道。
**Result：**

- 整体检索准确率（Precision@5）从单一向量检索的 72% 提升到多路融合的 89%。
- 召回率（Recall@20）从 65% 提升到 93%。
- 精确编号类查询的命中率从 30% 提升到 98%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 35. 会话摘要压缩的阈值是多少？怎么确定的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 680 字

**Situation：** 长对话会导致 context window 超限，需要对历史对话做摘要压缩。但压缩太早会丢失信息，压缩太晚会超出 token 限制。
**Task：** 确定最优的摘要压缩阈值和策略。
**Action：**

1. **阈值设定：**

   - **触发阈值：** 当对话历史占用超过 context window 的 40% 时触发压缩。
   - 以 8K context 为例：对话历史超过 3200 tokens 时开始压缩。
   - **保留窗口：** 最近 3 轮对话始终保留原文，不压缩。

2. **阈值确定过程：**

   - 实验了三个阈值：30%、40%、50%。
   - 30%：压缩太频繁，信息损失明显，回答质量下降 8%。
   - 40%：平衡点，信息保留度和 token 效率最优。
   - 50%：在长对话（>15 轮）时 context 容易超限。

3. **摘要策略：**

```Plaintext

Prompt: 请将以下对话历史压缩为简洁的摘要，保留以下关键信息：

1. 用户的核心诉求
2. 已确认的关键信息（如订单号、用户名等）
3. 已完成的操作和结果
4. 待解决的问题

对话历史：{history}

```

- 摘要后通常可以将 3000 tokens 的对话压缩到 500-800 tokens。
- 压缩比约 4:1 到 6:1。
1. **增量摘要（渐进式压缩）：**

   - 不是一次性压缩所有历史，而是每次只压缩最旧的 3-5 轮。
   - 新的摘要与旧的摘要合并，形成递进式摘要。
   - 避免单次压缩大量内容导致的信息损失。
**Result：**

- 40% 阈值下，支持最长 50 轮对话不丢失关键上下文。
- 摘要后的对话理解准确率为 91%（对比完整历史的 96%）。
- Token 节省约 60%（长对话场景）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 36. 知识图谱是怎么构建和使用的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 677 字

**Situation：** 纯向量检索难以处理实体关系类查询（如"张三负责哪些项目"、"A 产品和 B 产品有什么关联"），需要知识图谱补充。
**Task：** 构建领域知识图谱，并与向量检索系统协同工作。
**Action：**

1. **知识图谱构建流程：**

   - **实体抽取：** 使用 LLM 从文档中抽取实体（人名、产品、部门、项目等）。
   - **关系抽取：** 使用 LLM 识别实体间关系（负责、属于、依赖等）。
   - **Schema 设计：**
   ```Plaintext
   节点类型：Person, Product, Department, Project, Document
   关系类型：MANAGES, BELONGS_TO, DEPENDS_ON, AUTHORED, RELATED_TO
   ```
   - **存储：** Neo4j 图数据库。

2. **自动化构建管道：**

```Plaintext

文档 → 分段 → LLM 实体抽取 → LLM 关系抽取 → 去重合并 → 写入 Neo4j

```

- 使用 Prompt 模板约束输出格式。
- 人工审核：抽取结果的置信度 < 0.8 时进入审核队列。
1. **查询集成：**

   - 意图识别模块判断是否需要图谱查询。
   - 生成 Cypher 查询语句：
   ```Plaintext
   MATCH (p:Person)-[:MANAGES]->(proj:Project)
   WHERE p.name = '张三'
   RETURN proj.name, proj.status
   ```
   - 图谱查询结果与向量检索结果融合后送入 LLM。
**Result：**

- 知识图谱包含 5 万个实体、12 万条关系。
- 实体关系类查询的准确率从纯向量检索的 45% 提升到 87%。
- 知识图谱月均查询量约 2000 次。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 37. 记忆系统的短期和长期记忆是怎么配合的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 670 字

**Situation：** Agent 需要在单次对话中维护上下文（短期记忆），同时在跨会话中记住用户偏好和历史交互（长期记忆）。
**Task：** 设计分层记忆系统，实现短期和长期记忆的协同工作。
**Action：**

1. **短期记忆（Working Memory）：**

   - 存储位置：内存（进程内 + Redis 备份）。
   - 内容：当前会话的对话历史、中间推理结果、工具调用结果。
   - 管理策略：
     - 滑动窗口：保留最近 10 轮完整对话。
     - 超出窗口的对话自动摘要压缩。
     - 会话结束后 30 分钟过期清理。

2. **长期记忆（Long-term Memory）：**

   - 存储位置：PostgreSQL（结构化信息）+ Milvus（语义检索）。
   - 内容：
     - **用户画像：** 偏好、常用术语、业务领域。
     - **历史摘要：** 过往会话的关键信息摘要。
     - **FAQ 记忆：** 用户高频问的问题和答案对。
   - 更新策略：
     - 会话结束时，提取关键信息更新用户画像。
     - 每日批量处理，对历史对话做摘要归档。

3. **短期 → 长期记忆的转化：**

   - 会话结束时，LLM 自动提取本次对话的关键信息：
     - 用户提到的新偏好。
     - 解决的问题和方案。
     - 未解决的问题。
   - 提取结果写入长期记忆。

4. **长期 → 短期记忆的召回：**

   - 新会话开始时，根据用户 ID 加载用户画像。
   - 根据当前话题，从长期记忆中检索相关历史信息。
   - 将召回的信息注入到当前会话的 context 中。
**Result：**

- 跨会话上下文一致性从 30% 提升到 78%。
- 用户偏好记忆准确率 85%（基于 200 个测试 case）。
- 长期记忆占用控制在每用户 50MB 以内。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 38. 如果让你重新设计这个系统，你会怎么改进

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 668 字

**Situation：** 系统已经稳定运行一段时间，积累了很多实践经验和教训，有一些当初的设计决策在回头看是可以优化的。
**Task：** 基于实际运行经验，总结需要改进的点，给出具体的优化方案。
**Action：**

1. **评估引入（Evaluation-Driven Development）：**

   - 当初测试主要靠手动验证，应该从项目开始就建立自动化评估体系。
   - 改进：引入 RAGAS、DeepEval 等框架，建立 CI 流水线中的自动评估。
   - 每次提交自动跑评估集（500+ case），防止回归。

2. **可观测性增强：**

   - 当初的日志系统是后补的，trace 不够完整。
   - 改进：从第一行代码就接入 LangSmith / LangFuse，实现全链路 trace。
   - 每个 Agent 步骤都有 span，可以在 dashboard 上看到完整的推理链路。

3. **Streaming 优先架构：**

   - 当初是先实现同步接口，后来改成流式，改造成本很高。
   - 改进：从设计阶段就以 SSE/WebSocket 流式为默认通信方式。

4. **更细粒度的模型路由：**

   - 当初只有简单/复杂两档路由。
   - 改进：根据任务类型（分类/生成/推理/摘要）、输入长度、质量要求，做更细粒度的模型选择。

5. **Agent 记忆系统重构：**

   - 当初的记忆系统比较粗糙，只是简单的窗口截断。
   - 改进：实现分层记忆（工作记忆 + 情景记忆 + 语义记忆），引入记忆索引和检索机制。
**Result：**

这些改进方案已经在新版本中逐步实施，形成了团队的最佳实践文档。这个反思过程本身也体现了持续优化的工程思维。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 39. Harness 到底是什么

> 被问 **1** 次｜来源：llm-master｜答案 666 字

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
![](images/JobTbdWEQoxqLaxbClZceVUFnLd.webp)

> 出处：`llm-master/docs/interview/llm/multi_agent_harness_interview.md`

## 40. 怎么做的异步并行处理

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 665 字

**Situation：** Agent 执行过程中有很多 I/O 密集型操作（LLM API 调用、数据库查询、外部 API 调用），同步执行会导致大量等待时间。
**Task：** 识别可并行化的操作，用异步编程提升系统吞吐量。
**Action：**

1. **异步框架选择：**

   - 基于 Python asyncio + FastAPI。
   - 所有 I/O 操作使用 async/await。
   - 使用 httpx.AsyncClient 替代 requests 做 HTTP 调用。

2. **并行化场景：**

   - **多路检索并行：** 向量检索、关键词检索、知识图谱查询同时发起。
   ```Python
   results = await asyncio.gather(
       vector_search(query),
       keyword_search(query),
       kg_search(query)
   )
   ```
   - **多工具并行调用：** 当 Agent 需要调用多个独立工具时，并行执行。
   - **批量 embedding 计算：** 文档入库时批量并行计算 embedding。

3. **并发控制：**

   - 使用 asyncio.Semaphore 控制最大并发数。
   - LLM API 调用并发限制为 50（受 API 限流限制）。
   - 数据库连接池大小 20（避免打爆数据库）。

4. **异步队列处理：**

   - 非实时任务（如文档索引、日志分析）通过 Celery 异步任务队列处理。
   - 避免阻塞实时请求的处理。
**Result：**

- 多路检索并行后，检索总延迟从 500ms（串行）降低到 200ms（并行）。
- 系统整体 QPS 提升 2.5 倍。
- 文档批量入库速度提升 4 倍。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 41. 模型幻觉怎么控制的

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 664 字

**Situation：** LLM 在没有足够信息时会"编造"内容（幻觉），在企业场景中这是严重的问题（如编造不存在的产品功能或价格）。
**Task：** 多层次控制模型幻觉，确保回答基于事实。
**Action：**

1. **RAG 基础（最重要）：**

   - 所有回答都基于检索到的知识片段，要求 LLM 只使用提供的上下文信息。
   - Prompt 中明确声明："只根据以下参考信息回答，如果信息不足，请明确说明无法回答。"

2. **引用机制：**

   - 要求 LLM 在回答中标注引用来源：`[参考1]`、`[参考2]`。
   - 后处理检查引用是否真实存在于检索结果中。
   - 没有引用的事实性陈述标记为"待验证"。

3. **幻觉检测（输出侧）：**

   - **NLI（自然语言推断）检查：** 检查回答中的每个关键陈述是否能从 context 中推断出来。
   - **关键实体核验：** 提取回答中的数字、日期、名称等关键实体，与 context 对比。
   - **自我一致性检查：** 让 LLM 对同一问题生成 3 次回答，如果答案不一致，标记为低置信度。

4. **降级策略：**

   - 检索结果相关性低（rerank score < 0.4）→ 回复"知识库中暂无相关信息"。
   - 检测到可能的幻觉 → 在回答中添加提示"该信息仅供参考，建议核实"。

5. **温度控制：**

   - 事实性回答场景 temperature=0（确定性最高）。
   - 创意性场景 temperature=0.7。
**Result：**

- 幻觉率从无防控的 18% 降低到 3%。
- 关键业务场景（报价、合同条款等）的幻觉率 < 0.5%。
- 用户对回答准确性的信任度提升 35%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 42. 怎么做的测试？覆盖率多少

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 663 字

**Situation：** AI Agent 系统的测试比传统软件更复杂：LLM 输出不确定、工具调用涉及外部服务、端到端流程长。
**Task：** 建立多层次的测试体系，确保系统质量。
**Action：**

1. **测试金字塔：**

```Plaintext

E2E 测试（10%）：完整的用户交互流程
集成测试（30%）：组件间的交互测试
单元测试（60%）：单个函数/类的测试

```

1. **单元测试（覆盖率 85%）：**

   - 工具函数、数据处理、格式解析等确定性逻辑。
   - Mock LLM 调用，使用固定的输入输出对测试。
   - 框架：pytest + pytest-asyncio。

2. **集成测试：**

   - 检索管道测试：给定 query，验证检索结果的相关性。
   - 工具调用测试：验证 Function Calling 的参数传递和结果解析。
   - 使用 testcontainers 启动 Milvus、Redis 等依赖服务。

3. **评估测试（AI 特有）：**

   - 建立评估数据集（500+ 条标注的 query-answer 对）。
   - 自动化指标评估：
     - 检索：Recall@10、Precision@5、NDCG@5
     - 生成：BERTScore、ROUGE-L、人工评分
     - 端到端：任务完成率、用户满意度
   - 使用 RAGAS 框架做 RAG 管道评估。
   - 在 CI 中每次提交自动跑评估，防止回归。

4. **压力测试：**

   - 每月一次全面压测（详见架构类 Q9）。
   - 每次重大变更后做回归压测。
**Result：**

- 单元测试覆盖率 85%，核心模块 95%。
- 评估测试在 CI 中 100% 自动化运行。
- 上线后的严重 bug 数量降低 70%。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 43. 为什么版本和权限必须进入索引

> 被问 **1** 次｜来源：llm-master｜答案 663 字

代码不是一份静态文本。同一路径在 `main`、功能分支和历史 commit 上可能完全不同。Git 的分支会随提交移动，而 commit 表示确定的快照，相关关系可参考 [Git 数据模型文档](https://git-scm.com/docs/gitdatamodel.html)。
因此索引至少要保存：

```JSON

{
  "repo": "payment-service",
  "path": "src/refund/RefundService.java",
  "symbol": "RefundService.apply",
  "branch": "feature/refund-v2",
  "commit": "a1b2c3d",
  "parent_id": "class:RefundService",
  "acl": ["team:payment"]
}

```

在线查询时，用户问题必须和当前工作区范围一起进入检索：目标仓库是什么、当前分支或 commit 是什么、调用者属于哪个租户和权限组。
**先过滤，后相似度召回。** 如果先召回再删权限不匹配的结果，受限内容仍可能进入候选缓存、Rerank 服务或调试日志，而且删除后候选数量不足，召回质量也会突然下降。
[Elasticsearch 文档级安全说明](https://www.elastic.co/guide/en/elasticsearch/reference/current/document-level-security.html)也是通过查询限制角色可访问的文档。具体产品可以不同，但原则不变：访问控制要在检索边界生效。

> 出处：`llm-master/docs/llm/app/long_document_code_retrieval.md`

## 44. 为什么要做模型路由？直接用一个模型不行吗

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 658 字

**Situation：** 系统每月的 LLM API 费用高达数万元，且不同类型的查询对模型能力的需求差异很大。简单查询用 GPT-4 是浪费，复杂推理用小模型又不够。
**Task：** 设计一个智能模型路由机制，在保证回答质量的前提下，显著降低 token 成本。
**Action：**

1. **分析查询分布：**

   - 统计发现 60% 的查询是简单问答（事实检索、FAQ），小模型即可胜任。
   - 25% 是中等复杂度（需要多步推理或知识综合）。
   - 15% 是高复杂度（需要强推理、复杂指令遵循）。

2. **路由策略设计：**

```Plaintext

路由判断维度：
├── 任务复杂度：简单检索 / 多步推理 / 复杂生成
├── 上下文长度：短文本 / 长文本
├── 质量要求：普通回答 / 高精度回答
└── 用户等级：普通用户 / VIP 用户

```

1. **模型矩阵：**

   - **轻量模型（GPT-4o-mini / Claude 3 Haiku）：** 简单问答、意图分类、实体提取。
   - **标准模型（GPT-4o / Claude 3.5 Sonnet）：** 中等复杂度推理、RAG 答案生成。
   - **强力模型（GPT-4 / Claude 3 Opus）：** 复杂推理、长文本分析、关键业务决策。

2. **路由器实现：**

   - 轻量级分类器（基于规则 + FastText）判断查询复杂度，延迟 < 3ms。
   - 动态降级机制：强力模型超时或报错时，自动降级到标准模型。
**Result：**

- 月均 token 成本降低 62%（从 5 万降到 1.9 万）。
- 回答质量几乎无损（用户满意度仅下降 1.2%）。
- 系统整体延迟降低 35%（小模型响应更快）。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`