<title>05-自建Agent框架</title>

# 自建 Agent 框架：300 行以内能跑起来的最小 runtime

> 一句话说明：不用现成框架时，一个能上生产的 Agent runtime 到底必须有哪几块？本篇给出五个对象、一个循环、三张表、三个埋点的完整骨架，总代码量约 280 行，并逐段解释每个设计为什么不能省。
> 阅读时长约 25 分钟。前置知识：读过 02 篇的 LangGraph 状态机，读过 07-Agent工程化/01-Harness与Runtime 的四词划分。

## 一、先定"不做什么"，否则 300 行会变成 3000 行

### 范围声明

这篇给的骨架只解决一件事：**让一次 Agent 运行在进程崩溃、模型超时、工具报错之后仍然可解释、可恢复、不重复产生副作用。**
明确不做：多 Agent 协作（见 03 篇）、分布式调度、向量库与 RAG、前端、多租户、计费。这些都是在骨架长出来之后加的，加的方式取决于骨架的接口设计——所以**接口比实现重要十倍**。

### 五个对象定生死

自建 runtime 的第一天要写下的不是 `while` 循环，是五个数据结构。它们定错了，后面每一行都在还债。

| 对象 | 一句话职责 | 关键字段 | 定错的后果 |
|-|-|-|-|
| `Run` | 一次任务的全生命周期 | `run_id`、`status`、`budget`、`version_set`、`lease_until` | 无法回答"这次跑完了吗、花了多少、用的哪版" |
| `Step` | 一次模型调用或一次工具执行 | `step_id`、`run_id`、`kind`、`state`、`input`、`output`、`tokens` | 状态恢复只能重跑整条链 |
| `ToolSpec` | 一个工具的三面（给模型看的 schema / 给执行器的实现 / 给网关的策略） | `name`、`schema`、`fn`、`risk`、`idempotent` | 权限和校验无处安放，只能塞进 prompt |
| `Event` | 一条不可变的观测记录 | `ts`、`type`、`run_id`、`step_id`、`duration`、`error_class` | 出问题只有一堆 print |
| `Store` | 上面四者的读写接口 | `save_step`、`load_run`、`list_runnable` | 换数据库等于重写 |

一个容易忽略的字段：`version_set`。它存四个东西——`prompt_version`、`model_id`、`tool_schema_hash`、`graph_version`。没有它，你无法回答"上周三那次错误是哪个版本产生的"，灰度也就无从谈起。这个字段加进去只要一行，事后补要动所有历史数据。

### 一条原则：先写接口，再写实现

```Python

class Store(Protocol):
    def create_run(self, run: Run) -> None: ...
    def save_step(self, step: Step) -> None: ...
    def load_steps(self, run_id: str) -> list[Step]: ...
    def list_runnable(self, now: float) -> list[Run]: ...
    def acquire_lease(self, run_id: str, owner: str, ttl: int) -> bool: ...

```

五个方法。先写这五个签名，再去写 SQLite 实现——这样从 SQLite 换到 Postgres 只改一个类。反过来，如果一上来就 `cursor.execute` 到处飞，换库是两周的活。

## 二、循环：控制平面 20 行，执行平面 40 行

### 结构

```Python

def run_agent(run: Run, store: Store, tools: dict[str, ToolSpec], policy: Policy) -> Run:
    while True:
        steps = store.load_steps(run.run_id)
        if (stop := check_stop(run, steps, policy)) is not None:
            run.status, run.stop_reason = stop
            return run
        # 1) 先落"意图"，再调模型
        step = Step.new(run.run_id, kind="llm", state="planned",
                        input=build_context(run, steps, policy))
        store.save_step(step)
        # 2) 调模型
        try:
            resp = llm.complete(step.input, tools=[t.schema for t in tools.values()])
        except Exception as e:
            step.state, step.error = "failed", classify(e)
            store.save_step(step)
            if not retryable(e, attempt=step.attempt):
                run.status = "failed"
                return run
            continue
        step.state, step.output, step.tokens = "done", resp.message, resp.usage
        store.save_step(step)
        run.spent += resp.usage.cost
        emit("llm.end", run, step, resp.usage)
        # 3) 没有工具调用 = 本轮结束
        if not resp.tool_calls:
            run.status, run.final = "succeeded", resp.message
            return run
        # 4) 逐个执行工具（每个工具一次落盘）
        for call in resp.tool_calls:
            ts = Step.new(run.run_id, kind="tool", state="planned",
                          input={"name": call.name, "args": call.args})
            store.save_step(ts)
            result = execute_tool(call, tools, policy, run)
            ts.state, ts.output = result.state, result.output
            store.save_step(ts)

```

