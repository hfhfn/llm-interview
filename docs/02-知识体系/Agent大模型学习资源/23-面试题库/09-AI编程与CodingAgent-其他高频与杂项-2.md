<title>09-AI编程与CodingAgent-其他高频与杂项-2</title>

# AI编程与CodingAgent · 题库（其他高频与杂项）

> 本文件 **79 题**｜多来源命中 0 题｜有成型答案 12 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 为什么不直接封所有中转

> 被问 **1** 次｜来源：llm-master｜答案 243 字

因为不是所有 `ANTHROPIC_BASE_URL` 都是灰色中转。
海外企业也可能用自建 API 网关做审计、权限、日志和成本统计。如果 Anthropic 直接封所有自定义网关，会误伤正常企业用户。
所以更可能的做法是：**先打标，再综合判断。**
一个账号如果长期同时命中“中国时区、中转 Base URL、国内域名名单、高频 Claude Code 调用、多账号共享访问路径”，就很容易被判成中国访问路径。

到封号潮来的时候，服务端直接按风险画像批量处理。所以你看到的是“突然封号”，但对方可能早就在记账。

> 出处：`llm-master/docs/llm/news/claude_code_china_ip_ban.md`

## 2. 第五阶段：看清AI编程真正改变了什么

> 被问 **1** 次｜来源：llm-master｜答案 237 字

工具会继续变，但人和Agent怎么分工、什么能力会变得更值钱，是更长期的问题。

- 40万次Claude Code会话揭示：真正拉开差距的不是Prompt

如果你刚开始用 Claude Code，从第一阶段按顺序看就够了。
如果你已经在项目里使用，可以直接从自己卡住的位置进入：规则总失效看 CLAUDE.md，仓库太大看大代码库，任务跑不稳看 Agent Loop，需要并行和隔离再看动态工作流与 Managed Agents。

> 出处：`llm-master/docs/llm/claude/README.md`

## 3. 一：模糊需求会变成“假设爆炸”

> 被问 **1** 次｜来源：llm-master｜答案 236 字

还是会员续费这个例子。
你说：“增加会员续费功能。”
至少有这些问题没有答案：

- 未过期会员续费，是从当前到期日顺延，还是从付款日重算
- 过期会员续费，算续费还是重新开通
- 支付回调重复到达，能不能重复加时长
- 优惠券能不能和续费折扣叠加
- 续费成功后，旧权益和新权益怎么衔接
- 支付成功但本地更新失败，怎么补偿

人看到这些问题，会知道“需求还没说清楚”。
Agent 如果直接开写，就必须为每个空白做一次假设。
一个假设错了，可能只是一个小 Bug。
十几个假设互相影响，最后就是整条业务链路返工。

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 4. 普通用户为什么中招

> 被问 **1** 次｜来源：llm-master｜答案 233 字

把上面几层合起来看，普通国内用户很容易同时命中：出口 IP 是代理或数据中心，系统时区还是中国，配了 `ANTHROPIC_BASE_URL`，Base URL 又是中文中转站或国内相关域名，Claude Code 使用频率还很高。
这时候你再说“我不是中国 IP”，意义就不大了。
因为整条链路看起来还是中国用户。

**这轮封号针对的不是单个中国 IP，而是中国访问路径。**

只不过对大多数国内用户来说，中国访问路径和中国 IP 几乎绑定在一起。所以大家感受到的就是：**它在封中国用户。**

> 出处：`llm-master/docs/llm/news/claude_code_china_ip_ban.md`

## 5. AI 越来越强，你的优势到底是什么

> 被问 **1** 次｜来源：llm-master｜答案 231 字

先承认一个事实：**AI 现在确实写得好**。
复杂业务逻辑？给它足够的上下文，它能写出符合你公司规则的结算代码。
安全代码？告诉它要注意什么，它能写出带输入校验和权限检查的代码。
跨模块调用？把接口文档喂给它，它能生成正确的调用链路。
性能优化？让它关注性能，它能帮你找出 N+1 查询和内存泄漏。
所以如果你的回答还是"AI 做不了 XX"，面试官一句话就能怼回来："你给够上下文了吗？"

**那你的优势到底在哪？不是"AI 做不了什么"，而是"AI 做什么都需要你先做对什么"。**

