# 深度拆解：生成式 AI、智能体化 AI 与 AI 智能体（概念、代码实现与项目案例）

## 文档说明

本文为内部参考文档与知识库素材，用于统一团队对 Generative AI、Agentic AI、AI Agents 三个高频术语的认知，厘清三者定位、能力边界与适用场景。

## 一、总览：三级台阶与一个判断标准

| **层级** | **中文** | **核心能力** | **决策权归属** | **一句话判断** |
|-|-|-|-|-|
| L1 | 生成式 AI | 内容生成 | 人类完全控制 | 关掉窗口，工作就结束了 |
| L2 | 智能体化 AI | 规则内工具调用 | 人写规则，模型在规则内选择 | 遇到未预设情况，停下来等人 |
| L3 | AI 智能体 | 闭环自主规划 | 模型动态决定路径 | 遇到未预设情况，自己试新路径 |

学术综述同样指出，AI Agents 是由 LLM 驱动的模块化系统，面向特定任务自动化；而 Agentic AI 则代表范式转变，以多智能体协作、动态任务分解为标志。这一区分与上表的判断标准一致。

## 二、生成式 AI：最小代码与案例拆解

### 2.1 能力定义

<callout emoji="💡">
生成式 AI 的工作链路：**指定任务 → 数据准备 → 模型推理 → 输出内容**。
</callout>
链路终点是生成结果，不包含主动的环境交互与闭环决策。即使使用了 RAG、向量数据库等增强手段，只要**下一步动作由外部代码决定而非模型自主决定**，它仍然属于生成式 AI 范畴。

### 2.2 最小可运行代码

```Python

# generative_ai_demo.py

# 依赖：pip install openai

# 说明：最基础的生成式 AI 调用，无工具、无循环、无状态

from openai import OpenAI
client = OpenAI(api_key="your-api-key")
def generate_marketing_copy(product: str, tone: str) -> str:
    """单次内容生成：输入指令，输出文本，结束。"""
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "你是一名电商文案专家。"},
            {"role": "user", "content": f"为产品「{product}」写一条小红书文案，风格：{tone}。"}

        temperature=0.7,
    )
    return response.choices[0].message.content

# 调用即结束——没有后续动作，不查询数据库，不根据投放数据调整

copy = generate_marketing_copy("便携榨汁杯", "轻松种草")
print(copy)

```

![图片展示了生成式AI最小可运行代码的流程。从函数入参（product、tone）开始，经messages组装（system + user模板），调用chat.completions.create（gpt-4o-mini、temp 0.7），一次往返后，通过response解析（choices\[0\].message.content）获取输出，再由print(copy)单次输出到终端，最后程序结束。流程中还标注了无工具、无循环、无状态等关键特征。该图与上下文紧密相关，直观呈现了生成式AI最小可运行代码的运行逻辑。](images/Rd6RbbrWeo7dgTxxT3scWXdAn1f.png)
**代码层面的关键特征**：

- 只有一次 `chat.completions.create` 调用
- 无 `while` 循环、无工具定义、无状态管理
- 函数返回后，控制权完全交还调用方

### 2.3 项目案例解析：企业营销素材生成工作台

**🏠场景**：运营人员输入产品卖点与风格要求，模型输出小红书文案、商品主图描述、短视频脚本。底层导入历史优质素材构建向量库做检索增强（RAG）。
**📌适配点**：需求明确、单次输出、不需要模型主动调用业务系统或自主调整步骤。
**⭕️局限**：模型不会自动去 CRM 查询客户画像，不会根据素材投放后的点击率数据自动改写文案。它的职责在“生成”完成那一刻终止。
**🤔选型判断**：如果业务方追问“能不能让它自己看看投放效果再改一版”，答案是需要升级到 L2 或 L3，而不是在 L1 上堆更多 prompt。

## 三、智能体化 AI：最小代码与案例拆解

### 3.1 能力定义

