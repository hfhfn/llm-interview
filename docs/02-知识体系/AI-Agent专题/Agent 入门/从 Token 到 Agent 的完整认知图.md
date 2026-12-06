# 从 Token 到 Agent 的完整认知图

<callout emoji="🎉">
在 AI 圈子里，新名词层出不穷：LLM 、Token、Context、Context Window、Prompt、Tool、Skill、MCP、Agent……这些词你大概率都见过，但它们之间到底是`什么关系`？`谁包含谁`？`谁依赖谁`？
</callout>

> 本文将用一张**完整的**认知地图，帮你理清这些概念的层级关系，从最底层的 Token 到最上层的 Agent，构建清晰的 **AI 知识体系**。

## 一、概念全景图

先看全局，再逐层深入：
![图片](images/Eoq0b5saxocYR1xW8zqc19l3nhg.webp)

## 二、第一层：Token（词元）— 最小语言单位

### 2.1 什么是 Token？

<callout emoji="💡">
`Token `是大模型处理文本的`最小语言单位`，是连接人类文字与机器数字的**桥梁**。
</callout>

### 2.2 为什么需要 Token？

- **大模型**本质是一个庞大的数学函数：

```Plain Text

人类文字 → Tokenizer（分词器）→ Token ID（数字）→ 矩阵运算 → 输出数字 → Token → 人类文字

```

> - 大模型根本不认识人类文字，它只认识数字。**Token 就是文字和数字之间的翻译**。

### 2.3 Token 不等于"词"

![图片是一张表格，展示了不同 addCriterion图片](images/T9fsbce0ooDijFxYRTRcu6mon6e.webp)
**估算标准：**

- **英文**：1 Token ≈ 0.75 个单词
- **中文**：1 Token ≈ 1.5\~2 个汉字

### 2.4 Token 的影响

![图片问中图片为一张表格，展示了Token在计费、性能、上下文场景下的影响。计费方面，大模型按Token计费，Token越多越贵；性能方面，Token越多，推理时间越长；上下文场景中，Token数量受Context Window 自动生成](images/ITEabUrU4oM4ocx3n6LcASbinCd.webp)

## 三、第二层：Context（上下文）与 Context Window

### 3.1 什么是 Context？

> Context 是 AI 能"记住"的所有信息的总和，包括：

![图片展示了Context的组成部分及说明。包括用户问题，是当前输入的内容；对话历史，是之前的对话记录；System Prompt，是系统预设的人设和规则；工具定义，是 addCriterion](images/AB0EbUa2DorakCxxu9XcNxXNntf.webp)

### 3.2 什么是 Context Window？

> Context Window 是 Context 能容纳的最大 Token 数量，相当于 AI 的"短期记忆容量"。

![图片是一个表格，展示了三种模型及其对应的Context Window大小和类比信息。其中，GPT - 4的Context Window为128K Token，相当于约10万单词；Claude 3.5的Context Window为200K Token，相当于约30万汉字；Claude 3.1 Pro的Context Window为100万Token，相当于约《哈利波特》全集。该图片位于介绍Context（上下文）与Context Window的内容中，通过列举具体模型的Context Window数据，直观地对相关概念进行说明。](images/ZRrVbljFRoGJx7xGyJBctZW9nUd.webp)

### 3.3 为什么重要？

<callout emoji="🎉">
`Context Window` 溢出后，通常采用 **FIFO（先进先出）策略**：最早的对话会被"遗忘"。
</callout>

### 后果：

<callout emoji="🥇">

- AI 忘记之前的**约定**
- 回答与上下文**不一致**
- 复杂推理链**断裂**

> **类比：**`Context Window` 就像一块白板，写满了就得擦掉最早的内容。

</callout>

## 四、第三层：Prompt（提示词）— 指挥 AI 的语言

### 4.1 什么是 Prompt？

<callout emoji="🍰">
**Prompt** 是用户与大模型沟通的指令，是你**指挥** AI 干活的语言。
</callout>

### 4.2 两种 Prompt 类型

