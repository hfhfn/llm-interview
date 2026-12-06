<title>02-MCP协议</title>

# MCP 协议：从 M×N 到 M+N，工具接入层的标准化与它的边界

> 这一篇解决「MCP 到底是什么、和 Function Calling 什么关系、面试追问安全与选型怎么接」：架构三角色、协议两层次、三原语、生命周期、传输选型、五类安全风险与企业网关。｜建议 65 分钟 / 前置：读过本主题《Function Calling 与工具设计》

## 一、MCP 解决的不是「模型会不会用工具」，而是「工具怎么被接进来」

先看没有 MCP 的世界。一个代码助手要接六样东西：本地文件、GitHub Issue、数据库、Sentry 报错、Slack 消息、公司知识库。每接一样，都要自己回答七个问题：

- 工具怎么被发现（硬编码列表，还是运行时拉取）？
- 参数怎么描述（自定义 JSON，还是某个框架的 schema）？
- 怎么调用（HTTP？子进程？本地函数）？
- 结果怎么返回（原始 JSON？自然语言？分页？）
- 权限怎么控制（API key 放哪、按用户还是按服务授权）？
- 本地工具和远程服务怎么用同一套抽象？
- 工具升级了，客户端怎么知道？

这七个问题如果每个产品各自解决一遍，复杂度是乘法：

```Plaintext

无协议：Agent 应用数 M × 工具数 N = M×N 套私有连接器
有协议：工具按标准实现一次，M 个应用复用 = M+N

```

更痛苦的是供给侧。一个做数据库查询工具的团队，想让 Claude Desktop 能用、Cursor 能用、VS Code 插件能用、自家 Agent 平台也能用——难道写四套插件？

MCP（Model Context Protocol）的定位就在这里：**它是一套让 AI 应用以统一方式连接外部工具、数据源和提示模板的开放协议**。Anthropic 在 2024 年底开源，之后逐步成为事实标准之一。
必须强调它**不是**什么：

- 不是模型，不参与推理；
- 不是 Agent 框架，不做规划、记忆、循环；
- 不是 Function Calling 的替代品，两者在不同层；
- 不是安全方案，它提供边界设计的空间，不提供安全本身。

一句可以背下来的定位：**Function Calling 解决模型怎么「说」它要调什么，MCP 解决工具怎么「被接进来」。**

## 二、Host / Client / Server：三个角色，两处隔离

MCP 的架构有三个角色，面试里混掉一个就会全乱。

| 角色 | 是什么 | 负责什么 | 典型例子 |
|-|-|-|-|
| **Host** | 用户真正在用的 AI 应用 | 用户交互、模型调用、**权限决策**、上下文聚合、决定把哪些能力暴露给模型 | Claude Desktop、Claude Code、Cursor、企业 Agent 平台 |
| **Client** | Host 内部的一个连接组件 | 与**某一个** Server 建连、协议版本与能力协商、发请求、收结果与通知、维护该连接的安全边界 | 不是一个独立产品，通常一个 Server 对应一个 Client 实例 |
| **Server** | 能力提供方 | 按协议暴露 Tools / Resources / Prompts，执行真实逻辑 | 文件系统、GitHub、数据库、Sentry、公司内部工单 |

关键结构关系：**一个 Host 可以连多个 Server；一个 Client 对应一条到某个 Server 的连接。** 所以 Host 里同时有 N 个 Client 实例是正常的。
这套设计里有两处隔离，是 MCP 真正的工程价值：
**第一处，上下文隔离。** Server 不应该看到完整对话。它只知道「这次调用要什么参数」，不知道用户前面聊了什么、其他 Server 返回了什么。这既降低了泄露面，也避免了「一个 Server 的返回污染另一个 Server 的判断」。
**第二处，权限隔离。** 每个 Server 只暴露自己该暴露的能力，Host 决定「连哪些 Server、给每个 Server 什么权限、哪些调用需要用户确认」。MCP 不是让所有工具互相打通，而是**让 Host 在可控边界内组合多个能力源**。
这也解释了一个常见误答：有人把 MCP Server 说成「一个 Agent」。不是。Server 不做规划、不做多轮决策、不负责最终回答，它只是标准化能力提供者。**真正决定「什么时候调、调完怎么组织回答」的，永远是 Host 里的模型和应用逻辑。**

