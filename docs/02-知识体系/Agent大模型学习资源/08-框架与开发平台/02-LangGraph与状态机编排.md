<title>02-LangGraph与状态机编排</title>

# LangGraph 与状态机编排：从"链"到"可暂停的执行"

> 这一篇讲清三件事：LangGraph 和 Chain 的本质差异不是"图更灵活"，而是执行模型不同；State 是契约不是变量袋；checkpoint 和 interrupt 的语义决定了你的副作用会不会重复执行。文末给一份可直接跑的最小骨架。｜建议 55 分钟｜前置：Python 类型标注、Agent Loop、基本的状态机概念

## 一、本质差异：Chain 是一次函数调用，Graph 是一轮轮调度

### 结论先行

链式调用（LCEL）的本质是**函数组合**：`prompt | llm | parser` 编译成一个 Runnable，`invoke` 时数据从头流到尾，一次调用就是一次完整求值。它没有"执行到一半停下来"的概念，也没有"这一步的结果存在哪"的概念。

LangGraph 的本质是**离散时间的图调度**：一次 `invoke` 内部是一串 Superstep，每一步先决定哪些节点该跑，再并行跑，最后把所有节点返回的更新按 Reducer 合并进 State。这个模型带来了三个链式调用给不了的能力：**中途暂停、状态快照、从任意快照继续**。

| 维度 | Chain（LCEL） | LangGraph |
|-|-|-|
| 执行模型 | 一次求值，数据流经算子 | 多轮 Superstep，节点被调度 |
| 状态 | 变量在算子间传递，隐式 | 显式 State + Reducer 合并 |
| 分支 | 算子内部 if/else，图上不可见 | `add_conditional_edges`，图上一等公民 |
| 循环 | 不支持（要靠外层 while） | 边可以指回上游，原生支持 |
| 暂停 | 不支持 | `interrupt` + checkpoint |
| 恢复 | 只能整段重跑 | 从快照继续，或回到历史点分叉 |
| 可观测 | 回调（callback）粒度 | 节点级 `stream_mode="updates"` |
| 适合 | 三步以内线性流程 | 有分支、循环、人工、长任务 |

### 为什么"图更灵活"这个说法没说到点上

如果只是要分支，`if` 就够了；如果要循环，`while` 也够了。图真正解决的是一件事：**把"执行到哪了"变成一个可以被外部读取、保存、恢复的对象**。

举个具体对比。同样是一个"检索 → 判断是否足够 → 不足则改写重查 → 生成"的流程：

- 链式写法：外层写 `for i in range(3)`，把 `messages` 和 `docs` 在循环里传来传去。进程被杀，这三个变量全丢，只能从头再来；用户想在中途插一句"用另一份文档"，没有插入点。
- 图写法：`retrieve → grade → (rewrite → retrieve)* → generate`，每个节点返回增量更新，运行时按 Superstep 合并。`thread_id` 相同的下一次 `invoke` 能接上；`interrupt` 能停在任意节点前等人；`get_state_history` 能回到第 2 轮看当时检索到了什么。

所以判断要不要上图，不要问"流程复杂吗"，要问三个问题：**要不要暂停？要不要恢复？要不要看历史？** 三个都不要，LCEL 三行就够。

### 一个必须澄清的误解：状态不是"节点改全局变量"

很多人第一次写 LangGraph 会这么想：State 是个 dict，节点里 `state["x"] = 1` 就改了。实际不是。**节点返回的是更新，运行时统一合并**。这个设计直接决定了并行分支能不能正确工作：

```Python

# 正确：返回增量

def node_a(state): return {"results": ["a"]}

# 错误：原地改，运行时看不到这次修改

def node_b(state): state["results"].append("b"); return

```

理解这一点，才能理解后面 Reducer 为什么重要——两个并行节点都返回 `{"results": [...]}` 时，是覆盖还是追加，完全由 Reducer 决定。

## 二、State 是契约，不是变量袋

### Schema 要分三层，不要混成一个

```Python

class State(TypedDict):        # 内部完整状态：节点之间传递
    messages: Annotated[list, add_messages]
    query: str
    docs: list
    verdict: str
    answer: str
class Input(TypedDict):        # 外部必须提供
    query: str
class Output(TypedDict):       # 外部真正消费
    answer: str

```