![图片中展示了Prompt的两种类型及其相关信息。User Prompt是用户输入，定义为用户输入的具体任务，来源是用户，示例为“帮我写一首 addCriterion图片](images/ESd7bOyrUoC6LXxtz0ecGLrUnOb.webp)

### 4.3 Prompt Engineering 的本质

> 很多人把"提示词工程"当作黑科技，其实**本质**就是：把话说清楚。

```Plain Text

❌ 模糊的 Prompt：
"帮我写一首诗"
→ AI 可能写古诗、现代诗、打油诗，随机发挥
✅ 清晰的 Prompt：
"请写一首五言绝句，主题是秋天的落叶，风格要悲凉，押平水韵"
→ AI 明确知道要做什么

```

### 4.4 Prompt 在 Context 中的位置

```SQL

Context 结构：
┌─────────────────────────────────────────┐
│  System Prompt（人设规则）               │
│  "你是一个专业的代码审查助手..."          │
├─────────────────────────────────────────┤
│  对话历史                               │
│  User: "帮我检查这段代码"                │
│  AI: "好的，请提供代码..."               │
├─────────────────────────────────────────┤
│  User Prompt（当前任务）                 │
│  "检查这个函数的时间复杂度"               │
├─────────────────────────────────────────┤
│  工具定义                               │
│  可用工具列表...                         │
└─────────────────────────────────────────┘

```

## 五、第四层：Tool（工具）— 让 AI"动手"的能力

### 5.1 为什么需要 Tool？

> 大模型有个**致命缺陷**：纸上谈兵。

<callout emoji="🍰">

- 无法获取实时信息（天气、股价、新闻）
- 无法执行实际操作（读写文件、调用 API）
- 知识截止到训练数据，无法更新

> Tool 让 AI 从"纸上谈兵"变成真正能动手做事。

</callout>

### 5.2 Tool 的工作流程

```JSON

用户："今天上海天气怎么样？"
        ↓
AI："我需要调用天气工具"
        ↓
调用 Tool（城市="上海"，日期="今天"）
        ↓
Tool 执行：请求气象局 API
        ↓
返回结果：{"temp": 25, "weather": "晴"}
        ↓
AI 生成回答："今天上海晴，气温 25°C，适合出行。"

```

### 5.3 常见 Tool 类型

![图片是一张表格，展示了Tool的常见类型、功能及示例。类型包括搜索工具、计算工具、数据工具、文件工具、API工具。。搜索工具功能为搜索互联网，示例有Google Search、Bing Search；计算工具功能为执行代码，示例有Python解释器器](images/HKuZbyyEZoo1v6x27QtcjvvGnHc.webp)

### 5.4 Tool 的定义格式

```JSON

{
  "name": "get_weather",
  "description": "获取指定城市的天气信息",
  "parameters":
    "type": "object",
    "properties":
      "city": {"type": "string", "description": "城市名称"},
      "date": {"type": "string", "description": "日期，如'今天'"}

    "required": ["city"]

}

```

## 六、第五层：MCP（模型上下文协议）— 标准化的工具连接

### 6.1 什么是 MCP？

<callout emoji="🥛">
**MCP**`（Model Context Protocol）` 是` Anthropic` 发布的开放协议，解决"如何让不同 Agent 以统一方式调用工具"的问题。
</callout>

### 6.2 为什么需要 MCP？

> 没有 MCP 之前：

```Plain Text

工具开发者需要：
├── 为 LangChain 写一套适配代码
├── 为 OpenAI 写一套适配代码
├── 为 Claude 写一套适配代码
└── 为其他框架各写一套...
→ 重复劳动，维护成本高

```

> 有了 MCP 之后：

```Plain Text

工具开发者只需要：
└── 写一个 MCP Server
→ 所有支持 MCP 的 Agent 都能使用

```

### 6.3 MCP 的三种原语

![图片展示了MCP（模型上下文协议）的三种原语及其作用示例。原语包括Tools（可执行的操作，如读文件、查数据库、调用API）、Resources（](images/C6KnbZZUxoTH2UxRh88c2daknib.webp)

### 6.4 MCP vs 直接 API 调用

