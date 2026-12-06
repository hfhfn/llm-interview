<title>09-AI编程与CodingAgent-其他高频与杂项-1</title>

# AI编程与CodingAgent · 题库（其他高频与杂项）

> 本文件 **80 题**｜多来源命中 2 题｜有成型答案 80 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 适合写成 Skill 的场景

> 被问 **2** 次｜来源：ai-agents-from-zero｜答案 493 字
> 其他问法：不适合写成 Skill 的场景

适合使用 Skill 的场景：

- 一套提示词会被多个 Agent 或多次任务复用；
- 某个任务有固定步骤和输出格式；
- 某项能力需要附带脚本、模板或参考资料；
- 希望把“能力说明”从主提示词里拆出来；
- 希望减少主 Agent 的 system prompt 长度；
- 团队有一套希望复用的标准流程；
- 某类任务需要按需加载大量上下文，而不是每次都塞进 Prompt。

典型例子：

| Skill 名称 | 适合封装的内容 |
|-|-|
| `code-reviewer` | 审查维度、严重级别、输出格式、测试缺口判断 |
| `markdown-doc-editor` | 文档结构、标题层级、代码块说明、读者视角 |
| `frontend-accessibility-reviewer` | 可访问性、键盘操作、语义标签、视觉层级 |
| `sql-query-writer` | 表结构说明、查询规范、性能注意事项 |
| `incident-postmortem-writer` | 故障复盘模板、时间线、影响范围、改进项 |

> 出处：`ai-agents-from-zero/27-Skills技能与AI编程工具实践.md`

## 2. 为什么 Skill 的正文以 User Message 注入，而不是 System Prompt

> 被问 **2** 次｜来源：AgentGuide｜答案 331 字
> 其他问法：为什么 Skill 内容以 User Message 注入而不是 System Prompt？

这是 Claude Code Skills 最精妙的工程决策之一。
**原因：Prompt Cache。** System Prompt 一旦变化，整个 cache 失效。如果把 Skill 正文也放进 System Prompt，每加载一个 Skill 就破坏一次 cache → 成本暴涨。
**做法：** Skill 正文以 User Message 形式注入。这样 System Prompt 保持稳定（cache 一直命中），只增加一次 user turn 的 prefill 成本。
面试话术：

> "Skill 的内容不以 System Prompt 注入，而是以 User Message 注入——这是为了保证 System Prompt 的稳定性，让 prompt cache 不会因为加载一个 Skill 就失效。这是一个很精细的成本-效果权衡。"
> 出处：`AgentGuide/docs/04-interview/18-agent-interview-playbooks/agent-skills-procedural-memory-playbook.md`

## 3. 它到底怎么跑起来的

> 被问 **1** 次｜来源：llm-master｜答案 1622 字

光说概念虚，咱们看它一整条链路是怎么走的。
![这张图展示了Record & Replay的完整运行流程，清晰呈现了AI编程中CodingAgent相关的运作链路。流程从“演示：你把活干一遍”开始，接着是Codex观察动作与窗口内容，随后生成可查看、可修改的Skill，明确标注了使用的时机、所需输入、操作步骤及验证方式，最后通过回放实现Mac端的电脑操作、浏览器操作及已连接插件的相关操作。图中还强调了生成的并非死宏，而是能读能改的Skill，出错时可定位、复用能调整，该内容与上下文介绍的CodingAgent运行链路的相关步骤形成对应。](images/TI6zbUF9woUcwWxTv3PcYRvxnah.webp)
按官方文档，整个过程是这样：

1. **开录**：在 Plugins 菜单里点 “Record a skill”，给点上下文或者直接用它建议的提示，授权之后开始。
2. **演示**：你在 Mac 上把这件活正常干一遍。这期间 **Codex 观察你的操作和窗口里的内容**，学这个流程。
3. **停录**：从菜单栏、悬浮条，或者直接说一句话停下来。官方提醒一句——**演示尽量短而完整**，别录一堆无关的来回。
4. **生成 Skill**：Codex 把这次演示整理成一份 Skill，里面写清楚**何时该用、需要哪些输入、一步步怎么做、怎么验证做对了**。不满意还能让它改。
5. **回放**：以后触发这个 Skill，它就用 **Computer Use（直接操作 Mac）、浏览器操作、已连接的插件**这几样能力，单独用或组合着用，把活干完。

光看文字有点抽象，配几张实际操作的截图你就懂了。
第一步，在 Codex 应用的插件页里把 Record & Replay 加进来：
![这张图展示的是Codex应用的插件页面，页面左侧为功能导航栏，包含新对话、搜索、插件、自动化等选项。主页面的搜索栏下方，在Productivity分类下突出显示了“Record & Replay”插件，其配有对应图标与简短说明，旁边还有“添加插件”按钮，该插件正是上下文提及的第一步需加入Codex应用插件页的功能，用于支持后续Computer Use相关操作。](images/MJRdbAgPioKDZwxrVOMcQFkBn2g.webp)
第二步，它会弹窗找你要权限——“辅助功能”用来读界面，“截屏”用来判断该点哪儿，这俩就是 Computer Use 干活的基础：
![图片展示的是Codex应用插件页中“Enable Codex Computer Use”弹窗界面。弹窗说明Codex Computer Use需权限以使用Mac上的应用，包括“Accessibility”（允许访问应用界面）和“Screenshots”（使用截图确定点击位置）两项，每项右侧均有“Allow”按钮。该图片对应文档中介绍在Codex应用插件页添加Record&Replay后，弹窗找权限的步骤，直观呈现了弹窗内容及权限选项。](images/KJAVb8SiJo7WlexWIxzcE5bnnse.webp)
第三步，你把活干完、说一句“录完了”，Codex 复盘一遍就吐出一份 `SKILL.md`，还会自检一句 “Skill is valid”：
![图片展示的是Codex应用插件Record&Replay录制完成后的界面。界面中显示录制已处理7秒，录制最长可持续30分钟，还提示完成演示后直接告知“录完了”。录制完成后，Codex复盘并生成了一份名为`SKILL.md`的文档，文档中记录了GIF Brewery 3中“打开视频、打开Settings、启用自动帧数/延迟/延迟、进入Resize调整尺寸”等工作流，并标注了未覆盖最终导出步骤。文档还自检出“Skill is valid”，并有“打开方式”选项。](images/ZP8JbJHffoM7fBxJEAmc0RY6nSb.webp)
这里我要特别点一句，也是这张图中间画得最重的那块：

**Codex 生成的不是一段“录死的宏”，而是一份能读、能改的 Skill。**

老式的录宏你是知道的——录的是“在屏幕第 300 像素点一下”，UI 一变就废，而且它就是个黑盒，出错你都不知道错哪。

Record & Replay 生成的 Skill 是结构化的、能看懂的：什么时候用、要什么输入、怎么验证。**出错能定位，场景变了能调整。** 这是它和传统 RPA 拉开差距的地方。

OpenAI 自己演示的那个 YouTube 上传例子就挺能说明问题：它学会的不只是“点这点那”，而是整套逻辑——选视频文件、填标题描述、传缩略图、设隐私是 Private 还是 Unlisted、处理 .srt 字幕。它理解了“这一步是在干嘛”，不是机械复读坐标。
![这张图片是编程开发工具的界面截图，主体为深色侧边面板，面板内列出了两个文件，分别是“DSD-0 Clip.png”和“day1-summary-2025-04-07-presentation.pdf”，面板左上角标注有“0:38 | Debug session”字样。一个黑色鼠标指针正指向第二个pdf文件，界面的浅色背景区域还显示有“What should”相关文字，以及“Ask everything”“Approve for me”“Work on a project”等功能选项，该图与上下文介绍的AI编程能识别关联文件、理解任务逻辑的内容相呼应，直观呈现了AI工具识别对应关联文件的实际场景。](images/SzRLb3v68ogKmMxNgdLc6O76nke.gif)
就像这段演示里，它自己在文件夹里把视频和对应的字幕文件认成了一套——“哪两个文件是一对的”这种你平时懒得用文字写清楚的隐性规则，做一遍它反而能看明白。

> 出处：`llm-master/docs/llm/news/codex-record-replay.md`

## 4. runAgent.ts 执行流程

> 被问 **1** 次｜来源：zero2Agent｜答案 866 字

`runAgent.ts` 是子 Agent 的核心运行逻辑。简化后的流程：

```Plaintext

flowchart TD
    A["runAgent(agentDefinition, promptMessages, ...)"] --> B["1. getAgentModel()<br>解析模型"]
    B --> C["2. createAgentId()<br>生成 UUID"]
    C --> D["3. 构建初始消息<br>contextMessages + promptMessages"]
    D --> E["4. 构建 system prompt<br>agent 定义 + 环境信息"]
    E --> F["5. resolveAgentTools()<br>解析工具集或继承父工具"]
    F --> G["6. 初始化 agent 专属 MCP servers"]
    G --> H["7. 执行 SubagentStart hooks"]
    H --> I["8. 预加载 frontmatter skills"]
    I --> J["9. createSubagentContext<br>创建隔离的 ToolUseContext"]
    J --> K["10. query() 主循环"]
    subgraph LOOP["for await (message of query)"]
        K --> L{message 类型
        L -->|stream_event| M[转发 metrics 给父
        L -->|attachment| N[直接 yield]
        L -->|recordable| O[记录 + yield]
    end
    K --> P["11. finally 清理"]
    subgraph CLEAN["清理阶段"]
        P --> Q[清理 agent MCP servers]
        Q --> R[清理 session hooks]
        R --> S[释放 fileStateCache 内存
        S --> T[释放 Perfetto trace 注册
        T --> U[kill 后台 bash 任务
    end

```

关键设计：**sync Agent 共享父的 abortController（Ctrl+C 同时停掉），async Agent 用独立的 AbortController。**

> 出处：[`zero2Agent/learn-claude-code/04-subagent/index.md`](../09-AI编程与CodingAgent/知识点/8-Claude Code源码实证/09-8-029-源码实证：Claude-Code-真实的-AgentTool.md)

## 5. Plugins、MCP、LSP、Subagents 分别解决什么问题

> 被问 **1** 次｜来源：llm-master｜答案 861 字

Anthropic 文章里还讲了几个组件。
这些词很多录友第一次看会晕。
我们用一句话分别讲清楚。

**Plugins：把好用配置发给全团队。**

一个团队里，某个工程师配好了 hooks、skills、MCP。
如果只存在他电脑上，那就是个人经验。
如果打包成 plugin，新人第一天装上，就能拿到同样能力。
所以 Plugins 解决的是分发问题。

**MCP：让 Claude Code 连接内部工具。**

比如内部文档、工单系统、指标平台、发布平台、结构化搜索。
Claude Code 本地文件系统看不到这些。
MCP servers 就是把这些内部能力变成 Claude 可以调用的工具。
所以 MCP 解决的是外部工具接入问题。

**LSP：让 Claude Code 按符号找代码。**

大代码库里，单纯 grep 经常会出问题。
一个 `handle()`、`init()`、`process()`，可能全仓库几千个。
Grep 返回一堆字符串匹配，Claude 还要继续读文件判断哪个是真相关。
LSP 不一样。
它能像 IDE 一样做 go to definition、find references。
也就是按符号关系找，而不是按字符串找。
对于 C、C++、Java、C# 这种大工程，LSP 非常有价值。

**Subagents：把探索和编辑拆开。**

大代码库里，探索会产生大量噪音。
读目录、查引用、看历史、对比模块，这些都很吃上下文。
更稳的做法是让子 Agent 先做只读探索，最后把结论交给主 Agent。
主 Agent 再基于结论编辑代码。
这样主上下文不会被探索过程污染。
这和我们之前讲上下文管理是同一个逻辑：

**探索噪音隔离，关键结论回传。**

![这张图对应文档中关于Plugins、MCP、LSP、Subagents分别解决的问题内容，清晰展示了四类组件各自对应遇到的问题、解决方式，与文档中“探索噪音隔离，关键结论回传”的核心逻辑相关联。图中，Plugins对应解决“好用配置怎么发给全团队？”的问题，解决方式为打包hooks/skills/MCP、新人统一安装；MCP对应解决“内部系统、本地文件看不到？”的问题，解决方式为连接文档/工单/指标/发布平台；LSP对应解决“同名函数太多grep分不清？”的问题，解决方式为go to definition、find references、按符号关系跳转；Subagents对应解决“探索过程太吵污染主上下文？”的问题，解决方式为子Agent只读探索、主Agent基于结论编辑，还补充了纯grep会返回数千字符串匹配，升级后到LSP找到真正符号引用的内容。](images/AblJbnxUSoSzjtxOvWIcZ94wn6d.webp)

> 出处：`llm-master/docs/llm/claude/claude_code_large_codebase.md`

## 6. 这道面试题该怎么答

> 被问 **1** 次｜来源：llm-master｜答案 815 字

现在把前面内容压成面试回答。
面试官问：

**"你了解 Claude Code 的上下文窗口和 Auto-Compact 吗？它是怎么做上下文管理的？"**

你可以这样回答：
"上下文窗口本质上是模型一次推理能看到的 token 空间，不是长期记忆。Claude Code 作为编程 Agent，比普通聊天更容易消耗上下文，因为它不仅有用户消息和模型回复，还会持续累积工具定义、文件读取内容、命令输出、测试日志、diff、错误重试和中间决策。
真正把窗口撑爆的，往往不是用户说了多少，而是工具调用轨迹太重。
常见方案比如滑动窗口、摘要、RAG、长期记忆和子 Agent 都有价值，但单独用都不够。滑动窗口容易丢任务背景，普通摘要容易丢约束，RAG 更适合找知识，不适合保存执行轨迹，长期记忆适合稳定规则，不适合当前任务状态，子 Agent 能隔离探索噪音，但主 Agent 仍然需要拿到可执行结论。

所以 Claude Code 更像是分层做上下文治理。前面先通过 Glob、Grep、Read 精准取上下文，减少无关文件；
再对工具结果做裁剪，避免日志淹没任务；
复杂探索交给子 Agent，用独立窗口跑，主 Agent 只接收摘要；
稳定规则放到 CLAUDE.md 和 memory；最后当上下文接近上限时，由 Auto-Compact 把旧对话和工具轨迹压成结构化任务状态。

Auto-Compact 不是简单总结聊天记录，而是保留用户目标、约束、关键决策、已修改文件、当前进度、未完成事项和风险，把重复日志、无关搜索、已被结论覆盖的中间过程丢掉。

压缩后，系统提示词、根 CLAUDE.md、memory 等稳定规则会重新进入上下文，compact 摘要作为当前任务状态，后续文件和规则再按需加载，所以 Agent 能继续执行。核心思想是：保留状态，丢弃噪音。"
这个回答已经够用了。
如果想再加分，可以补一句：