这 40 行里有三个不能改的顺序：

1. **落盘在调用之前**。`save_step(state="planned")` 必须在 `llm.complete` 之前。进程在这里崩了，恢复时你知道"有一个 step 计划过但没结果"，可以判断是重试还是放弃。反过来先调后落，崩溃就是一片空白，只能整条重跑。
2. **工具单独成 Step**。不要把工具调用塞进 LLM step 的 `output` 里。原因：工具的耗时、错误、副作用和模型完全不是一回事，混在一起既没法算成本也没法单独重试。
3. **每个工具一次落盘，不是一个批次一次落盘**。三个工具并行执行，第 2 个失败时，第 1 个的副作用已经发生。只有逐个落盘才知道边界在哪。

### `check_stop` 的五条停止条件

```Python

def check_stop(run, steps, policy):
    if run.spent > run.budget.cost:      return ("stopped", "budget_cost")
    if len(steps) > policy.max_steps:    return ("stopped", "max_steps")
    if time.time() > run.deadline:       return ("stopped", "deadline")
    if run.pending_approval:             return ("waiting_human", "approval")
    if repeat_signature(steps, n=3):     return ("stopped", "loop_detected")
    return None

```

五条缺一不可，理由分别是：

- **成本**：一次失控的循环能烧掉几百块，这个闸门最便宜。
- **步数**：`max_steps` 是兜底，防止成本计算本身失效（比如某些模型不返回 usage）。
- **截止时间**：面向用户的系统必须有 SLA，超时返回"部分完成"比超时返回 500 好。
- **人工审批**：不是停止，是挂起。这一条决定了 runtime 必须能"暂停在某个 step 上"。
- **循环检测**：连续三步的工具调用签名相同，基本可以判定在原地打转。

第五条最容易被漏掉，也最容易实现：把 `(tool_name, sorted(args))` 做哈希，看最近 n 步有没有重复。

### 一个真实的反例

我见过一个自建 Agent 把工具执行写在模型调用之前（为了"并行"），代码大概是"先并发跑完所有候选工具，再让模型选结果"。崩溃恢复时，它会把所有副作用再执行一遍——因为落盘的只有"模型选了哪个"，没有"哪些已经执行了"。那次事故的代价是给 2000 个用户重复发了营销短信。

结论很直白：**副作用的发生顺序必须和落盘顺序严格交错，不能批量化。** 这是自建 runtime 最贵的一课。

## 三、工具注册：schema、实现、权限三面分离

### 一个装饰器，三个面

```Python

@dataclass
class ToolSpec:
    name: str
    schema: dict          # 给模型看
    fn: Callable          # 给执行器用
    risk: str             # "read" | "write" | "danger"
    idempotent: bool      # 决定失败能否自动重试
    timeout_s: float = 10.0
def tool(risk="read", idempotent=True, timeout_s=10.0):
    def deco(fn):
        return ToolSpec(
            name=fn.__name__,
            schema=to_json_schema(fn),   # 从类型注解生成
            fn=fn, risk=risk, idempotent=idempotent, timeout_s=timeout_s,
        )
    return deco
@tool(risk="read", idempotent=True)
def search_docs(query: str, top_k: int = 5) -> list[dict]: ...
@tool(risk="write", idempotent=False)
def send_email(to: str, subject: str, body: str) -> dict: ...

```

三面分离的价值在于，它们被三拨人用：

- `schema` 被模型用（决定它会不会调、怎么填参数）
- `fn` 被执行器用（真正干活）
- `risk` 和 `idempotent` 被网关用（决定要不要审批、能不能重试）

如果三者混成一个函数，那么"给模型看的描述"和"实际行为"就会漂移——模型以为 `send_email` 只是"准备一封邮件"，实际它发出去了。这类漂移是多 Agent 系统里误调用的主要来源。