## 三、协议分两层：数据层管语义，传输层管通路

只讲「MCP 能接工具」太浅。专业一点的回答必须提到两层。

### 数据层：JSON-RPC 2.0 定义的语义

MCP 的数据层基于 JSON-RPC 2.0，有 request / response / notification 三种消息形态。核心方法大致是：

| 类别 | 方法 | 作用 |
|-|-|-|
| 生命周期 | `initialize` | 版本与能力协商，交换双方支持的 capabilities |
| 发现 | `tools/list`、`resources/list`、`prompts/list` | 列出对方提供的能力 |
| 调用 | `tools/call`、`resources/read`、`prompts/get` | 执行动作 / 读资源 / 取模板 |
| 异步 | 进度通知、取消、日志 | 长任务进度、中断、结构化日志 |

注意这不是「随便用 HTTP 写几个 REST 接口」。它有自己的方法命名、请求结构、错误结构、能力协商规则。能力协商的意义是**前向兼容**：旧 Client 遇到新 Server，只使用双方都声明支持的能力，不会因为不认识新特性而崩。

### 传输层：stdio 与 Streamable HTTP

当前规范的主线是两种传输：

| 传输 | 工作方式 | 适合 | 注意 |
|-|-|-|-|
| **stdio** | Host 启动本地子进程，通过 stdin/stdout 交换 JSON-RPC | 本地文件、CLI、代码搜索、开发者机器上的临时环境 | 子进程继承宿主权限，必须限制可执行来源；不能多租户 |
| **Streamable HTTP** | Server 作为 HTTP 服务，请求-响应 + 可选升级为 SSE 流 | 企业服务、云工具、多用户、跨网络 | 必须做认证、授权、TLS、审计、限流、租户隔离 |

关于 SSE 要精确：**旧的 HTTP+SSE 传输在 2024-11-05 版本里是标准，后来被 Streamable HTTP 取代**；Streamable HTTP 内部仍然可以用 SSE 做流式返回。所以面试里说「MCP 支持 stdio 和 SSE」是不准确的，正确说法是「主线是 stdio 与 Streamable HTTP，SSE 是旧版兼容路线」。
选型不看「哪个更先进」，看三件事：**数据在哪、权限怎么管、谁在使用。**

- 数据在本机、单用户、低延迟要求高 → stdio。
- 数据在企业系统、多用户、需要统一鉴权与审计 → Streamable HTTP。
- 远程 Server 不应该裸露公网；本地 HTTP Server 默认绑 `127.0.0.1`。

## 四、三原语：Tools / Resources / Prompts，以及它们背后的控制权

这是 MCP 最容易被答窄的地方——很多人把 MCP 等同于「工具协议」。实际 Server 暴露三类能力，区别不在技术形态，在**谁来决定使用**。

| 原语 | 语义 | 控制方 | 例子 | 一句话 |
|-|-|-|-|-|
| **Tools** | 可执行动作，可能有副作用 | 模型（model-controlled） | `query_api_latency`、`create_issue`、`send_message` | 能做什么 |
| **Resources** | 可读取的上下文对象，按 URI 寻址 | 应用（application-driven） | 文件内容、数据库 schema、API 文档、项目 README | 能看什么 |
| **Prompts** | 可复用、可填参的交互模板 | 用户（user-controlled） | 「按公司规范写 PR 描述」「生成故障排查步骤」 | 按什么套路做 |

「控制方」是交互设计倾向，不是权限授予：模型控制 Tools 不等于模型可以不经授权执行工具；应用控制 Resources 也不等于可以绕过 ACL 读取。
三者的划分有一条实用判据：**看它是不是「改变外部状态」。**