> 出处：[`llm-master/docs/interview/llm/vibe_coding_interview.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-001-AI-越来越强-你的优势到底是什么.md)

## 6. grep 结果天然可解释

> 被问 **1** 次｜来源：llm-master｜答案 226 字

grep 命中了哪一行，一眼就能看出来。
模型也能继续基于这个结果推理：
"这个文件命中了 `login`，我需要 Read 它附近 80 行。"
"命中太多了，我要限定到 `src/server` 目录。"
"这个关键词没搜到，我换成 `signin`。"
RAG 的 Top-K 召回则比较黑盒。
你很难解释为什么这五个 chunk 排在前面。
一旦答错，排查也麻烦：
是 Embedding 不行？
是 chunk 切错？
是 Top-K 太小？
是 Rerank 误排？
是生成阶段没看？
链路长了，定位问题就难。

> 出处：`llm-master/docs/interview/llm/claude_code_grep_rag_interview.md`

## 7. Hook 怎么用才不会变成新坑

> 被问 **1** 次｜来源：llm-master｜答案 224 字

Hook 是自动执行的，所以要比普通 Prompt 更谨慎。

- 匹配范围尽量窄，不要什么事件都用 `.*`；
- 默认快速执行，重任务不要卡住每次编辑；
- 脚本要有明确退出码和错误信息；
- 不要在 Hook 里偷偷做发布、删除、推送等高风险动作；
- 先手动运行脚本，再接入 Hook；
- 需要复杂判断时，用 Skill 或独立审查 Agent，不要堆一坨 shell。

最适合 Hook 的，是“发生到这里就必须做”的动作。
最不适合 Hook 的，是需要阅读大量上下文、权衡多个方案的开放问题。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 8. 什么时候该做 Skill

> 被问 **1** 次｜来源：llm-master｜答案 222 字

最实用的信号不是“这个知识很高级”，而是：

- 同一段说明已经复制了三次；
- `CLAUDE.md` 里某一节越来越像操作手册；
- 一个任务有固定输入、步骤和输出格式；
- 这套方法需要模板、示例或脚本；
- 多个角色都要复用同一套知识。

Skill 不是越多越好。
描述写得过宽，会在不相关任务里乱触发；内容太大，加载后一样会挤占上下文。
关于 Skill 的分类、渐进式披露和团队实践，可以继续看 Claude Skills 实战。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 9. 给 AI 任务时，要写“不能做什么”

> 被问 **1** 次｜来源：llm-master｜答案 219 字

很多录友只会写目标：
“帮我修复登录问题。”
“帮我优化项目结构。”
“帮我上线部署。”
这不够。你还要写边界：

1. 只允许修改登录相关文件。
2. 不要改数据库结构。
3. 不要删除上传文件。
4. 不要修改生产配置。
5. 不要执行迁移命令，只生成脚本给我审核。
6. 先给计划，等我确认后再改代码。

AI 的默认倾向是完成任务。如果你只说“修好”，它可能会为了修好扩大改动范围。
而工程协作最怕的就是改动范围失控。

**让 AI 干活，不只是告诉它目标，还要告诉它边界。**

> 出处：[`llm-master/docs/interview/llm/vibe_coding_backup_engineering.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-012-不会-Git-别让-AI-大规模改代码.md)

## 10. 三：任务太大，Agent 容易一路跑偏

> 被问 **1** 次｜来源：llm-master｜答案 217 字

“帮我把会员系统做完”不是一个任务，只是一个愿望。
如果 Agent 一口气改数据库、接口、前端、定时任务和支付回调，等你看到结果时，可能已经是一份上千行 diff。
这时候 Review 非常痛苦。
你既不知道它从哪一步开始理解错了，也不敢确认删掉哪部分不会影响其他代码。
SDD 会把工作拆成可以单独验证的小任务。
例如先完成会员期限计算规则，再做幂等订单，再接支付回调，最后补页面和端到端测试。

**任务越可检查，Agent 越不容易带着错误跑很远。**

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 11. 如果让你在项目里落地这三件套，你会怎么做

> 被问 **1** 次｜来源：llm-master｜答案 207 字

可以这样答：

**我不会一上来全量铺开，而是按风险分层。低风险小改动可以直接用 Claude Code 或 Codex 加简单 Review。涉及核心业务逻辑、跨模块改动、支付权限数据一致性这类任务，先用 OpenSpec 写清规格，再用 Superpowers 按任务和 TDD 执行，最后用 gstack 做 Review、浏览器 QA 和 Ship 检查。**

这个回答很重要。
因为它说明你不是工具党。
你知道什么时候该加流程，什么时候不要过度工程化。