### 风险三档与默认策略

| 档位 | 例子 | 默认策略 | 失败重试 |
|-|-|-|-|
| read | 搜索、查库、读文件 | 直接执行，记日志 | 幂等，可重试 3 次 |
| write | 发邮件、建工单、写库 | 执行，但必须落 intent | 不自动重试，靠幂等键去重 |
| danger | 转账、删数据、改权限 | 必须人工审批 | 绝不自动重试 |

这张表的实战意义：**绝大多数"Agent 闯祸"的案例，都发生在把 write 当 read 处理的时候**。一个简单的 `risk` 字段，能在代码层面强制"危险动作必须走审批"，而不是靠 prompt 里写"请谨慎"。

### 参数校验必须在执行前

```Python

def execute_tool(call, tools, policy, run):
    spec = tools.get(call.name)
    if spec is None:
        return ToolResult("failed", {"error": "unknown_tool", "hint": list(tools)})
    try:
        jsonschema.validate(call.args, spec.schema)
    except ValidationError as e:
        # 关键：把错误信息回给模型，让它自己改
        return ToolResult("failed", {"error": "invalid_args", "detail": str(e)})
    ...

```

两个细节值得说：

1. **`unknown_tool` 要把可选工具列表回给模型**。只回"工具不存在"，模型会继续猜；回了列表，它下一次基本能选对。这一条能把工具误调用的恢复率提高一大截。
2. **校验失败的返回必须是结构化错误**，不是抛异常。异常会中断循环，结构化错误会变成下一轮的 observation，模型自己修正。这是"错误可恢复"的具体实现方式——07 篇讲过原则，这里给的是落地形态。

### 工具多了怎么办

工具数超过 20 个，schema 就会占掉 2-3k token，而且选择准确率明显下降。两个办法：

- **分组**：按业务域分成 `docs.*`、`crm.*`、`ops.*`，先让模型选组，再暴露组内工具。多一次调用，但准确率提升明显。
- **检索**：把工具描述做向量化，按用户 query 召回 Top-8 工具再暴露。省 token，但引入了"召回不到就永远调不到"的风险，要留一个 `list_all_tools` 兜底。

## 四、上下文装配：把预算当资源分配

### 五段预算

```Python

BUDGET = {"system": 0.10, "task": 0.15, "history": 0.40, "obs": 0.30, "reserve": 0.05}
def build_context(run, steps, policy, window=128_000):
    b = {k: int(window * v) for k, v in BUDGET.items()}
    parts = [truncate(SYSTEM[run.agent], b["system"]),
             truncate(run.task, b["task"])]
    parts += pack_history(steps, b["history"])     # 按轮次倒序装，装不下就停
    parts += pack_observations(steps, b["obs"])    # 工具结果，超长转摘要
    return assemble(parts, max_tokens=window - b["reserve"])

```

为什么是这几个比例，而不是拍脑袋：

- **system 10%**：`window=128k` 时约 12.8k token，足够放工具使用规范、输出格式、少量 few-shot。超过这个比例说明 prompt 在膨胀，该拆了。
- **task 15%**：用户原始需求 + 已确认的约束。这一段**永远不能被裁剪**，因为它是判断"做对没做对"的唯一依据。
- **history 40%**：对话与推理历史。这是最容易被滥用的一段——很多人把全部历史透传，结果 60% 的窗口被废话占掉。
- **obs 30%**：工具返回。这一段的策略最关键：**工具结果不存全文，存"摘要 + 引用 id"**，需要细节时让模型再调一次 `read_artifact(id)`。
- **reserve 5%**：留给模型输出的空间。忘了这一项，会出现"输入塞满、输出被截断"的诡异 bug。

### 溢出时的裁剪顺序

顺序是有讲究的，不能随便：

1. 先压缩最老的 observation 全文 → 200 字摘要（信息密度最低）
2. 再丢最老的完整轮次，只保留"用户说了什么 + 最终结论"
3. 最后才动 system 里的示例（few-shot 可以少给一个）

**绝对不能动的**：task（原始需求）、最近 3 轮（当前推理链）、任何用户显式提供的约束。
一个数字感：20 轮对话，每次工具返回 2k token，光 observation 就 40k。不裁剪的话，第 20 轮时窗口里 80% 是历史工具输出，模型会开始"引用三天前的搜索结果回答今天的问题"——这就是上下文污染的具体形态。

