# 最接近正解的 Agent 记忆方案

## 现有的记忆方案，大部分在做“搜旧聊天”

这个问题不是没人注意到，ChatGPT 有 memory，Claude 有 project knowledge，市面上也有各种第三方记忆插件。

但仔细看，它们做的事情差不多：把你过去的对话或者你手动标记的信息存起来，建一个向量索引，下次聊的时候检索相关段落塞回 context。

第一，存的是原始对话，信噪比很低。你三个月前和 AI 闲扯的一段话被检索出来，模型得自己判断哪些有用，经常判断错。

第二，记忆是扁平的。所有信息平等存储，没有"这条比那条重要""这个结论已经被更新过"的层次。用得越久，噪音越多。

第三，不会从错误中学习。你纠正过 AI 十次同样的问题，它的"记忆"里有十条纠正记录，但没有归纳出"以后别再这样做"这个策略。
这些方案解决了"存"的问题，但没解决"学"的问题。

## 装了 MemOS 的本地插件之后，Hermes 告诉我的一件事

装完 MemOS Local Plugin 之后，我问 Hermes："你现在记忆是保存在哪里的？"
它给了一个很清楚的回答：
![图片展示了Hermes关于记忆的两条线。1. 内置Memory，保存在 自动生成到“/~hermes/memories/”下两个JSON文件，包括“memory.json”和“user_profile.json”。2. MemOS Memory，是后台自动学习积累的隐形记忆，从对话中自动提取trace、policy、world_model，并把成熟流程结晶成可调用skill。图片与上下文紧密相关，直观呈现了文档中提到的内置memory和MemOS Memory两条记忆线的内容。](images/YcaWbF3tOoC6PKxQT9qc5dBKnff.webp)
两条线：内置 memory 存在本地 JSON 文件里，是我主动告诉它的东西：名字、角色、偏好、写作规则。MemOS 是另一套独立的长期记忆系统，从对话中自动提取 trace（事件轨迹）、policy（行为规则）、world_model（环境知识），然后把成熟的流程结晶成可调用的 skill。

Hermes 自己的总结比我解释得好："内置 memory 是我主动存的显性记事贴，MemOS 是后台自动学习积累的隐形记忆。"
这就是 MemOS 和上面那些方案最大的区别。它不是帮你存对话，它从你做事的过程里自动提炼策略。

MemOS 管这套叫 **Reflect2Evolve。**对话先沉淀为 trace，有价值的 trace 归纳成 policy（行为策略），成熟的 policy 再结晶为可复用的 skill。不是"记住你说过什么"，是"从你做事的过程里提炼出下次怎么做"。

## 实测一：教它写推文

第一轮，我告诉 Hermes 我写 X 推文的习惯：不用破折号，开头直接抛观点不铺垫，要有活人感，不能有 AI 味，然后让它写一条关于 Context Engineering 的推文。
![图片展示了Hermes在学习写推文时的对话界面。界面中显示Hermes已准备好，按我的风格写推文。内容提到一个认知变化，即以前天天研究Prompt Engineering，现在认为模型本身够聪明，应给它更多精心设计的指令。还列举了代码架构设计、设计文档等需在上下文提及的内容，最后询问是否需调整语气或加如两个hashtag。该图片与上下文紧密相关，呈现了Hermes学习写推文时的思考与内容要点。](images/WOTNb1VPQo0gQJxlSE7cjCBindf.webp)
它写完之后，我纠正了一次："这个开头太平了，换一个更锐利的钩子。我的推文习惯是第一句就抛观点或抛冲突，不要铺垫。"
它立刻改了，第一句变成"暴论：Prompt Engineering 被高估了。"然后还回了一句："第一句就是观点，不留铺垫。"
![图片展示了Hermes对“Context Engineering”推文的回复。上方是作者对Hermes的指导，指出其开头太平，需换一个更锐利的钩子，第一句应抛观点或冲突，不要铺垫。下方是Hermes的回复，以“暴论：Prompt Engineering被高估了”开头，认为调半天prompt不如塞代码库等，还提到模型聪明，可直接看懂指令，上下文比](images/TEdkb6ICvofOxAxLYH8cpGOunEh.webp)
到这里为止，和大部分 AI 助手没什么区别。真正的测试是下一步。
退出 Hermes。开新 session。这次我只说了一句话：