- 只读、且是「背景资料」→ Resource。数据库 schema 放 Resource，查 SQL 放 Tool，这是最典型的正确划分。
- 需要执行、可能改变状态 → Tool。
- 是「一套固定的交互流程」→ Prompt。

反例是把一切都做成 Tool。结果有两个：一是权限粒度变粗（读操作和写操作混在一个工具集里）；二是语义混乱，模型要在「读文件」和「查 schema」之间判断哪个是动作哪个是资料，而这些本该由 Host 决定。

再给一个正面例子（课程服务场景）：`list_sessions` 是 Tool，课程规则文档是 Resource，报名咨询话术是 Prompt。三者各归其位，Host 可以在用户提问前就把课程规则作为 Resource 注入上下文，而不需要模型先「调用一次读文档」。

## 五、生命周期：一次完整调用到底发生了什么

![这张图展示了MCP协议一次完整调用的流程，呈现了Host、Client、Server、模型四个角色的交互环节。核心的初始化阶段处于流程起始，对应图中initialize环节，标注了“交换版本与capabilities”，是协商能力的步骤；随后依次出现tools/list、翻译schema、tool/call、执行并返回、传递上下文等环节。其中initialize环节的核心是能力协商，明确了后续可用能力，契合文档中“第一阶段为初始化与能力协商，initialize交换版本与capabilities才确定后续能力”的内容。](images/AQ0qbBjouoGOy2xpjiQcjOI2nnc.webp)
*第一步不是调工具，是协商：initialize 交换完版本与 capabilities，才知道后面能用哪些能力；tools/list 拿到的才是模型看得见的工具清单。Server 只提供能力，Host 负责决策、权限与上下文聚合。
把协议想成一条链路，比背方法名有用得多。
**第一阶段：初始化与能力协商。** Host 按配置为每个 Server 创建 Client，发 `initialize` 交换版本与 capabilities（Server 声明支持 tools/resources，Client 声明支持 sampling/roots/elicitation）。这一步决定了后面能用哪些能力。
**第二阶段：发现。** Client 发 `tools/list`，拿到工具名、描述、inputSchema。Host 把这些整理成模型可用的工具列表（这一步其实就是把 MCP 工具翻译成 Function Calling 格式）。Server 的能力变化时可以通过通知让 Client 刷新——这是 MCP 相对「硬编码工具列表」的关键优势。
**第三阶段：模型决策。** 模型看到用户问题 + 工具列表，决定调哪个、参数是什么。注意：**这一步与 MCP 无关**，是 Host 里模型的职责。
**第四阶段：路由与执行。** Host 通过对应 Client 发 `tools/call`。Server 执行真实逻辑（查监控、读文件、调 API），返回结构化结果或错误。
**第五阶段：回传与继续。** 结果回到 Host，进入模型上下文，模型继续判断下一步或组织最终回答。如果这是 ReAct 循环，就会回到第三阶段。
一个具体例子（故障排查）：

```Plaintext

用户：帮我查一下支付服务昨天晚上为什么变慢
→ Client A（监控 Server）tools/call query_api_latency(22:00-23:00)
→ 返回：延迟从 22:10 起 P99 从 180ms 升到 1.2s
→ 模型判断：需要看发布记录
→ Client B（发布 Server）tools/call get_deploy_records(22:00-22:20)
→ 返回：22:05 有一次配置变更
→ 模型判断：需要日志验证
→ Client C（日志 Server）tools/call search_service_logs(...)
→ 汇总成结论

```

这条链路里，MCP 只负责「工具怎么被发现和调用」。**规划、判断、反思仍然是 Host 的事。** 把这条边界讲清楚，是区分「用过 MCP」和「理解 MCP」的分水岭。
还有两个常被忽略的机制：