<callout emoji="💡">
智能体化 AI 在生成式 AI 之上增加了一层关键能力：**在预设流程框架内调用外部工具与 API**。
</callout>
它可以分步完成任务，但每一步的触发条件、分支走向、异常处理规则，由人在部署时提前定义。Anthropic 将这类系统与完全自主的 Agent 一同归入“Agentic Systems”，但明确区分：工作流由代码预先规定执行路径，Agent 则由模型动态决定执行过程和工具使用方式。

### 3.2 最小可运行代码

以下代码模拟一个**固定分支的客服工单助手**：知识库检索 → 判断问题类型 → 按预设路径调用对应工具。
<callout emoji="💡">
**关键约束**：路由逻辑由代码中的 `if/elif` 控制，模型只在各分支内完成局部任务。
</callout>

```Python

# agentic_ai_demo.py

# 依赖：pip install openai

# 说明：规则驱动的工具调用，分支由代码控制，模型不决定流程走向

from openai import OpenAI
import json
client = OpenAI(api_key="your-api-key")

# ---------- 模拟工具 ----------

def search_knowledge_base(query: str) -> str:
    kb = {"退货": "退货政策：签收后7天内可申请，需保持商品完好。",
          "物流": "物流查询：请提供订单号，系统将返回最新轨迹。"}
    for key in kb:
        if key in query:
            return kb[key]
    return "未找到相关知识条目。"
def query_order_status(order_id: str) -> str:
    mock_db = {"ORD-001": "已发货，预计明日送达", "ORD-002": "待付款"}
    return mock_db.get(order_id, "订单号不存在")
def create_ticket(summary: str) -> str:
    return f"工单已创建：{summary}，已分派至售后组"

# ---------- 规则路由（决策权在人手中）----------

def handle_customer_query(query: str, order_id: str = None) -> str:
    # 第一步：知识库检索（固定动作）
    kb_result = search_knowledge_base(query)
    # 第二步：按预设规则决定分支（不是模型决定的）
    query_lower = query.lower()
    if "物流" in query or "到哪" in query:
        if order_id:
            return query_order_status(order_id)
        return "请提供订单号以便查询物流。"
    elif "退货" in query:
        # 退货类：先答复政策，再自动建工单
        ticket = create_ticket(f"退货咨询：{query}")
        return f"{kb_result}\n\n{ticket}"
    elif "投诉" in query:
        ticket = create_ticket(f"投诉：{query}")
        return f"已记录您的投诉。{ticket}"
    else:
        return kb_result  # 兜底：返回知识库结果或转人工

# 测试

print(handle_customer_query("这个订单到哪了", "ORD-001"))
print("---")
print(handle_customer_query("我要退货，商品有瑕疵"))

```

![图片展示了智能体化AI处理客户查询的流程。从`handle_customer_query`开始，先调用`search_knowledge_base`，结果未必被消费。接着通过`if/elif`关键词匹配，决策在代码里，模型不参与，分别对应物流/到哪、退货、投诉、兜底四种情况，如物流/到哪有单号查订单、无单号索要等。此外，还提到client已创建但全程未调用，只有工具编排，没有模型推理。该图与上下文紧密相关，直观呈现了代码层面的关键特征。](images/XYLBbKIYboWSwJxOLHHcE7lgnzd.webp)
**代码层面的关键特征**：

- 有工具定义（`search_knowledge_base`、`query_order_status`、`create_ticket`）
- 但**路由逻辑写在 `if/elif` 中**，模型没有决定“下一步查知识库还是查订单”的权力
- 遇到 `else` 兜底时，系统停下来（返回知识库结果或提示转人工），不会自行设计新路径

### 3.3 项目案例解析：mobilezone 客服与 IT 支持代理