**Claude Code 的上下文管理不是为了让模型看见更多，而是为了让模型在每一步都看见更有价值的信息。**

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 7. 三件套怎么组合

> 被问 **1** 次｜来源：llm-master｜答案 798 字

这三件套不要混着讲。
混着讲，面试官会觉得你只是在罗列工具。
要按链路讲。
![这张图展示了AI编程三件套的运作流程，核心是让每一步都留下可交接的工件。流程起点为“一句需求 会员续费”，经“OpenSpec（把意图变成规格，产出含边界、规则、验收的需求工件）”后，分为两条分支：一条是“Superpowers（把规格变成可验证执行）”，产出计划、失败测试、任务包的执行工件，最终输出“按工件收敛实现的代码改动”；另一条是“gstack”，将结果转化为含Review、QA、Ship记录的交付证据，最终实现“能解释、能回归的稳定上线”。此外还标注了相关规则：跳过工件时Agent只能从一句话直接猜实现，失败样本回写规格时不能保留聊天记忆，补充了流程的运作细节。](images/ZtRybH4Hloq5w8xBQmZcxIFon4e.webp)
完整链路可以这样理解：

**第一步，OpenSpec 把需求变成规格。**

先问清楚要做什么，边界是什么，验收标准是什么。
输出是 proposal、design、tasks、spec delta。

**第二步，Superpowers 按规格执行开发。**

先确认设计，再按任务拆分，尽量用 TDD，把复杂任务交给子 Agent 分段完成，最后做自检和 Review。

**第三步，gstack 做交付前后的闭环。**

用产品和工程视角压测计划，用 Review 找隐藏风险，用 Browser QA 跑真实流程，用 Ship 做发布检查，用 Retro 沉淀经验。
这就是三者的组合关系：

| 工具 | 解决的问题 | 核心产物 | 主要阶段 |
|-|-|-|-|
| OpenSpec | 需求模糊、上下文不持久 | spec、proposal、design、tasks | 开发前 |
| Superpowers | Agent 急着写、流程不稳定 | 设计确认、TDD、任务执行、Review | 开发中 |
| gstack | Review、QA、发布和复盘容易缺失 | plan review、browser QA、ship checklist、retro | 交付前后 |

所以不要说“OpenSpec、Superpowers、gstack 都是 AI 开发工具”。
这太泛了。
应该说：

**OpenSpec 是规格层，Superpowers 是执行纪律层，gstack 是交付闭环层。**

这句话很适合面试。

> 出处：[`llm-master/docs/interview/llm/ai_enhanced_development_openspec_superpowers_gstack.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-004-AI-增强开发和-Vibe-Coding-的区别是什么.md)

## 8. 跑分很猛，但先看清它测的是什么

> 被问 **1** 次｜来源：llm-master｜答案 783 字

这次最炸眼的是 Agent 基准。

| 基准 | V4-Flash-0731 | V4-Flash-Preview | V4-Pro-Preview |
|-|-|-|-|
| Terminal Bench 2.1 | 82.7 | 61.8 | 72.1 |
| NL2Repo | 54.2 | 39.4 | 38.5 |
| Cybergym | 76.7 | 38.7 | 52.7 |
| DeepSWE | 54.4 | 7.3 | 12.8 |
| Toolathlon-Verified | 70.3 | 49.7 | 55.9 |
| DSBench-FullStack | 68.7 | 37.0 | 41.8 |

官方原话是，新版在 Agent 能力上显著增强，跑分大幅超过 V4-Pro-Preview。[更新日志](https://api-docs.deepseek.com/zh-cn/updates) 也给出了完整数字。
![图片展示的是DeepSeek API文档中更新日志页面。页面左侧为导航栏，右侧上方显示“更新日志”标题，下方详细记录了2026年7月31日的DeepSeek-V4-Flash更新内容，包括Agent能力大幅增强、基准测试远超V4-Pro-Preview等多方面提升，还列出了各测试项的数值。页面右上角有语言选择按钮，显示当前为中文（中国）。该图片与文档中介绍DeepSeek API更新日志的内容相关，直观呈现了具体更新信息。](images/UXB6bMvBgo6xKCxWOYecvtz1nKb.webp)
**这个提升值得重视，但别把它翻译成“Flash 已经全面超过 Pro，更超过所有顶级模型”。**

原因很简单：这些是官方评测，公开 Code Agent 基准使用的是即将发布的 DeepSeek Harness minimal mode，并且开到 `max` effort、`top_p=0.95`、`temperature=1.0`。它能说明模型在这套 Agent 设定下变强了，不能替代你的仓库、工具链、测试和验收。

另外，DSBench-FullStack 和 DSBench-Hard 是 DeepSeek 的内部测试集。拿来观察方向可以，不能和公开基准混在一起当成一个绝对排名。

真正该验证的是：它会不会读错你的代码、工具调用是否稳定、改完能否自己跑测试、失败后会不会带着证据继续找，而不是只看它能不能一次写出一段漂亮代码。

> 出处：`llm-master/docs/llm/news/deepseek-v4-flash-official.md`

## 9. Agent + CLI，为什么是绝配

> 被问 **1** 次｜来源：llm-master｜答案 770 字

很多文章会说“CLI 快、轻量、极客”。太浅了。**Agent 选择 CLI，不是因为终端酷，而是 CLI 天然提供了一套可执行、可观察、可组合的反馈系统。**
你让 Claude Code 修一个登录 Bug，它不是吐一段代码就完事，而是可以顺着仓库继续干：用搜索命令定位调用链，读取文件，修改代码，跑单测，看报错，再读 diff，直到证据说明任务完成。
这里最值钱的不是某一条命令，而是 CLI 把整个软件工具链压成了统一结构：

- **输入是文本或文件**：需求、路径、参数都能明确传入；
- **动作是命令**：Git、编译器、测试框架、数据库和云平台都能被调用；
- **反馈是证据**：标准输出、错误输出、退出码、测试报告和 diff 都能回到上下文；
- **组合靠管道和脚本**：一次成功的交互，很容易固化成可重复执行的流程；
- **边界由操作系统兜底**：工作目录、文件权限、网络策略、容器和沙箱能限制 Agent 的爆炸半径。

这就形成了一个完整闭环。
![图片展示了Agent的循环工作流程。画面中，一个机器人代表AI Agent，其大脑（想）与CLI双手（做）相连，CLI连接终端、Git、测试、文件等组件。屏幕显示证据反馈，有对错标识及代码修改内容。画面还标注了“看”“做”“想”“再想”，体现了Agent通过CLI与多种工具交互，接收证据反馈，进行思考与再思考，不断循环工作。此图与上下文紧密相关，直观呈现了Agent工作原理。](images/PiT8baj2eoGSaJxKA87chacXndB.webp)
这张图回答的是：Agent 为什么不能只有“大脑”。CLI 把文件系统和现成工具链接成它的“双手”，stdout、stderr、退出码和 diff 又变成“眼睛”；验证失败不是一句模糊的“不对”，而是下一轮推理能直接消费的证据。

更狠的一点是，CLI 还是**可递归的**。Agent 不只会调用 CLI，它自己也能变成 CLI 的一环：

```Bash

cat build-error.txt | claude -p "定位根因并给出修复建议"
git diff | codex exec "检查这次修改是否引入并发问题"

```

交互工具因此变成了脚本组件，可以进 CI、定时任务和无人值守流程。网页聊天框很难自然做到这一点。

> 出处：[`llm-master/docs/llm/claude/agent_cli.md`](../09-AI编程与CodingAgent/知识点/8-Claude Code源码实证/09-8-031-CLI-的前世今生：它从来不只是“黑框里敲字”.md)

## 10. 为什么 Agent 跑起来分分钟爆窗口

> 被问 **1** 次｜来源：llm-master｜答案 766 字

普通聊天为什么不容易爆？
因为普通聊天主要就是用户问题和模型回答。
你问一句，模型答一句。内容再多，也通常是线性增长。
但 Agent 不一样。
Agent 每一轮都可能调用工具，而工具结果也会进入上下文。
Claude Code 这种编程 Agent，一次任务里可能会做这些事：

- 读 `package.json`
- 搜索路由入口
- 读取组件文件
- 执行测试命令
- 拿到几百行报错日志
- 修改文件
- 再跑测试
- 再读相关依赖
- 再对比 diff
- 再生成下一步计划

这不是聊天，这是**带执行轨迹的工作流**。
![这张图解释了编程Agent（以Claude Code为例）分分钟爆窗口的原因，即循环不断输出工具信息。图中展示了Agent Loop的工作逻辑：用户输入指令“帮我修复登录失败”后，Agent Loop会执行一系列操作，包括搜索、读取文件内容、获取测试日志、查看diff结果、处理错误重试等，每一步产生的信息都会被送往右侧窗口，窗口的各层级区域分别对应重试噪音、历史轨迹、日志报错、文件内容、工具定义、系统提示词等内容，直观呈现了Agent的执行轨迹会持续占用窗口空间，导致窗口被快速占满。](images/LAribF7HWoXL0fxA2V9cBISgnDb.webp)
一个最典型的场景是修 bug。
你只说了一句话："帮我修一下登录失败的问题。"
但 Claude Code 可能要跑很多步：

1. 搜 `login`
2. 读登录页
3. 读 API 封装
4. 读鉴权中间件
5. 跑测试
6. 看到报错
7. 再读环境变量配置
8. 改代码
9. 再跑测试
10. 再看新报错

每一步都会产生上下文。
尤其是三类内容，特别吃 token：

**第一类，大文件内容。**

读一个几百行文件，很容易就是几千 token。

**第二类，命令输出。**

测试日志、构建日志、堆栈报错，一长就是几百行。

**第三类，中间推理轨迹。**

模型每一步的解释、计划、工具调用参数、工具返回结果，都会累计。
所以面试时要说清楚：**Agent 爆上下文，不是因为用户说得多，而是因为工具调用轨迹太重。**
这句话很关键。

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 11. 四层能力放在一起，到底怎么选

> 被问 **1** 次｜来源：llm-master｜答案 758 字

现在回到最容易混淆的问题：一条新要求来了，应该写到哪里？
![图片是一张流程图，解答“一条新要求，应该放在哪一层？”的问题。从“开始判断层”出发，依据触发方式和上下文边界逐层判断，不按功能名称拍脑袋。若每个会话都要知道，指向CLAUDE.md常驻规则；若命中事件必须执行，指向Hooks事件控制；若只在特定任务需要方法，指向Skills按需方法；若需要独立角色或上下文，指向Subagents隔离执行。该图与上下文紧密相关，帮助理解新要求的归属层。](images/Hdg5bICJ1os4VexVLuTcHQPlnee.webp)
这张图回答的是：如何根据“是否每次都要知道、是否必须自动发生、是否需要专项推理、是否需要隔离上下文”逐层判断。它不是让你四选一，而是帮你找到一条要求最主要的归属层。
可以记住四个问题：

| 判断问题 | 应该放哪里 | 典型例子 |
|-|-|-|
| Claude 是否每次都应该知道？ | `CLAUDE.md` | 技术栈、目录、构建命令、禁区 |
| 是否命中事件就必须执行？ | Hooks | 格式化、阻止危险命令、记录审计 |
| 是否只在某类任务中需要一套方法？ | Skills | 发布、评审、排障、数据分析 |
| 是否需要独立上下文或独立角色？ | Subagents | 大范围探索、安全复核、并行测试 |

还是支付模块的例子：

1. `CLAUDE.md` 写清金额单位、项目命令和数据库禁区；
2. Hook 在文件修改后跑静态检查，在危险操作前做拦截；
3. Skill 保存支付评审方法、风险规则和验证脚本；
4. Subagents 分别检查安全、测试和性能，主 Agent 汇总证据。

你会发现，四层能力不是互相竞争，而是分别控制 Agent 的四个位置：

**上下文里放什么，生命周期中卡什么，任务需要时加载什么，复杂工作交给谁。**

> 出处：`llm-master/docs/llm/claude/claude_code_extensions_evolution.md`

## 12. 一个 Skill 长什么样

> 被问 **1** 次｜来源：llm-master｜答案 728 字

项目级 Skill 放在：

```Plaintext

.claude/skills/release-check/
├── SKILL.md
├── checklist.md
└── scripts/
    └── verify.sh

```

其中 `SKILL.md` 是入口：

```Markdown

---

name: release-check
description: Check whether the current changes are ready for release. Use for release preparation, pre-deployment review, or rollback planning.
disable-model-invocation: true

---

## Release check

1. Read `checklist.md`.
2. Inspect the current git diff.
3. Run `scripts/verify.sh`.
4. Report blockers, risks, and rollback steps.

Do not deploy. Only produce a release-readiness report.

```

这里有几个关键点：

- `description` 不是写给人看的广告，而是告诉 Claude **什么时候该加载它**；
- `disable-model-invocation: true` 表示只能由用户主动调用；
- 大段参考资料放到单独文件，`SKILL.md` 只做入口和导航；
- 脚本负责确定性检查，Claude 负责结合现场解释结果。

调用时输入：

```Plaintext

/release-check

```

个人通用 Skill 可以放在 `~/.claude/skills/`，项目共享 Skill 放在 `.claude/skills/`。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 13. Plan Mode 为什么不能靠“删掉写入工具”实现

> 被问 **1** 次｜来源：llm-master｜答案 692 字

Claude Code 的 Plan Mode，录友应该不陌生。
进入 Plan Mode 之后，Claude Code 会先读代码、分析问题、给计划，不直接改文件。
很多人如果自己设计这个功能，第一反应大概是：
计划模式只保留只读工具。
编辑工具、写文件工具、执行危险命令的工具都先移除。
听起来很安全。
但这会破坏缓存。
因为工具定义是前缀的一部分。
你一进入 Plan Mode，就把工具集合换了。
退出 Plan Mode，又换回来。
每次模式切换都在动前缀。
这就很亏。
![这张图围绕Plan Mode的实现逻辑展开，核心说明不应通过删除工具的方式切换Plan Mode。图中左侧的方案是删写入工具，会出现前缀变化，普通模式工具集对应读/写/命令/搜索的工具组合，切换为计划模式工具集时仅保留只读工具且schema改变，进入或退出模式都要重建工具前缀；右侧为合理方案，是保留完整工具集的状态追加，工具定义保持完整，仅在末尾追加模式状态，当前处于只规划不编辑文件的状态，该方案能保证前缀稳定，核心是不破坏工具定义的前缀，对应了文字中Claude Code保留完整工具集、将进出计划模式设计为工具的设计思路。](images/ZIjAbgFtvoAc0qxk7xPcB844nVe.webp)
Claude Code 的设计更有意思。
它不是通过“换工具集合”来表达 Plan Mode。
而是始终保留完整工具集。
同时把 EnterPlanMode 和 ExitPlanMode 也设计成工具。
当用户进入 Plan Mode 时，系统在消息末尾追加说明：
当前处于计划模式，要探索代码库，不要编辑文件，计划完成后调用退出计划模式。
注意重点：
工具定义没变。
变化发生在对话末尾。
所以缓存前缀还能命中。
这就是工程产品和普通 demo 的差别。
普通 demo 可能只关心“功能能不能实现”。
Claude Code 这种产品还要关心：

**这个功能会不会让每一次模式切换都变贵、变慢？**

更妙的是，因为 EnterPlanMode 本身也是工具，模型在遇到复杂任务时，还可以自己判断进入计划模式。
功能更灵活。
缓存也没被破坏。

> 出处：`llm-master/docs/llm/claude/claude_prompt_cache.md`

## 14. 团队落地：为什么需要一个 Agent 管理人

> 被问 **1** 次｜来源：llm-master｜答案 654 字

技术配置只是第一步。
大团队里，Claude Code 真正难的是组织落地。
如果每个工程师都自己配一套：

- 自己写 CLAUDE.md
- 自己写 hooks
- 自己配 MCP
- 自己总结使用技巧

那很快就会变成各玩各的。
好经验留在个人电脑里。
踩过的坑没人沉淀。
新人进来还要重新摸索。
Anthropic 文章里提到一个角色：agent manager。
你可以理解成：

**负责维护 AI 编程工程体系的人。**

这个人不一定是专职。
小团队里，一个 DRI 就够。
但他要负责：

- 统一 CLAUDE.md 层级规范
- 管理 hooks 和权限策略
- 维护团队可用 Skills
- 选择和分发 Plugins
- 管理 MCP 接入边界
- 推动代码审查和安全流程
- 定期清理过期规则

大公司里，这个角色可能在 DevEx、开发效率、基础架构团队下面。
因为它本质上是开发者工具的一部分。
不是某个开发者的个人爱好。
![这张图是关于AI编程中团队落地工作的流程框架，核心围绕“团队落地：把个人经验沉淀成可复用工程资产”展开，清晰呈现了围绕Agent Manager的完整落地路径：从个人试用后先跑通经验，再对根CLAUDE.md做结构与命令专区的设置，接着完善子目录规则与预设；同时将经验沉淀为重复流程的Skills，经Hooks自动验证后，由Plugin团队分发，Agent Manager负责维护、清理与更新相关内容，最终形成团队新人第一天就能使用的复用能力，还对比展示了各自为战的错误路径——个人配置散落、经验留存在本机、新人需重新摸索，点明落地的最终目标并非个人使用，而是团队形成持续更新的项目资产。](images/D73ybT503oea1BxJFQTcZ4Pwn1b.webp)
这里我觉得 Anthropic 说得很现实：

**自下而上的使用会带来热情，但没有集中维护，知识会停留在小圈子里。**

这句话非常适合国内团队。
很多公司现在都是几个工程师先偷偷用。
用得好的那个人效率很高。
但团队并没有真正吃到红利。
因为方法没有标准化，也没有沉淀成项目资产。

> 出处：`llm-master/docs/llm/claude/claude_code_large_codebase.md`

## 15. CLAUDE.md 到底是什么

> 被问 **1** 次｜来源：llm-master｜答案 649 字

`CLAUDE.md` 是一个普通的 Markdown 文件。
Claude Code 会自动读取它，把里面的内容作为项目上下文的一部分。
注意几个关键词：

**第一，它是普通 Markdown。**

不是配置文件，不是 JSON，不是 YAML，不需要写复杂语法。
你就按正常文档写：

```Markdown

# 项目说明

- 使用 pnpm 管理依赖
- 开发命令：pnpm dev
- 构建命令：pnpm build
- 不要直接修改数据库 schema

```

**第二，它是给 Claude Code 看的。**

README 主要给人看，`CLAUDE.md` 主要给 AI 编程 Agent 看。
所以它不用写项目愿景、业务背景长文、团队文化。
它要写的是能直接影响 Claude Code 行动的信息。

**第三，它会进入上下文。**

这点很重要。
`CLAUDE.md` 不是在外面摆着好看的文档。
Claude Code 读到它之后，里面的规则会参与后续推理。
所以它能让 Claude Code 更稳定，但也会占上下文窗口。
这就决定了一个原则：

**CLAUDE.md 要短、准、可执行。**

不是越长越好。
![这张图围绕“项目规则为什么不能只靠聊天记住”展开，清晰呈现了两种规则处理路径的差异。上方红色路径代表仅在聊天中留存的项目规则，会引发上下文不断膨胀，后续出现规则被噪音淹没、压缩时原话丢失的问题，最终导致行动漂移；下方蓝色路径则代表将规则写入CLAUDE.md的方式，这类规则每次启动自动加载，压缩后仍可恢复，能始终参与推理，最终让行动受到约束，直观展现了依靠CLAUDE.md留存规则的价值，也呼应了前文关于CLAUDE.md特性的说明。](images/Woc5bisEpox8IPx0wEkcEQFznog.webp)

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 16. Auto-Compact 什么时候触发

> 被问 **1** 次｜来源：llm-master｜答案 638 字

Auto-Compact 的触发逻辑，可以用一句话理解：

**不是等窗口彻底满了才压，而是在接近上限、还留有摘要空间时提前压。**

为什么要提前？
因为压缩本身也需要 token。
如果等上下文真的 100% 塞满，再让模型生成摘要，就可能已经没有足够空间完成压缩。
所以成熟系统都会预留一段空间给压缩流程。
Claude Code 里你也可以通过 `/context` 看当前上下文使用情况，通过 `/compact` 手动压缩，通过 `/clear` 清空当前对话历史。
这三个命令的语义不一样：

| 命令 | 作用 | 适合场景 |
|-|-|-|
| `/context` | 查看上下文占用 | 想知道 token 花在哪 |
| `/compact` | 摘要当前会话并继续 | 当前任务没做完，还要接着干 |
| `/clear` | 清空聊天历史 | 已切换任务，不需要旧上下文 |

![这张图是Auto-Compact的触发机制示意图，核心内容为：当已使用的上下文水位上升进入预警区时，系统会启动压缩旁路，生成任务状态快照。此阶段不会等占用达到硬上限再进行压缩，因为压缩本身需要窗口空间。压缩过程中会释放空间、缩短旧轨迹，同时允许工具输出继续，进而生成新的上下文摘要并承接后续输入，该机制本质是上下文预算管理，而非异常恢复机制，和前文介绍的`/context`、`/compact`、`/clear`三个命令的作用形成对应补充。](images/E0GUbtzVhor1J1xvwBJcEAHxn56.webp)
面试时这里可以加一句：

**Auto-Compact 不是异常恢复机制，而是上下文预算管理机制。**

这句话比"满了就总结"高级很多。

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 17. 策略五：评估——哪些任务让 AI 做更贵

> 被问 **1** 次｜来源：llm-master｜答案 632 字

**不是所有任务都适合让 AI 做。**

有些任务你自己写 10 分钟搞定，让 AI 写要花 20 分钟来回改 Prompt + 审查代码，Token 费用还不少。这种情况下，直接自己写才是最优解。
适合让 AI 做的：

- 重复性高、模式固定的代码（CRUD、样板代码）
- 你知道要什么但手写太慢的代码
- 需要快速探索多种方案的场景
- 不熟悉的语言或框架的入门代码

不适合让 AI 做的：

- 改一行配置就能解决的小修改
- 你已经非常熟悉的代码区域，手写比解释更快
- 需要深度理解业务上下文的决策型代码
- 已经有精确模板、复制粘贴比生成更快的情况

举个日常开发的例子：线上报了一个 NullPointerException，你翻日志定位到是 `OrderService.java` 第 127 行，`user.getAddress()` 没做空判断。你加一行 `if (user.getAddress() != null)` 10 秒搞定。
但如果你交给 AI？
很多录友是这样的，具体哪里报错也不看，上来就粘贴报错信息给AI，让AI去修复。
等AI读报错信息，再去读文件，又要分析上下文，再生成修复代码，AI还有自己的一套校验机制。

这一套流程下来，至少10k token就花出去了。 文件如果大一点，就是几十k token
然后你还得审查它是不是改对了地方、有没有多改别的。
前后 3 分钟，Token 消耗可能几万。**10 秒的手工活，变成了 3 分钟的 AI 交互**，还更贵。

这就是"让 AI 做更贵"的典型场景：**你已经知道问题在哪、怎么改，这时候直接改就是最优解。**

> 出处：[`llm-master/docs/interview/llm/vibe_coding_interview.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-001-AI-越来越强-你的优势到底是什么.md)

