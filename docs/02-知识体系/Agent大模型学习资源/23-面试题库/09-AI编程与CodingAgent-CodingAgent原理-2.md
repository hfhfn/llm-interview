<title>09-AI编程与CodingAgent-CodingAgent原理-2</title>

# AI编程与CodingAgent · 题库（Coding Agent 原理）

> 本文件 **72 题**｜多来源命中 0 题｜有成型答案 28 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. Claude Code vs OpenClaw 的 Agent Loop 对比

> 被问 **1** 次｜来源：zero2Agent｜答案 701 字

根据 [claude-code-vs-openclaw](https://github.com/rrmars/claude-code-vs-openclaw) 的 11 维度对比（OpenClaw 赢 8 项）：

| 维度 | Claude Code | OpenClaw | 胜者 |
|-|-|-|-|
| Context Compaction | LLM 摘要（无验证） | 标识符保留 + 质量检查点 + 重试 | OpenClaw |
| Context Pruning | 基于 token 计数 | 基于 `promptAuthority` 标志 + 语义重要性 | OpenClaw |
| Memory System | CLAUDE.md（单文件） | MEMORY.md + Daily Notes + DREAMS.md（三层） | OpenClaw |
| Agent Isolation | SubAgent（同进程） | 独立 workspace + 文件锁 | OpenClaw |
| Tool Safety | 命令黑名单 | 分层工具调度 + 沙箱 + Ed25519 签名 | OpenClaw |
| Cache Optimization | Prompt Caching（Anthropic 专有） | N/A | Claude Code |
| Frustration Detection | 检测用户沮丧并调整行为 | ❌ | Claude Code |

**核心差异**：Claude Code 是 Anthropic 的垂直集成产品（模型 + 工具 + 缓存一体化），OpenClaw 是 provider-agnostic 的开放架构。Claude Code 的 Prompt Caching 是独家优势，但 OpenClaw 在可插拔性和安全性上更强。

---

> 出处：`zero2Agent/learn-openclaw/02-node-to-agent/index.md`

## 2. 为什么只会和 Claude Code 聊天，迟早会乱

> 被问 **1** 次｜来源：llm-master｜答案 686 字

刚开始用 Claude Code，临时聊天完全够用。
“这个项目用 pnpm。”
“改完记得跑单测。”
“不要直接改数据库。”
“发版前按我们的清单检查。”
问题是，真实项目不会只聊三轮。
Claude 要读几十个文件、跑一堆命令、处理测试失败，还可能经历上下文压缩。**你临时说过的话，会和越来越多的新信息挤在同一个上下文里。**
团队协作更麻烦。
你告诉过 Claude 的规则，换个同事、换台电脑、换个项目，又要从头再讲一遍。
![图片展示了一位坐在桌前的男子和一个机器人形象。男子表情困惑，桌上堆满了文件、笔记本等物品，电脑屏幕上显示“我不是刚说过吗？”。机器人形象手持文件，周围散落着文件、便签等，背景墙上有“只会聊天，规则迟早会丢”的文字。图片与上下文的关系是，通过漫画形式直观呈现聊天适合表达当前任务，不能承载整套工程制度，规则只存在聊天里，任务一长就容易被稀释，经验只存在个人会话里，团队就无法复用的观点。](images/Wz85bsSOcojwPFxs1rzcjTzonsd.webp)
这张图讲的是：**聊天适合表达当前任务，不能承载整套工程制度。** 规则只存在聊天里，任务一长就容易被稀释；经验只存在个人会话里，团队就无法复用。
所以 Claude Code 的扩展能力，本质上都在回答下面六个问题：

| 问题 | 应该用什么 |
|-|-|
| 每次进入项目都应该知道什么？ | `CLAUDE.md` |
| 某类任务应该按什么方法做？ | Skills |
| 哪些工作需要独立上下文或独立角色？ | Subagents |
| 怎么访问仓库外的系统和数据？ | MCP |
| 哪些动作命中事件就必须执行？ | Hooks |
| 怎么把整套能力发给其他项目和队友？ | Plugins |

先记住一句：

**CLAUDE.md 管常驻规则，Skill 管按需方法，Subagent 管独立干活，MCP 管外部连接，Hook 管确定性动作，Plugin 管打包分发。**

下面逐个拆。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 3. 压完之后，Claude Code 怎么接续对话

> 被问 **1** 次｜来源：llm-master｜答案 647 字

压缩之后发生了什么？
简单理解，旧的长历史被替换成一段结构化摘要。
然后新一轮对话继续运行。
但这里还有几个细节。
第一，系统提示词不属于普通对话历史，它不会因为 compact 消失。
第二，项目根的 `CLAUDE.md`、auto memory 这类启动内容会重新注入。

第三，路径规则、嵌套目录里的 CLAUDE.md、某些按文件触发的规则，可能要等再次读取对应文件后才重新加载。

第四，已经调用过的 skill 可能会被重新注入，但会受 token 预算限制。
这说明什么？
说明压缩后的接续，不是靠模型"记忆力好"。
而是靠系统把上下文重新组织成几类内容：

- 稳定规则：系统提示词、根 CLAUDE.md、memory
- 当前任务状态：compact 生成的摘要
- 后续按需加载：文件内容、路径规则、子目录规则、工具结果

![图片展示了Claude Code压缩后如何继续的流程。旧长历史经压缩生成任务快照（compact摘要），与按需加载的文件/工具/路径规则共同构建新上下文最小正确状态，不靠完整历史回放。新上下文再与稳定规则（系统提示词/根CLAUDE.md）结合，继续执行。图片与上下文紧密相关，直观呈现了压缩后Claude Code接续对话的机制，即通过三类信息重建最小现场，实现任务的继续执行。](images/MJ5vbzc4SoilU9xiClqc5TqxnSf.webp)
所以 Claude Code 压完还能继续，不是因为所有细节都保住了。
而是因为它保住了继续执行所必需的最小状态。
这也是上下文压缩的核心取舍：

**不是尽量不丢信息，而是优先不丢会影响下一步行动的信息。**

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 4. OpenAI为什么要断掉Cursor

> 被问 **1** 次｜来源：llm-master｜答案 643 字

OpenAI 没有公开详细原因，但从业内传出的消息看，主要有三个方向。

**第一，Cursor的用量太大，OpenAI觉得分成不划算。**

Cursor 是目前最火的 AI 编程工具之一，日活用户和 API 调用量都在快速增长。按照之前的合作模式，Cursor 用户通过内置通道调用 OpenAI 模型，OpenAI 收取 API 费用，Cursor 拿服务分成。

但 Cursor 用户的使用强度远高于普通 ChatGPT 用户。一个编程任务可能要来回调用几十次模型，上下文长、Token 消耗大。OpenAI 可能觉得这笔账不如直接卖 API 给企业客户划算。

**第二，OpenAI想推自己的编程工具。**

OpenAI 一直在布局开发者工具生态。之前推出了 Canvas、Code Interpreter，今年还在测试更深度的代码生成和项目管理功能。

Cursor 本质上是 OpenAI 模型的一个强力前端。用户在 Cursor 里习惯了 GPT 的能力，但品牌认知和使用粘性留在了 Cursor，OpenAI 只是后端供应商。
**断掉 Cursor，逼用户要么直接用 OpenAI 的工具，要么自己去申请 API。** 这是把流量和品牌都拿回来。
**第三，Cursor开始支持更多竞品模型。**

Cursor 不只接 OpenAI，还支持 Claude Opus 5、Gemini、本地模型。用户可以在设置里自由切换。

OpenAI 可能不愿意继续为一个"多模型编辑器"提供独家通道，尤其是当这个编辑器还在大力推广 Claude 的时候。

> 出处：`llm-master/docs/llm/news/openai-cursor-partnership-end.md`

## 5. Codex 中怎么理解 Skills

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 632 字

OpenAI 的 Skills 资料把 Skill 定义为可复用、可分享的工作流，可以包含说明、示例，甚至代码。OpenAI Help Center 也说明 Skills 支持 ChatGPT、Codex 和 API，并遵循 Agent Skills 开放标准。
在 Codex 这类 AI 编程工具里，Skill 特别适合沉淀这些能力：

- `code-reviewer`：统一代码审查标准；
- `test-driven-development`：固定 TDD 流程；
- `systematic-debugging`：遇到 bug 时先复现、再定位、再修复；
- `frontend-design-review`：检查 UI、可访问性、响应式布局；
- `release-notes-writer`：按团队格式生成更新说明；
- `migration-planner`：框架升级或 API 迁移计划。

使用思路通常是：

1. 创建一个独立技能目录。
2. 在目录中放 `SKILL.md`。
3. 用 `name` 和 `description` 说明技能什么时候触发。
4. 把详细步骤、检查清单、输出格式写进正文。
5. 如果需要模板、脚本、示例，把它们放在技能目录下，并在 `SKILL.md` 里显式引用。
6. 直接提出匹配该 Skill 的任务，测试触发是否稳定。

Codex 中不要把所有项目规则都写成 Skill。比如“本项目使用中文回答”“不要修改锁文件”“测试命令是什么”这类几乎每次都相关的内容，更适合放在项目级说明、规则文件或仓库文档里。Skill 应该留给特定任务。

> 出处：`ai-agents-from-zero/27-Skills技能与AI编程工具实践.md`

## 6. 设计 Claude Code（Agentic Coding Assistant）的核心架构

> 被问 **1** 次｜来源：agent-interview-hub｜答案 557 字

**参考答案：**

```Plaintext

[核心组件

1. Task Understanding Layer

   - 解析用户需求 → 生成 Task Definition（目标、约束、验收标准）
   - 关键：区分"修改"类（保守）和"新建"类（积极）任务

2. Context Assembly Layer

   - 静态：项目结构树、相关文件内容、依赖列表、Git 状态
   - 动态：按任务按需加载文件（避免全量加载）
   - 工具：read_file, search_code, get_git_diff

3. Planning Layer

   - CoT / Extended Thinking 生成执行计划
   - 计划可见（用户可干预），不是黑盒

4. Execution Layer（Tool Set）

   - 文件操作：read_file, write_file, create_file, delete_file
   - 命令执行：bash（权限受限沙箱）
   - 测试：run_tests, lint_code
   - Git：git_status, git_diff, git_commit

5. Verification Layer

   - 每个操作后自动验证（跑测试、检查语法）
   - 失败时自动进入修复循环

6. Safety Layer

   - 危险操作（删除、外网请求、密钥操作）强制人工确认
   - 权限分层：只读模式 / 读写模式 / 完全模式
   - 操作日志审计（所有 bash 命令记录）

```

---

> 出处：`agent-interview-hub/Anthropic/面试题与面经.md`

## 7. 介绍一下你了解的 Claude Code 上下文压缩机制。

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 554 字

**回答：**

公开说明中的核心行为是：接近上下文上限时管理历史内容，先清理较旧工具输出，再按需要总结对话；用户也可用 `/compact` 主动压缩并指定重点。`/context` 可以帮助观察空间占用。具体触发阈值和保留策略会变化，不应把某个历史版本的百分比说成永久契约。

压缩后的工作上下文保留摘要及需要继续执行的信息，降低旧消息对预算的占用。它是有损处理：早期细节和指令可能丢失，所以持久规则应写入 `CLAUDE.md`，任务状态、重要产物与证据应落盘。摘要并不等于长期记忆，也不等于把模型的 KV Cache 无损编码成更短文本。

需要区分三个机制：对话压缩改变下一次请求的内容；Prompt Caching 复用相同前缀的处理结果；模型内部 KV Cache 保存注意力计算所需的键和值。缓存命中不减少任务在逻辑上需要携带的信息，摘要则可能改变信息量与语义。

实际使用中，在阶段完成时记录目标、已验证结果、未完成项、文件位置、约束和下一步，再压缩；恢复后先检查关键状态。Skills 的按需加载和子任务上下文隔离也可以控制占用。公开文档只能支持公开行为的结论，不应把自己设计的摘要 Schema 当成 Claude Code 未公开的内部实现。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/字节跳动高频面试题.md`

## 8. Claude Code 为什么天然适合 Loop

> 被问 **1** 次｜来源：llm-master｜答案 536 字

Claude Code 的价值，不是它把 Claude 模型搬进了终端。
如果只是终端里聊天，那没什么稀奇。
它真正厉害的地方，是把 AI 编程常见动作做成了可循环执行的系统。
一个真实的 Claude Code 工作流大概是这样：
你给一个目标。
它先读项目规则，比如 `CLAUDE.md`。
然后用搜索工具找入口。
读相关文件。
形成修改计划。
改代码。
跑命令。
看输出。
如果报错，就把错误日志作为新证据，继续修。
如果测试通过，就收束改动，给你结果。
![这张图展示了Claude Code的工作流，清晰呈现其执行逻辑：从目标出发，依据项目规则CLAUDE.md寻找操作入口；找到入口后先进行小步修改，接着跑验证流程，若验证通过则做收束处理；若验证失败则生成失败日志，失败日志会作为下一轮上下文反馈给找入口环节，同时图中标注有“错误变成下一轮上下文”，体现出该工作流并非一次性生成结果，而是会依据工具返回的错误或结果重新调整决策，把输出不断更新回下一轮的决策环节中。](images/YGBXb91BToD2p4xjJ4uchW1ynOb.webp)
这套东西看起来像“AI 会自己干活”。
但拆开看，里面都是工程问题：
搜索准不准。
上下文有没有污染。
工具返回值够不够清楚。
测试命令能不能跑。
错误信息有没有被正确利用。
权限边界有没有卡住。
所以我一直说，Claude Code 不是一个“更聪明的聊天框”。
它是一个 Agent 执行环境。
你写 prompt，是在给模型一句话。
你写 loop，是在给 Agent 一套工作方式。

> 出处：`llm-master/docs/llm/claude/claude_code_loop.md`

## 9. Agentic 场景下的上下文窗口管理

> 被问 **1** 次｜来源：agent-interview-hub｜答案 532 字

在 Agentic 编程场景中（Claude Code 自主执行多步骤任务），上下文窗口管理面临独特挑战：
**挑战 1 — 工具调用链的上下文膨胀**：一个任务可能涉及 20+ 次文件读取、命令执行、搜索操作。每次工具调用的输入和输出都占用上下文空间，很容易耗尽窗口。
**应对策略：**

- **选择性保留**：只在上下文中保留最近 N 次工具调用的完整结果，更早的结果压缩为摘要（"之前读取了 config.ts，其中 database 配置使用了 PostgreSQL"）
- **按需重读**：当需要引用早期工具结果时，重新调用工具（re-read 文件），而非试图从压缩摘要中恢复
- **上下文自动压缩**：Claude Code 在检测到上下文接近窗口上限时，会自动触发 compaction——用 LLM 将历史内容压缩为关键信息摘要

**挑战 2 — 子 Agent 的上下文隔离**：在多 Agent 架构中，主 Agent 可能派生子 Agent 处理子任务。子 Agent 只需要接收与其任务相关的上下文，而非主 Agent 的完整历史。
**应对策略：**

- 主 Agent 在创建子 Agent 时，显式构造精简的任务描述（task brief），只传递必要信息
- 子 Agent 的结果通过结构化的返回值（而非完整对话记录）回传给主 Agent

> 出处：`agent-interview-hub/通用知识/Context Engineering上下文工程.md`

## 10. 大代码库应该按什么顺序配置 Claude Code

> 被问 **1** 次｜来源：llm-master｜答案 500 字

这里我给一个落地顺序。
不是说所有团队都必须一模一样。
但大部分团队可以按这个顺序走。

**第一步，先写根 CLAUDE.md。**

不要追求完美。
先写：

- 仓库结构
- 常用命令
- 全局禁区
- 关键文档入口
- 最容易踩的坑

**第二步，补子目录 CLAUDE.md。**

哪个目录最常被 Claude Code 修改，就先给哪个目录补。
比如 `apps/web/CLAUDE.md`、`services/payment/CLAUDE.md`。
重点写本目录命令和规则。

**第三步，配置忽略和权限。**

生成代码、构建产物、第三方库、巨型快照文件，该排除就排除。
不要让 Claude Code 把时间浪费在垃圾上下文上。

**第四步，接 hooks。**

先接最确定的：

- format
- lint
- typecheck
- 单测
- 会话结束总结

**第五步，把重复专家流程做成 Skills。**

安全审查、文档更新、发布检查、事故复盘，这些都适合抽成 skill。

**第六步，再考虑 Plugins、MCP、LSP、Subagents。**

前面的基础没做好，直接上 MCP 和一堆复杂插件，容易越配越乱。
先让 Claude Code 在本地仓库里找得准、改得稳。
再接更多外部能力。

> 出处：`llm-master/docs/llm/claude/claude_code_large_codebase.md`

## 11. Claude Code源码是怎么泄露的？泄露了什么

> 被问 **1** 次｜来源：llm-master｜答案 499 字

面试官一般这么问："你了解过Claude Code的源码泄露事件吗？从中学到了什么？"
2026年3月31日，有人发现Claude Code的npm包（v2.1.88）体积异常——**59.8MB**，比正常版本大了10倍。

原因很简单：Anthropic的工程师在发布时忘记排除source map文件。Source map是什么？就是编译后的代码到源码的映射文件，有了它就能完整还原TypeScript源码。
泄露的内容包括：

- **完整的系统提示词**——约8,700 token，包含所有行为规则
- **18+内置工具的完整定义**——每个工具的参数、描述、使用规则
- **安全检查机制**——23层顺序检查的完整逻辑
- **子Agent架构**——Explore、Plan、General-purpose三种子Agent的设计
- **上下文管理策略**——200K窗口的三层压缩机制
- **权限系统**——deny > ask > allow的评估顺序

Anthropic在几小时内修复了这个问题，但源码已经被社区完整保存。
**这次泄露让我们第一次看到了一个产品级AI编程工具的完整内部结构。** 接下来，我们一层一层拆。

---

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 12. 与 Claude Code 和 Pi 的定位对比

> 被问 **1** 次｜来源：zero2Agent｜答案 486 字

| 维度 | Codex CLI | Claude Code | Pi |
|-|-|-|-|
| 实现语言 | Rust + TypeScript | TypeScript | TypeScript |
| Agent Loop | Turn-based | Continuous | Continuous |
| 安全机制 | 平台原生沙箱 | 应用层权限检查 | 无（外部容器化） |
| MCP 支持 | 原生 Rust crate | 内置支持 | 适配器（pi-mcp-adapter） |
| 配置格式 | TOML 层级 | CLAUDE.md + JSON | TypeScript config |
| 开源状态 | 完全开源 | 部分开源 | 完全开源 |
| 发布时间 | 2025.5 | 2025.2 | 2025.1 |
| ThoughtWorks 评级 | Trial (2026.4) | Adopt (2026.4) | 未评级 |

三者都是终端 Coding Agent，但做了不同的工程判断：

- **Codex** 判断安全应该在操作系统层面解决，框架用 Rust 确保最小攻击面
- **Claude Code** 判断安全应该在应用层面解决，对用户更友好但依赖正确实现
- **Pi** 判断安全不是框架的事，完全交给外部基础设施

> 出处：`zero2Agent/learn-codex/01-what-is-codex/index.md`

## 13. 2. Cursor、Claude Code、Copilot 这类 AI 编码工具的差异该怎么理解

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 484 字

可以将它们理解为“都在帮助开发，但协作位置和交互方式不同”。

- Cursor 这类工具更偏 IDE 内协作，适合一边看代码、一边补全、局部改写、基于当前文件或工作区做编辑。
- Claude Code 这类工具更偏终端里的代码库级 Agent，适合跨文件理解、执行命令、改一组文件、做更完整的任务闭环。
- Copilot 这类工具更偏轻量级代码补全和编辑辅助，优势通常在低打断、嵌入现有编辑器工作流。

因此，不宜简单判断谁更强，而应回到任务类型本身。如果是“边写边补全、快速改一段代码”，IDE 内工具体验更顺；如果是“要理解整个代码库、跑命令、跨文件修改、完成一个更完整任务”，终端型 Agent 更有优势；如果团队已经有稳定 IDE 习惯，轻量补全类工具的接入成本也更低。

还可以补一句：工具能力会持续变化，所以真正稳定的判断标准不是名字，而是它对代码库上下文的理解深度、执行边界、可控性，以及是否契合团队工作流。
**重要度：**`中频`（出现次数：1次） | **难度：**`基础`
**考察点：**AI 编码工具的比较能力，以及是否有稳定的选型标准。
**来源：**腾讯AI后台工程师一面（实际大厂面试题）

> 出处：`ai-agents-from-zero/AI智能体与大模型应用开发面试题库.md`

## 14. 为什么你总是在重复教育 Claude Code

> 被问 **1** 次｜来源：llm-master｜答案 474 字

先说一个很常见的场景。
你打开一个老项目，让 Claude Code 帮你改一个接口。
你会先说一大堆：

- 这个项目是 VuePress 1.x，不要按 VuePress 2.x 写
- 命令要在 `docs/` 目录下执行
- 依赖版本别乱升
- 不要改部署脚本
- Markdown 图片必须有 ALT
- 改完之后跑 `npm run build`

这些话有用吗？
有用。
但问题是：**你每次开新任务都要说一遍。**
更麻烦的是，复杂任务跑久了以后，上下文越来越长，前面那些要求会被一堆文件内容、命令输出、错误日志淹没。

你以为 Claude Code "记得"这些规则，其实它只是当前上下文里还能看到这些规则。
一旦上下文压缩、裁剪、切换任务，它就可能忘。
所以项目规则不能只靠聊天输入。
它需要一个更稳定的入口。
这就是 `CLAUDE.md`。

**你可以把它理解成：写给 Claude Code 的项目交接文档。**

新人进组之前，你会告诉他：

- 项目怎么启动
- 哪些目录放什么
- 哪些地方不能动
- 常见坑在哪里
- 提 PR 前要跑什么检查

Claude Code 也是一样。
你不能指望它每次都自己摸索一遍。
摸索会浪费 token，也会制造风险。

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 15. MCP（Model Context Protocol）协议的架构设计和工作流程？它解决了什么核心问题

> 被问 **1** 次｜来源：agent-interview-hub｜答案 469 字

**💡 思考逻辑：** MCP 是 2025-2026 年最重要的 Agent 协议，面试官必考。
**参考答案：**

MCP 解决的核心问题：标准化 Agent 与外部工具/数据源的通信。在 MCP 之前，每个 Agent 框架用自己的方式定义工具接口，不可互通。MCP 架构：1）Host——宿主应用（如 Claude Desktop），管理生命周期；2）Client——运行在 Host 中的 MCP 客户端，与 Server 通信；3）Server——暴露具体能力的服务端，提供 Tools（可调用的函数）、Resources（可读取的数据）、Prompts（预定义的提示模板）。通信协议：基于 JSON-RPC 2.0，支持两种传输方式——stdio（本地进程通信）和 SSE over HTTP（远程服务）。工作流程：Host 启动 → Client 连接 Server → Server 发送 capabilities → Client 获取可用 Tools → Agent 决定调用 → Client 发送 tool call → Server 执行并返回结果。MCP 的价值类比：就像 USB 统一了外设接口，MCP 统一了 AI 工具接口。

> 出处：`agent-interview-hub/通用知识/高频面试新题-2025.md`

## 16. Agentic Coding 是什么？AI 编程工具（Cursor/Copilot/Claude Code）的技术架构有什么共同点

> 被问 **1** 次｜来源：agent-interview-hub｜答案 453 字

**💡 思考逻辑：** Agentic Coding 是 2025 年最热门的 Agent 应用方向，面试官考察你的实际使用和技术理解。
**参考答案：**

Agentic Coding 定义：不是'AI 帮你补全代码'（Copilot 1.0），而是'AI 自主理解需求 → 规划实现方案 → 编写代码 → 运行测试 → 修复 bug → 提交 PR'的完整开发循环。共同技术架构：1）Context Layer——读取项目结构、相关文件、Git 历史、README、依赖配置，构建'项目理解'上下文；2）Agent Loop——Understand Task → Plan（分解为子任务）→ Edit Code → Run Tests → Observe Results → Fix Issues → Verify；3）Tool Set——文件读写、终端命令执行、搜索代码库、Git 操作、浏览器访问（查文档）；4）安全模型——分权限层级（只读 / 读写 / 执行命令），高危操作需用户确认。关键差异：Cursor 侧重编辑器内集成，Copilot 侧重 IDE 补全，Claude Code 侧重终端交互 + 自主开发。

> 出处：`agent-interview-hub/通用知识/高频面试新题-2025.md`

## 17. CLAUDE.md 和上下文窗口有什么关系

> 被问 **1** 次｜来源：llm-master｜答案 436 字

这里要讲一个很关键的点。
`CLAUDE.md` 虽然好用，但它不是免费空间。
它会进入 Claude Code 的上下文。
上下文窗口就像一张工作台。
你把项目规则放上去，模型就能看到。
但你放太多，工具输出、文件内容、用户要求就会被挤。
所以不要把 `CLAUDE.md` 当成无限记事本。
官方资料里也提到，Claude Code 会对 `CLAUDE.md` 使用 prompt caching。
这能降低重复读取带来的成本。
但录友要注意：**缓存降低的是计费压力，不代表它不占上下文空间，也不代表信息越多越好。**
一份 300 行的 `CLAUDE.md`，即使缓存了，模型每次也要在大量规则里找重点。
这就会带来两个问题：
第一，重要规则被淹没。
第二，无关规则干扰当前任务。
所以我更推荐：

- 根 `CLAUDE.md` 控制在几屏内
- 每条规则尽量一行说明
- 长文档用链接或 import 引用
- 低频规则放到对应子目录
- 定期删除过期内容

**CLAUDE.md 的目标不是大而全，而是让 Claude Code 进入项目后少踩坑。**

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 18. 如何设计一个企业级 Copilot Agent？与消费者 Agent 的架构差异在哪

> 被问 **1** 次｜来源：agent-interview-hub｜答案 434 字

**💡 思考逻辑：** 微软 Copilot 是旗舰产品，面试官考察你对企业级 SaaS Agent 架构的理解。
**参考答案：**

企业级 Copilot 特殊要求：1）数据隔离——每个企业租户的数据完全隔离，Agent 不能跨租户访问信息，需要 Tenant-Aware 的上下文管理；2）权限集成——对接企业 AD/SSO（Azure Active Directory），Agent 只能访问当前用户有权限的资源（邮件、文档、日历）；3）审计合规——所有 Agent 操作记录到企业审计日志，满足 SOC2/ISO27001 要求；4）定制化——不同企业有不同的 SOP 和业务流程，需要支持企业管理员配置 Agent 行为规则；5）混合部署——支持公有云和私有云部署，大型金融/政府客户要求数据不出境。微软 Copilot for M365 的架构是：User → Copilot Orchestrator → Microsoft Graph API（访问用户数据）+ Semantic Index（企业知识检索）+ LLM（推理生成）。

> 出处：`agent-interview-hub/微软/面试题与面经.md`

## 19. 追问 5：如果你自己设计 Agent 的上下文压缩，会怎么做

> 被问 **1** 次｜来源：llm-master｜答案 405 字

我会分三步。
第一步，先做上下文预算统计，知道 token 花在哪：系统提示词、工具定义、文件内容、命令输出、历史对话分别占多少。

第二步，按信息价值压缩：工具原文优先裁剪，任务目标和约束必须保留，文件状态和未完成事项必须保留。

第三步，用结构化摘要接续任务，而不是自然语言闲聊摘要。摘要里明确写目标、进度、已改文件、关键决策、未完成事项和风险。
最后再配合子 Agent 隔离大范围探索，避免主上下文被噪音污染。
![这张图是“如何设计企业级Copilot Agent”对应的面试回答路径示意图，标题明确该路径为先讲原理、再讲取舍，最后落到Claude Code。图中核心流程分为三个阶段：第一阶段是基础原理，包含定义窗口、解释爆点、方案边界三个内容；第二阶段是方案判断，核心为“工程判断，不是越大越好”；第三阶段是工程落地，涵盖分层治理、压缩接续，最终以一句话收束保证状态、低噪音，清晰展现了对应AI架构问题的面试回答逻辑。](images/Ad9Rbm5llovDV4xXw4HcOANxn8b.webp)

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 20. Spring AI / Claude Code / AI Coding 经验如何落到真实项目效率提升

> 被问 **1** 次｜来源：agent-interview-hub｜答案 362 字

---

##### 总结与建议

**蚂蚁集团面试特点**

1. **理论深度要求高**：每个技术点都会追问到底层原理和数学推导
2. **项目要有"亮点"**：面试官明确会问"你的项目有什么新颖之处"
3. **微调知识必考**：LoRA、DPO、PPO的原理和实现是高频考点
4. **金融场景理解**：面金融方向需要了解合规、安全、风控等业务知识
5. **算法题偏难**：柱状图最大矩形、接雨水这种Hard级别也会出

**准备建议**

1. 能写出LoRA和DPO的数学公式，并解释每一项的含义
2. 项目经验要有量化结果（提升了多少、优化了多少延迟）
3. 了解蚂蚁的技术栈和产品线（支付宝、OceanBase、蚂蚁百灵等）
4. 如果面推理优化方向，要了解FlashAttention、PagedAttention的原理
5. 准备好Hard级别的算法题，蚂蚁出题难度偏高

> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 21. 怎么给 Claude Code 添加 MCP Server

> 被问 **1** 次｜来源：llm-master｜答案 333 字

添加远程 HTTP Server：

```Bash

claude mcp add --transport http issue-tracker https://mcp.example.com/mcp

```

添加本地 stdio Server：

```Bash

claude mcp add --transport stdio my-tools -- node ./tools/mcp-server.js

```

常用检查命令：

```Bash

claude mcp list
claude mcp get issue-tracker

```

进入 Claude Code 后，用 `/mcp` 查看连接和认证状态。
团队共享的项目级 MCP 配置可以写进 `.mcp.json`。从仓库拉下来的配置需要经过信任和审批，不要因为文件进了 Git 就默认它安全。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 22. 对 Codex 的评价

> 被问 **1** 次｜来源：zero2Agent｜答案 320 字

ThoughtWorks Radar Vol. 34 对 Codex 的核心批评：

> Codex tends to suggest logically sound but functionally outdated library patterns, making automated testing and human review essential.

翻译成工程语言：模型知道 API 的结构和语义，但不总是知道最新版本的推荐用法。它可能建议你用 `moment.js` 而不是 `dayjs`，用 `request` 而不是 `fetch`，用 `componentWillMount` 而不是 `useEffect`。

代码逻辑正确——能编译、能运行。但维护者看到会皱眉，因为用的是社区已经迁走的旧模式。

> 出处：`zero2Agent/learn-codex/06-developer-experience/index.md`

## 23. 为什么是while循环，不是单次调用

> 被问 **1** 次｜来源：llm-master｜答案 303 字

这是AI编程工具和普通ChatGPT对话的本质区别。
![这张图对比了普通对话与AI编程工具的Agent Loop的核心逻辑，左侧区域展示普通ChatGPT对话为一问一答的单次流程：用户提问后AI单次回答，流程随即结束；右侧区域为AI编程工具的多轮自主决策循环（Agent Loop）：用户提出目标后，AI会先进行思考决策，若需要工具支持则调用工具，接着观察结果，若未完成则回到思考决策的环节循环迭代，最终完成后输出结果。图中明确标注了两类交互模式的本质区别：普通对话是单次调用，而Agent Loop是由模型自主决定何时停止的while循环，直观呈现了两者在交互逻辑上的核心差异。](images/NdL4bIWlHoNYwDxNZMscpiAWn0b.webp)
普通对话是**一问一答**：你问一个问题，AI回答一次，结束。
AI编程工具是**多轮自主决策**：你说"帮我修这个bug"，AI可能需要：

1. 先读文件，理解代码结构
2. 再搜索相关文件，找到问题根源
3. 编辑代码，修复bug
4. 运行测试，验证修复
5. 发现测试还有问题，继续修
6. 最终确认修复完成，返回结果

每一步都是循环里的一次迭代。**模型自己决定下一步做什么，直到它认为任务完成。**

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 24. 业界常见上下文方案，为什么单独用都不够看

> 被问 **1** 次｜来源：llm-master｜答案 297 字

讲 Claude Code 之前，我们先看业界常见方案。
因为面试官很可能追问："为什么不直接用 RAG？为什么不直接摘要？为什么不直接开大窗口？"
你要能说出每个方案的边界。
![图片展示了单点方案不够的原因，即Agent需要完整执行状态拼图。图中以紫色框突出显示“当前进度”“证据材料”“下一步”“稳定规则”等关键信息，还呈现了滑动窗口、普通摘要、RAG检索、子Agent等方案，以及长期记忆等元素。文字说明单点方案只能补一块，Agent接续需四块同时在场，强调了完整执行状态的重要性，与上下文关于AI编程工具多轮自主决策的讨论相呼应。](images/Wix8bMZC4oTLrNxdSF2ckQ54ntg.webp)

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 25. 真正跑在生产的 Coding Agent 用什么

> 被问 **1** 次｜来源：zero2Agent｜答案 280 字

Claude Code、Cursor、Pi——这些主流 Coding Agent 都没有把 LangChain 或 Dify 作为核心运行时。
它们的共同模式：

| 特征 | 框架方案 | 生产级方案 |
|-|-|-|
| 执行模型 | 链式调用 / DAG | EventStream + Agent Loop |
| 上下文管理 | 截断或摘要 | 可插拔 Context Engine |
| 工具调用 | 串行 + 同步 | 并行（Promise.all）+ MCP |
| 记忆 | 向量数据库存对话 | 文件级持久化（MEMORY.md） |
| 语言 | Python | TypeScript（性能 + 类型安全） |

---

> 出处：`zero2Agent/learn-openclaw/01-core-idea/index.md`

## 26. Codex CLI 解决什么问题

> 被问 **1** 次｜来源：zero2Agent｜答案 263 字

Codex CLI 的官方定位是"one focused terminal loop for interactive work, automation, review, and delegation"。翻译成工程语言：

- 提供一个 Turn-based Agent Loop，用户和模型交替执行
- 提供平台原生沙箱，限制模型能访问的文件和进程
- 提供 MCP 原生集成，通过标准协议接入外部工具
- 提供 TOML 配置系统，控制权限和行为
- 提供 SDK 接口，支持编程式调用和自动化

和 Claude Code 的关键区别不在功能列表上（两者功能高度重叠），而在实现方式和安全假设上。

> 出处：`zero2Agent/learn-codex/01-what-is-codex/index.md`

## 27. 上下文是怎么被吃掉的

> 被问 **1** 次｜来源：llm-master｜答案 245 字

一个典型的编程任务，上下文消耗大概是这样的：

| 内容 | Token消耗 |
|-|-|
| 系统提示词 | \~8,700 |
| 用户的问题 | \~100-500 |
| 读一个文件（500行） | \~3,000-5,000 |
| Bash命令输出 | \~500-2,000 |
| 模型的思考和回复 | \~1,000-3,000 |
| 每轮工具调用结果 | \~1,000-5,000 |

一个"帮我修这个bug"的任务，可能需要读5-10个文件、执行几次搜索、多次编辑——**轻松消耗50K-100K token**。复杂任务甚至能把200K吃满。

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 28. 什么时候不该选 Codex CLI

> 被问 **1** 次｜来源：zero2Agent｜答案 243 字

- 你需要一个开箱即用、社区验证充分的方案——Claude Code 的成熟度更高（Adopt vs Trial）
- 你的主要模型不是 OpenAI 的——Codex 虽然支持其他 Provider，但优化重心在自家模型
- 你需要会话恢复和长任务管理——Codex 的 session 管理不如 Claude Code 成熟
- 你在 Windows 上开发——Codex 的平台原生沙箱只覆盖 macOS 和 Linux
- 你需要稳定的 API——ThoughtWorks 的 Trial 评级意味着还在快速迭代和 breaking changes

> 出处：`zero2Agent/learn-codex/01-what-is-codex/index.md`

## 29. 与 Codex 的对比

> 被问 **1** 次｜来源：zero2Agent｜答案 194 字

| 维度 | Skills + Claude Code | OpenAI Codex |
|-|-|-|
| 技能加载 | 按需动态加载 | 固定 System Prompt |
| 知识组织 | 文件系统 + Markdown | Prompt 工程 |
| 扩展方式 | 新增 .md 文件 | 修改 System Prompt |
| 适用范围 | Claude Code CLI | API / 代码生成 |

> 出处：`zero2Agent/learn-agent-survey/11-skills-claudecode/index.md`

## 30. 项目、文件夹和仓库是什么关系

> 被问 **1** 次｜来源：zero2Agent｜答案 192 字

| 名称 | 含义 |
|-|-|
| 文件 | 一份具体内容，例如 `index.html` |
| 文件夹 | 把一个项目的所有文件放在一起 |
| VS Code Workspace | VS Code 当前打开和操作的文件夹 |
| Git 仓库 | 增加了 `.git` 历史记录的项目文件夹 |
| GitHub 仓库 | Git 仓库放在互联网服务器上的远端副本 |

对这个项目来说，它们指向的是同一份作品，只是所处阶段不同。

---

> 出处：`zero2Agent/learn-agent-practice/01-vibe-coding-homepage/index.md`

## 31. 什么场景现在就可以用 Codex

> 被问 **1** 次｜来源：zero2Agent｜答案 192 字

基于当前成熟度，以下场景已经可以信任 Codex：

- **代码审查辅助**：read-only 模式，不修改代码，只提供分析
- **简单重构**：明确的模式替换（rename、extract function），人工 review 结果
- **文档生成**：README、注释、API 文档——不涉及运行时行为
- **探索性对话**：理解代码库结构、解释复杂逻辑
- **脚本编写**：一次性脚本，执行后丢弃

> 出处：`zero2Agent/learn-codex/06-developer-experience/index.md`

## 32. 比较 Claude Code 和 Cursor 的架构差异和适用场景。

> 被问 **1** 次｜来源：agent-interview-hub｜答案 189 字

**答**：Claude Code 是 CLI Agent，在终端运行，无 GUI 依赖，深度理解项目上下文，擅长复杂重构和自动化，适合终端重度用户。Cursor 是 VS Code fork，提供完整 IDE 体验，集成补全+对话+Agent 三种模式，支持多模型切换和可视化 diff，适合需要图形界面和日常开发的用户。核心差异：Claude Code 偏"Agent 驱动"，Cursor 偏"IDE 增强"。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 33. 什么时候该关注 Codex CLI

> 被问 **1** 次｜来源：zero2Agent｜答案 175 字

适合关注 Codex 的场景：

- 你在 macOS 或 Linux 上工作，需要操作系统级别的安全保障
- 你需要编程式地集成 Agent（Codex SDK 提供 thread-based API）
- 你需要和 OpenAI 模型生态深度绑定（GPT-4o、o3 等）
- 你的工作流是 review-heavy 的——每步都需要人工审查
- 你需要 MCP 工具生态，且希望是 Rust 层面的原生集成

> 出处：`zero2Agent/learn-codex/01-what-is-codex/index.md`

## 34. Copilot、Cursor、Claude Code 分别代表了什么不同的产品理念

> 被问 **1** 次｜来源：agent-interview-hub｜答案 174 字

**答**：Copilot 代表"**增强现有工作流**"——嵌入已有 IDE，最小改变习惯，渐进式提升效率。Cursor 代表"**重新设计 IDE**"——以 AI 为核心重构编辑器体验，深度集成。Claude Code 代表"**替代 IDE**"——回归终端，AI 作为独立的编程 Agent，不依赖图形界面。三者从保守到激进，代表了 AI 编程工具的不同进化方向。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 35. 可以在 CI/CD 中使用 Claude Code 吗

> 被问 **1** 次｜来源：AgentGuide｜答案 166 字

**A:**

可以！推荐方式：

1. **GitHub Actions**：使用官方 claude-code-action
2. **容器化**：在 Docker 中运行，控制环境
3. **无头模式**：`claude -p` + `--output-format json`
4. **审计**：保存日志，定期审查改进

这是操作化 Claude Code 的最强大方式。

> 出处：[`AgentGuide/docs/02-tech-stack/17-claude-code-best-practices.md`](../07-Agent工程化/知识点/21-Coding Agent最佳实践/07-21-001-核心配置.md)

## 36. 与 Claude Code 的 MCP 审批对比

> 被问 **1** 次｜来源：zero2Agent｜答案 163 字

Claude Code 的 MCP 工具审批是统一的——所有 MCP 工具调用走同一套权限检查逻辑（和内置工具一样的 allow/deny 规则）。

Codex 的 per-tool 审批更细粒度：你可以说"GitHub 的读操作自动允许，写操作需要审批，delete 操作直接禁止"。但代价是配置更复杂——每个 MCP server 都需要单独考虑审批策略。

> 出处：`zero2Agent/learn-codex/04-mcp-integration/index.md`

## 37. 与 Claude Code 的会话恢复对比

> 被问 **1** 次｜来源：zero2Agent｜答案 163 字

Claude Code 也支持会话恢复（`--resume`），但恢复粒度是整个会话。Codex SDK 的恢复粒度是 Thread（也是整个会话），没有本质区别。

真正的区别在于 API 形态：Claude Code 的恢复是 CLI 参数，Codex SDK 的恢复是编程接口。后者对自动化场景更友好——你可以在代码中管理多个 Thread 的生命周期。

> 出处：`zero2Agent/learn-codex/05-codex-sdk/index.md`

## 38. 什么是Claude code

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 162 字

Claude Code 是编码 Agent：它在本地或受控环境中读取仓库、编辑文件、运行命令和测试，再把观察结果送回 Claude 模型继续决策。

它的成功取决于基础模型、prompt、工具定义、上下文选择、shell 权限、测试反馈、记忆和终止策略，而非完全由Claude模型决定。

> 出处：`AIGC-Interview-Book/大模型基础/补充资料：SOTA模型分析.md`

## 39. OpenClaw 的 Compaction 和 Claude Code 的 Compaction 有什么区别

> 被问 **1** 次｜来源：zero2Agent｜答案 153 字
> OpenClaw 做标识符保留（strict 模式下，文件路径、函数名、行号必须原样保留在摘要中）+ 质量检查点（压缩后验证关键信息是否丢失，不通过则重试）。Claude Code 用 LLM 直接摘要，没有验证步骤。这意味着 OpenClaw 压缩后 Agent 能继续精确操作，而 Claude Code 可能丢失具体位置信息。
> 出处：`zero2Agent/learn-openclaw/09-interview/index.md`

## 40. 什么是 agent loop？请以 Codex CLI 为例画出一条实现链路。

> 被问 **1** 次｜来源：agent-interview-hub｜答案 144 字
> agent loop 是「规划 → 工具调用 → 观察 → 修正」的循环。Codex CLI 中，turn 控制器（`codex-rs/core/src/agent/`）把用户请求交给模型，模型输出工具请求，`exec_policy.rs` 判定审批与执行策略，工具执行后结果回填，模型继续下一轮直到终止条件。
> 出处：`agent-interview-hub/通用知识/Agent Harness与编码代理测评.md`

## 41. 从Claude Code能学到什么对开发者有用的

> 被问 **1** 次｜来源：llm-master｜答案 136 字

面试官会问："从Claude Code的架构设计中，你觉得对开发AI应用有什么启示？"或者"如果让你从零设计一个AI编程工具，你会怎么设计？"
拆解完Claude Code的架构，最后聊聊对我们开发者的启示。不管你是用AI编程工具，还是自己开发AI应用，这些设计思路都值得借鉴。

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 42. AI 编程工具如何处理大型代码库的上下文限制

> 被问 **1** 次｜来源：agent-interview-hub｜答案 130 字

**答**：①代码索引：预先对代码库建立 AST 解析和向量索引；②智能检索：根据当前任务动态检索相关文件和函数，而非加载全部；③分层上下文：项目级摘要 + 文件级详情 + 函数级代码；④增量更新：只加载变更相关的文件；⑤摘要压缩：对已读取的大文件生成摘要后释放原始内容。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 43. 对 Claude Code 的评价

> 被问 **1** 次｜来源：zero2Agent｜答案 124 字

Claude Code 被放在 Adopt 环，意味着 ThoughtWorks 认为它已经在真实项目中验证了可靠性。关键区别不在功能（两者功能高度重叠），而在模型输出的**时效性**——Claude 系列模型的训练数据截止时间和推荐模式更新频率可能是差异来源。

> 出处：`zero2Agent/learn-codex/06-developer-experience/index.md`

## 44. 如何让团队采用 Claude Code

> 被问 **1** 次｜来源：AgentGuide｜答案 123 字

**A:**

1. 创建团队共享的 CLAUDE.md
2. 将 .claude/settings.json 提交到 git
3. 创建常用的自定义斜杠命令
4. 分享成功案例和最佳实践
5. 使用 GHA 展示自动化能力

从入职流程开始，让新人用 Claude Code 学习代码库。

> 出处：[`AgentGuide/docs/02-tech-stack/17-claude-code-best-practices.md`](../07-Agent工程化/知识点/21-Coding Agent最佳实践/07-21-001-核心配置.md)

## 45. Claude Code 的应用层方案

> 被问 **1** 次｜来源：zero2Agent｜答案 121 字

Claude Code 在 TypeScript 中实现权限检查：

```Plaintext

用户请求 → 模型决策 → 工具调用 → 权限检查（TS 代码）→ 允许/拒绝

```

权限逻辑在用户空间运行。如果权限检查代码有 bug（逻辑错误、竞态条件、绕过路径），安全边界就不存在了。

> 出处：`zero2Agent/learn-codex/03-sandbox-security/index.md`

## 46. 设计一个支持 10,000 文件代码库的 Coding Agent

> 被问 **1** 次｜来源：zero2Agent｜答案 121 字

关键点：

- 不能把所有文件塞进上下文——用 Read 工具的 offset/limit 按需读取
- 文件发现用 grep/find 而不是全量遍历
- 大规模重构用 Worktree 隔离 + SubAgent 并行
- 项目结构理解用 AST 级别的代码索引（按需建立，不全量）

> 出处：`zero2Agent/learn-openclaw/09-interview/index.md`

## 47. 什么时候该用 Codex SDK

> 被问 **1** 次｜来源：zero2Agent｜答案 114 字

- 需要在自动化流程中调用 Coding Agent（CI/CD、批处理）
- 需要细粒度的权限控制（不同阶段不同权限）
- 需要管理多个并行 Thread（批量任务）
- 需要会话恢复（长时间任务分多次完成）
- 你的技术栈已经基于 OpenAI API

> 出处：`zero2Agent/learn-codex/05-codex-sdk/index.md`

## 48. 什么时候 Codex 的 MCP 方案更优

> 被问 **1** 次｜来源：zero2Agent｜答案 113 字

- 你需要对不同 MCP server 设置不同的安全策略
- 你有高频工具调用的场景，需要 Rust 层面的解析性能
- 你需要 STDIO 和 HTTP 双通道支持（本地 + 远程混合部署）
- 你需要多角色安全隔离（Guardian + Executor 分离）

> 出处：`zero2Agent/learn-codex/04-mcp-integration/index.md`

## 49. 为什么 Coding Agent 的工具不能太多

> 被问 **1** 次｜来源：zero2Agent｜答案 105 字
> 工具数量是模型决策空间的维度。8 个工具的选择空间是 8^n（n 为步骤数），20 个工具是 20^n。决策空间指数增长导致模型更容易选错工具或生成无效的参数组合。实验数据：从 20+ 削减到 8 个，任务完成率提升 \~15%。
> 出处：`zero2Agent/learn-openclaw/04-tools/index.md`

## 50. Codex CLI 的平台原生方案

> 被问 **1** 次｜来源：zero2Agent｜答案 104 字

```Plaintext

用户请求 → 模型决策 → 工具调用 → OS 沙箱拦截（内核层）→ 允许/EPERM

```

权限逻辑在内核空间执行。即使 Codex 的 Rust 代码有 bug，内核的 Seatbelt/namespace 约束不受影响。

> 出处：`zero2Agent/learn-codex/03-sandbox-security/index.md`

## 51. AI编程工具的底层架构是什么？和普通对话有什么区别

> 被问 **1** 次｜来源：llm-master｜答案 103 字

面试官会问："AI编程工具的底层架构是什么样的？和普通ChatGPT对话有什么本质区别？"
很多人以为AI编程工具很复杂。其实Claude Code的核心架构，**就是一个while循环**。
没错，就这么简单。

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 52. 200K上下文窗口怎么管理？压缩机制是什么

> 被问 **1** 次｜来源：llm-master｜答案 101 字

面试官会问："200K的上下文窗口为什么还是不够用？Claude Code怎么处理上下文溢出？"
Claude Code的上下文窗口是200K token。听起来很大，但在实际编程任务中，消耗速度远超你的想象。

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 53. Transformer 原理篇

> 被问 **1** 次｜来源：llm-master｜答案 93 字

- Transformer大厂面试题汇总：应用开发者视角 — Self-Attention、位置编码、三大架构选择、O(n²)复杂度

> 出处：`llm-master/docs/interview/llm/README.md`

## 54. 追问 1：为什么不直接把上下文窗口做大

> 被问 **1** 次｜来源：llm-master｜答案 91 字

窗口变大能缓解问题，但不能解决问题。
因为上下文越大，成本越高，延迟越高，注意力稀释也更明显。
Agent 真正需要的是高质量上下文，不是无限长上下文。
大窗口适合兜底，不能替代上下文治理。

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 55. 追问5：一句话总结 Claude Code 的设计哲学

> 被问 **1** 次｜来源：llm-master｜答案 51 字

答：
"把确定性工具交给模型，把检索决策权还给模型，让模型在多轮工具反馈中逐步逼近答案。"
这句话就够狠。

> 出处：`llm-master/docs/interview/llm/claude_code_grep_rag_interview.md`

## 56. 如何利用 Cursor 的 Agent 模式进行项目级修改

> 被问 **1** 次｜来源：agent-interview-hub｜答案 44 字

**考察点**：`@file`、`@folder`、`@git`、Plan Mode 的使用

> 出处：`agent-interview-hub/通用知识/AI协作与工程化面试题-进阶篇.md`

## 57. Codex是什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 40 字

OpenAI 的**代理式编程产品**（CLI / IDE 扩展 / 云端代理）及其背后模型

> 出处：`AIGC-Interview-Book/大模型基础/补充资料：SOTA模型分析.md`

## 58. 面试问题：Fable 5、Mythos 5 应怎样解释？什么是Claude code

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 33 字

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**

> 出处：`AIGC-Interview-Book/大模型基础/补充资料：SOTA模型分析.md`

## 59. 上下文管理对比：窗口满了怎么办

> 被问 **1** 次｜来源：llm-master｜答案 31 字

面试官会问："这三个框架怎么管理上下文窗口？窗口满了怎么办？"

> 出处：`llm-master/docs/interview/llm/agent_framework_comparison.md`

## 60. 架构对比：底层设计思路有什么不同

> 被问 **1** 次｜来源：llm-master｜答案 24 字

面试官会问："这三个框架的底层架构有什么区别？"

> 出处：`llm-master/docs/interview/llm/agent_framework_comparison.md`

## 61. 多个 Coding Agent 并行修改仓库时，如何隔离工作区、合并补丁并重新验证

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 62. 自研 Coding Agent 与 Claude Code 的核心差异和真实优势是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 63. Claude Code 的渐进式披露（Progressive Disclosure）是什么意思

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 64. Claude Code 的 512K 行代码里只有 1.6% 是 AI 逻辑——这说明什么

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 65. Claude Code 的 Query Loop 和普通"调一次 API"有什么区别

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 66. Claude Code 的 Verification Agent 为什么重要

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 67. Claude Code 的启动层为什么要拆成三段？单段 main 不行吗

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 68. Claude Code 的 System Prompt 组装和普通"写一个 prompt"有什么本质区别

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 69. Claude Code 有哪些未发布但你认为最值得关注的能力

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 70. Reward hacking 在 Coding Agent 中有哪些具体形式

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 71. 为什么 Coding Agent 能成功

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 72. 架构哲学对比

> 被问 **1** 次｜来源：zero2Agent｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）