**🏠场景**：瑞士电信零售商 mobilezone 使用 Microsoft Copilot Studio 构建了两个对话代理。面向客户的 Mia 处理设备咨询、订单查询，调用 Dynamics 365 Commerce 获取实时优惠；面向内部的 Supporto 接收 IT 工单并自动补充背景信息。
**📊运行数据**：Mia 月处理约 1,250 次聊天，参与率 47%；Supporto 月处理约 350 次对话，参与率 87%，员工等待事件解决时间减半。
**📌适配点**：流程分支提前梳理、边界可控，工具调用路径由研发预先定义。适合标准化业务自动化。
**⭕️局限**：遇到不在预设分支里的异常问题，无法自主设计新解决路径，只能转人工。
**🤔选型判断**：如果业务方能枚举出 80% 以上的咨询类型和对应处理路径，L2 的性价比远高于 L3。代价是那 20% 的长尾需要人工兜底。

## 四、AI 智能体：最小代码与案例拆解

### 4.1 能力定义

AI 智能体的核心是**完整闭环自治**：感知环境 → 规划多步路径 → 执行动作 → 校验结果 → 根据中间反馈动态调整策略 → 沉淀记忆供后续复用。判断标准不是“有没有工具”，而是**当遇到部署时未预设的情况，它是停下来等人，还是自己尝试一条新路径**。

当前主流实现范式是 **ReAct（Reasoning + Acting）**：模型交替输出 Thought（推理）与 Action（工具调用），环境返回 Observation，循环直至任务完成。ReAct 使模型能够在执行中根据观察结果自我纠偏，而非一次性生成答案。

### 4.2 最小可运行代码

以下代码实现一个**最小 ReAct Agent**：模型自主决定调用哪个工具、按什么顺序调用、何时终止。
<callout emoji="💡">
**关键差异**：没有 `if/elif` 路由——下一步做什么由模型在每一轮循环中根据 Observation 自行决定。
</callout>

```Python

# react_agent_demo.py

# 依赖：pip install openai

# 说明：ReAct 循环，模型自主决定工具调用顺序与终止时机

from openai import OpenAI
import json
client = OpenAI(api_key="your-api-key")

# ---------- 工具定义 ----------

TOOLS =

        "type": "function",
        "function":
            "name": "search_web",
            "description": "搜索网络信息，用于获取实时数据或外部知识",
            "parameters":
                "type": "object",
                "properties": {"query": {"type": "string"}},
                "required": ["query"]

        "type": "function",
        "function":
            "name": "query_database",
            "description": "查询业务数据库，获取订单、客户等内部数据",
            "parameters":
                "type": "object",
                "properties": {"sql": {"type": "string"}},
                "required": ["sql"]

        "type": "function",
        "function":
            "name": "finish",
            "description": "当任务完成时调用，提交最终答案",
            "parameters":
                "type": "object",
                "properties": {"answer": {"type": "string"}},
                "required": ["answer"]

]

# ---------- 模拟工具执行 ----------

def execute_tool(name: str, args: dict) -> str:
    if name == "search_web":
        return f"[模拟搜索] 关于「{args['query']}」的结果：近三个季度该产品线客户流失率分别为 12%、18%、24%，呈上升趋势。"
    elif name == "query_database":
        return f"[模拟数据库] 执行「{args['sql']}」返回：流失客户中，使用时长<3个月占比 67%，客服投诉>2次占比 45%。"
    elif name == "finish":
        return args["answer"]
    return "未知工具"

# ---------- ReAct 循环（核心：模型自主规划）----------

def react_agent(task: str, max_steps: int = 6) -> str:
    messages =
        {"role": "system", "content": "你是一个业务分析 Agent。你可以自主决定调用哪些工具、以什么顺序调用。每轮只输出一个工具调用。任务完成后调用 finish 提交答案。"},
        {"role": "user", "content": task}

    for step in range(max_steps):
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            tools=TOOLS,
            tool_choice="auto"
        )
        msg = response.choices[0].message
        messages.append(msg)
        # 模型未调用工具 → 视为直接回答
        if not msg.tool_calls:
            return msg.content or "（无输出）"
        # 执行模型选择的工具
        for tc in msg.tool_calls:
            name = tc.function.name
            args = json.loads(tc.function.arguments)
            print(f"[Step {step+1}] Agent 选择调用: {name}({args})")
            observation = execute_tool(name, args)
            # 模型主动调用 finish → 任务结束
            if name == "finish":
                return observation
            messages.append({
                "role": "tool",
                "tool_call_id": tc.id,
                "content": observation
            })
    return "达到最大步数限制，任务未完成。"

# ---------- 运行 ----------

result = react_agent(
    "分析某产品线客户流失的根因。需要结合外部趋势数据和内部业务数据，给出综合判断。"
)
print("\n=== 最终报告 ===")
print(result)

```