![图片是一张表格，对比了MCP和直接API在接入成本、上下文感知、生态复用、适用场景等方面的差异。MCP在接入成本上是一次接入通用，上下文感知上支持Resources，生态复用上有5000+现成Server，适用场景是需要跨框架复用；而直接API则每个框架单独适配，无上下文感知](images/VFFcbGDSyozMkcxpOA5cCT6EnSd.webp)

## 七、第六层：Skill（技能）— 预配置的能力包

### 7.1 什么是 Skill？

<callout emoji="🥇">

- Skill 是**针对特定任务**的预配置能力包
- 把**大模型配置、Prompt、工具、记忆**等打包在一起，形成可复用的功能模块。

</callout>

### 7.2 Skill 的组成

```Plain Text

一个 Skill 通常包含：
┌─────────────────────────────────────────┐
│  SKILL.md（核心指令文件）                │
│  ├── YAML 元数据（名称、描述、触发词）    │
│  └── Markdown 正文（工作流程、规则）     │
├─────────────────────────────────────────┤
│  scripts/（可执行脚本）                  │
│  references/（参考文档）                 │
│  assets/（资源文件）                     │
└─────────────────────────────────────────┘

```

### 7.3 Skill vs Tool vs Agent

![图片是一个对比表格，对比维度包括本质、粒度、自主性、复用性、示例，对比对象为Tool、Skill、Agent。其中，Tool本质是单个函数，粒度最细，无自主性（被动调用），复用性高，示例为read_file() ；Skill本质是能力包，粒度中等，自主性低（预配置流程），复用性高，示例为csdn - publisher；Agent本质是执行系统，粒度最粗，自主性高（自主决策），复用性中等，示例为Claude Code。该图用于阐释三者间的差异，辅助理解Skill章节相关概念。](images/RxarbSlgmo2gavxc2f9cBD3Bnhd.webp)

### 7.4 Skill 的加载机制

```Plain Text

渐进式加载（节省 Token）：
┌─────────────────────────────────────────┐
│  平时：只看名称+描述（~100 Token）        │
│  → Claude 判断是否相关                   │
├─────────────────────────────────────────┤
│  需要时：加载完整 SKILL.md               │
│  → 执行预定义的工作流程                  │
├─────────────────────────────────────────┤
│  完成后：可以卸载详细内容                │
│  → 只保留结果                            │
└─────────────────────────────────────────┘

```

## 八、第七层：Agent（智能体）— 自主的任务执行者

### 8.1 什么是 Agent？

<callout emoji="💡">

- `Agent` 是具备"感知-决策-执行-反思"循环的 AI 应用架构，不是新模型，而是`新的工程模式`。

</callout>

### 8.2 Agent vs 普通 LLM 调用

```Plain Text

普通 LLM 调用：
用户问题 → LLM → 回答
（一次往返，单步推理）
Agent 调用：
用户问题 → LLM 规划 → 调用 Tool → 观察结果 → 调整策略 → 调用 Tool → ... → 最终回答
（多步循环，自主决策）

```

### 8.3 Agent 的四大核心能力

![图片 addCriterion](images/OzAQb9WPKowHFYxYSkechDErnlh.webp)

### 8.4 Agent 的工作循环

![图片展示了Agent执行循环的流程图。从用户任务开始，经感知后进入规划环节，再进行执行，接着观察结果，循环中若观察结果为完成则结束，否则进入反思，反思执行结果并重新规划。该图与文档中“Agent的工作循环”内容相关，直观呈现了Agent执行任务的循环过程，帮助理解其感知、规划规划、执行、观察、反思等环节的逻辑关系。](images/Tb53bSgOCoem47xzWjIc7KeYnxb.webp)

### 8.5 SubAgent（子智能体）

> Agent 可以调用` SubAgent` 来处理子任务：

```Plain Text

主 Agent："帮我开发一个用户登录功能"
    │
    ├── SubAgent 1：负责数据库设计
    │       └── 任务完成后销毁
    │
    ├── SubAgent 2：负责 API 开发
    │       └── 任务完成后销毁
    │
    └── SubAgent 3：负责测试用例编写
            └── 任务完成后销毁

```