> 出处：[`llm-master/docs/interview/llm/ai_enhanced_development_openspec_superpowers_gstack.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-004-AI-增强开发和-Vibe-Coding-的区别是什么.md)

## 12. 脚本和资源怎么放

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 201 字

适合放脚本的内容：

- 格式检查；
- 静态扫描；
- 数据清洗；
- 模板渲染；
- 依赖明确的转换逻辑；
- 可重复、可测试、确定性强的步骤。

不适合放脚本的内容：

- 需要大量主观判断的任务；
- 一次性临时操作；
- 依赖用户环境但没有说明的命令；
- 有高风险副作用的操作，比如删库、发邮件、扣款。

一个好经验是：

```Plaintext

能稳定自动化的部分交给脚本；
需要理解、判断和表达的部分交给模型；
两者之间的流程写在 SKILL.md 里。

```

> 出处：`ai-agents-from-zero/27-Skills技能与AI编程工具实践.md`

## 13. 第三步：再写技术方案

> 被问 **1** 次｜来源：llm-master｜答案 193 字

需求确认后，才讨论“怎么做”。
技术方案至少要说明：

- 会改哪些模块，哪些模块不能动
- 数据结构和接口契约怎么变化
- 核心状态如何流转
- 异常怎么恢复，是否需要回滚或补偿
- 测试分几层，分别证明什么
- 有哪些技术选择，为什么选当前方案

这里最重要的是把“业务决定”和“技术决定”分开。
需求说的是支付回调必须幂等。
设计才决定用唯一索引、幂等键还是状态机保证。

**稳定的是什么，灵活的是什么，必须分清。**

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 14. 追问2：为什么不用 AST 索引

> 被问 **1** 次｜来源：llm-master｜答案 185 字

答：
"AST 索引对代码结构理解很有价值，尤其适合符号跳转、引用查找、调用关系分析。但它的工程成本更高，多语言支持复杂，实时更新也麻烦。Claude Code 的核心场景是快速适配任意项目，所以用通用的文件模式搜索和内容搜索作为基础能力，更轻量。理想情况下，AST 索引可以作为增强能力，不一定替代 Grep。"
这回答比较稳。
不要把 AST 贬低，它很有用。
但要讲清楚成本和适用范围。

> 出处：`llm-master/docs/interview/llm/claude_code_grep_rag_interview.md`

## 15. 未来 Agentic Coding 可能演变为什么形态

> 被问 **1** 次｜来源：agent-interview-hub｜答案 182 字

**答**：①**多 Agent 协作**——前端 Agent、后端 Agent、测试 Agent 协同开发；②**需求到部署全自动化**——从产品文档自动生成代码并部署；③**自适应学习**——AI 学习团队的编码风格和架构偏好；④**AI 代码 review**——AI 审查人类和其他 AI 的代码；⑤**自然语言编程**——非技术人员通过自然语言描述业务逻辑，AI 生成并维护代码。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 16. 五：“人的价值还剩什么？”

> 被问 **1** 次｜来源：llm-master｜答案 182 字

可以这样答：

**人负责定义问题、做业务和技术取舍、审查规约、处理冲突并对验收负责；Agent 负责研究、拆解、实现和执行验证。AI 可以生成规约草稿，但不能替团队决定什么才是正确需求。**

![图片展示了建筑施工场景，左侧两人在看图纸，中间有房屋模型，右侧有搭建的积木结构。底部有文字“定方向·做取舍·验收”“拆解·实现·验证”。该图与文档中“Harness选型不是比较谁的功能列表更长，而是选择模型适配、Session、上下文、安全策略和扩展代码分别由谁负责”的内容相关，形象地说明了在选择Harness时，需综合考虑各部分由谁负责，就像建筑施工中需定方向、做取舍、验收一样，需综合考虑各部分由谁负责。](images/Bw8VbNM62oLHk6xiCZtcjYx5nDh.webp)

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 17. 为什么这个问题值得关注

> 被问 **1** 次｜来源：zero2Agent｜答案 180 字

Harness 选型不是比较谁的功能列表更长，而是选择模型适配、Session、上下文、安全策略和扩展代码分别由谁负责。只看宣传语或某次 Demo，容易把“存在某功能”误判成“该功能满足你的工程约束”。

Pi、Claude Code 和 DeepSeek Harness 代表三种不同的产品边界。比较它们的目的不是给出通用排名，而是设计一套可以在你的仓库里重复运行的验证方法。

> 出处：`zero2Agent/learn-pi/07-comparison/index.md`

## 18. 什么是 Hooks 机制？为什么在 Agentic Coding 中很重要

> 被问 **1** 次｜来源：agent-interview-hub｜答案 175 字

**答**：Hooks 是在 AI 工具调用前后插入自定义逻辑的事件钩子。重要性：①安全护栏——PreToolUse 可以阻止危险命令、保护关键文件；②质量保障——PostToolUse 可以自动 lint/format/test；③审计合规——记录所有 AI 操作用于追溯；④流程集成——连接 CI/CD 和通知系统。没有 Hooks，AI Agent 就像没有刹车的汽车。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 19. 二：聊天记录不是可靠的项目记忆

> 被问 **1** 次｜来源：llm-master｜答案 173 字

很多 AI 开发看起来有上下文，其实上下文只存在当前对话里。
你上午说“不要改旧接口”，下午上下文压缩后，Agent 忘了。
你换一个窗口，原来的业务解释没了。
另一个同事接手，只能从已经生成的代码反推意图。

**聊天适合探索，仓库里的规约才适合长期协作。**

规约进入版本管理后，团队可以看 diff，可以 Review，可以知道某条规则什么时候、为什么发生变化。

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 20. 第二层：传统 RAG 在代码场景有结构性问题

> 被问 **1** 次｜来源：llm-master｜答案 161 字

接着说：
"如果把传统 RAG 直接用到代码库，会遇到几个问题。第一，chunking 容易破坏函数、类、调用链这些结构。第二，向量召回是近似匹配，容易把相似函数召回来，但代码修改要的是准确目标。第三，代码每天都在变，索引容易滞后。第四，Top-K 是一次性召回，写代码更需要根据搜索结果不断调整方向。"
这一层回答的是 RAG 的短板。

> 出处：`llm-master/docs/interview/llm/claude_code_grep_rag_interview.md`

## 21. 怎么安装 Plugin

> 被问 **1** 次｜来源：llm-master｜答案 159 字

在 Claude Code 里输入：

```Plaintext

/plugin

```

可以打开插件面板，浏览、安装和管理插件。
安装官方市场中的插件：

```Plaintext

/plugin install github@claude-plugins-official

```

先看清插件提供什么组件、需要什么权限、会连接哪些外部系统。
安装插件不是给它无限授权。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 22. 谁决定某次动作是否允许

> 被问 **1** 次｜来源：zero2Agent｜答案 157 字

- Pi：Extension 可以在 `tool_call` 前拒绝或询问，默认内置工具没有统一权限弹窗。
- Claude Code：权限规则按 deny、ask、allow 等逻辑处理，并提供多种 permission mode。
- DSH：工具调用经过可组合的 policy 与 approval 流水线，由当前 Profile 决定实际策略。

> 出处：`zero2Agent/learn-pi/07-comparison/index.md`

## 23. 后面怎么才能用上 opus 模型

> 被问 **1** 次｜来源：llm-master｜答案 154 字

目前可能只能找没有被封的中转站，可以[试试这个](https://apidock.ai/)，目前我们还在用，还是稳定的。
![图片展示的是APIDOCK平台首页。上方有导航栏，包括首页、控制台、模型广场、文档等选项。平台宣传语为“一个账号，畅用所有主流AI”，称无论ChatGPT、Claude还是Gemini，注册即可使用，统一充值、按量计费，随时切换模型，无需为每个平台单独注册。下方有“免费注册”按钮，还显示40+主流模型可用、99.9%服务在线率、按量付费等特点。右侧有API DOCK的图形标识，周围有不同图标，代表可连接的AI模型。](images/UcPBbXYrGoj3j8xQt2OcNYVmnDd.webp)

> 出处：`llm-master/docs/llm/news/claude_code_china_ip_ban.md`

## 24. 配齐六件套，就一定更好吗

> 被问 **1** 次｜来源：llm-master｜答案 148 字

不一定。
这些能力不是等级勋章。
一个小项目可能只需要 30 行 `CLAUDE.md` 和一个格式化 Hook。只有重复流程出现了，才加 Skill；只有上下文需要隔离，才加 Subagent；只有仓库外能力确实要用，才接 MCP。

**最好的 Claude Code 配置，不是组件最多，而是每一层都在解决真实问题。**

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 25. Human-in-the-Loop 和全自动模式各有什么优缺点？企业应该怎么选择

> 被问 **1** 次｜来源：agent-interview-hub｜答案 144 字

**答**：HITL 安全但慢，每个决策需人确认，适合高风险场景（生产代码、安全敏感操作）。全自动高效但风险大，适合低风险场景（测试代码、CI 环境、格式化）。企业应采用**分级策略**：读操作自动执行、写操作需确认、删除/部署操作需多人审批。随着信任建立和安全机制完善，逐步扩大自动化范围。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 26. Agentic Coding 工具中，沙箱执行环境的设计要考虑什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 144 字

**答**：①文件系统隔离——限制可访问的目录范围；②网络限制——控制 AI 能访问的网络资源；③命令白名单——只允许执行安全的 shell 命令；④资源限制——CPU、内存、执行时间上限；⑤回滚能力——支持撤销所有修改；⑥日志记录——所有操作可审计。Docker 容器或 VM 是常见的沙箱实现方式。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 27. 一套完整的 SDD 流程怎么跑

> 被问 **1** 次｜来源：llm-master｜答案 144 字

不同工具的文件名不完全一样，但核心链路基本一致。
GitHub Spec Kit 当前的基础流程是 `Spec → Plan → Tasks → Implement`；Kiro 常见的三个核心工件是 `requirements.md`、`design.md`、`tasks.md`。
工具可以换，下面这条逻辑不能丢。

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 28. CLAUDE.md和记忆系统怎么让AI「认识」项目

> 被问 **1** 次｜来源：llm-master｜答案 140 字

面试官会问："CLAUDE.md是干什么的？为什么不能放在系统提示词里？"或者"AI的记忆系统怎么设计？记忆和实际代码状态不一致怎么办？"
每次开启新对话，Claude Code都是一张白纸——它不知道你的项目结构、编码规范、技术栈偏好。**CLAUDE.md就是解决这个问题的。**

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 29. 如何在团队中推广 Agentic Coding 工具？常见阻力是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 139 字

**答**：阻力：①"AI 会取代我"的恐惧；②代码质量和安全担忧；③学习成本和工作流改变；④费用。推广策略：①从低风险任务开始（测试、文档、格式化）；②内部 champion 分享成功案例；③建立使用规范和安全指南；④量化效果（省了多少时间）；⑤强调 AI 是"放大器"而非"替代者"。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 30. 为什么交互层用 TypeScript

> 被问 **1** 次｜来源：zero2Agent｜答案 139 字

两个实用原因：
**生态。** NPM 是开发者工具分发的事实标准。`npm install -g @openai/codex` 比编译 Rust binary 对用户友好得多。
**扩展性。** 扩展开发者用 TypeScript 写逻辑，不需要学 Rust。Pi 也做了同样的选择——扩展层面降低贡献门槛。

> 出处：`zero2Agent/learn-codex/01-what-is-codex/index.md`

## 31. 如何衡量 Agentic Coding 工具在团队中的效果

> 被问 **1** 次｜来源：agent-interview-hub｜答案 138 字

**答**：不能只看代码行数。合理指标：①任务完成时间（从 Issue 到 PR merge）；②PR 通过率（一次通过 vs 需要修改）；③bug 率（AI 生成代码的缺陷密度）；④开发者满意度（NPS）；⑤重复工作减少比例；⑥Review 时间变化。需要 A/B 测试对比有无 AI 工具的团队表现。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 32. 方案 A：Python

> 被问 **1** 次｜来源：zero2Agent｜答案 136 字

在 VS Code 终端中运行：

```Bash

python -m http.server 8000

```

Windows 如果只有 `py` 命令：

```PowerShell

py -m http.server 8000

```

浏览器打开：

```Plaintext

http://localhost:8000

```

> 出处：`zero2Agent/learn-agent-practice/01-vibe-coding-homepage/index.md`

## 33. 追问1：那 grep 搜不到语义怎么办

> 被问 **1** 次｜来源：llm-master｜答案 131 字

答：
"grep 不擅长纯语义搜索，所以 Claude Code 这类工具通常会通过多轮关键词改写、文件结构探索、调用链阅读来弥补。如果是跨仓库的模糊语义发现，我会引入混合检索，用向量召回做发现，用 grep 和 Read 做确认。"
关键词是：**向量做发现，grep 做确认。**

> 出处：`llm-master/docs/interview/llm/claude_code_grep_rag_interview.md`

## 34. Superpowers 解决的是模型能力问题吗

> 被问 **1** 次｜来源：llm-master｜答案 130 字

可以这样答：

**不是。Superpowers 解决的是 Agent 工作习惯问题。强模型也会急着开写、跳过澄清、测试写得不严谨。Superpowers 用 skills 和方法论让 Agent 先澄清、再设计、再计划、按 TDD 和任务拆分执行，核心是把工程纪律变成默认行为。**

> 出处：[`llm-master/docs/interview/llm/ai_enhanced_development_openspec_superpowers_gstack.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-004-AI-增强开发和-Vibe-Coding-的区别是什么.md)