`StateGraph(State, input_schema=Input, output_schema=Output)` 之后，外部调用只需要传 `{"query": ...}`，拿到的只有 `{"answer": ...}`。内部字段（`docs`、`verdict`）不会泄漏成对外接口。接口越克制，后面加字段越自由——这是唯一一条能防止"State 变成 30 个字段的垃圾抽屉"的纪律。

一个可操作的警戒线：**State 字段超过 15 个就开始拆子图，序列化后超过 1MB 就必须把大对象外置**。大对象（PDF 原文、检索到的 50 个 chunk、工具返回的完整 JSON）不要进 State，只存 `artifact_id` 或摘要，节点需要时按 id 去对象存储取。原因很直接：checkpoint 每次都存整份 State，1MB × 每步 10 次 × 每会话 1000 次，存储和序列化开销都会失控。

### Reducer：三种语义，选错就是隐蔽 bug

| 字段语义 | Reducer | 用错的表现 |
|-|-|-|
| 最新值覆盖（判定结果、当前步骤） | 默认（不标注） | —— |
| 消息历史追加 | `add_messages` | 用 `operator.add` 会丢消息 id、无法按 id 替换 |
| 并行结果收集 | `Annotated[list, operator.add]` | 不标注 → 后完成的覆盖先完成的，只剩一条 |
| 计数累加 | `Annotated[int, operator.add]` | 不标注 → 只保留最后一个节点的值 |
| 复杂合并（按 key 去重合并） | 自定义函数 | 用 add 会重复 |

并行场景的顺序问题要单独说：`operator.add` 的合并顺序**取决于完成顺序，不是定义顺序**。三个并行检索节点返回的 `docs` 列表，每次运行的顺序可能不同。如果下游对顺序敏感（比如"取第一条作为主答案"），必须带一个 `source_rank` 字段，在汇聚节点里排序，不能依赖列表顺序。

### 自定义 Reducer 的典型场景

多 Agent 各自产出结论，需要"按 agent 名去重、新的覆盖旧的"：

```Python

def merge_by_agent(left: dict, right: dict) -> dict:
    return {**left, **right}          # key 是 agent 名，后写覆盖
class State(TypedDict):
    findings: Annotated[dict, merge_by_agent]

```

注意 Reducer 的签名是 `(旧值, 新值) -> 合并值`，它会被调用很多次，**必须是纯函数、必须幂等**。在 Reducer 里做网络请求或写数据库，会让重放行为不可预测。

## 三、节点与边：三条能避开 80% 坑的规则

### 规则一：节点只做一件事，且尽量纯

一个节点里同时做"调 LLM + 调三个工具 + 写数据库 + 格式化"，后果是这个节点无法单独重试、无法单独观测、无法单独缓存。合理的粒度是"**一个可以独立失败、独立重试的语义步骤**"。

"尽量纯"不是要求函数式无副作用，而是要求**输出只依赖输入 State**。如果节点读了全局变量、当前时间、随机数，那么从 checkpoint 恢复时结果会不一致，时间回溯就失去意义。必须用的（时间、请求 id），从 `config` 或 State 里传进来。

### 规则二：路由函数只读状态，不做操作

```Python

def route_after_grade(state: State) -> Literal["rewrite", "generate", "give_up"]:
    if state["verdict"] == "sufficient":
        return "generate"
    if state["retry_count"] >= 2:
        return "give_up"
    return "rewrite"

```

路由函数返回的是**枚举字符串**，不是任意字符串。返回一个映射表里没有的 key，运行时会直接报错——这比在节点内部写 if/else 好，因为分支变得可测试（单独喂一个 state 就能测）、可枚举（画图能看见）、可统计（每个分支走了多少次）。

### 规则三：每个循环都必须有"状态收敛"判据

图里的环是能力也是风险。只有"重试次数"是不够的，因为模型可能每次都返回不同的错误、每次都不收敛。要同时设三个闸：