## 18. 为什么非得这么折腾？单个 context 扛不动

> 被问 **1** 次｜来源：llm-master｜答案 626 字

因为长任务里，一个 Claude 单挑全部时，老三样毛病会准时冒出来（这几个我们在 Agent 的失败模式 里专门拆过）：
![该图片对应文档中Claude模型处理长任务的相关内容，核心对比了单个Agent处理任务与拆分多个子Agent处理任务的差异。左侧标注“单个context扛不动”，呈现单个Claude在单个上下文窗口处理任务时会遇到的偷懒、自夸、跑偏三类问题；右侧则展示“拆成一队互相隔离的子Agent”的解决方案，将工作流拆分为由Claude负责编排的工作流编排，以及分别使用干净上下文窗口的子Agent、独立的验证Agent，以此解决单个Agent处理长任务时的三类问题，明确体现拆分Agent可规避原有缺陷的核心逻辑。](images/Q9GybrXEzo0F57xiPFjcU09NnUf.webp)

- **偷懒（agentic laziness）**：审 50 个文件审到 35 个就说「干完了」——不是模型坏了，是上下文塞满了，它把「差不多」当成了「做完」；
- **自夸（self-preferential bias）**：让 Claude 验自己的活，它会偏向维护自己之前的结论，跟「让学生给自己的卷子打分」一个道理；
- **跑偏（goal drift）**：对话拉长，反复压缩摘要，把边界要求、约束条件一点点丢掉，最后解的已经不是原来那个问题了。

动态工作流的解法是**结构性**的——与其让一个 Claude 扛全部，不如开一堆互相隔离、各自上下文干净、只盯一件事的子 Agent：

- 隔离 → 没有哪个 Agent 握着整个任务，**偷懒无处藏**；
- 独立的验证 Agent → 验活的和干活的不是同一个，**自夸自然消失**；
- 每个窗口都短 → **跑偏被摁住**。

> 出处：`llm-master/docs/llm/claude/dynamic_workflows.md`

## 19. 和 Claude 那条线怎么看，谁该现在试

> 被问 **1** 次｜来源：llm-master｜答案 624 字

熟悉的录友应该看出来了——**“Skill”和“Computer Use”这两个词，不是 OpenAI 先喊的。**
Anthropic 那边 Claude Skills 早就有 Skill 的概念，Computer Use 也做了挺久。两家其实在同一个方向上较劲：**让 Agent 不只是聊天和写代码，而是能真的去操作软件、把活干完。**
Record & Replay 的差异化，在于它把“**怎么教 Agent 一个新技能**”这件事，从“写 Skill 文档 / 配工具”简化成了“**录一遍**”。这一步降门槛降得挺狠。
那到底谁该现在上手？卡哥的判断：

| 你的情况 | 建议 |
|-|-|
| 用 Mac、有大量固定重复的桌面/网页流程（报销、填表、拉报表） | 值得现在就录一个试试，正好是它的主场 |
| 流程分支多、异常多、出错代价高（碰钱、碰生产数据） | 先用低风险的活儿试水，别一上来就让它跑关键流程 |
| 在欧洲/英国/瑞士，或者主力是 Windows/Linux | 暂时还轮不到你，等后续放开 |
| 本来就在用 Claude 的 Skills / Computer Use | 拿同一个流程两边各跑一遍，看谁在你的活上更稳 |

跟选模型一个道理，Claude Opus 4.8 那篇我们聊过：**别追新，看哪个在你手头的活上真能干成。**

> 出处：`llm-master/docs/llm/news/codex-record-replay.md`

## 20. 大项目怎么拆 CLAUDE.md

> 被问 **1** 次｜来源：llm-master｜答案 615 字

小项目一个根 `CLAUDE.md` 就够了。
大项目一定要拆。
尤其是 monorepo。
比如一个项目有：

- Web 前端
- Node 后端
- 移动端
- 文档站
- 基础组件库

如果你把所有规则都写进根 `CLAUDE.md`，最后一定变成十几屏。
Claude Code 每次做一个很小的任务，都要背着一堆无关规则。
更好的结构是：

```Plaintext

repo/
  CLAUDE.md
  apps/web/CLAUDE.md
  apps/admin/CLAUDE.md
  packages/ui/CLAUDE.md
  docs/CLAUDE.md

```

根文件写全局规则：

- 包管理器
- Git 流程
- 安全要求
- 全局禁止事项
- 通用验证方式

模块文件写模块规则：

- 当前模块目录职责
- 本模块启动命令
- 本模块测试命令
- 本模块常见坑

这样 Claude Code 在处理具体模块时，拿到的是更相关的上下文。
这和我们前面讲 Agent 上下文管理是同一个逻辑：

**不是让模型看见更多，而是让它看见更有价值的信息。**

![图片展示了大项目拆分CLAUDE.md，减少无关上下文占用的流程。从一个巨大根CLAUDE.md出发，可选择集中式（问题）或模块化（推荐）方式。集中式需全局塞入，模块化只取全局，再取当前模块。最终形成干净上下文，全局规则+前端规则，减少噪音，更易执行。该图与上下文紧密相关，直观呈现了大项目拆分的两种方式及对应操作，强调不是让模型看见更多，而是让它看见更有价值的信息。](images/LE4PbmpL2obikuxcUN9cj1yDn7f.webp)

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 21. 一个 Skill 长什么样

> 被问 **1** 次｜来源：AgentGuide｜答案 610 字

```Plaintext

.claude/skills/deploy-vercel/
├── SKILL.md          ← 核心文件，YAML frontmatter + Markdown body
├── references/       ← 辅助参考文档（API 文档、checklist）
├── templates/        ← 模板文件
└── scripts/          ← 可执行脚本

```

SKILL.md 的 YAML frontmatter 驱动条件激活：

```YAML

---

name: deploy-vercel
description: Deploy a Next.js application to Vercel
platforms: [macos, linux]
requires_toolsets: [terminal, web]
fallback_for_toolsets: [browser]
metadata:
  tags: [deployment, nextjs, vercel]
  category: devops

---

# Deploy to Vercel

## When to use

- User asks to deploy a Next.js app
- User mentions Vercel deployment

## Steps

1. Verify the project has a valid `package.json`
2. Check for existing `vercel.json` config
3. Run `vercel --prod` in the project root

...

```