![图片展示了L3 AI智能体的运行轨迹示例。LLM决策模块根据工具选择自动执行，tool_calls记录调用工具情况，search_web、query_database、finish为可选工具。若无tool_calls，返回content；若name等于finish，返回answer。循环耗尽max_steps且任务未完成时，流程结束。该图与上下文紧密相关，直观呈现了L3 AI智能体在无明确代码指令下自主决策与执行的运行逻辑。](images/MXxsbfnnqonpVOxqtNWcMqaCnPe.webp)
**代码层面的关键特征**：

| **对比项** | **L2 智能体化 AI（3.2节）** | **L3 AI 智能体（本节）** |
|-|-|-|
| 路由方式 | `if/elif` 硬编码 | 模型在 ReAct 循环中动态选择 |
| 工具选择 | 代码决定 | `tool_choice="auto"`，模型决定 |
| 终止条件 | 函数 return | 模型主动调用 `finish` 工具 |
| 异常处理 | `else` 兜底转人工 | 模型根据 Observation 自行调整下一轮策略 |
| 可预测性 | 高 | 较低，需要 `max_steps` 护栏 |

**运行轨迹示例**（模型可能自主产生的路径）：

```Plain Text

[Step 1] Agent 选择调用: search_web({"query": "该产品线行业流失趋势 2025"})
[Step 2] Agent 选择调用: query_database({"sql": "SELECT tenure, complaints FROM churned_customers WHERE product_line='X'"})
[Step 3] Agent 选择调用: finish({"answer": "根因分析：外部行业流失率整体上升（12%→24%）是背景因素；内部数据显示流失客户中67%使用不足3个月，45%有多次投诉记录。综合判断：新客 onboarding 体验与售后响应是主要可控根因..."})

```

<callout emoji="💡">
注意：**没有任何一行代码告诉 Agent“第二步应该查数据库”**。它是在看到搜索结果的 Observation 后，自行判断需要内部数据来补充分析，从而发起第二次工具调用。这正是 L2 与 L3 的本质分界。
</callout>

### 4.3 项目案例解析：客户流失根因调研 Agent（FDE 落地项目）

**🏠场景**：交付给业务方的自治调研智能体。目标是完成“某产品线客户流失根因分析”。Agent 自主规划步骤：拉取业务数据库订单数据 → 调取历史沟通记录 → 筛选高流失客户 → 生成访谈提纲 → 发起客户问询 → 汇总访谈结果 → 交叉校验数据矛盾点。中途发现数据缺失时，自动调整方案补充查询，最后输出完整根因报告与优化建议。
**📌适配点**：目标明确但达成路径不确定，需要自主排步骤、动态纠错、跨多系统循环交互。这是典型 FDE（前沿部署工程师）落地场景。
**✨与 ReAct 代码的对应**：上述代码中的 `search_web` 与 `query_database` 分别对应外部趋势数据与内部业务数据。模型自主决定先查外部还是先查内部、是否需要多轮查询、何时汇总提交，正是案例中 Agent 的行为逻辑。
**⭕️局限与护栏**：

- **`max_steps` 上限**：防止循环打转。ReAct 的已知风险之一是同一 Action 反复调用却出不来。
- **工具返回值校验**：Observation 一旦错误（工具 bug、超时、格式乱），后续推理全跑偏。需要在 `execute_tool` 中做 schema 校验与异常捕获。
- **结果复核**：开放场景下不可控风险更高，需增加人工复核环节或自动校验护栏。
- **权限隔离**：Agent 可调用的工具应遵循最小权限原则，高风险操作（写库、发消息、支付）需额外审批。