## 35. 追问 4：项目规则应该放对话里，还是 CLAUDE.md 里

> 被问 **1** 次｜来源：llm-master｜答案 127 字

稳定规则放 `CLAUDE.md`。
临时任务要求放当前对话。
如果某条规则跨任务都重要，比如"不要改数据库 schema"，就不应该只靠一次聊天告诉模型，应该写进项目级记忆。

因为早期对话可能被压缩，但项目根 `CLAUDE.md` 这类稳定规则会在压缩后重新注入。

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 36. 四：“代码写完了”和“需求完成了”被混为一谈

> 被问 **1** 次｜来源：llm-master｜答案 127 字

AI 最容易给你一种错觉：文件改了，测试绿了，任务就完成了。
但测试可能只覆盖了它自己选择实现的 happy path。
如果一开始没有验收标准，你根本说不清它漏了什么。
规约把“完成”的定义提前。
不是 Agent 说完成就完成，而是预先约定的场景有证据通过，才算完成。

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 37. 什么时候不该用

> 被问 **1** 次｜来源：zero2Agent｜答案 126 字

- 只需要交互式使用——直接用 CLI 更简单
- 你的主模型不是 OpenAI 的——SDK 对其他模型的支持不如 CLI 灵活
- 你需要稳定的 API 合约——SDK 还在快速迭代
- 你需要跨框架兼容——Pi 的 Skill 机制在多个框架间通用，Codex SDK 只在 Codex 生态内