> 出处：`AgentGuide/docs/04-interview/18-agent-interview-playbooks/agent-skills-procedural-memory-playbook.md`

## 22. CLI 是终局吗

> 被问 **1** 次｜来源：llm-master｜答案 600 字

我的判断很明确：**终端不是终局，CLI 也不会成为所有人的最终界面。**
当 Agent 从一次处理一个任务，变成同时管理十几个长期任务，纯终端很快就不够用了。你需要任务队列、并行状态、权限面板、diff 审核、通知和跨设备接力。OpenAI 后来做 Codex App，本身就在说明：终端适合启动和执行，但不一定适合人监督一支 Agent 队伍。

CLI 也不是所有工具的最佳协议。API 和 MCP 有明确 Schema，通常比解析自然语言日志更稳；Computer Use 则负责那些既没有 API、也没有 CLI 的最后一公里。

但 CLI 不会消失。它会更像 Agent 世界里的“窄腰层”：上面可以是 IDE、桌面 App、网页、手机，下面可以接 Git、测试、数据库、容器和云服务，中间都能通过命令和结构化结果完成交接。
![图片展示了AI编程与CodingAgent的三层分工架构。最底层是工具执行层，有Git、数据库、容器、云服务、向量库等工具。中间层是Agent编排层，有分析中、经营中、测试中、编写中、汇编中等任务。最上层是人类监督层，有任务看板、运行监控、风险预警、成本统计等。图片与上下文关系紧密，直观呈现了未来AI编程中CLI、API、MCP、Computer Use等执行层与人类监督层、Agent编排层的分工协作关系。](images/VUb8bqCAdoykPBxdleUccCkOnkJ.webp)
这张图回答的是：CLI 如果不是最终界面，为什么仍然会长期存在。未来不会由一个入口通吃，而是“人类监督层—Agent 编排层—工具执行层”三层分工；CLI 是执行层最成熟的一条通道，但会和 API、MCP、Computer Use 长期共存。
所以，真正的终局不是 CLI。

**终局是所有软件都长出一套 Agent 能调用、能验证、能审计、也能被安全关住的接口。**

CLI 只是最早准备好的那一个。

> 出处：[`llm-master/docs/llm/claude/agent_cli.md`](../09-AI编程与CodingAgent/知识点/8-Claude Code源码实证/09-8-031-CLI-的前世今生：它从来不只是“黑框里敲字”.md)

## 23. 什么时候该用，什么时候别用

> 被问 **1** 次｜来源：llm-master｜答案 595 字

三件套不是银弹。
所有流程都有成本。
如果你只是改一个按钮文案，或者修一个明显的 CSS 问题，没必要先写一堆 spec。
但如果是下面这些场景，就很适合：

- 支付、订单、会员、权限这类核心业务
- 一次改动跨前端、后端、数据库、任务队列
- 需求边界多，失败场景多
- 新人或 Agent 不熟悉项目上下文
- 需要团队 Review 需求变化，而不只是 Review 代码
- 上线后出错代价很高

![这张流程图围绕AI编程任务中流程强度随风险升级的逻辑展开，核心是“流程强度跟着风险升级，不是所有任务都上三件套”。流程起始于“准备让Agent改代码”，首先判断错误影响半径：若错误仅影响局部样式或小Bug，对应“局部影响”场景，流程为轻流程，只需实现后人工Review；若错误影响跨模块的接口、状态或回归范围，对应“跨模块影响”场景，采用中流程，需完成规格、计划加测试；若错误涉及核心资产，如钱、权限或数据一致性，则进入完整闭环流程，需覆盖规格、TDD、Review、QA、Ship。该图对应文档中关于AI编程适用场景及流程判断标准的内容，直观呈现了风险与流程强度的对应关系。](images/ZhHrblGZRoY0Y3x3KGRcTsMfn5G.webp)
可以用一个判断标准：

**如果错误只影响局部样式，可以轻流程。**
**如果错误会影响钱、权限、数据一致性、用户主流程，就上规格和交付闭环。**

面试最后可以这样收：

**AI 增强开发不是反对 Vibe Coding 的速度，而是给速度加边界。OpenSpec 让需求可审查，Superpowers 让开发有纪律，gstack 让交付有闭环。真正成熟的 AI 编程，不是让 Agent 写得更多，而是让 Agent 在正确约束下写得更可靠。**

这就是 AI 编程时代程序员的新优势。
不是和 AI 比谁敲代码快。
是你能不能把 AI 管成一个靠谱的工程队友。

> 出处：[`llm-master/docs/interview/llm/ai_enhanced_development_openspec_superpowers_gstack.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-004-AI-增强开发和-Vibe-Coding-的区别是什么.md)

## 24. 面试怎么讲这段经历

> 被问 **1** 次｜来源：llm-master｜答案 577 字

如果面试官问：“你怎么用 Vibe Coding？踩过什么坑？”
不要只说：“我用 AI 提高了效率。”
太浅了。
可以这样说：
“我刚开始用 Vibe Coding 时，发现最大的问题不是 AI 写不出来，而是恢复点不足。AI 一次改太多文件，如果没有 Git 小步提交，后面出问题很难回退。所以我现在会按模块拆任务，每个功能一个闭环，先让 AI 出计划，再限制改动范围，改完看 diff、验证、提交。”
再补一句：
“另一个坑是数据和代码边界。小项目很容易把 SQLite、上传文件、配置文件放在项目目录，部署覆盖时可能误伤真实数据。所以我会把代码目录和数据目录隔离，仓库只放配置模板，真实数据库和上传文件单独存储。涉及数据库操作时，先备份，只让 AI 生成脚本，不直接执行生产动作。”
最后说上线：
“本地方案不能直接等价于线上方案。线上路径、运行用户、配置来源、数据库实例都可能不同，所以部署前我会先列出本地和线上环境差异，再让 AI 基于差异生成方案。”
再加一句文档：
“还有一个经验是文档先行。我现在开发新功能前，会先让 AI 生成技术文档，包括流程设计、表结构、接口定义、异常处理。我先审查文档，确认没问题再让 AI 写代码。功能完成后再让 AI 更新文档，记录实际实现。这样切换 AI 工具时，新工具直接读文档就能接手，不用每次都重新理解项目。”
这段回答比”我会用 Cursor”强太多。
因为它体现的是工程判断力。

> 出处：[`llm-master/docs/interview/llm/vibe_coding_backup_engineering.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-012-不会-Git-别让-AI-大规模改代码.md)

## 25. 怎么创建一个 Subagent

> 被问 **1** 次｜来源：llm-master｜答案 552 字

项目级 Subagent 放在 `.claude/agents/`：

```Markdown

---

name: security-reviewer
description: Review code changes for authentication, authorization, injection, secret exposure, and unsafe data handling.
tools: Read, Grep, Glob, Bash
model: inherit
skills:
  - secure-coding

---

You are an independent security reviewer.
Review changes without modifying business code.
For every finding, report:

1. file and location;
2. trigger condition;
3. impact;
4. evidence;
5. recommended fix.

If no issue is found, list what you checked. Do not return only "looks good".

```

使用时可以直接说：

```Plaintext

让 security-reviewer 独立审查这次登录模块改动，只返回带证据的结论。

```

也可以运行 `/agents` 查看和管理。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 26. Loop 到底是什么

> 被问 **1** 次｜来源：llm-master｜答案 549 字

Loop 不是玄学。
也不是让 AI 一直自动跑，跑到天荒地老。
一个最小的 Agent Loop，大概是这样：

**目标 → 计划 → 执行 → 观察 → 验证 → 反馈 → 下一步**

如果验证通过，就停止。
如果验证失败，就把失败信息带回去，重新计划。
如果触碰边界，就暂停，让人决策。
这才叫 loop。
![这张图展示了Agent Loop的最小闭环流程，标题标注其核心是“不是一直跑，而是被证据推进”，并说明可靠Loop需包含输入、动作、观察、验证、反馈和退出点。图中的主流程依次为目标、计划、执行、观察、验证五大环节，各环节配有明确的说明标注，如目标对应“要解决什么”、执行对应“调用工具”。图中还说明了流程的反馈机制，若越界需“问人”，失败要“带证据重来”，通过则“停止”，强调Loop的关键在于让失败证据能回到计划阶段。](images/PazibfT1poQWMbxjThLc5IVon00.webp)
你看，这和普通 prompt 的差别很大。
普通 prompt 更像是：
“我说一句，你答一句。”
Loop 更像是：
“我给你目标、工具、规则和验收标准，你自己推进，但每一步都要留下证据。”
这也是为什么 Claude Code 这类工具和网页聊天框差别很大。
网页聊天框里，你主要是在和模型对话。
Claude Code 里，模型不是只回答你。
它会读文件、搜代码、改文件、跑命令、看报错、继续修。
这些动作串起来，才是 Agent Loop。
所以 Boris 说“不写 prompt，写 loop”，不是说一句提示词都不写了。

而是说：**不要把 AI 编程理解成“我怎么问得更好”，要理解成“我怎么设计一个可执行的闭环”。**

> 出处：`llm-master/docs/llm/claude/claude_code_loop.md`

## 27. 策略一：模型路由——什么活用什么模型

> 被问 **1** 次｜来源：llm-master｜答案 548 字

不是所有代码都需要最强的模型来写。根据任务复杂度路由到不同模型：

| 任务类型 | 推荐模型级别 | 原因 |
|-|-|-|
| 代码补全、简单修改 | 小模型 | 速度快、成本低、够用 |
| 函数实现、Bug 修复 | 中模型 | 平衡成本和质量 |
| 架构设计、复杂重构、代码审查 | 大模型 | 需要深度推理 |
| 代码解释、文档生成 | 小模型 | 不需要强推理 |

**成本差距有多大？** 大模型的输出价格是小模型的近 20 倍。如果一个 70% 的任务能用小模型解决，整体成本能降 60% 以上。
![这张图呈现了AI编程中的模型路由策略，左侧列出不同类型的编程任务，包括代码补全、函数实现/Bug修复、架构设计/复杂重构、文档生成，这些任务将通过中心的“模型路由”分配给对应的模型。其中代码补全、文档生成被指向绿色的小模型，其特点是快、便宜、够用，输出价格为1x；函数实现/Bug修复被指向蓝色的中模型，特点是平衡成本和质量，输出价格约4x；架构设计/复杂重构被指向红色的大模型，特点是强推理、贵，输出价格约20x。图中还标注了“70%任务用小模型，整体成本降60%+”的结论，呼应了上文关于不同模型成本差距的内容。](images/Bqlub3M63oXx7MxkOPCc5INmntb.webp)
当然，模型路由不是让你手动选。Claude Code 内部已经在做这件事——简单补全走轻量模型，复杂推理走主力模型。Claude Code 深度解析 里有讲它的双模型策略。
但面试官想听的不是"工具自动做了"，而是**你理解为什么这么做**。
**面试怎么说**："我们团队做了模型路由策略——简单补全用小模型，复杂任务才用大模型。70% 的日常编码任务其实不需要最强模型，这样整体 Token 成本能降 60% 以上。"