1. **步数上限**：`retry_count` 或全局 step 计数，经验值 5～8 步（超过 8 步还没收敛，多半是任务定义有问题）。
2. **业务收敛判据**：比如"检索到的新文档与已有文档重复率 > 80% 就停止重查"，而不只是数次数。
3. **运行时兜底**：LangGraph 有 `recursion_limit`（默认 25 左右，随版本），超过会抛异常。这个值不是给你放开的，是安全网。

## 四、一份可运行的最小骨架

下面这段覆盖了本篇所有关键机制：State + Reducer、条件边、checkpoint、interrupt、stream、resume。可以直接跑（需要 `pip install langgraph`，LLM 部分用假函数替代，替换成真实调用即可）。

```Python

from typing import TypedDict, Annotated, Literal
import operator
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import interrupt, Command

# ---------- 1. State：契约 ----------

class State(TypedDict):
    question: str
    queries: Annotated[list[str], operator.add]     # 改写历史，追加
    docs: Annotated[list[dict], operator.add]       # 并行检索结果，追加
    rounds: int                                     # 重试轮数，覆盖
    verdict: str                                    # sufficient / insufficient
    draft: str
    approved: bool
    answer: str

# ---------- 2. 节点：只返回增量 ----------

def plan(state: State) -> dict:
    return {"queries": [state["question"]], "rounds": 0}
def retrieve(state: State) -> dict:
    q = state["queries"][-1]
    # 真实实现：调向量库 + BM25，这里用假数据
    docs = [{"id": f"{q}-1", "text": f"关于 {q} 的资料 A", "score": 0.82},
            {"id": f"{q}-2", "text": f"关于 {q} 的资料 B", "score": 0.71}]
    return {"docs": docs}
def grade(state: State) -> dict:
    # 真实实现：让模型判断证据是否足够，要求输出枚举
    enough = len(state["docs"]) >= 2 and state["rounds"] >= 0
    return {"verdict": "sufficient" if enough else "insufficient"}
def rewrite(state: State) -> dict:
    q = state["queries"][-1]
    return {"queries": [f"{q} 详细说明"], "rounds": state["rounds"] +
def draft(state: State) -> dict:
    ctx = "\n".join(d["text"] for d in state["docs"][:5])
    return {"draft": f"基于以下资料回答「{state['question']}」：n{ctx}"}
def review(state: State) -> dict:
    # 关键：interrupt 之前不做任何副作用
    decision = interrupt({
        "type": "approval",
        "question": state["question"],
        "draft": state["draft"],
        "note": "批准后才会发布，拒绝则终止",
    })
    return {"approved": bool(decision.get("approved"))}
def publish(state: State) -> dict:
    if not state["approved"]:
        return {"answer": "已被人工拒绝，未发布。"}
    # 真实副作用放这里，且必须带幂等键
    return {"answer": state["draft"]}

# ---------- 3. 路由：只读状态 ----------

def route_grade(state: State) -> Literal["rewrite", "draft", "give_up"]:
    if state["verdict"] == "sufficient":
        return "draft"
    if state["rounds"] >= 2:
        return "give_up"
    return "rewrite"
def route_review(state: State) -> Literal["publish", "give_up"]:
    return "publish" if state["approved"] else "give_up"
def give_up(state: State) -> dict:
    return {"answer": "证据不足，已停止并转人工。"}

# ---------- 4. 组装 ----------

g = StateGraph(State)
g.add_node("plan", plan)
g.add_node("retrieve", retrieve)
g.add_node("grade", grade)
g.add_node("rewrite", rewrite)
g.add_node("draft", draft)
g.add_node("review", review)
g.add_node("publish", publish)
g.add_node("give_up", give_up)
g.add_edge(START, "plan")
g.add_edge("plan", "retrieve")
g.add_edge("retrieve", "grade")
g.add_conditional_edges("grade", route_grade,
                        {"rewrite": "rewrite", "draft": "draft", "give_up": "give_up"})
g.add_edge("rewrite", "retrieve")          # 环：改写后重新检索
g.add_edge("draft", "review")
g.add_conditional_edges("review", route_review,
                        {"publish": "publish", "give_up": "give_up"})
g.add_edge("publish", END)
g.add_edge("give_up", END)
app = g.compile(checkpointer=InMemorySaver())

# ---------- 5. 运行、暂停、恢复 ----------

cfg = {"configurable": {"thread_id": "task-001"}}
for event in app.stream({"question": "退款规则是什么", "queries": [], "docs":
                         "rounds": 0, "verdict": "", "draft": "",
                         "approved": False, "answer": ""},
                        cfg, stream_mode="updates"):
    print(event)          # 每个节点完成后 yield 一次 {node: update}
snap = app.get_state(cfg)
print(snap.next)          # ('review',) 说明停在 review 之前
print(snap.interrupts)    # 待处理的中断内容

# 人工审批后恢复：注意 review 会从头重新执行，直到再次走到 interrupt

final = app.invoke(Command(resume={"approved": True}), cfg)
print(final["answer"])

```