> 出处：`zero2Agent/learn-codex/05-codex-sdk/index.md`

## 38. 双模型策略怎么分工？成本怎么控制

> 被问 **1** 次｜来源：llm-master｜答案 121 字

面试官会问："Claude Code为什么用两个模型？全用大模型不行吗？"或者"双模型策略的成本优化效果怎么样？什么操作用小模型，什么操作用大模型？"
Claude Code不是只用一个模型，而是用两个模型配合工作。这是一个非常聪明的成本优化策略。

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 39. 如何调试 Claude 的错误行为

> 被问 **1** 次｜来源：AgentGuide｜答案 118 字

**A:**

1. 使用 `--verbose` 查看详细日志
2. 使用 `HTTPS_PROXY` 检查原始提示
3. 检查 CLAUDE.md 是否有冲突指令
4. 查看会话历史：`~/.claude/projects/`
5. 迭代优化提示和 CLAUDE.md

> 出处：[`AgentGuide/docs/02-tech-stack/17-claude-code-best-practices.md`](../07-Agent工程化/知识点/21-Coding Agent最佳实践/07-21-001-核心配置.md)

## 40. 二：“它解决了 AI 编程里的什么问题？”

> 被问 **1** 次｜来源：llm-master｜答案 117 字

可以这样答：