## 五、维度对比总表

| **对比维度** | **生成式 AI** | **智能体化 AI** | **AI 智能体** |
|-|-|-|-|
| **代码特征** | 单次 API 调用 | 工具定义 + `if/elif` 路由 | ReAct 循环 + 模型自主 tool_choice |
| **决策权** | 人完全控制 | 人写规则，模型在规则内选择 | 模型动态决定执行路径 |
| **工具调用** | 无或仅检索增强 | 有，但路径预定义 | 有，路径由模型在运行中生成 |
| **遇到未预设情况** | 不适用 | 停下来，转人工 | 尝试新路径，或调用 `finish` 求助 |
| **循环能力** | 无 | 有限循环（预设迭代次数） | ReAct 多轮循环，直到模型判断终止 |
| **典型框架** | OpenAI SDK、Anthropic API | LangChain `create_agent`（tools 限定） | LangChain ReAct Agent、自定义 ReAct 循环 |
| **适用场景** | 内容生成、摘要、翻译 | 固定流程客服、工单分类、标准化审批 | 开放环境调研、多系统动态交互、复杂根因分析 |
| **主要风险** | 内容质量不稳定 | 长尾异常无法覆盖 | 循环失控、错误传播、成本不可控 |

## 六、落地选型决策树与常见误区

### 6.1 决策树

```Plain Text

任务是否需要“产出内容”之外的动作？
├── 否 → 生成式 AI（L1）
│        示例：文案生成、摘要、翻译、图片生成
│
└── 是 → 动作的分支是否可提前枚举？
          ├── 是 → 智能体化 AI（L2）
          │        示例：固定流程客服、工单自动分派、标准化审批
          │        选型理由：成本更低、稳定性更强、调试更简单
          │
          └── 否 → 是否愿意承担自主系统的风险并配置护栏？
                    ├── 否 → 退回 L2，接受人工兜底
                    │
                    └── 是 → AI 智能体（L3）
                             示例：开放环境调研、动态根因分析、跨系统复杂任务
                             必要条件：max_steps、工具校验、权限隔离、结果复核

```

![图片是一张决策树图，用于判断AI智能体的类型。起始点是“需要【产出内容】之外的动作？”，若否则为L1生成式AI，如文案、摘要、翻译、配图等，产出即为终点，不触发任何动作；若是则进入下一步。若动作分支可提前枚举，为L2智能体化AI，如固定流程客服、工单分派、审批等，分支可枚举时默认选择成本低、稳定、好调试；若不可提前枚举，则需判断是否愿意承担自主风险并配护栏，若否则退回L2，接受人工兜底，用规则覆盖长尾，不赌模型；若是则为L3AI智能体，如开放调研、动态根因、跨系统任务等，必要条件缺一不可：max_steps、工具校验、权限隔离、复核。](images/CLQAbGDopoEdd1x1ghjcnKuEn9d.webp)

### 6.2 常见误区

***误区一：“用了 LangChain 的 Agent 类就是 AI 智能体”***
不准确。LangChain 的 `create_agent` 可以配置为规则驱动的工具调用（本质是 L2），也可以配置为 ReAct 自主循环（L3）。判断标准不在框架名称，而在**控制流由谁决定**。如果 `tools` 被限定为固定集合、`tool_choice` 被强制指定、或外层有硬编码的分支逻辑，它仍然是 L2。
***误区二：“工具多就是智能体”***
工具数量与自治程度无关。一个接入了 20 个 API 但每一步都由工作流引擎调度的系统，自治程度低于一个只接 3 个工具但能自主决定调用顺序的 ReAct Agent。
***误区三：在 L1 上堆 prompt 试图达到 L3 效果**
让生成式 AI 通过更长的 prompt“假装”自己会规划，无法替代真正的循环执行。没有工具返回的真实 Observation，模型的“规划”只是文本模拟，无法根据环境反馈纠偏。