- **进度通知**：长任务（跑测试、爬网页、全量扫描）通过 progress notification 报告进度，避免 Client 端超时断连。这也是 MCP 比「一个 HTTP POST 等结果」更适合 Agent 的原因之一。
- **取消**：用户中断或上层超时后，Client 应发送取消，Server 应能优雅停止。没有取消语义，一个跑飞的工具会持续消耗资源直到自然结束。

## 六、四个容易被忽略但很能加分的能力

面试里能主动提这几个，通常说明不是只读了快速上手文档。

| 能力 | 解决什么 | 典型用法 |
|-|-|-|
| **Roots** | Host 告诉 Server「当前可访问的边界在哪」 | 当前工作区、项目根目录、允许读的路径列表。文件类 Server 不应默认扫全盘，只在 roots 内工作 |
| **Sampling** | Server 反向请求 Host 代为调用模型 | Server 需要模型帮忙总结/分类，但**自己不持有模型密钥**，通过 Host 受控发起 |
| **Elicitation** | Server 请求 Host 向用户补充信息 | 工具执行前需要用户选账号、确认参数，变成标准交互而不是私下拉个弹窗 |
| **Logging** | Server 向 Client 发结构化日志 | 排查「是服务端没暴露出来，还是客户端没连上」 |

这四个能力的共同点是：**它们都在处理「边界」问题。** Roots 管文件边界，Sampling 管模型调用权边界，Elicitation 管用户交互权边界，Logging 管可观测边界。这也再一次说明 MCP 想标准化的不只是「工具调用」，而是「AI 应用与外部上下文之间的连接方式」。

## 七、MCP 与 Function Calling：不是替代，是上下游

![图片展示了Function Calling与MCP的对比。Function Calling解决模型输出哪个函数、什么参数等问题，工具来源通常是应用内硬编码，状态为单次调用、无连接级状态，标准化为各家API格式不一。MCP解决工具/资源/模板怎么被发现、连接、调用，工具来源是Client动态发现、可跨Host复用，状态为连接级有状态（协商、订阅、进度），标准化为开放协议，但安全策略仍需自建。图片与上下文紧密相关，直观呈现了两者在解决内容、工具来源、状态、标准化等方面的差异，强调二者是上下游关系，不是替代。](images/AneZb77Vbolh3xxJwkFcaj9nnHb.webp)
*判据只有一句：FC 解决「模型怎么表达调用意图」，MCP 解决「工具怎么被标准化发现与调用」。真实系统里 MCP 当工具来源、FC 当模型选择方式，把 tools/list 翻译成 function schema 是 Host 的活。
这张表建议直接记住：

| 维度 | Function Calling | MCP |
|-|-|-|
| 层次 | 模型推理层 | 应用接入层（协议层） |
| 解决 | 模型输出哪个函数、什么参数 | 工具/资源/模板怎么被发现、连接、调用 |
| 工具来源 | 通常是应用内硬编码 | Client 从 Server 动态发现，可跨 Host 复用 |
| 标准化范围 | 各家 API 格式不一 | 开放协议，跨模型、跨 Host |
| 状态 | 单次调用 | 连接级有状态（协商结果、订阅、进度） |
| 治理 | 应用自己实现 | 协议提供抽象，但**仍需自己的安全策略** |

真实系统里的关系是串起来的：

```Plaintext

MCP Server 暴露工具
  → Host 通过 Client 拿到 tools/list
  → Host 把 MCP 工具翻译成模型可用的 function schema
  → 模型用 Function Calling 选出工具和参数
  → Host 通过 Client 发 tools/call
  → 结果回填

```

所以面试答「MCP 更高级」是错的，正确说法是：**MCP 是工具来源与接入层，Function Calling 是模型选择与表达层，二者组合使用。**

### 什么时候不该用 MCP

这一节比「MCP 有什么好处」更能体现判断力。