**它主要解决四类问题：第一，减少模糊需求导致的假设错误；第二，把关键上下文从聊天迁移到可版本管理的长期工件；第三，用小任务和检查点限制 Agent 跑偏的影响半径；第四，用验收标准区分‘代码生成完成’和‘需求真正完成’。**

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 41. 追问3：RAG 能不能做增量更新

> 被问 **1** 次｜来源：llm-master｜答案 112 字

答：
"能做，但增量更新本身就是复杂工程。代码改动会影响 chunk、符号引用、调用链和测试上下文，单纯替换某个向量不一定够。对于实时编码场景，现读磁盘天然避免索引一致性问题。对于公司级知识库或跨仓检索，再做增量索引是合理的。"

> 出处：`llm-master/docs/interview/llm/claude_code_grep_rag_interview.md`

## 42. 什么内容值得写进去

> 被问 **1** 次｜来源：llm-master｜答案 111 字

判断一条信息该不该写进 `CLAUDE.md`，我有一个很简单的标准：

**它是否会反复影响 Claude Code 的行动？**

如果会，就值得写。
如果只对当前一次任务有效，就放 prompt。
如果只是给人看的背景，就放 README。

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 43. 如何处理大型代码库的性能问题

> 被问 **1** 次｜来源：AgentGuide｜答案 109 字

**A:**

1. 频繁 `/clear` 保持上下文专注
2. 使用 `--max-turns` 限制轮次
3. 精简 CLAUDE.md，只放核心信息
4. 使用 `--add-dir` 限制工作目录
5. 定期查看 `/context` 监控使用情况

> 出处：[`AgentGuide/docs/02-tech-stack/17-claude-code-best-practices.md`](../07-Agent工程化/知识点/21-Coding Agent最佳实践/07-21-001-核心配置.md)

## 44. Fable 5、Mythos 5 应怎样解释

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 106 字

Fable 5 是可供一般使用的 Mythos-class 模型；对于部分高风险请求，系统可能回退（fallback）到 Claude Opus 4.8，平均触发比例低于 5%；Mythos 5 的访问则具有更严格的项目与安全条件。

> 出处：`AIGC-Interview-Book/大模型基础/补充资料：SOTA模型分析.md`

## 45. 18+内置工具怎么设计？为什么要专用工具不用Bash

> 被问 **1** 次｜来源：llm-master｜答案 102 字

面试官会问："Claude Code有哪些内置工具？为什么要设计专用工具而不是全用Bash？"
模型再聪明，没有工具就只能说话。Claude Code的18+内置工具，就是它的手和脚——让它能真正操作你的代码。

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 46. 自定义子智能体 vs Task(...) 哪个好

> 被问 **1** 次｜来源：AgentGuide｜答案 101 字

**A:**

- **Task(...) 更好**：让主 Agent 动态决定委托，保留完整上下文
- **自定义子智能体问题**：隔离上下文，强制工作流，降低灵活性

除非有非常特定的需求，否则使用 Task(...)。

> 出处：[`AgentGuide/docs/02-tech-stack/17-claude-code-best-practices.md`](../07-Agent工程化/知识点/21-Coding Agent最佳实践/07-21-001-核心配置.md)

## 47. 追问 2：RAG 能不能替代 Auto-Compact

> 被问 **1** 次｜来源：llm-master｜答案 100 字

不能。
RAG 解决的是外部知识召回，Auto-Compact 解决的是会话执行状态压缩。

RAG 适合问"相关代码在哪里"，Auto-Compact 适合保留"当前任务做到哪一步"。
一个偏检索，一个偏状态延续。

> 出处：`llm-master/docs/interview/llm/claude_code_context_window_interview.md`

## 48. AI 编程工具的 Token 成本怎么控制

> 被问 **1** 次｜来源：llm-master｜答案 99 字

这个问题面试官越来越爱问，因为这是**团队用 AI 编程最实际的问题**。
不控制成本，一个月 Token 账单可能比工程师工资还高。控制得太狠，AI 产出质量又下降。**关键是在成本和质量之间找到平衡点。**