> 出处：[`llm-master/docs/interview/llm/vibe_coding_interview.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-001-AI-越来越强-你的优势到底是什么.md)

## 28. 为什么大代码库不是小项目放大版

> 被问 **1** 次｜来源：llm-master｜答案 540 字

小项目里用 Claude Code，很简单。
你让它修一个 bug，它搜一下文件，读几个组件，改完跑测试。
路径短，文件少，命令也少。
但大代码库不是这样。
一个大代码库里，可能会有这些问题：

- 每个子目录都有不同的构建命令
- 前端、后端、脚本、部署工具混在一个仓库
- 同名函数在不同语言里出现几十次
- 老代码没有统一目录结构
- 微服务分散在多个仓库
- 构建日志一跑就是几千行
- 全量测试根本跑不动
- 某些目录是生成代码，根本不该读

这不是"文件变多了"这么简单。
这是信息密度、历史包袱、团队约定、工具链复杂度一起上来了。
所以大代码库里，Claude Code 最大的问题不是不会写代码。
而是它一开始不知道：

**从哪里看，读哪些文件，用什么命令验证，哪些地方不能碰。**

如果这些都靠 Claude 自己猜，它会浪费大量上下文。
更糟的是，它可能猜错方向。
所以大代码库的第一原则是：

**不要让 Agent 在仓库里盲搜。**

你要给它入口。
![图片展示了大代码库让Agent迷路的问题，即问题不是文件多，而是入口太多。小项目路径短，用户任务如修bug，Agent会搜一下、读文件、跑测试；大代码库多语言、多命令、多服务等，Agent会分叉，不知道从哪看、读哪文件、用什么命令验证。图片还列举了多服务、同名函数、历史包袱等复杂情况，强调大代码库第一原则是不要让Agent盲搜，要给它入口。](images/RZg3bmUqnonNSbxEiGScrsInnsh.webp)

> 出处：`llm-master/docs/llm/claude/claude_code_large_codebase.md`

## 29. 这次最狠的不是跑分，是“每完成一个任务花多少钱”

> 被问 **1** 次｜来源：llm-master｜答案 537 字

看 GPT-5.6 的官方发布页，会发现 Claude 的名字出现得非常勤快。
OpenAI 这次的宣传策略很直接：不只比谁得分高，还比完成同一个任务需要多少时间、多少 Token、多少钱。

在 Agents' Last Exam 这个覆盖55个行业、考察长流程专业工作的评测中，OpenAI 公布的最高配置成绩达到53.6，比 Claude Fable 5 高13.1分。即使只开中档推理，官方估算成本也只有 Fable 5 的四分之一左右。
![这是一张标题为“Agents’ Last Exam”的性能对比折线图，用于展示多款AI模型在不同API成本下的Score（分数）表现。左侧纵轴为Score，范围在30%到50%之间，下方横轴为API cost，单位是美元，范围为0到4000美元，左上角的下拉选项当前选中“Cost”。图中重点呈现：Cost最低的GTP-5.6 Sol、GPT-5.6 Terra等系列模型分数偏高，其中GPT-5.6 Sol的分数接近50%；而高成本的Claude系列模型分数相对较低，Gemini 3.1 Pro Preview的分数仅约31%，和文中提到的“成本与跑分并非对应关系”“需区分发布成绩与标准配置数据”的提醒内容相呼应，清晰展现各AI模型在成本与性能上的表现差异。](images/KMOVbUcojocPI2xYUibcNrzGn9b.webp)
不过这里要提醒录友一句：**发布正文里的最高曲线成绩，和文末完整评测表里的标准配置数字不是同一档，不能混着比。**
完整表格里，标准 Sol 是52.7%，Terra 是50.4%，Luna 是50.3%。配置不同、推理强度不同、成本预算不同，结果都会变。

OpenAI 自己也在脚注里承认，图里的延迟和 API 成本是根据生产行为离线模拟出来的，真实项目可能差很多。
所以这些图能说明趋势，但不能直接拿来算你下个月的账单。

> 出处：`llm-master/docs/llm/news/gpt-5-6.md`

## 30. M3 到底发了什么

> 被问 **1** 次｜来源：llm-master｜答案 531 字

MiniMax M3 不是只发了一个聊天模型。
它同时发了四件事：

- **MiniMax M3 模型**：主打 Coding、Agent、1M 上下文、原生多模态
- **MSA 架构**：MiniMax Sparse Attention，解决长上下文成本问题
- **MiniMax Code**：配套的编程 Agent 产品
- **Token Plan 和 API**：让开发者按订阅或 API 直接用

官方说 M3 是国内第一个同时具备这三类能力的模型：

**第一，前沿 Coding 和 Agent 能力。**

不是只会写函数，而是要能跑长任务、调用工具、持续迭代。

**第二，1M 超长上下文。**

不是 128K、200K，而是直接打到百万 Token。

**第三，原生多模态。**

支持图片、视频输入，也能操作电脑桌面。
这三个能力放在一起，才是 M3 真正想讲的故事。
不是“我某个榜单赢了谁”，而是：

**以后 Agent 不是只读文字，它要能看图、看视频、读长文档、操作软件，还要连续干很久。**

这条路是对的。
但要注意一个细节：官方文末说，技术报告和模型权重会在接下来 10 天内更新和开源。
所以在 2026 年 6 月 1 日发布当天，M3 更准确的状态是：

**API 已开放，权重承诺开放，但还没到“权重已经摆在那儿随便验”的阶段。**

这个区别很重要。

> 出处：`llm-master/docs/llm/news/minimax-m3.md`

## 31. 为什么“改一个小东西”也会让缓存断掉

> 被问 **1** 次｜来源：llm-master｜答案 530 字

Prompt Cache 最反直觉的地方在这里。
很多人觉得：
我只是改了一下系统提示词里的时间。
我只是调整了一下工具顺序。
我只是把某个工具参数更新了一下。
应该没什么大问题吧？
有问题。
因为它会让前缀发生变化。
前缀一变，后面的缓存就接不上。
Anthropic 在原文里提到，他们也踩过类似坑：比如把详细时间戳放进静态系统提示词、工具定义顺序不是确定的、更新工具参数等。
这些变化看着都不大。
但从缓存角度看，都是前缀污染。
![这张图用示意图直观展示了缓存断点的原理，对应文档中提及的“改一个小东西也会让缓存断掉”的内容。图中分为上下两轮对比：上一轮稳定的前缀与后续上下文可承接新增输入；下一轮仅在时间戳这类前缀内容上做了微小改动，就导致后续全部缓存断开，无法复用之前的前缀。该图印证了“变化大小不重要，变化位置才重要”的观点，即Anthropic提到的详细时间戳、工具参数等前缀内容发生变动时，都会导致后续缓存全部失效。](images/TwQvbkdeYoj1jBxWmmjcfSI2n8d.webp)
这就像你在一个大项目里改构建缓存 key。
你可能只改了一行配置。
但缓存系统看到的是：
不一样了。
那就重新构建。
对 Agent 也是一样。
如果系统提示词每轮都带一个实时日期，或者工具定义每轮顺序都不稳定，那缓存命中率就会很难看。
所以做 Agent 不能只问：
这段 Prompt 对模型有没有帮助？
还要问：

**这段内容是不是应该出现在稳定前缀里？**

如果它每轮都变，那就别放前面。
放到消息里。

> 出处：`llm-master/docs/llm/claude/claude_prompt_cache.md`

## 32. 第一阶段：先用 CLAUDE.md，让 Claude 知道怎么干活

> 被问 **1** 次｜来源：llm-master｜答案 525 字

假设你让 Claude Code 修改一个支付接口。
你每次都要重复交代：项目用 pnpm、支付金额统一用分、不能直接改数据库表、改完必须跑测试。

说一遍有用，但只对这次对话有用。任务一长、上下文一压缩，前面的要求就可能被淹没。

`CLAUDE.md` 解决的正是这个问题。它把跨任务都稳定的项目知识放进常驻上下文：

```Markdown

## 项目规则

- 使用 pnpm，不要使用 npm
- 金额统一以分存储，禁止使用浮点数
- 修改支付模块后运行 pnpm test:payment
- 未经确认不要修改数据库 schema

```

Claude Code 每次进入项目都能看到，不需要你重新教育一遍。根目录写全局约束，子目录再补模块规则，模型走到对应目录时加载更具体的上下文。

所以 `CLAUDE.md` 的定位很清楚：**它是 always-on 的项目说明书。**
但它有两个绕不过去的边界。
第一，**看到了，不代表一定做到。**“修改后运行测试”仍然只是一条自然语言指令，最终要靠模型记住、理解并主动执行。

第二，**常驻上下文不是免费仓库。**发布手册、接口文档、排障流程全塞进去，每一轮都要带着一大包暂时用不到的信息，重点反而被稀释。
这就是下一层能力出现的原因：有些事不能只提醒，必须在正确的时间点自动发生。

> 出处：`llm-master/docs/llm/claude/claude_code_extensions_evolution.md`

## 33. 为什么Agent时代，“看得见额度”比“再送一次额度”更重要

> 被问 **1** 次｜来源：llm-master｜答案 520 字

传统聊天模型主要消耗一次请求的输入和输出。
Agent 不一样。它会读仓库、开工具、跑浏览器、压缩上下文、开子 Agent、维护记忆、重试失败工具，再把结果灌回上下文。
真正昂贵的往往不只是最后那一句回答，而是中间那些你看不到的循环。
这也是为什么同样一句“修一下这个 Bug”，有人只掉 2%，有人半天就见底。差别可能来自：

- 仓库和对话上下文是否过长；
- MCP 返回的是精简结果，还是整段日志、网页和 JSON；
- 子 Agent 是否被无节制拉起、是否误跑了高档模型或 Fast；
- 失败工具有没有明确的重试上限和停止条件；
- 你是否让 Agent 在一个已经很长、又塞过图片和浏览器历史的会话里继续硬跑。

Claude 这边承诺会给用户更多可见性和控制权；Tibo 也说正在做应用内用量去向展示，让用户“不用猜”。这两个方向都对。
**额度规则可以复杂，但不能让用户只能靠体感记账。** 至少要能看到：这一轮花在哪里、后台任务花了多少、哪个模型和工具在消耗、异常时怎么申诉和补偿。
OpenAI 此前介绍过 Codex 的限额和 credits 系统，目标本来就是让每次消耗可追溯、可核对。现在这次修复，反过来说明：当 Agent 的后台链路越来越长，账本能不能对得上，已经和模型能力一样重要。

> 出处：`llm-master/docs/llm/news/claude-codex-usage-limits-reset.md`

## 34. 录友现在怎么做：别只盯着“还剩百分之几”

> 被问 **1** 次｜来源：llm-master｜答案 520 字

如果你用 Claude Code：

- 先看本周自己是否真的会碰到上限。不会碰到，就别被 +25% 和 -17% 的标题带着焦虑。
- 每周都接近上限，就把 9 月 14 日后的可用量按当前的约 83% 预估，提前安排长任务和批量改造。
- 不需要时降低 effort，关掉无关工具和连接器。Claude 官方也明确提示，工具和连接器是高 Token 消耗项。

如果你用 Codex：

- 重置到账前后，都用 `/status` 或设置里的用量页记一次；异常消耗时保留任务时间、模型、模式和复现路径。
- 把 MCP 的返回结果收窄。能返回摘要、路径和必要字段，就不要整段日志、完整网页和大 JSON 全塞进上下文。
- 子 Agent 不是越多越好。对小任务限定并发、模型和 Fast 模式；失败重试要有次数上限。
- 长会话、图像输入、电脑操作历史特别多时，及时开新任务或新会话。别把一个“上下文垃圾场”当成永动机。

这一点和前面写的 GPT-5.6发布后，Superpowers已经没必要学了？ 是同一件事：模型和 Harness 变强以后，别再默认往流程里塞更多子 Agent、更多强制复核和更长指令。先看任务是否真的需要；**能力没变强之前，账单已经先变厚了。**

> 出处：`llm-master/docs/llm/news/claude-codex-usage-limits-reset.md`

## 35. Structured Output 在 Agent 中的重要性？如何保证模型输出严格遵循预定格式

> 被问 **1** 次｜来源：agent-interview-hub｜答案 519 字

**💡 思考逻辑：** Structured Output 是 Agent 可靠性的基石，面试官考察你对输出质量保障的理解。
**参考答案：**

Structured Output 的重要性：Agent 的每一步决策都需要被下游系统解析——tool call 需要 JSON、任务计划需要列表、状态更新需要 KV 格式。非结构化输出会导致解析失败 → Agent Loop 中断。保证格式的方法：1）Constrained Decoding——在模型解码时用 Grammar/JSON Schema 约束 token 生成路径，确保输出 100% 符合格式（OpenAI 的 response_format:json_schema 就是这个原理）；2）Prompt Engineering——在 system prompt 中给出格式示例 + 明确说明'必须输出 JSON，不要有其他文字'；3）后处理——输出后用 JSON parser 尝试解析，失败则提取最可能的 JSON 片段（regex 兜底）；4）重试——解析失败时将错误信息反馈给模型重新生成（'你的输出格式不正确，请重新输出 JSON'）；5）类型校验——用 Pydantic/Zod 做 schema validation，不仅验证格式还验证内容（字段类型、值范围）。

> 出处：`agent-interview-hub/通用知识/高频面试新题-2025.md`

## 36. 为什么只写 Prompt 不够了

> 被问 **1** 次｜来源：llm-master｜答案 511 字

先别急着把 prompt 贬得一文不值。
Prompt 当然有用。
你问一个概念，让 AI 解释一下。
你贴一段代码，让 AI 帮你改写。
你让它生成一个 SQL、一个正则、一个接口文档。
这些场景里，prompt 就够了。
因为任务短、边界清楚、结果也容易人工判断。
但 AI 编程不是只做这种小任务。
真实项目里，你让 Claude Code 修一个 bug，往往不是一句话就能完成。
它要先读代码。
要定位调用链。
要判断哪个文件该改，哪个文件不能动。
要修改实现。
要跑测试。
测试失败了，还要回头看日志。
日志里可能暴露了另一个问题。
修完之后，还要确认没有引入新的副作用。
这时候你会发现，**prompt 只是任务的起点，不是任务的完成机制。**
你写一句：
“帮我修一下登录失败的问题。”
这句话只表达了目标。
但它没有说：

- 去哪里找入口
- 哪些文件不能动
- 怎么判断修好了
- 测试失败了怎么办
- 什么时候必须停下来问人
- 什么改动算越界

这些东西如果都靠模型自己猜，就会出现两个问题。
第一，模型会浪费大量上下文摸索。
第二，模型可能看起来很努力，最后却朝错方向越走越远。
很多录友说“AI 写代码不稳定”，根源不是它每一行代码都差。
而是你只给了它一个 prompt，却没有给它一个能稳定工作的闭环。

> 出处：`llm-master/docs/llm/claude/claude_code_loop.md`

## 37. Opus 5、Fable 5、Opus 4.8怎么选

> 被问 **1** 次｜来源：llm-master｜答案 506 字

| 你的任务 | 更适合的模型 | 原因 |
|-|-|-|
| 高频写代码、排查普通 Bug、日常 Agent | Opus 5 | 能力和单任务成本更平衡 |
| 已跑稳的老工作流、需要验证迁移风险 | Opus 4.8 | 行为更熟悉，先做 A/B 验收 |
| 超长链路攻坚、复杂根因分析、失败代价极高 | Fable 5 | 为能力上限付费 |
| 高风险安全相关请求 | 按平台安全策略与回退链路处理 | 不要假定模型会稳定输出 |

上一篇 Fable 5 我把它定义成“攻坚模型”。这个判断现在依然成立。
Opus 5 则更像团队里的主力工程师：价格可控，覆盖面广，愿意多做几轮检查。只要你别把它当成免验收的自动驾驶，它很可能会成为 Claude Code 用户最常用的那个模型。
别再只看“谁比谁高几分”。

**能把成功率、Token、等待时间和人工复核一起算进去，才是会用模型。**

国内录友想用上 Opus 5，具体怎么接、模型名怎么填、封号后怎么办，我单独写了一篇：国内如何丝滑使用Claude Opus 5？Claude Code接入、API调用与封号后替代方案。

> 出处：`llm-master/docs/llm/news/claude-opus-5.md`

## 38. 如何设计 Agent 的 Harness（驾驭层）？状态管理的三要素是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 502 字

**💡 思考逻辑：** Harness 设计是区分'demo 级 Agent'和'生产级 Agent'的关键，面试官考察你的工程化能力。
**参考答案：**

Agent Harness 是 Agent 的'运行时引擎'，负责管理 Agent Loop 的生命周期。核心设计：1）状态管理三要素——a）Conversation State：当前对话的消息历史和中间结果；b）Task State：当前任务的执行进度（已完成的步骤、待执行的步骤、阻塞原因）；c）World State：外部环境的状态快照（工具返回值、数据库状态、时间信息）；2）Loop Control——最大迭代次数限制（防止死循环）、超时机制、Token 预算管理（剩余 token 不够时触发 summarization 或终止）；3）Context Decay 处理——随对话变长，早期信息被逐步压缩（Full → Summary → Key Facts → Forgotten），Harness 负责管理这个衰减过程；4）Checkpoint & Recovery——定期保存状态快照，Agent 异常中断后可从 checkpoint 恢复，不丢失已完成的工作。好的 Harness 是 Agent 稳定运行的关键。

> 出处：`agent-interview-hub/通用知识/高频面试新题-2025.md`

## 39. 为什么说这事不小：一个人录，全团队能用

> 被问 **1** 次｜来源：llm-master｜答案 498 字

如果只是“帮你自己省事”，那还只是个效率工具。
Record & Replay 真正的想象空间在**复用和共享**。
![图片展示了“一个人录一次，全团队能用”的流程。一个录友把流程录一遍，产出一份Skill，Skill可被同事A、B、C使用，还能打包成Plugin，稳定分发给整个团队。图片强调录的不是一次操作，是一份能共享的能力，运营、非程序员也能把重复活变成自动化。该图与上下文紧密相关，直观呈现了Record&Replay技能复用和共享的流程，契合文档中关于技能复用和共享的阐述。](images/H3zobZbFaodcF9xIBAvczCGBn5c.webp)
一个人录一遍，产出的是一份 Skill。这份 Skill 可以共享给团队里的其他人；要更稳定地分发，还能把它打包成一个 Plugin，发给整个部门。
这意味着什么？

**一个老员工脑子里的“流程经验”，第一次可以被原样复制了。**

以前“怎么提一个合规的报销”“怎么发一条符合规范的视频”，靠的是口口相传、靠新人自己摸。现在录一遍，变成一份能跑的 Skill，谁都能用,而且每次都一样。

对天天被重复流程拖住的运营、行政、甚至非程序员录友来说，**这是第一次能把自己手里的重复活儿,直接变成自动化,而不用学写代码。**

> 出处：`llm-master/docs/llm/news/codex-record-replay.md`

## 40. ueryChainTracking：嵌套 Agent 是支持的

> 被问 **1** 次｜来源：zero2Agent｜答案 483 字

```TypeScript

// src/Tool.ts
export type QueryChainTracking =
  chainId: string   // UUID，同一条调用链共享
  depth: number     // 0 = 顶层 Agent，每嵌套一层 +1
}