### 一个反直觉的建议

**不要试图做"完美压缩"。** 压缩本身要花一次模型调用，而且会引入失真。更好的策略是"**早裁剪**"：在写入 step 的时候就把工具结果截断到 1k token，全文落 artifact 表。这样历史里从一开始就只有摘要，装配时不需要额外计算。
这个选择把成本从"每轮一次压缩调用"变成"一次性截断"，代价是模型偶尔需要多调一次 `read_artifact`。实测下来，前者省的钱远少于后者多花的钱——因为绝大多数工具结果的后 90% 是没用的。

## 五、持久化：三张表与一次提交边界

### Schema

```SQL

CREATE TABLE runs (
  run_id TEXT PRIMARY KEY, task TEXT, status TEXT,
  stop_reason TEXT, final TEXT,
  budget_json TEXT, spent_cost REAL DEFAULT 0,
  version_set TEXT,           -- prompt/model/tool_schema/graph 四元组
  owner TEXT, lease_until REAL, created_at REAL, updated_at REAL
);
CREATE TABLE steps (
  step_id TEXT PRIMARY KEY, run_id TEXT, seq INT,
  kind TEXT,                  -- llm | tool | human
  state TEXT,                 -- planned | done | failed
  input_json TEXT, output_json TEXT,
  tokens_in INT, tokens_out INT, cost REAL,
  error_class TEXT, attempt INT DEFAULT 0, ts REAL
);
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ts REAL, run_id TEXT, step_id TEXT,
  type TEXT, duration_ms INT, payload_json TEXT
);
CREATE INDEX idx_steps_run ON steps(run_id, seq);

```

三张表的分工：`runs` 是当前状态（会被更新），`steps` 是执行轨迹（只追加），`events` 是观测流水（只追加、可采样、可 TTL）。
**为什么 steps 和 events 要分开**：steps 是恢复所必需的（少一条就恢复不了），必须全量、必须强一致；events 是观测用的，可以采样、可以丢、可以放别的存储。混在一起会导致"为了省存储把恢复数据也采样了"这种事故。

### 提交边界的铁律

一次工具执行的正确落盘顺序：

```Plaintext

save_step(state=planned)      ← 意图
execute()                      ← 副作用发生
save_step(state=done, output)  ← 结果

```

崩溃点分析：

| 崩溃位置 | 恢复时的判断 | 处理 |
|-|-|-|
| planned 之前 | 没有这条 step | 正常继续 |
| planned 之后、执行之前 | 有 planned 无结果 | 可安全重试 |
| executing（无记录） | 有 planned 无结果，但可能已执行 | **必须靠幂等键判断** |
| 执行之后、落盘之前 | 同上 | 同上 |

第三、四行是同一个问题：**"我到底执行了没有"是无法从数据库知道的**。唯一解是幂等键。

```Python

def execute_idempotent(spec, call, run, step):
    key = f"{run.run_id}:{step.step_id}:{spec.name}"   # 不含时间戳、不含重试次数
    if (prev := idem.get(key)) is not None:
        return prev                                     # 已执行过，直接返回旧结果
    result = spec.fn(**call.args)
    idem.put(key, result)
    return result

```

键的设计只有一条铁律：**必须由"这次任务 + 这一步 + 这个动作 + 目标对象"唯一确定，不能带时间戳和重试次数**。带了时间戳，重试就是新键，幂等失效；这是最常见的设计错误。

### 恢复：扫表 + 租约

```Python

def recover(store, now):
    for run in store.list_runnable(now):
        if not store.acquire_lease(run.run_id, owner=WORKER_ID, ttl=60):
            continue                        # 别的 worker 正在跑
        steps = store.load_steps(run.run_id)
        last = max((s for s in steps if s.state == "done"), key=lambda s: s.seq, default=None)
        resume_from(run, last)

```

两个机制值得注意：