> 出处：[`llm-master/docs/interview/llm/vibe_coding_interview.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-001-AI-越来越强-你的优势到底是什么.md)

## 49. 8700 token的系统提示词里写了什么

> 被问 **1** 次｜来源：llm-master｜答案 98 字

面试官会问："Claude Code的系统提示词有多长？里面写了什么？"
系统提示词是AI的行为准则。Claude Code的系统提示词约8,700 token，是目前已知最详细的AI编程工具系统提示词。

> 出处：`llm-master/docs/interview/llm/claude_code_deep_dive.md`

## 50. 五：错误会被高速复制

> 被问 **1** 次｜来源：llm-master｜答案 98 字

人工写错一个方向，可能一天后才产出几百行代码。
AI 理解错一个方向，几分钟就能把错误扩散到接口、数据库、测试和文档。
所以模型越强，越不能只关注生成速度。

**没有方向盘时，发动机越强，冲出去越快。**

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 51. 坑六：任何小改动都套完整流程

> 被问 **1** 次｜来源：llm-master｜答案 95 字

流程本身也有成本。
改一个错别字写三份文档，不叫工程化，叫形式主义。
规约应该按风险分层：简单任务用一段明确说明，高风险功能再上完整 requirements、design、tasks 和验收门禁。

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 52. MCP vs CLI，如何选择

> 被问 **1** 次｜来源：AgentGuide｜答案 94 字

**A:**

- **使用 CLI**：无状态操作、简单工具、数据查询
- **使用 MCP**：有状态环境（Playwright）、需要安全边界、跨网络访问

如果可以写成简单的 CLI，就不要用 MCP。

> 出处：[`AgentGuide/docs/02-tech-stack/17-claude-code-best-practices.md`](../07-Agent工程化/知识点/21-Coding Agent最佳实践/07-21-001-核心配置.md)

## 53. 什么时候使用 /compact vs /clear

> 被问 **1** 次｜来源：AgentGuide｜答案 92 字

**A:**

- **优先使用 /clear**：简单任务、任务之间切换
- **避免 /compact**：不可靠，容易丢失上下文
- **Document & Clear**：大型任务，需要持久化进度

> 出处：[`AgentGuide/docs/02-tech-stack/17-claude-code-best-practices.md`](../07-Agent工程化/知识点/21-Coding Agent最佳实践/07-21-001-核心配置.md)

## 54. 三：“为什么现在它特别重要？”

> 被问 **1** 次｜来源：llm-master｜答案 92 字

可以这样答：

**因为 AI 把代码生成速度提升后，工程瓶颈从写代码转向了定义问题和验证结果。方向错一点，AI 会更快地产生更多错误代码。SDD 的价值就是先稳定意图，再利用 AI 的执行速度。**

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 55. 方案 B：Node.js

> 被问 **1** 次｜来源：zero2Agent｜答案 92 字

也可以运行：

```Bash

npx serve .

```

第一次运行时，npm 可能询问是否下载 `serve`，确认后会显示本地地址。
两个方案选一个即可。停止服务器时，在终端按 `Ctrl + C`。

> 出处：`zero2Agent/learn-agent-practice/01-vibe-coding-homepage/index.md`

## 56. CLAUDE.md 应该写多长

> 被问 **1** 次｜来源：AgentGuide｜答案 91 字

**A:**

- 个人项目：随意，通常 5-10KB
- 团队项目：建议 13-25KB
- 企业 monorepo：可达 25KB+，但要精心管理

原则：保持简洁，只记录 30%+ 工程师使用的工具和规范。

> 出处：[`AgentGuide/docs/02-tech-stack/17-claude-code-best-practices.md`](../07-Agent工程化/知识点/21-Coding Agent最佳实践/07-21-001-核心配置.md)

## 57. Skill 和 Hook 到底怎么选

> 被问 **1** 次｜来源：llm-master｜答案 88 字

需要结合上下文判断、执行一套方法，用 Skill。
命中事件就必须执行，而且结果应该稳定可验证，用 Hook。
例如“按团队标准审查 PR”是 Skill，“编辑后自动格式化”是 Hook。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 58. 什么是 Hooks

> 被问 **1** 次｜来源：agent-interview-hub｜答案 87 字

Hooks 是 Agentic Coding 工具提供的**事件钩子机制**，允许在 AI Agent 的工具调用前后插入自定义逻辑（脚本、校验、通知等），实现自动化的安全审查和流程控制。

> 出处：`agent-interview-hub/通用知识/Agentic Coding与AI编程工具.md`

## 59. Skill 和 Subagent 到底怎么选

> 被问 **1** 次｜来源：llm-master｜答案 85 字

希望给当前上下文补知识，用 Skill。
希望把长过程隔离出去，只拿结果回来，用 Subagent。
如果一个安全角色需要固定审查方法，就让 Subagent 预加载对应 Skill。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 60. 六种能力怎么组合？看一个真实项目

> 被问 **1** 次｜来源：llm-master｜答案 81 字

假设录友正在给电商系统增加“退款审批”功能。
这个功能涉及业务规则、数据库、权限、测试、工单和发布。
正确做法不是把所有要求塞进一个超级 Prompt，而是按问题分层。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 61. 面试官追问：为什么不加一个专门的 loadskill 工具

> 被问 **1** 次｜来源：AgentGuide｜答案 80 字

因为不需要。`read_file` 已经能读 SKILL.md，复用现有工具比加新工具更简洁。而且不加专用工具意味着 Skill 机制对 Harness 是零增量的。

---

> 出处：`AgentGuide/docs/04-interview/18-agent-interview-playbooks/agent-skills-procedural-memory-playbook.md`

## 62. MCP 和 Plugin 到底是什么关系

> 被问 **1** 次｜来源：llm-master｜答案 79 字

MCP 是连接协议，解决“Claude 怎么调用外部系统”。
Plugin 是分发包，解决“怎么把 MCP 配置连同 Skills、Agents、Hooks 一起发给别人”。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 63. 适合什么场景

> 被问 **1** 次｜来源：zero2Agent｜答案 77 字

- 有多个专业领域的 Agent（开发/运维/分析）
- 团队共享操作规范（代码风格、部署流程）
- 减少 System Prompt 膨胀
- 定制化 Claude Code 行为

> 出处：`zero2Agent/learn-agent-survey/11-skills-claudecode/index.md`

## 64. 从零开始，应该按什么顺序配置

> 被问 **1** 次｜来源：llm-master｜答案 71 字

不要第一天就安装几十个 Plugin、接十几个 MCP、开一队 Subagents。
配置越多，冲突、权限和上下文成本也越高。
建议按问题出现的顺序来：

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 65. SDD 为什么重要

> 被问 **1** 次｜来源：llm-master｜答案 55 字

很多文章会说 SDD 可以“提升代码质量”。
没错，但这句话太泛。
它真正重要的地方，是重新分配了 AI 开发里的注意力。

> 出处：`llm-master/docs/interview/llm/spec_driven_development_interview.md`

## 66. 什么内容不要写进去

> 被问 **1** 次｜来源：llm-master｜答案 53 字

`CLAUDE.md` 最大的问题不是没人写。
而是很多人越写越长，最后变成项目垃圾场。
以下内容不建议写进去。

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 67. 三个框架是什么？怎么冒出来的

> 被问 **1** 次｜来源：llm-master｜答案 52 字

面试官会问："你了解OpenClaw、Hermes Agent、Claude Code吗？它们分别是什么？"

> 出处：`llm-master/docs/interview/llm/agent_framework_comparison.md`

## 68. 第四步：只为明确场景创建 Subagent

> 被问 **1** 次｜来源：llm-master｜答案 47 字

优先做安全审查或大范围只读探索。
运行 `/agents` 检查它能用哪些工具、模型和 Skills。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 69. CLAUDE.md 应该放在哪里

> 被问 **1** 次｜来源：llm-master｜答案 46 字

这块是最容易乱的地方。
Claude Code 的 memory 不是只有一个位置。
常见位置有这几类。

> 出处：[`llm-master/docs/llm/claude/claude_md.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-012-为什么你总是在重复教育-Claude-Code.md)