这段代码里有两个容易被忽略、但面试一定会问的细节：
**`stream_mode="updates"` 产出的是增量**，每个节点完成后 yield 一个 `{节点名: 该节点返回的 dict}`。前端要做"当前执行到哪一步"的进度条，就用这个；要做整体状态快照，用 `values`。两者的区别是：`updates` 适合增量渲染，`values` 适合每步全量对比（但会把大 State 反复推给前端）。
**`get_state` 返回的 `next` 是"下一步要去哪"**，这是断点恢复能成立的关键。`StateSnapshot` 里除 `values` 外，还有 `next`、`config`、`metadata`、`parent_config`、`interrupts`——`parent_config` 串起快照链，`interrupts` 记录未处理的中断。恢复不是"从某个函数行号继续"，而是"拿着这份快照，从 `next` 指向的节点重新开始"。

## 五、checkpoint：存的是执行现场，不是业务事实

### thread_id 不是线程

它更像"状态空间的命名空间"。同一个 `thread_id` 共享一条快照链，换一个就是另一条独立任务。生产上通常用 `tenant_id:user_id:conversation_id` 拼接，并在存储层加租户前缀，否则跨租户读到别人的快照就是数据事故。

### 保存时机要围绕一致性边界，不是"每步都存"

官方实现是每个 Superstep 结束存一次，这对绝大多数场景够用。但真正需要你决定的是**业务上哪些点必须存**：

- 模型已经产生 Tool Call、但工具还没分发——此时崩溃，恢复后不能重复分发。
- 工具执行结果已拿到、但还没写回 State——此时崩溃，恢复后要么重查、要么标记 UNKNOWN。
- 进入人工等待——必须存，否则人批完了找不到上下文。

反过来，"每轮对话都存一份完整 State"是浪费。经验值：一个 20 步的任务，如果每步 State 200KB，一个会话就是 4MB；十万日活就是 400GB/天。要么压缩大对象，要么只存关键边界。

### 恢复的三种语义，别混用

| 场景 | 写法 | 语义 |
|-|-|-|
| 同一会话继续对话 | `invoke({"question": "新问题"}, cfg)` | 在旧 State 上合并新输入 |
| 崩溃后继续未完成任务 | `invoke(None, cfg)` | 不初始化新状态，从最近快照的 `next` 继续 |
| 回到历史点重跑 | `update_state(cfg, values, checkpoint_id=...)` 后 `invoke(None, cfg)` | 分叉出一条新路径，旧路径保留 |

第二种最容易出错：传 `None` 只表示"沿用状态"，**不表示"跳过已经产生的副作用"**。如果上一步的工具已经发了邮件，恢复后还会再发一次。这不是 LangGraph 的缺陷，任何 at-least-once 系统都这样，解法是幂等键（见 13 主题的长任务篇）。

### 后端怎么选

| 后端 | 适用 | 注意 |
|-|-|-|
| `InMemorySaver` | 单测、教学 | 进程退出即丢 |
| `SqliteSaver` | 本地开发、单机小项目 | 并发写会锁 |
| Postgres / Redis | 生产 | 需要自己管 schema 迁移、TTL、租户隔离 |

选 Postgres 而不是 Redis 做唯一存储的理由：快照需要"按 thread 查历史 + 按时间排序 + 长期保留"，这是关系库擅长的；Redis 适合做热缓存，但淘汰和故障切换会导致恢复点丢失。