1. **`lease_until`**。多副本部署时，两个 worker 同时恢复同一个 run 会导致双重执行。租约是低成本方案：抢到租约的才能跑，跑的过程中定期续租，进程死了租约自然过期。没有租约，就只能在数据库层做悲观锁——那会把吞吐拖死。
2. **`state == "done"` 的最后一步**。恢复的粒度是 step，不是 run。注意这里有个语义陷阱：如果最后一步是 `planned` 状态的工具，说明"可能执行了也可能没有"，必须先查幂等表再决定。

这一整套的成本：`lease_until` 一列、`acquire_lease` 一个方法、恢复函数 15 行。但如果等到线上出问题再加，就要停机改表。

## 六、可观测：埋点只放三个位置

### 三个位置

| 位置 | 事件 | 关键字段 |
|-|-|-|
| 模型调用前后 | `llm.start` / `llm.end` / `llm.error` | `tokens_in/out`、`model`、`duration`、`finish_reason` |
| 工具调用前后 | `tool.start` / `tool.end` / `tool.error` | `tool`、`risk`、`duration`、`error_class` |
| 状态迁移 | `run.state` | `from`、`to`、`reason` |

```Python

@contextmanager
def span(run, step, type_):
    t0 = time.time(); emit(f"{type_}.start", run, step)
    try:
        yield
    except Exception as e:
        emit(f"{type_}.error", run, step, dur=time.time()-t0, err=classify(e))
        raise
    finally:
        emit(f"{type_}.end", run, step, dur=time.time()-t0)

```

**埋点不要散落在业务代码里**，就包在"调模型"和"调工具"这两处。理由：这两处是唯一产生成本、延迟和副作用的地方，其他都是纯计算，埋了也没人看。

### 五个必看指标

| 指标 | 计算方式 | 异常信号 |
|-|-|-|
| 单任务成本 P50/P95 | `run.spent_cost` 分布 | P95 是 P50 的 5 倍以上 → 长尾失控 |
| 步数分布 | `len(steps)` 分布 | 出现 20+ 步的尖峰 → 循环或工具失败 |
| 工具错误率 | `tool.error / tool.start` | 单工具 > 5% → 该工具不可靠 |
| 重试次数 | `attempt > 0` 的比例 | > 10% → 上游不稳定或超时太紧 |
| 人工介入率 | `waiting_human` / 总数 | 突然升高 → 模型或 prompt 退化 |

这几个指标的价值在于**它们能直接指向一个动作**。"P95 成本是 P50 的 5 倍"意味着要去看长尾任务的特征；"单工具错误率 5%"意味着要去修那个工具。而"平均延迟 3.2 秒"这种指标，看完不知道干什么。

## 七、300 行的真实分布

| 模块 | 行数 | 内容 |
|-|-|-|
| 数据结构 | 45 | `Run`/`Step`/`ToolSpec`/`Event` 四个 dataclass |
| 循环与停止条件 | 60 | `run_agent` + `check_stop` + `repeat_signature` |
| 工具层 | 55 | 装饰器、schema 生成、参数校验、三档策略、幂等包装 |
| 上下文装配 | 40 | 预算分配、裁剪、artifact 引用 |
| 持久化 | 50 | SQLite 实现五个接口 + 建表 |
| 观测 | 30 | `span` 装饰器 + 五个指标的聚合函数 |
| **合计** | **280** | 不含测试 |

这 280 行能干什么：

- 单 Agent、单机、串行工具执行
- 崩溃后从最后一个 done 的 step 恢复
- 工具级幂等，write 类动作不会重复执行
- 成本、步数、时间三重闸门
- 一条完整的执行轨迹可供回放

不能干什么（别硬撑）：

- 并行工具执行（要改成 `asyncio.gather` + 每个工具独立落盘，循环结构会变）
- 多 Agent 委派（需要 `parent_run_id` 和子 run 的生命周期管理）
- 流式输出（要改 `llm.complete` 为流式 + 事件转发，参考 02 篇的推前端三层方案）
- 多租户（要在三张表都加 `tenant_id`，且查询必须强制带）

## 八、五个必须提前想好的决策

这五个决策一旦定错，重写成本是 80%，不是 20%。