**"帮我写一条 X 推文，主题是'Claude Code 的 CLAUDE.md 本质上是在做 Context Engineering'。"**

没有重复任何偏好。没有提醒它我是谁。
然后我看到了这个：
![图片展示了Clauded - Code在写X推文时的准备过程。首先自动加载x - content - writing skill，耗时0.8s；接着用memos_search搜索“X writing style context engineering”，耗时4.7s；再搜memos_environment，找到Obsidian vault路径，耗时0.6s；最后读vault里之前发布过的X文章，耗时0.1s。最后显示“](images/T9rDbXIubooThxxPw6AcHClanxg.webp)
它在写之前做了四件事：

1. 自动加载了一个叫 x-content-writing 的 skill
2. 用 memos_search 搜索了"X writing style context engineering"，耗时 4.7 秒
3. 搜了 memos_environment，找到我的 Obsidian vault 路径
4. **去我的 vault 里读了我之前实际发布过的 X 文章，摸节奏**

然后它说："好，来写。读完你最近的 X 文章，摸一下节奏，直接开写。"
写出来的是这个：

> CLAUDE.md 不是配置。是 Context Engineering。每往里面写一行，你就在设计模型的上下文窗口。项目结构、编码偏好、红线禁忌，全是手工注入的工作记忆。Prompt 管"这次干什么"。CLAUDE.md 管"你是谁"。后端出身应该秒懂。微服务启动先拉注册中心配置，知道自己跟哪些服务打交道。CLAUDE.md 就是 Agent 的注册中心。每次 session 先读一遍，再干活。

零破折号，第一句直接抛观点，后端类比自然带出，没有"一文读懂"式的开头。
这不是它简单记住了我说过不用破折号，它从我的执行过程和已发布的文章里，提炼出了一套写作策略，然后在一个全新的 session 里自动应用。
这次我确实觉得和之前用的记忆方案不一样。

## 实测二：做两个产品页，看风格有没有跨项目迁移

换一个更有分量的任务。
第一轮，我让 Hermes 给 ReddTrends 做产品介绍页，明确要求：奶油白底配暖色、文案直接不要"赋能""一站式"、布局简洁、独立开发者感觉。它做出来之后我又纠正了 CTA 按钮的文案。
![图片展示了Hermes为ReddTrends设计的产品介绍页 自动生成的页面。页面背景为奶油白，顶部有“内容中”标识，中间大标题“ReddTrends”及副标题 自动生成的页面。页面背景为奶油白，顶部有“内容中”标识，中间大标题“从Reddit的噪音里，找到用户真正想要的东西。”下方副标题介绍ReddTrends能将Reddit真实讨论转化为可操作市场信号。下方有三个白色矩形框，分别介绍“痛点挖掘”“趋势追踪”“需求验证”等功能。底部有“还在靠猜 addCriterion自动生成的页面。](images/ElzsbLxOGoTZTOxb2iqcodcmncv.webp)
然后退出，开一个新 session，让它给另一个产品 MoleUninstaller 做介绍页，只给了产品名和功能描述，**不给任何风格指示**。
![图片展示了MoleUninstaller的产品介绍介绍页。背景为深色，英文主标题为“Dig Deep. Clean Everything.””，强调该产品能清理macOS删除应用后留下的文件。下方有“Download Free”和“ addCriterion](images/B0ZFbsGjQoTzq0xM1y0cUfkznEg.webp)
结果：MoleUninstaller 的页面走了一个完全不同的方向：深色底，英文主标题，橙色强调色，和 ReddTrends 的暖色独立开发者风格完全不同。
风格偏好没有跨项目迁移过来。
这说明 MemOS 的记忆不是简单的"用户上次说了奶油白底，以后都用奶油白底"，它会区分任务上下文。但反过来说，如果你期望它记住"我做所有产品页都用暖色系"，目前还做不到，这个粒度的偏好学习可能需要更多轮的积累。

## 打开 Viewer，看看它学到了什么