## 六、interrupt：最容易被追问的一条语义

![](images/BmOIbWnYNooWs7xvnO0cPtHun0f.webp)
*把"发邮件/下单"写在 interrupt 之前，恢复一次就执行两次，这是 LangGraph 最常见的坑。铁律是：interrupt 之前的代码必须可重复执行，真实副作用放在 interrupt 之后或独立节点，并配稳定幂等键（run_id:step_id:tool_name，不带时间戳）。

### 它不是 input()

`interrupt(payload)` 做三件事：把 payload 抛到图外、把当前执行现场存进 checkpoint、把控制权交回调用方。恢复时用 `Command(resume=value)`，`interrupt` 的返回值就是 `value`。

### 关键规则：恢复时，包含 interrupt 的节点会从头重新执行

这是 LangGraph 明确的设计：恢复不是从 `interrupt` 那一行继续，而是**重新执行整个节点函数**，直到再次走到 `interrupt`，拿到 resume 值后往下走。
由此得出一条铁律：

> **`interrupt` 之前的代码必须可重复执行，真实副作用必须放在 `interrupt` 之后（或独立的下一节点）。**

反例：

```Python

def review(state):
    order = create_order(state["sku"], state["qty"])   # 错：恢复时重复下单
    ok = interrupt({"order_id": order["id"]})
    return {"approved": ok}

```

正例：

```Python

def review(state):                                     # 只准备审批材料
    return {"preview": build_preview(state)}
def execute(state):                                    # 副作用在批准之后
    if not state["approved"]:
        return {"answer": "rejected"}
    return {"answer": place_order(state["preview"], idem_key=state["run_id"])}

```

### 审批对象要带版本和有效期

只把"金额、收款人"抛给审批人是不够的。审批期间用户可能改了金额、运营可能调了价格，批准的是旧方案，执行的是新方案。正确做法是把**方案快照 + 版本号 + 过期时间**一起抛出去，恢复时先校验版本是否仍然有效，不匹配就重新走审批。这一点和 13 主题里"课程预约的确认提交"是同一个问题。

## 七、并行、Send 与 map-reduce

### Fan-out / Fan-in 的最小写法

```Python

g.add_edge("plan", "search_a")
g.add_edge("plan", "search_b")
g.add_edge("search_a", "merge")
g.add_edge("search_b", "merge")

```

两个节点在同一个 Superstep 里并行执行（前提是它们之间没有边），`merge` 会等两条入边都完成。结果用 `Annotated[list, operator.add]` 收集。
三个坑：

1. **普通字段会被覆盖**。两个并行节点都写 `summary`，最后完成的那次生效，且顺序不确定。并行节点应各写各的字段，或统一用累加器。
2. **列表顺序不稳定**。需要顺序就在汇聚节点排序，或带显式 rank。
3. **并行不是无限并行**。十个节点同时打外部 API，会触发对方限流。需要在外层加信号量，或在节点内部走统一的工具网关。

### Send：运行时才决定扇出几个

`add_conditional_edges` 的映射是静态的（分支数固定），`Send` 允许按数据动态生成 N 个分支：

```Python

from langgraph.types import Send
def fan_out(state: State):
    return [Send("research_one", {"topic": t}) for t in state["topics"]]
g.add_conditional_edges("plan", fan_out, ["research_one"])

```

典型用法是"用户给了 7 个子问题，就并行查 7 路"。注意 `Send` 传给目标节点的是**新的局部 State**，不是全局 State——目标节点的输入 schema 要单独定义，别指望它能看到主 State 的所有字段。这也是控制上下文膨胀的好手段。

## 八、五个工程坑，每个都真实存在