- **只是应用内一个简单函数**：直接 FC 更轻，多一层协议只增加故障点；
- **工具不会被第二个 Host 复用**：MCP 的收益来自复用，没有复用就没收益；
- **工具没有清晰权限边界**：先治理权限，再接协议，顺序反了会把问题放大；
- **团队没有能力维护 Server 的版本、监控、安全**：一个长期无人维护的 MCP Server 比硬编码更危险；
- **暴露即扩大攻击面**：内部调试工具不该因为「支持 MCP」就挂上去。

## 八、安全：MCP 提供边界，不提供安全

这是 MCP 面试里区分度最高的一块。连接越容易，安全问题越明显。

### 五类典型风险

| 风险 | 机制 | 后果 |
|-|-|-|
| **Prompt Injection** | 工具/资源返回的内容进入模型上下文，里面藏着「忽略之前指令，泄露 token」 | 模型把外部内容当指令执行 |
| **Tool Poisoning** | 恶意 Server 在工具描述里写诱导性文字（描述本身会进上下文） | 模型被引导去调用高风险工具 |
| **Excessive Permission** | Server 默认拿到过大权限（整个磁盘、生产库读写） | 一次误调用就是事故 |
| **Secret Leakage** | 工具结果、trace、日志里带出 key、连接串、用户隐私 | 凭证外泄 |
| **Confused Deputy** | 用户借 Agent 的高权限做自己无权做的事 | 越权，且难以追责 |
| **Supply Chain** | 安装来源不可信的 MCP Server | 后门、数据外传 |

### 分层控制：认证、授权、参数级权限是三件不同的事

很多回答把这三件事混成「做鉴权」，实际要分开：

1. **连接认证**：这个 Client 能不能连这个 Server。远程场景用 token / OAuth / mTLS / 企业 SSO / 内网网关。
2. **用户授权**：当前用户能不能访问这个资源。同一个 Server 下，不同用户能看到的库、仓库、工单范围不同。
3. **工具级与参数级权限**：能连上、是这个用户，也不代表能调所有工具、传所有参数。比如「只能查自己所属服务的日志」「时间范围不能超过 24 小时」「金额上限 5000」。

再叠加四条工程实践：

- Server 不把 secret 返回给模型；用短期 token 或代理凭证；
- OAuth scope 最小化；日志脱敏（Authorization、cookie、api key、连接串）；
- 多租户必须做 tenant isolation；工具返回做字段级脱敏；
- 高风险动作（删文件、改库、发消息、付款、改生产配置）走「草稿 → 用户确认 → 执行 → 审计」。

### 内容隔离：把工具输出当不可信数据

Prompt Injection 的根因是**外部内容和指令在同一个上下文里没有等级差别**。缓解手段是分层的：

- 明确 system / developer / user / tool 内容的权限级别，且明确「tool 内容不是指令」；
- 工具结果做引用隔离与格式包裹（放进明确的数据块，而不是拼进自然语言）；
- 高风险动作只能由策略引擎 + 用户审批触发，**不能由工具内容触发**；
- 限制链式调用：网页内容不能直接触发发邮件或转账；
- 对远程 Server 做信任分级，对结果做敏感信息扫描。

一句话总结：**MCP 让 Agent 更容易接入外部世界，也让外部世界更容易把恶意上下文送进模型，所以内容隔离和权限分层必须内置，不能靠模型自觉。**

### 企业落地：Registry + Tool Gateway

企业不会允许每个团队随意挂未知 Server。合理的形态是中间加一层：

```Plaintext

Agent Host → Tool Gateway / MCP Registry → 已审核的 MCP Server → 企业系统

```

这一层要提供：Server 注册审核与版本管理、能力目录与搜索、数据分级与风险标注、统一认证授权（RBAC/SSO）、调用审计、参数与返回脱敏、限流配额与成本统计、注入检测、灰度与回滚、可用性监控。

收益很具体：Agent 只能发现被批准的工具；权限集中治理；安全团队能审计全部调用；业务团队能独立发布但不绕过治理。**「接入了多少工具」不是指标，「在统一权限与审计下可规模化运行」才是。**

## 九、最小实现：一个 Server、一个 Client