## 九、LLM（大语言模型）— 所有能力的推理 引擎

### 9.1 什么是 LLM？

<callout>

- `LLM（Large Language Model）` 是所有 AI 应用的推理核心，负责语言理解、推理和生成。

</callout>

### 9.2 代表性模型

![图片 addCriterion图片是一张表格，展示了四个代表性模型的相关信息。表格包含 addCriterion图片是一张表格，展示了四个代表性模型的相关信息。表格包含模型、厂商和特点三列。Claude 3.5由Anthropic厂商提供，特点为长上下文、代码能力强；GPT-4o由OpenAI厂商，特点为多模态、生态完善；Gemini由Google厂商，特点为多模态、搜索整合；DeepSeek V3由DeepSeek厂商，特点为开放权重、性价比高。该表格与文档中介绍代表性模型的内容相关，直观呈现了各模型的厂商和特点。](images/CBfSb9xYpo0DQCxfcPxcDPD3n7d.webp)

### 9.3 LLM 在架构中的位置

**四层架构：**

```Plain Text

四层架构：
┌─────────────────────────────────────────┐
│  外部工具/数据源                         │  ← 文件、数据库、API
├─────────────────────────────────────────┤
│  MCP / Skills（能力封装层）              │  ← 标准化协议 & 能力包
├─────────────────────────────────────────┤
│  Agent（执行循环层）                      │  ← 感知-决策-执行-反思
├─────────────────────────────────────────┤
│  LLM（推理核心层）                        │  ← 语言理解与推理
└─────────────────────────────────────────┘

```

## 十、概念关系速查表

![图片是一张概念关系速查表，展示了从Token到LLM的各层级概念、定义及依赖关系。Token是LLM基础输入单元；Context由多个Token组成；；Context Window限制Token总数；Prompt放在Context中；Tool被Prompt调用；MCP规范Tool接入方式；Skill组合Prompt + Tool；Agent调用Skill + Tool；LLM是所有能力的推理引擎，最底层基础。该表与上下文紧密相关，是对文档中各层级概念的总结与梳理。](images/UU0AbhxowosQlIxl35Bcm9WWnbc.webp)

## 十一、实战案例：一个完整请求的旅程

> - 让我们追踪一个**真实请求**，看这些概念如何协作：

```YAML

用户输入："帮我分析这个项目的代码结构"
Step 1: Token 化
"帮我分析这个项目的代码结构" → [Token1, Token2, Token3, ...]
Step 2: 构建 Context
Context = System Prompt + 对话历史 + 用户问题 + 可用工具列表
Step 3: 检查 Context Window
确保 Token 总量不超过限制
Step 4: Agent 接收任务
Agent 分析："需要读取项目文件，分析目录结构"
Step 5: 调用 Skill
如果存在 code-analyzer Skill，加载并执行
Step 6: 调用 MCP Server
通过 MCP 协议调用 filesystem Server 读取文件
Step 7: Tool 执行
Tool: read_directory() → 返回文件列表
Step 8: LLM 推理
LLM 分析文件结构，生成架构图描述
Step 9: 返回结果
"项目采用 MVC 架构，包含以下模块：..."

```

## 总结

### 核心认知要点：

<callout emoji="🌏">

- `Token` 是**基石**：一切**从 Token 开始**，Token 决定成本和性能
- `Context` 是**记忆**：Context Window 是**记忆的边界**
- `Prompt` 是**指挥**：清晰的表达是高效沟通的基础
- `Tool `是**手脚**：让 AI 从"会说"变成"会做"
- `MCP` 是**桥梁**：**标准化连接**工具和数据
- `Skill` 是**能力包**：预配置的即用型功能模块
- `Agent` 是**大脑**：自主规划、执行、反思的系统
- `LLM` 是**引擎**：所有能力的**推理核心**

</callout>

### 学习建议

<callout emoji="🔔">

- 从 Token **开始**理解

> 这是`所有概念的基础`

- **动手实践** Tool 调用

> 理解"AI 如何做事"

- **尝试**构建一个 Skill

> 理解"能力如何封装"

- **体验** Agent 工作流

> 理解"自主执行"的含义

</callout>