**坑一：节点粒度太粗。** 一个节点里调三次模型，中间失败只能整个重跑，三次的钱白花。粒度应该是"一次模型调用 + 它请求的工具批次"。
**坑二：节点里做无超时的 IO。** 图不会替你设超时。一个卡住 10 分钟的 HTTP 请求会让整个 Superstep 停住，checkpoint 也救不了（它没到保存点）。所有外部调用必须带 timeout，且超时要抛可分类的异常。
**坑三：用 State 传大文件。** 见第二节，只存引用。一个 5MB 的 PDF 进 State，checkpoint 写库会直接超时。
**坑四：路由返回自由字符串。**`return "genrate"`（拼错）在运行时报错，而不是编译时。用 `Literal[...]` 标注，配合映射表，能在写代码时就发现。
**坑五：把 LangGraph 当任务队列。** 它能在单进程内暂停恢复，但不负责跨机器调度、租约、优先级、公平性。要跑几十万任务，图只是"任务内部的执行逻辑"，外面还需要队列和 Worker（见 13 主题）。

## 九、当成生产系统用，还差四块

LangGraph 给的是"表达 + 快照"，不是"生产运行语义"。上线前必须自己补四块，缺一块就会在某个凌晨出事。

### 第一块：版本固定

一次 Run 必须固定住 `prompt 版本 + 模型版本 + 工具 Schema 版本 + 图版本`。原因是恢复：第 3 步崩了，第 4 步用的是新发布的 Prompt，前后行为定义不一致，恢复出来的结果无法解释。

落地做法是在 `config` 里塞一个 `bundle_version`，每次模型/工具调用都从这份快照读配置，而不是读"当前最新"。升级时对在途任务的处理只有两种合法选择：让它按旧版本跑完，或在可验证的 checkpoint 上迁移并记录。不允许"混着跑"。

### 第二块：幂等

图能保证"节点会被执行"，不能保证"只执行一次"。所有有外部副作用的节点都要幂等：

```Python

def refund(state):
    key = f"{state['run_id']}:refund:{state['order_id']}"   # 稳定、可重放
    return {"refund_id": payment.refund(state["order_id"], idempotency_key=key)}

```

`key` 里不能带时间戳、不能带随机数、不能带重试次数——否则每次重试都是新请求。判断"稳定"的标准是：**同一个业务意图，无论重放多少次，key 都一样。**

### 第三块：超时与预算

三层都要设，缺一层就会被绕过：

| 层级 | 作用 | 经验值 |
|-|-|-|
| 单次模型调用 | 防止一个请求挂死 | 30～60s，流式可放宽到 120s |
| 单节点 | 含工具批次 | 60～180s |
| 整个 Run | 业务可接受的最长等待 | 5～30min，长任务转异步 |

预算同理：`max_steps`、`max_tokens`、`max_tool_calls` 三个都要有硬上限。只限步数不够——一步里可以调 20 个工具；只限 token 也不够——工具调用不消耗输出 token，但会消耗时间和外部配额。

### 第四块：观测

节点级 Trace 是 LangGraph 的天然优势，但要补三样它不给的：

- **节点输入输出摘要**（脱敏后），否则你只知道"第 5 步慢了"，不知道为什么慢。
- **每步 token 与成本**，按节点聚合，才能定位"哪个节点最贵"。
- **失败分类**：模型超时、工具 5xx、Schema 校验失败、业务拒绝，四类要分开统计。混成一个 `error_rate`，排查时等于没有。

## 十、三个真实故障复盘

### 案例一：恢复后重复发邮件

现象：客服 Agent 在"生成回复 → 发送"之间崩溃，恢复后用户收到两封一样的邮件。

根因：发送动作写在 `interrupt` 之前的节点里，且没有幂等键。恢复时节点从头执行，邮件又发了一次。

修法：把发送拆到独立节点，用 `run_id + recipient + template_version` 作为幂等键，下游邮件网关按 key 去重。同时把"是否已发送"写入业务库，恢复前先查。

### 案例二：并行检索只剩一路结果

现象：三个检索源并行查，最终答案只用到其中一个源的资料。
根因：State 里 `docs` 字段没标 `operator.add`，三个节点返回的 `{"docs": [...]}` 互相覆盖，最后完成的那路赢了。

修法：改成 `Annotated[list, operator.add]`，并给每条 doc 加 `source` 字段，汇聚时按 source 去重。这个 bug 不会报错，只会让召回率悄悄下降——所以并行字段一定要有断言或测试。