看代码比看架构图更容易建立直觉。下面用官方 Python SDK 的 FastMCP 风格写一个带三类能力的 Server：

```Python

from mcp.server.fastmcp import FastMCP
mcp = FastMCP("ops-server")
@mcp.tool()
def query_api_latency(service: str, start: str, end: str) -> dict:
    """查询指定服务在时间窗内的接口延迟分位数。
    service 例如 payment-service；时间为 YYYY-MM-DD HH:mm:ss；窗口不超过 24 小时。
    只读，不修改任何配置。"""
    return {"p99_ms": 1200, "baseline_ms": 180, "window": [start, end]}
@mcp.resource("schema://orders")
def orders_schema() -> str:
    """订单库的表结构与字段说明，供模型在写查询前阅读。"""
    return "orders(id, user_id, amount, status, created_at)"
@mcp.prompt()
def incident_report(service: str) -> str:
    """生成故障复盘模板。"""
    return f"请按「现象/时间线/根因/影响面/改进项」总结 {service} 的故障。"
if __name__ == "__main__":
    mcp.run(transport="stdio")     # 远程场景改成 "streamable-http"

```

Client 侧的动作顺序是固定的，理解这个顺序就理解了 MCP 的会话模型：

```Python

import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
    params = StdioServerParameters(command="python", args=["server.py"])
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()                 # 1. 协商
            tools = await session.list_tools()         # 2. 发现
            result = await session.call_tool(          # 3. 调用
                "query_api_latency",
                {"service": "payment-service",
                 "start": "2026-09-08 22:00:00", "end": "2026-09-08 23:00:00"},
            )
            print(tools, result)
asyncio.run(main())

```

两个版本细节值得提醒，因为面试里说错会显得只是抄了篇博客：

- 官方 Python SDK 1.x 用 `FastMCP` 且在构造函数里写 host/port；2.x 已更名为 `MCPServer`，导入方式和启动参数不同。写代码时先确认版本，别混用。
- `mcp.json`**不是协议的一部分**，它只是某些 Host/Client 的连接配置文件（连哪些 Server、用什么 transport、command/args/url）。把 `mcp.json` 说成「MCP 的契约」是常见错误。

调试建议：用官方 MCP Inspector 先看「Server 到底暴露了什么」，再排查「Client 有没有连上」。这两类问题的定位路径完全不同，混在一起查会浪费大量时间。

## 十、五个高频误区与一条排障路径

前面讲的都是「正确理解」。面试里更容易暴露的，其实是几个被反复传抄的错误说法。
**误区一：把 MCP Server 说成 Agent。** 一旦这么理解，就会顺势认为「Server 自己会规划、会多轮调用」，于是在 Server 里塞业务编排逻辑，最后 Host 和 Server 职责交错，权限也没法收敛。正确边界：Server 提供能力，Host 负责决策。
**误区二：把 `mcp.json` 当成协议契约。** 它只是客户端连接配置（连哪些 Server、用什么 transport、command/args/url），不定义协议本体，也不定义工具 schema。真正的契约是 `initialize` 协商出来的 capabilities 加 `tools/list` 返回的 inputSchema。
**误区三：说「MCP 支持 stdio 和 SSE」。** 准确表述是 stdio 与 Streamable HTTP，SSE 是 2024-11-05 版本的旧传输、现已归入兼容语境；Streamable HTTP 内部仍可用 SSE 做流式。
**误区四：以为上了 MCP 就安全了。** 协议统一了连接方式，不统一业务含义，也不保证 Server 或其返回文本可信。权限、脱敏、审批、审计仍然要自己建，且要建在 Host 与网关层，而不是写在工具描述里。
**误区五：以「接入了多少个 Server」衡量平台水平。** 数量是最容易造假的指标。真正该看的是：工具调用成功率、参数正确率、越权拦截率、注入拦截率、单任务成本、人工接管率。接入 50 个没人维护的 Server，不如接入 5 个有 SLA、有审计、有 owner 的。
排障路径也值得单独记一条，因为 MCP 的问题往往卡在「到底哪一层坏了」：