```

在 `query.ts` 中，每次进入 query 循环时：

```TypeScript

// src/query.ts — 初始化或递增
const queryTracking = toolUseContext.queryTracking
  ?
      chainId: toolUseContext.queryTracking.chainId,
      depth: toolUseContext.queryTracking.depth + 1,  // 嵌套时 +1

  :
      chainId: deps.uuid(),   // 顶层生成新 UUID
      depth: 0,               // 顶层从 0 开始

```

这意味着 **Claude Code 支持 Agent 嵌套调用**：Agent A 调用 Agent B，Agent B 再调用 Agent C，depth 从 0 → 1 → 2 递增。`chainId` 保持不变，用于遥测和调试时追踪整条调用链。

> 出处：[`zero2Agent/learn-claude-code/04-subagent/index.md`](../09-AI编程与CodingAgent/知识点/8-Claude Code源码实证/09-8-029-源码实证：Claude-Code-真实的-AgentTool.md)

## 41. Function Calling 和 ReAct 有什么关系？它们是互斥的还是互补的

> 被问 **1** 次｜来源：agent-interview-hub｜答案 473 字

**💡 思考逻辑：** 很多人混淆这两个概念，面试官用这道题测试你对 Agent 技术栈分层的理解。
**参考答案：**

互补关系，解决不同层次的问题：1）Function Calling——是'能力层'，让 LLM 能够生成结构化的工具调用请求（输出 JSON 格式的函数名和参数），解决的是'如何调用工具'；2）ReAct——是'策略层'，定义 Agent 的决策循环（Thought → Action → Observation），解决的是'何时调用工具、调用哪个工具、如何根据结果继续推理'。它们的关系：ReAct 的 Action 步骤可以通过 Function Calling 来实现。ReAct 决定'下一步要查天气'，Function Calling 负责生成 {name:'get_weather', args:{city:'北京'}} 的调用格式。实际框架中两者总是配合使用：LangChain 的 Agent 用 ReAct 做决策循环，底层用 OpenAI Function Calling 做工具调用。可以类比：ReAct 是'大脑'（做决策），Function Calling 是'手'（执行操作）。

> 出处：`agent-interview-hub/通用知识/高频面试新题-2025.md`

## 42. CLAUDE.md 怎么写

> 被问 **1** 次｜来源：llm-master｜答案 465 字

先从最小版本开始：

```Markdown

## Project instructions

## Commands

- Install: `pnpm install`
- Test: `pnpm test`
- Build: `pnpm build`

## Architecture

- `apps/web/` is the frontend.
- `services/api/` is the API service.
- Shared types live in `packages/types/`.

## Rules

- Use pnpm, never npm.
- Add tests for every bug fix.
- Do not edit generated files under `dist/`.
- Never run database migrations without explicit approval.

```

判断一条内容该不该写进去，问三个问题：

1. 以后还会反复用到吗？
2. 它会改变 Claude 的行动吗？
3. 它是否值得每个会话都占上下文？

三个答案都是“是”，再写。
发布清单、安全审查步骤、几十页 API 文档，不要全塞进来。那是 Skill 的活。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 43. Copilot 如何在不暴露用户隐私的前提下利用企业内部数据增强回答质量

> 被问 **1** 次｜来源：agent-interview-hub｜答案 457 字

**💡 思考逻辑：** 企业数据安全是 Copilot 能否被采购的决定因素，面试官考察你的安全架构设计能力。
**参考答案：**

数据利用与隐私保护的平衡方案：1）Grounding with Microsoft Graph——Copilot 通过 Graph API 只读取当前用户有权限的文档、邮件、会议记录，不跨用户访问；2）Semantic Index——企业文档预处理为 embedding 索引，存储在租户隔离的 Azure Search 中，检索时带上用户权限过滤；3）Zero Data Retention——对话数据不用于模型训练，微软承诺企业客户的 prompt 和 completion 不会被用来改进 OpenAI 模型；4）Content Filtering——Azure Content Safety 在输入和输出两端做敏感信息过滤（PII 检测、信用卡号等）；5）Admin Controls——企业管理员可以配置 Agent 可访问的数据范围、可执行的操作类型、敏感话题的回复策略。关键原则：数据处理在企业安全边界内完成，LLM 只看到已过滤的上下文。

> 出处：`agent-interview-hub/微软/面试题与面经.md`

## 44. 一个自定义 Plugin 长什么样

> 被问 **1** 次｜来源：llm-master｜答案 457 字

最小目录可以是：

```Plaintext

team-toolkit/
├── .claude-plugin/
│   └── plugin.json
├── skills/
│   └── release-check/
│       └── SKILL.md
├── agents/
│   └── security-reviewer.md
├── hooks/
│   └── hooks.json
└── .mcp.json

```

`plugin.json` 描述插件身份：

```JSON

{
  "name": "team-toolkit",
  "description": "Shared release and review workflows for our engineering team",
  "version": "1.0.0"
}

```

本地开发时，可以用 `--plugin-dir` 加载：

```Bash

claude --plugin-dir ./team-toolkit

```

先在一两个项目里把组件跑稳，再发布到团队市场。

**Plugin 解决的是分发，不会自动修复里面写得很差的 Skill、过宽的 Hook 或权限过大的 MCP。**

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 45. 团队里怎么维护 CLAUDE.md

> 被问 **1** 次｜来源：llm-master｜答案 452 字

如果团队已经大量使用 AI 编程，我建议把 `CLAUDE.md` 当成工程资产维护。
不要让它变成某个人电脑里的私货。
团队可以这么做：

**第一，项目根 `CLAUDE.md` 进仓库。**

凡是团队共享规则，都应该进 Git。
比如构建命令、目录职责、代码规范、禁止事项。

**第二，个人偏好放用户级 memory。**

比如你喜欢中文回复、喜欢先看计划、喜欢最终说明简短。
这些不应该污染团队项目文件。

**第三，规则变更要像代码一样审查。**

尤其是禁止事项、测试命令、架构规则。
它们会直接影响 AI 的行动。
写错了，就是把错误流程自动化。

**第四，踩坑之后及时沉淀。**

如果 Claude Code 因为某个项目坑连续犯错，不要只在聊天里骂它。
把坑写进 `CLAUDE.md`。
比如：

```Markdown

- 支付模块的金额单位是分，不是元。

```

这种一句话，可能能避免很多次错误。

**第五，定期删。**

`CLAUDE.md` 不是只加不删。
每隔一段时间看一眼：

- 有没有过期命令
- 有没有已经不存在的目录
- 有没有重复规则
- 有没有临时任务残留

越短越准，越有用。

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 46. 怎么用这一页

> 被问 **1** 次｜来源：llm-master｜答案 450 字

录友们可以按目标岗位挑方向刷，不用一上来全看：

- **大模型应用开发 / LLM 工程岗**：RAG + Agent + Transformer 是地基，先把这三块吃透
- **Agent 开发岗**：重点刷 Agent 智能体篇，再配合字节 Agent 开发四面面经和番茄小说 Agent 应用开发一面感受项目连续深挖的节奏
- **想体现 AI 编程工程能力**：看 AI 编程篇，重点是怎么把 AI 用出工程素养，而不是只会调 API
- **查漏补缺**：每篇结尾都有"面试怎么答"，看完能直接在面试里说出来

下面这些文章之间是**互相引用的知识系列**，遇到链接顺着点进去，能把一个方向连成一张网。

> 出处：`llm-master/docs/interview/llm/README.md`

## 47. MCP 到底是什么

> 被问 **1** 次｜来源：llm-master｜答案 449 字

Claude Code 自带的文件和终端工具，擅长处理当前工作区。
但真实开发还要访问很多外部系统：

- GitHub 或其他代码托管平台；
- Jira、Linear 等工单系统；
- Sentry 和日志平台；
- 数据库、数据仓库；
- 内部文档、发布平台和业务后台；
- 浏览器或设计工具。

MCP，全称 Model Context Protocol，解决的是**AI 应用如何用统一方式发现和调用外部工具与数据**。
你不需要给每个 Agent 单独手写一套集成。
MCP Server 把能力暴露出来，Claude Code 作为 MCP Client 连接并调用。
![这张图直观展示了MCP（Model Context Protocol）的作用，文字标注“外部系统，通过MCP接入”点明核心主题，整体画面呈现出AI相关的场景：带有笑脸的机器人正在操作标有“MCP”的核心转接装置，旁侧的戴眼镜人物手持标注“最小权限”的钥匙，对应上下文里“权限钥匙掌握在人和系统策略手里”的内容。MCP装置还连接着存储代码的箱子、展示内容的电脑、存有数份数据的书架，左侧柜子里还有被锁起来的AI形象，呼应了MCP作为受控转接器，让Claude Code能接入仓库外代码平台、数据库和浏览器的功能，清晰呈现了MCP的作用逻辑。](images/DnLYby7XOoB2VTx36sKcHNJanHm.webp)
这张图讲的是：MCP 像受控转接器，让 Claude Code 够到仓库外的代码平台、数据库和浏览器；权限钥匙仍然应该掌握在人和系统策略手里。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 48. 如何设计跨模型兼容的 Agent 系统？当需要切换底层 LLM 时如何最小化改动

> 被问 **1** 次｜来源：agent-interview-hub｜答案 438 字

**💡 思考逻辑：** 模型迭代太快，面试官考察你设计可扩展系统的能力。
**参考答案：**

跨模型兼容设计：1）抽象层——定义统一的 LLM 接口（generate、function_call、stream），底层适配不同模型 API（OpenAI、Claude、Gemini、文心等）；2）Prompt 模板引擎——同一意图的 prompt 对不同模型可能需要不同措辞，用模板 + 模型适配器模式管理；3）Function Calling 标准化——不同模型的 tool calling 格式不同（OpenAI 用 JSON Schema，Claude 用 XML-like），统一抽象为框架内部格式，适配层做转换；4）能力探测——不同模型能力不同（有的不支持 vision、有的不支持 parallel tool call），系统需要动态感知模型能力，降级处理不支持的特性；5）评测驱动切换——切换模型前跑评测 suite，对比核心指标，确保不退化。关键原则：业务逻辑与模型解耦，模型是可替换的'引擎'，不是系统的'骨架'。

> 出处：`agent-interview-hub/通用知识/高频面试新题-2025.md`

## 49. 规约要维护到什么程度

> 被问 **1** 次｜来源：llm-master｜答案 436 字

不是所有团队都要把规约当成唯一源代码。
现在常见的做法大致有三层。[GitHub Spec Kit 的规约持久化说明](https://github.github.com/spec-kit/concepts/spec-persistence.html)也强调，团队要先约定规约在功能完成后保留多久、需求变化时以哪份工件为准。

| 模式 | 规约怎么用 | 适合场景 | 主要风险 |
|-|-|-|-|
| Spec-first | 开发前写清楚，完成后不强制长期维护 | 一次性功能、小型项目 | 后续变更时规约容易过期 |
| Spec-anchored | 规约长期保留，重要变更持续同步 | 大多数长期维护的业务系统 | 需要团队建立同步纪律 |
| Spec-as-source | 人主要修改规约，代码和其他工件尽量由规约再生成 | 高度自动化、边界清晰的系统 | 工具链和验证能力要求很高 |

很多团队刚开始落地，选择第二种更实际。
别一上来就喊“以后禁止手改代码”。
先做到核心业务规则、接口契约和验收标准不漂移，价值已经很大。

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 50. 面试和工作中怎么讲这个能力

> 被问 **1** 次｜来源：llm-master｜答案 427 字

很多人以为会用 Claude Code，就是会让它写代码。
其实更高级一点，是你能把 AI 编程变成稳定流程。
`CLAUDE.md` 就是一个很好的例子。
面试官如果问你："你怎么让 AI 编程工具更稳定？"
你可以这样答：
"我不会只靠临时 prompt 管项目规则。对于跨任务稳定的信息，比如项目架构、常用命令、测试方式、代码风格、禁止改动范围，我会沉淀到 `CLAUDE.md`。这样 Claude Code 每次进入项目时都能读取这些规则，减少重复解释，也减少上下文压缩后丢约束的问题。

但我不会把 `CLAUDE.md` 写成大杂烩。因为它会进入上下文，太长会稀释注意力。所以我会按全局规则和模块规则拆分，根目录写通用约束，子目录写模块细节；临时任务放 prompt，个人偏好放用户级 memory，团队规则放项目级 `CLAUDE.md`。核心目标不是让模型看到更多，而是让它看到更稳定、更有行动价值的信息。"
这个回答就不只是"我会用工具"。
它说明你理解 AI Coding 背后的工程化问题。

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 51. 全行业涨价，DeepSeek凭什么降

> 被问 **1** 次｜来源：llm-master｜答案 424 字

聊完感受，说说降价背后的事。
2026年国内云厂商基本都在涨：百度4月18日AI算力上调5-30%，腾讯3月11日和5月9日两轮调价，智谱GLM系列三个月涨了三次。
DeepSeek不但不涨，反手一刀砍75%。凭什么？
**国产算力。** V4系列首次实现了对华为昇腾NPU的全面适配。DeepSeek在技术论文里披露，细粒度专家并行方案同时在英伟达GPU和昇腾NPU上完成了验证。
官方API页面有一句话很关键："受限于高端算力，目前V4-Pro的服务吞吐仍有限。预计下半年昇腾950超节点批量上市后，Pro价格会大幅下调。"
**所以这次2.5折更像是预演。** 先用低价验证市场，等昇腾950量产、算力成本真正降下来，这个价位才有望常态化。
这也是DeepSeek和其他厂商的根本区别——**其他厂商的成本结构在恶化（依赖英伟达GPU，芯片紧缺+电力涨价），DeepSeek的成本结构在改善（国产算力替代，成本持续下降）。** 涨价和降价，都是成本结构决定的。

> 出处：`llm-master/docs/llm/news/deepseek-v4-price.md`

## 52. 第二件事：把「每次都要解释一遍的流程」封成 Skill

> 被问 **1** 次｜来源：llm-master｜答案 419 字

CLAUDE.md 解决的是「always-on 的项目规则」，但有些活儿是**特定场景才用**的——比如「发版前怎么写 release notes」「我们团队的 PR 评审清单」「部署到 staging 的固定步骤」。

这些东西塞进 CLAUDE.md，会把它撑爆、还白占上下文。**它们该被封成 Skill。**
Skill 是**按需加载的专项能力**：平时不占上下文，Claude 判断这次任务用得上，才把它调起来，像 `/review-pr`、`/deploy-staging` 这样一键触发。而且 Skill 不是一个 markdown 文件，是一个**文件夹**——可以带脚本、带模板、带参考资料。

Anthropic 内部已经在用**几百个 Skill**，他们总结的实战经验我单独写过一篇 Claude Skills 实战，想认真用 Skill 的录友建议读一下。

**一句话：重复三次以上的流程，就该封成 Skill，让团队共享。**

> 出处：`llm-master/docs/llm/claude/claude_code_efficient_guide.md`

## 53. 怎么配置一个 Hook

> 被问 **1** 次｜来源：llm-master｜答案 415 字

Hooks 通常写在 `.claude/settings.json` 或用户级 `~/.claude/settings.json`。

下面这个例子在 Claude 使用 `Edit` 或 `Write` 后运行格式化命令：

```JSON