### 案例三：状态膨胀把数据库写满

现象：上线两周后 checkpoint 表涨到 800GB，写入延迟导致任务超时。

根因：State 里存了完整 PDF 文本和每次检索的 50 个 chunk，单份 State 约 2MB，一个 20 步任务产生 40MB 快照。

修法：State 只存 `doc_id` 列表和摘要，原文放对象存储；checkpoint 只保留最近 20 个快照，更早的归档到冷存储。改完之后单份 State 降到 12KB，同样的任务存储下降两个数量级。

这三个案例的共同点：**都不是 LangGraph 的 bug，都是"把图当成万能容器"导致的**。图的边界是"表达执行流 + 保存执行现场"，不是"存业务数据"、不是"保证只执行一次"、不是"管资源"。

## 十一、什么时候不该用 LangGraph

- 流程是"检索 → 生成"，没有分支、没有循环、没有人工：LCEL 或直接调 SDK 更快。
- 团队没人愿意维护状态图，且业务方要自己改流程：用平台（Dify）比写图合适。
- 需要跨语言统一编排：图是 Python/JS 的库，Java 团队用不了，不如把编排做成 HTTP 服务。
- 只是要"重试三次"：外层 `for` 循环加指数退避就够了，不需要引入快照概念。

一个可以自查的信号：**如果你画完图发现所有边都是无条件边、没有一个环，那你其实在写一条链**，只是用了更贵的写法。

## 十二、子图：把一张大图拆成可复用的零件

当节点超过 12～15 个、或同一段流程要在三个业务里复用时，就该拆子图。三种拆法，适用场景不同：

| 拆法 | 写法 | 状态关系 | 适用 |
|-|-|-|-|
| 子图作为节点 | `g.add_node("rag", rag_graph.compile())` | 共享父 State 的同名字段 | 流程复用、父子需要交换中间结果 |
| 子图独立 Schema | 编译时指定不同的 input/output | 只通过入参和返回值交互 | 上下文隔离、子流程不需要知道父状态 |
| 远程子图 | 包成 HTTP 服务或 Agent-as-Tool | 完全隔离 | 跨团队、跨语言、需要独立扩缩容 |

第一种最省事但最容易埋雷：父子共享字段时，子图里的节点写了 `docs`，父图也在写，Reducer 会一起合并，出问题很难定位。经验做法是**给子图字段加前缀**（`rag_docs`、`rag_verdict`），或者干脆用第二种，让子图只通过显式入参/返回值交互。

子图真正的价值不是"看起来整洁"，而是**可独立测试**。一个 RAG 子图可以脱离主流程，用固定输入跑 50 条用例，验证召回和判定；如果它和主流程揉在一张图里，你只能端到端测，失败时不知道是检索的问题还是路由的问题。

## 十三、一张图的成本账

面试里说"图更可控"，如果能顺手算出成本，可信度会明显不同。以一个"检索 → 判断 → 改写重查（最多 2 次）→ 生成 → 审批"的流程为例，假设：

- 每次判定调用 800 input + 50 output token；
- 每次生成调用 3000 input + 600 output token；
- 改写调用 500 input + 80 output；
- 单价按 1 元/百万 input、4 元/百万 output（量级示意，不是任何厂商的真实报价）。

| 路径 | 模型调用次数 | input | output | 单次成本（元） |
|-|-|-|-|-|
| 一次通过 | 3（判定/生成/审批摘要） | 3800 | 700 | 0.0066 |
| 重查 1 次 | 4 | 4300 | 780 | 0.0074 |
| 重查 2 次 | 5 | 4800 | 860 | 0.0082 |

单次看着都便宜，关键是**分布**。如果 60% 一次通过、30% 重查一次、10% 重查两次，加权平均约 0.0071 元/次；日 10 万次就是 710 元/天、约 2.1 万元/月。这时候"重查率从 40% 降到 25%"带来的节省是每月两三千元——比换一个更便宜的模型（可能降 50%）少得多。

这个账的意义在于：**优化图的拓扑（减少无效重查）通常比换模型更值**，因为重查会同时放大 input token、延迟和工具调用次数。反过来，如果重查率本来就只有 8%，再优化拓扑的收益就很小，该去谈模型单价。面试时能说出"先看重查率再决定优化方向"，比背"要控制成本"具体得多。