| 决策 | 选项 | 判断依据 |
|-|-|-|
| 同步还是异步 | `def` / `async def` | 只要有一个工具是网络 IO 且可能慢，就必须异步。同步改异步等于重写循环 |
| 单进程还是多副本 | 要不要租约 | 只要有滚动发布或自动重启，就一定会出现双跑，必须租约 |
| 状态存哪 | 内存 / SQLite / PG | 内存只能做 demo；SQLite 单机够用；多副本必须 PG/MySQL |
| 工具在哪执行 | 同进程 / 子进程 / 容器 | 代码执行、文件操作类工具必须容器；纯 API 调用可同进程 |
| 版本怎么固定 | 固定 / 不固定 | 不固定就无法回放、无法灰度、无法归因。四元组存进 `version_set` |

第三条最常见的错误：先用内存做，上线前才发现要改。**改存储不是换个 Store 实现那么简单**——内存版的状态在进程里，一系列代码会不自觉地直接引用对象；换成数据库后全是序列化问题。所以第一天就用 SQLite，成本几乎为零。

## 九、什么时候不该自建

自建的诱惑很大：没有框架约束、代码全是自己的、看起来更"轻"。但六个信号出现任意两个，自建就不划算：

1. **流程图能画出来且不超过 15 个节点**——用 LangGraph，它的 checkpointer 和 interrupt 省你两周。
2. **团队里没人愿意长期维护 runtime**——自建 runtime 是基础设施，需要有人对"租约、幂等、恢复"负责。没人认领，半年后就是一团没人敢改的代码。
3. **需要多 Agent 协作**——委派、汇总、上下文隔离的坑比单 Agent 多一个量级，自建要补的东西远超 280 行。
4. **需要 HITL 审批**——挂起、恢复、审批界面、超时升级，一整套流程。LangGraph 的 `interrupt` 已经把这些语义定义好了。
5. **业务变化快，编排要频繁调整**——硬编码的循环改一次要发版，图改一次不用。
6. **没有明确的差异化需求**——如果自建只是为了"不引入依赖"，那是负债不是资产。

反过来，自建真正划算的场景是：**执行语义有特殊要求**（比如必须嵌进已有的事务框架、必须走内部的调度系统、必须支持一种框架不支持的暂停语义），或者**要长期演进成一个平台**（05 篇的 280 行是 06 篇平台的最小内核）。

## 十、两条最常被要求的扩展：并行与流式

自建的骨架跑起来之后，产品一定会在两周内提两个需求，而它们都会动到循环结构。

### 扩展一：并行工具执行

模型一次返回三个工具调用，串行执行要 3 秒，并行只要 1.2 秒。改法是 `asyncio.gather`，但**不能简单地把 for 换成 gather**：

```Python

async def run_tools_parallel(calls, tools, policy, run):
    steps = [Step.new(run.run_id, kind="tool", state="planned",
                      input={"name": c.name, "args": c.args}) for c in calls]
    for s in steps: store.save_step(s)          # 全部先落意图，再并发
    async def one(s, c):
        r = await execute_tool_async(c, tools, policy, run)
        s.state, s.output = r.state, r.output
        store.save_step(s)                       # 各自落结果
        return r
    return await asyncio.gather(*[one(s, c) for s, c in zip(steps, calls)])

```

关键在于先批量落"意图"，再并发执行，最后各自落"结果"。这样任何时刻崩溃，你都知道哪几个在执行中。代价是恢复逻辑变复杂：可能有两三个 `planned` 状态的工具，需要逐个查幂等表。

还有一个隐藏坑：**并行度必须有上限**。模型一次返回 8 个工具调用时，无限制并发会瞬间打满模型 API 的连接池或触发限流。经验值是并发上限 4-6，超出的排队。

### 扩展二：流式输出

流式要改三处：`llm.complete` 换成流式接口、事件要实时转发、而且**流式过程中的部分输出不能直接当最终结果落盘**。

```Python

async for chunk in llm.stream(ctx):
    if chunk.delta_text:
        yield {"event": "delta", "text": chunk.delta_text}   # 推给前端
    if chunk.tool_call:
        buf.append(chunk.tool_call)                          # 累积工具调用

# 流结束后才落 step(state="done")

```

这里有一个"看起来能用其实很危险"的做法：把每个 delta 都追加写进数据库。后果是单次回复产生几百条写入，而且恢复时会看到一堆半截消息。正确做法是流式只推事件流（Redis Stream / SSE），落盘仍然一次性。