## 70. 第二步：把重复出现的流程做成一个 Skill

> 被问 **1** 次｜来源：llm-master｜答案 39 字

从最常复制的发布、评审或排障流程开始。
运行 `/skills` 检查描述和作用域。

> 出处：[`llm-master/docs/llm/claude/claude_code_toolkit_guide.md`](../09-AI编程与CodingAgent/知识点/1-Claude Code能力体系总览/09-1-001-为什么只会和-Claude-Code-聊天-迟早会乱.md)

## 71. 什么时候选哪个

> 被问 **1** 次｜来源：llm-master｜答案 22 字

面试官会问："这三个框架分别适合什么场景？"

> 出处：`llm-master/docs/interview/llm/agent_framework_comparison.md`

## 72. 面试怎么回答

> 被问 **1** 次｜来源：llm-master｜答案 12 字

下面给几组面试高频问题。

> 出处：[`llm-master/docs/interview/llm/ai_enhanced_development_openspec_superpowers_gstack.md`](../19-大厂面经实录/知识点/13-Vibe Coding与AI增强开发面经/19-13-004-AI-增强开发和-Vibe-Coding-的区别是什么.md)

## 73. 为什么需要 Skills

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 74. Skill 到底是什么

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 75. 什么时候应该写 Skill

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 76. 面试官可能继续追问什么

> 被问 **1** 次｜来源：llm-master｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 77. 落地 SDD 最容易踩哪些坑

> 被问 **1** 次｜来源：llm-master｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 78. 面试官问 SDD，怎么回答

> 被问 **1** 次｜来源：llm-master｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 79. CLAUDE.md：先让 Claude 知道“这个项目怎么干”

> 被问 **1** 次｜来源：llm-master｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）