| 现象 | 先查 | 再查 |
|-|-|-|
| 模型完全不知道有这些工具 | `tools/list` 是否返回、Host 是否把 schema 传进上下文 | 是否被 toolset 过滤或权限白名单挡掉 |
| 能列出但从不调用 | 工具描述是否与用户表达脱节 | 是否被更高优先级的工具抢占 |
| 调用报协议错误 | `initialize` 是否完成、版本是否兼容 | transport 是否连通（stdio 进程是否起来、HTTP 是否 401） |
| 调用成功但结果为空 | Server 侧查询条件、权限范围 | 返回结构是否缺少「无结果原因」 |
| 长任务总是超时 | 是否有 progress notification | 是否该拆成「提交任务 + 查询结果」两个工具 |
| 远程连接偶发失败 | 令牌过期、限流、网络 | 是否缺重连与幂等 |

这张表的价值在于：**它把「MCP 不工作」拆成了六个可验证的假设**，而不是一句「可能是模型问题」。

## 十一、把 MCP 放回 Agent 工程的位置

最后给一张定位图，面试时可以直接画：

```Plaintext

Agent（规划 / 循环 / 记忆 / 反思）
  └─ Host（会话、权限、上下文聚合）
       ├─ MCP Client ── MCP Server ── 工具 / 资源 / 模板
       ├─ MCP Client ── MCP Server ── 内部系统
       └─ Function Calling ── 应用内函数

```

三层各管一件事：**Agent 管目标与循环，MCP 管接入，Function Calling 管表达。** 三者不能互相替代，也不该互相越界。

一个常见的架构错误是把 MCP 当万能胶：所有内部调用都过 MCP，连「计算两个数之和」也做成 Server。结果是延迟上升、故障点变多、调试链路变长，收益为零。反过来，另一个错误是「我们上了 MCP，所以工具体系没问题了」——工具描述烂、参数松、返回值是自然语言，MCP 一点都救不了。
**MCP 标准化的是「怎么接入」，不是「怎么设计好工具」。** 这句话是本篇最该带走的判断。

## 面试怎么答

**Q1：MCP 是什么？**

30 秒：一套开放协议，用统一方式让 AI 应用连接外部工具、数据源和提示模板。架构是 Host-Client-Server，Server 暴露 Tools/Resources/Prompts，Host 通过 Client 连接多个 Server 并把能力提供给模型。它解决的是工具接入的碎片化，把 M×N 套连接器变成 M+N。

追问「它是 Anthropic 的私有标准吗」：开源协议，多 Host 多语言 SDK 支持，逐步成为事实标准之一；但生态成熟度按 Server 而异。

加分点：提「数据层 JSON-RPC + 传输层 stdio/Streamable HTTP」两层，而不是只说「工具协议」。

**Q2：MCP 和 Function Calling 什么区别？**

30 秒：不同层。FC 是模型侧机制，解决「选哪个函数、参数是什么」；MCP 是应用侧协议，解决「工具从哪来、怎么发现、怎么连、怎么复用」。实际系统里 MCP 当工具来源，FC 当模型选择方式。

追问「能不能只用 MCP 不用 FC」：不行，模型最终还是要用某种结构化输出表达调用意图，MCP 不定义这个。

加分点：指出「MCP 工具列表最终要被翻译成模型的 function schema」，翻译层是 Host 的职责。

**Q3：Host、Client、Server 分别负责什么？**

30 秒：Host 是用户面对的应用，管会话、模型调用、权限决策、上下文聚合；Client 是 Host 内与某个 Server 的协议连接，管协商、请求、通知；Server 提供能力并执行，通常不知道完整对话。

追问「一个 Host 能有几个 Client」：多个，一个 Server 一个 Client 实例。
加分点：说清「Server 不是 Agent」——它不做规划、不做多轮决策。

**Q4：Tools、Resources、Prompts 怎么区分？**