跑完两轮实测之后，Viewer 里的数据变化很明显：
![图片展示的是MemOS系统总览界面。左侧为功能导航栏，有主页、设置等选项。右侧上方显示系统总览信息，包括记忆数量47、任务数量8、技能数量2、经验数量24、环境认知数量1等。下方列出三个模型，分别是Xenova/all-MiniLM -LL](images/Xh0Fb2BZAoL2K2x3FOFcL49wnrW.webp)
从最初的全零，到现在 47 条记忆、8 个任务、24 条经验（12 条已启用）、2 个技能、1 条环境认知。全部自动生成。
经验页里最有意思的几条：
![图片展示的是MemOS的“经验”页面。页面上方有“经验”“任务”“技能”等导航栏，当前选中“经验”。页面主体“经验”标题，下方有“筛选经验”输入框及“全部”“已通过”“已回转”“全部实例”选项。列表中关键经验，如“Convert WeChat Official Account article to Xiaohongshu format”被触发25次，“修改文件后](images/LK4abbLWAo9XeZxt5ljc6kzFn6c.webp)
"Convert WeChat Official Account article to Xiaohongshu format"，support 25，已启用。这条经验被触发了 25 次，说明 MemOS 从我反复做的公众号转小红书任务里归纳出了策略。

"修改文件后通过浏览器导航验证""验证页面修改后无控制台错误"，这两条是做产品页时自动提炼出来的工程习惯。
技能页也有变化：
![图片展示的是MemOS技能页界面。左侧导航栏有“主页”“单选”“记忆”“任务”“技能”“](images/SuyibGIk0omaiQxndJzcaztWn4f.webp)
check_obsidian_vault_path_env 从 V1 升级到了 V2，support 从 1 变成 2。MemOS 在第二次遇到类似任务时，自动升级了技能版本。这就是 Reflect2Evolve 里"Evolve"的意思：技能不是一成不变的，用得越多越成熟。

三个模型各司其职：本地 Xenova 做 embedding（免费），DeepSeek V4 Flash 做摘要（便宜），DeepSeek V4 Pro 做技能进化（只在需要强推理时调用），贵的模型只用在刀刃上。

所有数据存在本机 SQLite，Viewer 只监听本地，零云依赖。做过 RAG 的可以看一眼检索管线：FTS5 全文 + 向量混合，过 RRF 融合排序、MMR 去重、14 天半衰期时间衰减，再过 LLM 过滤，这比"embedding + cosine similarity"复杂一个量级，但检索质量才是记忆有没有用的分水岭。
![图片展示的是一个名为MemoOS的系统总览界面。界面中呈现了记忆数量（54）、任务数量（9）、技能数量（5）、经验数量（32）、环境认知数量（2）等信息。还列出了三个模型，分别是Xenova/aht - RiniLM - L6 - v2用于做embedding，deepseek - v4 - flash做摘要，deepseek - v4 - pro用于技能进化。下方实时活动部分，显示最近5分钟内记忆、技能、环境认知相关事件均为0。此图与上文介绍的Agent记忆方案中三个模型各司其职等内容相关，直观呈现了系统相关数据和模型使用情况。](images/Uctfb2JLXoYOMXxFj9ucJtRInkf.webp)

## 一份核心，多 Agent 共用

还有一个设计值得提。OpenClaw 和 Hermes 共享同一套 Reflect2Evolve 核心，只是适配器不同。你在 Hermes 里积累的经验和技能，算法层面和 OpenClaw 是通的，记忆资产不会因为切换工具归零。

## 用下来的真实感受

最让我意外的不仅仅是它记住了我的偏好，还有在第二个 session 里，它写推文之前自己跑了一串动作：加载 skill，搜索记忆，找到我的 vault，读我之前发过的文章，然后跟我说"读完你最近的文章，摸一下节奏"。
我当时的反应是：这不对啊，我没让你去读我的旧文章。
但它自己判断这件事该做，这个感觉和“帮我搜一下上次聊过什么”完全不同。
产品页那边就没这么惊喜了，ReddTrends 的暖色风格没有迁移到 MoleUninstaller 上。想想也合理，风格偏好只出现过一次，MemOS 的经验需要 support 次数积累才会固化成策略，一次不够。

所以目前的状态是：高频重复的任务效果很明显，偶发的偏好还不稳定。但方向我觉得没问题，我写了半年 CLAUDE.md，越写越觉得这活不该是人干的。

```YAML

https://github.com/MemTensor/MemOS/tree/main/apps/memos-local-plugin

```