## 面试怎么答

**问：LangGraph 和 LangChain 有什么区别？**

30 秒答法：不在同一层。LangChain 是组件 + 线性组合，一次调用一次求值；LangGraph 是图调度 + 状态持久化，一次调用是多轮 Superstep，可以暂停、可以恢复、可以回看历史。我们用前者的 Retriever/Tool，用后者管控制流。

追问：为什么不直接用 LCEL 加 if/else？→ 分支藏在函数里不可见、不可测；更重要的是没有"执行到哪了"这个对象，崩溃只能整段重跑。
加分点：说"判断标准是有没有暂停/恢复/回看的需求，不是流程复不复杂"。

**问：LangGraph 的 State 怎么定义？节点多了怎么防止状态膨胀？**

30 秒答法：State 是 Schema + Reducer 两部分，Schema 定字段、Reducer 定合并。防膨胀三条：内外分离（input/output schema 只暴露必要字段）、大对象外置只存引用、字段超 15 个就拆子图。

追问：Reducer 选错会怎样？→ 并行结果被覆盖、消息历史丢失、列表顺序不稳。比如两个检索节点都写 `docs` 但没标 `operator.add`，最后只剩一路的结果，而且不报错。
加分点：提"Reducer 必须是纯函数，否则时间回溯不可复现"。

**问：checkpoint 是怎么实现的？解决什么问题？**

30 秒答法：每个 Superstep 结束存一份 StateSnapshot，包含 values、next、config、parent_config、interrupts。按 `thread_id` 组织成链。解决四件事：会话连续、崩溃恢复、人工暂停、时间回溯。

追问：恢复时从哪继续？→ 从快照的 `next` 指向的节点重新开始，不是从函数某一行。所以节点必须可重复执行。

加分点：说"checkpoint 存的是图执行上下文，不是业务事实源；业务状态以数据库为准，恢复时要比较版本"。

**问：interrupt 怎么用？有什么坑？**

30 秒答法：节点里调 `interrupt(payload)` 暂停并把 payload 抛出，外部处理完用 `Command(resume=value)` 恢复，返回值就是 value。最大的坑是**恢复时整个节点会从头重跑**，所以真实副作用必须放在 interrupt 之后或独立节点。

追问：那审批期间方案变了怎么办？→ 审批对象带方案版本和有效期，恢复时校验版本，不匹配就重新审批。

加分点：补一句"如果必须在同一节点做外部调用，要用业务 id + 防重表保证幂等"。

**问：LangGraph 怎么把每个节点的结果实时推给前端？**

30 秒答法：`astream(..., stream_mode="updates")`，每个节点完成 yield 一个 `{node: update}`；后端包成 SSE，按 `node_start / node_end / token_stream / error` 分事件类型；前端按 node 更新 UI。

追问：为什么不用 callback？→ callback 是同步拦截，图是异步调度，`stream` 是一等公民，天然带节点边界。

加分点：说清 `updates` 和 `values` 的区别，以及大 State 不要用 `values` 全量推。

**问：并行节点怎么做？注意什么？**

30 秒答法：从同一节点连多条边出去，多个节点指向同一汇聚节点。结果用 `Annotated[list, operator.add]` 收集，汇聚节点等所有入边完成。

追问：顺序怎么保证？→ 保证不了，`add` 的顺序取决于完成顺序；需要顺序就带 rank 字段在汇聚节点排序。
加分点：提"普通字段并行写会互相覆盖，所以并行节点要各写各的字段"。

**问：LangGraph 能当任务队列用吗？**

30 秒答法：不能。它管单次执行内的状态与恢复，不管跨机器的调度、租约、优先级、公平性和幂等。几十万任务需要外部队列 + Worker，图只负责每个任务内部的编排。

追问：那 checkpoint 和队列的 ack 什么关系？→ checkpoint 是恢复点，ack 是投递语义；两者要配合，恢复前先确认副作用是否已发生。
加分点：明确"框架给的是表达力，运行时语义要自己建"。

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