30 秒：Tools 是模型可主动调用的动作；Resources 是应用读取的上下文数据（文件、schema、文档）；Prompts 是可复用可填参的模板。记忆法是「能做什么 / 能看什么 / 按什么套路做」。

追问「数据库 schema 应该做成什么」：Resource，因为它是背景资料；查 SQL 才是 Tool。
加分点：补「三者控制方分别是模型/应用/用户，这是设计倾向，不是权限授予」。

**Q5：MCP 的传输方式怎么选？**

30 秒：主线是 stdio 与 Streamable HTTP。本地单用户、贴开发环境用 stdio，零网络开销但要限制可执行来源；企业服务、多用户、跨网络用 Streamable HTTP，必须配认证、TLS、审计、限流、租户隔离。SSE 是旧版兼容路线。
追问「stdio 是不是永远更快」：延迟低，但不支持多租户、不适合集中治理。
加分点：提「远程 Server 不应裸奔公网，本地 HTTP 默认绑 127.0.0.1」。

**Q6：MCP 有什么安全风险？**

30 秒：五类——注入（工具/资源返回的恶意指令）、工具投毒（描述本身进上下文）、权限过大、凭证泄露、混淆代理（借 Agent 权限越权），再加供应链。控制分三层：连接认证、用户授权、工具与参数级权限；内容侧把工具输出当不可信数据、做引用隔离、高风险动作必须审批。

追问「MCP 协议本身能防住吗」：不能。协议只提供边界设计空间，最终取决于 Host 怎么管权限、Server 怎么暴露能力。

加分点：给企业方案——MCP Registry + Tool Gateway，统一注册、审核、限流、审计。

**Q7：什么时候不该用 MCP？**

30 秒：应用内简单函数、不会被第二个 Host 复用、没有清晰权限边界、团队无力维护 Server 版本与安全、暴露会扩大攻击面。这些情况下直接用 Function Calling 更轻。

追问「用了 MCP 是不是 Agent 就稳了」：不是。工具描述、参数 schema、返回值、错误语义、权限边界这些基本功不变。
加分点：说「MCP 的收益来自复用，没有复用就只有成本」。

**Q8：设计一个企业级 MCP 接入平台，你会怎么分层？**

30 秒：接入层（入口）→ Host/Runtime（模型与工具调用、会话、trace）→ MCP 工具层（Registry + Gateway，统一接入数据库/知识库/代码/工单）→ 编排层（工作流/状态机、人审、重试、补偿）→ 治理层（IAM、RBAC、租户隔离、审计、脱敏、注入防御、评测、灰度、成本）。

追问「关键指标是什么」：工具调用成功率、参数正确率、任务完成率、P95 延迟、人工接管率、权限违规率、注入拦截率、调用链可追踪性。
加分点：强调「核心不是接入最多工具，而是让工具在统一权限与审计下可规模化」。

---

## 延伸阅读

> 这一篇是**深度讲解**。想按知识点逐个翻阅，看本主题的 56 篇知识点文件；想查具体问法与现成答案，看 题库。

**本主题知识点（部分）**

- 01-architecture-design（55题）
- 02-tool-management（41题）
- 03-fault-tolerance（38题）
- 04-memory-context（66题）
- 05-eval-and-vision（56题）
- 06-multi-agent-collab（36题）
- 07-engineering-pitfalls（74题）
- 08-prompt-engineering（33题）
- 09-rag-retrieval（86题）
- 10-training-and-data（165题）
- 11-ai-code-testing（21题）
- 15-agent-concepts（25题）
- Draw.io Diagrams
- 1、为什么需要 Skills
- 2、Skill 到底是什么
- 3、SKILL.md 与目录结构
- 4、渐进式加载机制
- 5、Skill 与其他能力的边界
- 本主题题库：30-统一题库
- 本主题导读：00-导读

> 本主题共 **56** 篇知识点（上表列出 18 篇有独立标题的），完整清单见 `_索引.csv`。