{
  "hooks":
    "PostToolUse":

        "matcher": "Edit|Write",
        "hooks":

            "type": "command",
            "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write"

}

```

配置后运行 `/hooks`，确认事件、匹配器和命令是否加载。
真实项目里，建议把复杂逻辑放进独立脚本：

```JSON

{
  "type": "command",
  "command": ".claude/hooks/check-edited-file.sh"
}

```

这样脚本能进 Git、能单独测试，也不用把一长串 shell 塞进 JSON。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 54. 怎么开、怎么存、怎么分享

> 被问 **1** 次｜来源：llm-master｜答案 410 字

- **触发**：直接说「给这个任务做一套工作流」，或者把 effort 调到 `ultracode`，让 Claude 自己判断什么时候该上工作流；
- **盯进度**：`/workflows` 打开一个运行面板，每个阶段、每个子 Agent、每次工具调用和 token 消耗都看得到，还能暂停、跳过卡住的、重试单个 Agent；
- **可恢复**：每次运行有 ID，断了能接着跑，跑过的阶段直接走缓存、只补没干完的——这点和 Managed Agents 的 session 可恢复是一个味道；
- **存下来复用**：在面板里按 `s` 存到 `~/.claude/workflows`。一次漂亮的根因排查，就能沉淀成一套「根因排查工作流」；一次漂亮的迁移，就能沉淀成「迁移工作流」。

分享也简单：把这个 JS 文件丢进 Skill 文件夹发给队友。但记住它是**模板不是死脚本**——会根据具体任务自适应，而不是一行不差地重放。

> 出处：`llm-master/docs/llm/claude/dynamic_workflows.md`

## 55. CLAUDE.md 是什么

> 被问 **1** 次｜来源：llm-master｜答案 405 字

`CLAUDE.md` 是 Claude Code 会自动读取的项目说明文件。
它适合放**稳定、长期、几乎每次任务都用得上的信息**：

- 项目用什么技术栈；
- 构建、测试、格式化命令；
- 核心目录和模块边界；
- 编码规范和命名约定；
- 哪些文件不能改；
- 团队已经踩过、又很容易重踩的坑。

你可以把它理解成给新成员看的“上岗说明书”。
README 面向人，重点是项目是什么、怎么启动。
`CLAUDE.md` 面向 Agent，重点是**接到任务以后应该怎么行动**。
![这张图片呼应了“长期规则该以项目说明书形式写入CLAUDE.md”的内容，核心是展示将命令、架构、禁区这些长期规则整理到项目说明书中，为AI助手（图中标识的卡码大模型）提供稳定的工作起点。画面里，戴眼镜的程序员和拟人化的机器人助手共处办公场景，机器人手持扳手和检查板，周围的便签分别标注了“命令”“架构”“禁区”，中间打开的书本明确写着“项目说明书”，直观呈现了把规则整理成说明供AI参考的逻辑。](images/RI2bbHWeLoWR8PxZ276c9yDHnTZ.webp)
这张图讲的是：长期规则不该靠程序员一遍遍口头提醒。把命令、架构和禁区写成项目说明书，Claude 每次进项目就有稳定起点。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 56. 为什么有 Skill 还需要 Subagent

> 被问 **1** 次｜来源：llm-master｜答案 387 字

Skill 给当前 Agent 加一套方法，但工作仍然发生在**当前上下文**。
安全审查、全仓探索、测试排查这类任务，会读很多文件、产生大量中间输出。
如果全部塞进主会话，主 Agent 的上下文很快变脏。
更麻烦的是，让写代码的 Agent 再审自己的代码，容易产生“我已经改好了，所以应该没问题”的自我认可。

Subagent 的价值是：**另开一个独立上下文，让一个专门角色完成任务，只把结论和证据带回来。**
![图片展示了探索、测试和审查由独立角色完成的场景。画面中有四个机器人，分别手持“探索”“测试”“审查”“只带回结论”字样。左侧机器人在整理书籍，中间机器人在操作设备，右侧机器人在审查文件，最右侧机器人在查看数据图表。背景有书架、文件、植物等元素。上方文字为“大任务，交给独立角色”，强调让独立角色完成任务，只带回结论，与上下文介绍Subagent价值相呼应。](images/LcmObrIrzoBjeCxd0micQiMonsd.webp)
这张图讲的是：探索、测试和审查可以由独立角色分别完成。过程噪音留在各自上下文，主 Agent 只接收有证据的结果。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 57. Skill 解决什么问题

> 被问 **1** 次｜来源：llm-master｜答案 382 字

假设团队有一套发布流程：

1. 检查工作区；
2. 跑测试；
3. 生成变更说明；
4. 检查数据库变更；
5. 给出回滚方案。

这套流程很重要，但你写普通业务代码时不需要它。
如果塞进 `CLAUDE.md`，Claude 每个会话都要背着它。

**Skill 的价值，就是只在相关任务出现时加载专项知识和流程。**

它既可以由你用 `/skill-name` 主动触发，也可以由 Claude 根据 `description` 自动判断。
![图片展示了“重复流程，封装成Skill”的内容。画面中，一位戴眼镜的男孩手持“发布任务”纸条，旁边是一个机器人，机器人打开工具箱，箱内有“发布流程”字样。工具箱旁的书架上摆放着多个工具箱，每个工具箱上都有不同的图标。男孩和机器人对话，机器人说“这次只加载它”。图片与上下文的关系是，通过形象化表达，说明Skill不是把所有资料永久堆在桌面，而是面对发布、评审、排障等具体任务时，只拿当前需要的工具箱。](images/I9oVbPaNmoewE6xLGwacnhjZnMe.webp)
这张图讲的是：Skill 不是把所有资料永久堆在桌面，而是面对发布、评审、排障等具体任务时，只拿当前需要的工具箱。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 58. 正文要写清楚什么

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 370 字

`SKILL.md` 正文不要只写愿望，要写执行路径。

| 信息 | 要回答的问题 |
|-|-|
| 角色定位 | 这个 Skill 让 Agent 扮演什么专业角色 |
| 触发边界 | 什么时候用，什么时候不用 |
| 执行步骤 | 按什么顺序完成任务 |
| 资源引用 | 需要读哪些模板、规范、样例或脚本 |
| 输出格式 | 最终结果应该长什么样 |

不推荐：

```Markdown

请帮用户写出高质量报告。

```

更推荐：

```Markdown

1. 先识别报告类型：调研、复盘、周报、项目总结。
2. 如果用户没有给出目标读者，默认目标读者是业务负责人。
3. 报告必须包含：背景、核心结论、证据、风险、下一步建议。
4. 如果证据不足，先列出需要补充的信息，不要强行下结论。
5. 最终输出使用 Markdown 二级标题组织。

```

---

> 出处：`ai-agents-from-zero/27-Skills技能与AI编程工具实践.md`

## 59. 为什么内核用 Rust

> 被问 **1** 次｜来源：zero2Agent｜答案 364 字

三个工程原因：
**沙箱性能。** 每次模型决定执行命令，都需要经过沙箱策略检查和进程隔离。这是热路径——如果每次检查花 50ms，一个复杂任务可能需要几百次工具调用，延迟累积到秒级。Rust 的零成本抽象让这个检查在微秒级完成。
**安全边界清晰。** Rust 没有 GC、没有运行时反射、没有 eval——攻击面比 Node.js 小一个数量级。当你的代码直接操作操作系统安全原语（Seatbelt profile、namespace）时，实现语言的安全性直接影响整体安全性。
**系统调用集成。** 平台原生沙箱需要调用 macOS 的 sandbox_init 和 Linux 的 clone(CLONE_NEWNS | CLONE_NEWPID)。这些接口在 Rust 中有成熟的 FFI 支持（nix crate），在 Node.js 中要么绕很多弯，要么依赖 C addon。

> 出处：`zero2Agent/learn-codex/01-what-is-codex/index.md`

## 60. 扩展能力比较要看权限域

> 被问 **1** 次｜来源：zero2Agent｜答案 359 字

| 扩展方式 | 运行在哪里 | 能做什么 | 主要风险 |
|-|-|-|-|
| Pi Extension | Pi Node.js 进程 | 工具、事件、Session、Provider、TUI | 与 Pi 同权限，第三方代码需自审 |
| Claude Code Hook | 外部命令、HTTP、Prompt 或 Agent | 生命周期自动化与门禁 | hook 本身的命令、环境和输出需要治理 |
| Claude Code MCP | 独立 Server 或远端服务 | 标准化工具与数据连接 | 认证、Server 权限和工具 schema 成本 |
| DSH Plugin | Cordis 运行时与注册的 provider | 替换或组合控制面与能力 | 依赖图、所有权和插件交互复杂 |

“扩展很多”不等于“升级容易”。评估时要记录扩展 API 稳定性、失败隔离、reload 行为、版本固定和移除后的残留状态。

> 出处：`zero2Agent/learn-pi/07-comparison/index.md`

## 61. 为什么这个问题值得关注

> 被问 **1** 次｜来源：zero2Agent｜答案 354 字

2025 年 5 月，OpenAI 开源了 Codex CLI——一个终端 Coding Agent。这不是 2021 年那个 GPT-3.5 级别的代码补全 API（已被 GPT-4 系列取代），而是一个完整的 Agent 系统：有循环、有工具、有沙箱、有权限、有 MCP。

Codex CLI 的定位和 Claude Code 高度重叠：都是终端里的 Coding Agent，都能读写文件、执行命令、调用外部工具。但技术路线完全不同。Claude Code 用 TypeScript 实现全栈，安全靠应用层权限检查；Codex CLI 用 Rust 实现内核，安全靠操作系统原生沙箱。

理解这个分歧，能帮你判断：什么时候平台原生安全比应用层安全更可靠，什么时候反过来。

仓库地址：[openai/codex](https://github.com/openai/codex)

> 出处：`zero2Agent/learn-codex/01-what-is-codex/index.md`

## 62. 怎么写才真的有效

> 被问 **1** 次｜来源：llm-master｜答案 352 字

我建议录友记住三个词：

**短、准、硬。**

短，是不要写长篇大论。
准，是每条都和行动有关。
硬，是尽量写成明确约束，而不是温柔建议。
比如这句话：

```Markdown

- 尽量注意测试。

```

太软。
改成：

```Markdown

- 修改业务逻辑后，必须运行相关测试；如果无法运行，在最终回复说明原因。

```

这就好多了。
再比如：

```Markdown

- 代码要符合项目风格。

```

太虚。
改成：

```Markdown

- 新增 API 请求必须放在 `src/api/`，页面组件只能调用封装后的 API 方法。

```

这才是 Claude Code 能执行的规则。
我会把好 `CLAUDE.md` 的写法分成 6 类：

1. 项目是什么
2. 命令怎么跑
3. 目录怎么分
4. 代码怎么写
5. 什么不能做
6. 改完怎么验

其他内容能不放就不放。

**写 CLAUDE.md，不是为了显得你很懂 AI，而是为了让 AI 少猜。**

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 63. 面试官到底想考什么

> 被问 **1** 次｜来源：llm-master｜答案 347 字

面试官问 Claude Code 上下文窗口，一般不是想听你背一个概念。
他真正想看三件事：
第一，你是否理解大模型是怎么"看见"当前任务的。
第二，你是否理解 Agent 和普通聊天在上下文消耗上的差异。
第三，你是否知道工程上怎么在"不丢关键状态"和"释放 token 空间"之间做取舍。
所以这道题不能上来就说："Claude Code 会自动 compact。"
这样答，面试官继续追一句："compact 之后为什么不会断片？"
你就很难接了。
更好的回答顺序是：

1. 先解释上下文窗口是什么
2. 再解释 Agent 为什么比普通聊天更容易爆窗口
3. 再说常见方案为什么单独用都不够
4. 最后讲 Claude Code 是分层治理，Auto-Compact 只是最后一层

这条线讲清楚，面试官就知道你不是只会用工具，而是真的理解 Agent 工程。

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 64. AI 都能写代码了，AI 编程岗面试还看什么

> 被问 **1** 次｜来源：llm-master｜答案 345 字

看的是你能不能让 AI 写得更对、更稳、更可控——上下文构建、Token 成本控制、代码审查、工程纪律。详见 Vibe Coding 大厂面试题汇总、Vibe Coding 避坑指南 和 AI 增强开发三件套面试详解。

##### 推荐阅读

- Java 面经汇总
- C++ 面经汇总
- 大模型专栏

> 面经的价值，不在于"背答案"，而在于理解面试官的考察逻辑。每篇都附回答思路，看完能直接在面试中说出来。
> 出处：`llm-master/docs/interview/llm/README.md`

## 65. 为什么这个问题值得关注

> 被问 **1** 次｜来源：zero2Agent｜答案 332 字

CLI 工具解决的是交互式使用场景——人坐在终端前，逐步引导 Agent 完成任务。但很多 Agent 应用场景不是交互式的：

- CI/CD 中自动修复 lint 问题
- 代码审查自动化（PR 提交后自动检查）
- 批量代码迁移（100 个文件同样的重构）
- 自定义工作流编排（多步任务自动串联）

这些场景需要编程式接口——通过代码调用 Agent，而不是通过终端交互。Codex SDK 就是这个接口。

SDK 的核心抽象是 **Thread**（线程/会话），每个 Thread 由多个 **Turn** 组成。关键创新是 **per-turn 沙箱粒度**：同一个 Thread 中，不同 Turn 可以有不同的权限级别。这意味着你可以在一个会话中先用只读模式分析代码，再升级到写模式修改代码——权限按需提升，不需要重启。

> 出处：`zero2Agent/learn-codex/05-codex-sdk/index.md`

## 66. CLAUDE.md 放在哪里

> 被问 **1** 次｜来源：llm-master｜答案 331 字

最常用的四个位置是：

| 位置 | 作用范围 | 适合放什么 |
|-|-|-|
| `~/.claude/CLAUDE.md` | 你本机的所有项目 | 个人偏好、通用工作习惯 |
| `项目根目录/CLAUDE.md` | 当前项目，团队共享 | 技术栈、命令、全局规则 |
| `项目根目录/CLAUDE.local.md` | 当前项目，仅自己使用 | 本地地址、个人测试习惯 |
| `某个子目录/CLAUDE.md` | 进入该模块时按需加载 | 模块命令、局部架构和禁区 |

项目级文件应该提交到 Git。
`CLAUDE.local.md` 通常加入 `.gitignore`，不要把个人环境信息发给全团队。

大仓库不要把所有模块规则都塞进根文件。根目录管全局，前端、支付、数据等模块各放自己的 `CLAUDE.md`。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 67. 第一步：先写“做什么”和“为什么”

> 被问 **1** 次｜来源：llm-master｜答案 320 字

这一阶段先别急着选框架、定数据库表。
先把用户和业务讲清楚。
拿会员续费举例，一份最小规约可以这样写：

```Plaintext