推前端的具体方案（直接转发 / 落 Redis 再订阅 / 用框架的 stream 模式）在 02 篇已经比较过，这里不重复。

### 扩展的代价

| 扩展 | 改动行数 | 破坏的假设 |
|-|-|-|
| 并行工具 | +40 | "一个 step 一个结果"变成"一批 planned 并行" |
| 流式输出 | +60 | "模型调用是一个原子操作"被打破 |
| 多租户 | +30（表结构）+ 全局审查 | "查询不需要带条件" |

第二列看着不多，但第三列才是真成本：每加一条扩展，都要回头检查已有的恢复逻辑、幂等逻辑、观测逻辑是否还成立。**这就是"先写接口"的价值**——接口稳的话，改动被限制在实现里；接口没抽出来，改动会扩散到每一处 `cursor.execute`。

## 十一、一次完整运行的时序：含崩溃注入

![](images/T0XlbTIIzojCCwx7U66c2EOunbc.webp)
*risk 和 idempotent 两个字段的全部价值：把"要不要重试"从人的判断变成代码的判断。没有它们，崩溃后只能二选一——全部重跑（重复发邮件）或全部不跑（任务永远卡住），两者都不可接受。
把前面所有机制串一遍。任务：「查一下上季度华东区销售额，做个同比，发邮件给张总」。

```Plaintext

t0  create_run(version_set={prompt:v3, model:xxx, tools:sha256, graph:v1})
    status=running, deadline=+120s, budget=0.5 元
t1  step#1 planned(llm)  → 模型返回 tool_call: query_sales(region=华东, quarter=Q3)
    step#1 done            tokens=4200/180, cost=0.011
t2  step#2 planned(tool, query_sales)     ← 意图先落盘
    [注入崩溃 A：进程被 kill]
    -- 30 秒后 --
    recover(): lease 过期 → 抢到租约
    steps = [#1 done, #2 planned, no output]
    → 判断：#2 是 read 类且 idempotent=True，可以安全重跑
    → 重跑 query_sales
t3  step#2 done  output={华东 Q3: 1280 万, artifact_id: art_7f}
t4  step#3 planned(llm)  → 模型返回 tool_call: send_email(to=张总, body=...)
    step#3 done
t5  step#4 planned(tool, send_email, risk=write, idempotent=False)   ← 意图落盘
    [注入崩溃 B：邮件已发出，但结果没落盘
    -- 恢复 --
    steps = [..., #4 planned, no output]
    → #4 是 write 且非幂等 → 不能重跑，先查幂等表
    → idem.get("run_123:#4:send_email") 命中 → 返回旧结果，不重发

```

两次崩溃的处置完全不同，这就是 `risk` 和 `idempotent` 两个字段的全部价值：**它们把"要不要重试"从人的判断变成了代码的判断**。

如果没有这两个字段，恢复逻辑只能二选一：全部重跑（重复发邮件）或全部不跑（任务永远卡住）。两者都不可接受。
最后一步是收尾：

```Plaintext

t6  run.status = succeeded, run.final = "已完成，销售额 1280 万，同比 +12.4%，邮件已发送"
    emit(run.state, from=running, to=succeeded, reason=no_tool_calls)
    聚合：总步数 4、总 token 6100、总成本 0.019 元、耗时 6.8 秒

```

这个时序图在面试里特别好用：它把"五个对象、三张表、三处埋点"全部落到了一个具体场景上。讲完它，面试官基本不会再问"那具体怎么实现"。

## 面试怎么答

**问：不用框架，你怎么实现一个 Agent 循环？**

30 秒答法：先定五个对象——Run、Step、ToolSpec、Event、Store，再写循环。循环里有三个顺序不能错：落盘在调用之前、工具单独成 Step、每个工具单独落盘。停止条件五条：成本、步数、截止时间、待审批、循环检测。这五条缺一条就会出事故。

追问"为什么落盘要在调用之前"：崩溃恢复时你需要知道"有一个 step 计划过但没结果"。先调后落的话，崩溃就是一片空白，只能整条重跑，而重跑会撞上副作用已发生的问题。
加分点：说 280 行的分布，说这 280 行能做到什么、做不到什么。

---

**问：工具怎么注册？**