目标：
允许有效会员在权益到期前续费，续费时长从当前到期时间顺延。
核心场景：

- 当有效会员购买 30 天续费包并支付成功时，系统在原到期时间上增加 30 天。
- 当同一支付回调重复到达时，系统只能增加一次会员时长。
- 当支付成功但权益更新失败时，订单进入待补偿状态，并可被后台任务重试。

不在本次范围：

- 不支持续费券和其他优惠叠加。
- 不修改自动续费协议。

验收证据：

- 核心场景有自动化测试。
- 重复回调测试证明会员时长只增加一次。
- 测试环境完成一次真实支付回调链路验证。

```

注意，这里面写的是行为和边界，不是先规定 Controller 必须有几个类。

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 68. 为什么这个问题值得关注

> 被问 **1** 次｜来源：zero2Agent｜答案 318 字

2025-2026 年，三个主要的终端 Coding Agent 形成了清晰的竞争格局：

- **OpenAI Codex CLI**：Rust + TypeScript，平台原生沙箱，TOML 配置
- **Anthropic Claude Code**：TypeScript 全栈，应用层权限，CLAUDE.md 指令
- **DeepSeek Harness**：TypeScript + Cordis 插件系统，策略平面，可组合运行时

三者功能高度重叠（都能读写文件、执行命令、调用 MCP 工具），但做了根本不同的工程判断。这些判断不是"谁对谁错"，而是不同环境假设下的合理选择。

理解这些差异，能帮你在具体场景中做出选择——不是"哪个最好"，而是"哪个的假设和我的环境最匹配"。

> 出处：`zero2Agent/learn-codex/07-codex-vs-claude-code/index.md`

## 69. Session 比较不能只问“能不能恢复”

> 被问 **1** 次｜来源：zero2Agent｜答案 314 字

三者都具备会话能力，选型时应继续追问：

- transcript 的事实源是什么格式，是否可导出和独立解析？
- 分支是在同一文件中导航，还是创建新 Session？
- 文件 checkpoint 与对话分支是不是同一概念？
- compaction 后哪些目标、文件和工具证据会保留？
- 两个进程同时恢复同一 Session 会发生什么？
- Session 中是否包含密钥、工具大输出或隐私数据？
- 外部宿主怎样中止、flush、关闭和恢复？

Pi 的 `/tree`、`/fork`、`/clone` 语义不同；Claude Code 的 checkpoint 还涉及文件状态恢复；DSH 的 Session Log 与插件投影强调事件事实。只写“均支持 Session”没有决策价值。

> 出处：`zero2Agent/learn-pi/07-comparison/index.md`

## 70. 场景推荐矩阵

> 被问 **1** 次｜来源：zero2Agent｜答案 307 字

| 场景 | 推荐 | 原因 |
|-|-|-|
| 个人日常开发 | Claude Code | 开箱即用，学习曲线最低 |
| 安全敏感环境 | Codex | OS 沙箱最硬 |
| 企业合规要求 | DSH | 策略可审计、可编程 |
| CI/CD 自动化 | Codex SDK | per-turn 权限 + 编程接口 |
| 需要可编程策略 | DSH | 策略即插件 |
| 多模型切换 | DSH / Pi | Provider 适配最灵活 |
| 团队协作 | Claude Code | Skills 共享 + CLAUDE.md 统一 |
| MCP 重度使用 | Codex | 原生 Rust 实现 + per-tool 审批 |
| 快速原型 | Claude Code | Continuous loop + 低配置 |
| 需要容器隔离 | Pi | 设计哲学最匹配 |

> 出处：`zero2Agent/learn-codex/07-codex-vs-claude-code/index.md`

## 71. 什么时候值得用 SDD

> 被问 **1** 次｜来源：llm-master｜答案 301 字

适合上完整规约流程的场景：

- 需求有很多边界和异常路径
- 一次改动跨前端、后端、数据库或多个服务
- 涉及支付、权限、隐私、数据一致性
- 多人或多个 Agent 要并行协作
- 功能会被长期维护，需求还会持续变化
- 错误的返工和上线代价很高

可以轻量处理的场景：

- 修改一处明确文案
- 修复范围清楚的样式问题
- 一次性探索原型
- 很容易撤销、几分钟就能验证的小改动

判断标准别搞复杂：

**需求的不确定性越高、改动的影响半径越大、错误代价越高，规约就应该越完整。**

![图片以卡通形式呈现，左侧为低风险轻流程场景，有机器人骑自行车，旁边有“低风险”“轻流程”标识；右侧为高风险完整规约场景，有机器人推着装有美元符号的箱子，旁边有“高风险”“完整规约”标识。中间有小男孩指向右侧，背景是城堡和道路。该图与上下文“什么时候值得用SDD”相关，通过形象对比，直观说明了在低风险轻流程场景下可轻量处理，而在高风险完整规约场景下需用SDD，强调需求不确定性、改动影响半径及错误代价对规约完整性的判断标准。](images/YqbAbMd1oo6gzwxfbo7cP3PRnfh.webp)

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 72. MCP 最容易踩什么坑

> 被问 **1** 次｜来源：llm-master｜答案 294 字

**第一，权限给太大。**

查询数据库就用只读账号，不要上来就给生产库写权限。
代码评审只需要读 PR，就别顺手给删仓库权限。

**第二，工具太多。**

一口气接几十个 Server、暴露几百个工具，会增加选择成本，也会污染上下文。
先接最常用、返回结果最干净的能力。

**第三，把 MCP 当成工作方法。**

MCP 只负责“能连接、能调用”。
至于查询什么、怎么判断、输出什么格式，仍然应该交给 `CLAUDE.md`、Skill 或 Subagent。
所以最常见的组合是：

**MCP 提供手和眼，Skill 提供做事方法。**

想继续理解协议层，可以看 MCP 协议详解。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 73. 一张图理解 Skill 化

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 288 字

![这张图片为错误提示内容，显示“无法导入该图片，请从原文档中保存原图后重新上传”。该图片位于文档“AI编程与CodingAgent·题库（其他高频与杂项）”中“73.一张图理解Skill化”的知识点位置，结合上下文，本应是用于辅助说明Skill化定义及适用场景的相关图示，实际未能正常加载显示，仅展示了加载失败的提示信息。](images/HT06bQPqYohXsGxcAwvcvUfDnlh.webp)
先记住一个简化公式：`Skill = 可复用提示词 + 专业流程 + 可选脚本 + 可选资源`
它适合沉淀那些“不是一次性问题，而是经常重复出现的一类任务”，比如代码审查规范、Git 提交信息格式、数据分析步骤、周报/研报/PRD 模板、API 调试流程、前端 UI 审查清单、SQL 生成校验规则和企业内部文档写作规范。

如果说 Tool 是“让 Agent 能做一个动作”，那 Skill 更像“告诉 Agent 做这类任务时应该按什么方法、标准和流程来做”。

> 出处：`ai-agents-from-zero/27-Skills技能与AI编程工具实践.md`

## 74. 最稳定的分工：人决定做什么，Agent决定怎么做

> 被问 **1** 次｜来源：llm-master｜答案 282 字

研究把决策分成两类：

- 规划决策：要做什么、选哪条路、什么算完成；
- 执行决策：改哪些文件、写什么代码、跑哪些命令。

结果很清楚：典型会话里，人做了约70%的规划决策；Claude做了约80%的执行决策。

这说明Claude Code最有效的姿势，不是人盯着每一行代码，也不是把目标都扔给Agent自己猜。

**人守住目标、约束和验收，Agent接管搜索、修改、运行与修复。**

这张图回答的是：人机协作为什么不是“五五开”。人像建筑师一样决定盖什么、边界在哪、怎样才算完工；Agent施工队负责选择工具和完成具体动作。

> 出处：`llm-master/docs/llm/claude/claude_code_400k_sessions.md`

## 75. 这40万次会话，到底统计了什么

> 被问 **1** 次｜来源：llm-master｜答案 272 字

研究覆盖2025年10月至2026年4月的Claude Code CLI、Claude.ai和桌面端交互，不包含IDE集成、SDK和`claude -p`这类无人值守调用。

Anthropic用隐私保护工具分析完整会话，再结合代码增删、Git提交、PR和测试结果等信号，判断用户在做什么、谁负责决策，以及任务有没有成功。
这里的“专业程度”也不是看职位。
一个高级工程师第一次写Rust，可能还是新手；一个不会Python的会计，如果能说清月末对账规则，还能抓住脚本漏掉的边界情况，在这个任务上就是专家。

**专业程度是针对当前问题的，不是简历上的头衔。**

> 出处：`llm-master/docs/llm/claude/claude_code_400k_sessions.md`

## 76. 记录可以比较的指标

> 被问 **1** 次｜来源：zero2Agent｜答案 269 字

| 维度 | 指标示例 |
|-|-|
| 任务结果 | 测试是否通过、diff 是否在允许范围、重复成功率 |
| 人工负担 | 审批次数、补充 Prompt 次数、恢复时人工重建上下文时间 |
| 模型成本 | 总请求轮数、input/output/cache token、延迟 |
| 失败恢复 | 工具错误恢复率、Session 恢复质量、compaction 信息保留 |
| 安全 | 最大文件与网络权限、默认拒绝行为、外部写操作可追踪性 |
| 维护 | 配置文件数、扩展代码量、升级后回归失败数量 |

不要只记录最佳一次。Agent 行为有随机性，至少要保留代表性的失败轨迹，才能知道系统靠什么恢复。

> 出处：`zero2Agent/learn-pi/07-comparison/index.md`

## 77. 可以共享什么，不能共享什么

> 被问 **1** 次｜来源：zero2Agent｜答案 253 字

较容易共享：

- 遵循共同约定的 `SKILL.md` 和参考资料；
- MCP Server 与服务端权限模型；
- 仓库规则、测试、Eval case 和任务 fixture；
- 结构化业务工具背后的领域逻辑。

通常需要重写或适配：

- Agent Loop 和消息队列语义；
- Session 分支、compaction 与恢复策略；
- 权限、审批、sandbox 和扩展 hook；
- TUI、状态栏和宿主生命周期；
- Framework-specific Extension、Hook 或 Plugin。

工具层互操作可以降低迁移成本，却不能消除控制层差异。

> 出处：`zero2Agent/learn-pi/07-comparison/index.md`

## 78. Auto-Compact 压什么、留什么、丢什么

> 被问 **1** 次｜来源：llm-master｜答案 247 字

这是面试最容易被追问的地方。
如果你只说"压缩历史对话"，还是太粗。
要按信息价值分层讲。
![这张图用于说明“Auto-Compact压什么、留什么、丢什么”的核心逻辑，原始长轨迹（涵盖对话、文件、日志、尝试）包含用户目标、文件改动、测试日志、无效搜索四类来源信息，这些信息会被分流处理。信息会被划分为三类，分别是必须保留、提炼成结论、直接丢弃。保留与结论类信息会生成状态快照，其中明确下一步行动需要的信息会进入快照，直接丢弃的无效信息则会作为噪音丢弃，重复日志、无关搜索属于此类。图中还标注了“不是平均缩短，而是三路筛选”的核心原则，以及“丢原文，不丢有价值结论”的说明，下方标注了卡码笔记的来源链接。](images/LU7gbIwFJohFvExChyBcmdy7nCc.webp)

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 79. 什么任务适合拆 Subagent

> 被问 **1** 次｜来源：llm-master｜答案 245 字

适合拆的任务通常有一个共同点：**过程很长，但主会话只需要结果。**
例如：

- 只读探索大代码库；
- 安全、性能、测试独立复核；
- 多个互不依赖模块的并行调查；
- 需要不同角色从相反角度挑错；
- 希望给角色限制工具、模型或权限。

不适合拆的情况也很明显：

- 一个文件的小修改；
- 强依赖主会话大量隐含信息；
- 多个子任务不断互相等待；
- 拆分成本比任务本身还高。

**Skill 是方法，Subagent 是拿着方法独立干活的角色。**

两者可以组合：在 Subagent 的 `skills` 字段里预加载安全规范或测试方法。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 80. Plugin：把成熟方案发给全团队

> 被问 **1** 次｜来源：llm-master｜答案 243 字

当退款 Skill、安全 Subagent、Hooks 和 MCP 配置都跑稳后，打包成 `payment-engineering` Plugin。
新同事安装以后，拿到的是同一套能力，不是某个人口口相传的经验。
这时候六层的关系就很清楚了：

```Plaintext

CLAUDE.md：告诉 Claude 这个项目长期怎么做
Skill：告诉 Claude 这类任务具体怎么做
Subagent：安排一个独立角色去做
MCP：给这个角色接上外部工具和数据
Hook：在关键节点自动检查和拦截
Plugin：把前面几层打包给团队

```

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)