30 秒答法：三面分离。schema 给模型看、fn 给执行器、risk 和 idempotent 给网关。risk 分 read/write/danger 三档，write 必须落 intent，danger 必须人工审批。参数校验在执行前用 jsonschema 做，失败返回结构化错误而不是抛异常，让模型下一轮自己改。

追问"工具超过 20 个怎么办"：schema 会占 2-3k token 且选择准确率下降。按业务域分组，先选组再选工具；或者把工具描述向量化召回 Top-8，但必须留 `list_all_tools` 兜底。

---

**问：崩溃恢复怎么做？**

30 秒答法：三张表 runs/steps/events，恢复粒度是 step 不是 run。扫 `status=running` 且租约过期的 run，从最后一个 `done` 的 step 继续。关键是"planned 但无结果"这种中间态——它意味着可能执行了也可能没有，只能靠幂等键判断。

追问"幂等键怎么设计"：`run_id:step_id:tool_name`，必须由任务、步骤、动作、目标唯一确定，**不能带时间戳和重试次数**。带时间戳的话重试就是新键，幂等直接失效。

追问"多副本怎么防双跑"：租约。`lease_until` 一列加 `acquire_lease` 方法，抢到的才能跑，定期续租，进程死了自然过期。比数据库悲观锁便宜得多。

---

**问：上下文怎么装配？**

30 秒答法：当预算分配，不是当字符串拼接。五段比例——system 10%、task 15%、history 40%、observation 30%、reserve 5%。溢出时按"最老 observation → 最老轮次 → few-shot"的顺序裁，task 和最近 3 轮永远不动。

加分点：工具结果在写入时就截断到 1k，全文落 artifact 表，需要细节让模型调 `read_artifact`。这比每轮做一次压缩调用便宜得多，因为工具结果后 90% 基本没用。

---

**问：为什么不用 LangGraph，自己写？**

30 秒答法：先看六个信号——流程图 15 节点内、有人长期维护 runtime、不需要多 Agent、不需要 HITL、编排不频繁变、没有特殊执行语义。命中任意两个就别自建。自建真正划算的是"执行语义有特殊要求"或"要长成一个平台"。

追问"那自建的成本是多少"：280 行核心 + 测试，两周能跑起来。但真正贵的是后面——并行工具、流式输出、多租户，每加一样都要动循环结构。所以自建的判断标准不是"能不能写出来"，是"后面这些扩展有没有人接"。

---

**问：自建 runtime 最容易漏什么？**

30 秒答法：三个。一是版本固定，`prompt/model/tool_schema/graph` 四元组不存，出事无法归因也无法灰度；二是提交边界，副作用和落盘的顺序错了就是重复执行；三是观测埋点位置，只该埋在两处——调模型和调工具，其他都是纯计算。

加分点：讲那个"先并发跑工具再让模型选"的反例——恢复时全部重跑，给 2000 个用户重复发了短信。这类事故的根因从来不是模型，是提交边界。

---

## 延伸阅读

> 这一篇是**深度讲解**。想按知识点逐个翻阅，看本主题的 97 篇知识点文件；想查具体问法与现成答案，看 题库。

**本主题知识点（部分）**

- 1、为什么要学 Docker
- 2、Docker 安装：本地 Windows 与服务器 Ubuntu
- 3、从单容器到 Compose 多服务编排
- 4、数据持久化、网络、迁移与危险边界
- 5、把 Docker 知识迁移到 Dify 部署结构
- 6、Dify 排障：状态、日志、数据与数据库连接
- 7、Dify 升级、备份与源码改造
- 8、Docker 常用命令速查
- 1、LangChain 简介
- 2、LangChain 定位
- 3、LangChain 包与版本对比
- 4、LangChain 核心模块
- 1、先建立一张“平台智能体”地图
- 2、level 1：先用提示词做出“像智能体”的体验
- 4、level 3：在 Coze 里做更完整的平台智能体
- 5、level 3：通过 Dify 搭建高阶智能体
- 6、工作流的搭建
- 7、项目：商户运营管家
- 本主题题库：30-统一题库
- 本主题导读：00-导读

> 本主题共 **97** 篇知识点（上表列出 18 篇有独立标题的），完整清单见 `_索引.csv`。