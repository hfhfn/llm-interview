<title>04-Agent核心原理-其他高频与杂项-4</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **49 题**｜多来源命中 49 题｜有成型答案 41 题。  
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。  
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 03全连接层的优缺点

> 被问 **2** 次｜来源：AIGC-Interview-Book｜答案 4550 字  
> 其他问法：3、全连接层的优缺点

- 1. 全连接层的主要优点是什么？
- 2. 全连接层在特征整合方面有什么优势？
- 3. 全连接层的实现难度如何？为什么？
- 4. 全连接层对非线性关系的拟合能力如何？
- 5. 全连接层在分类任务中的优势体现在哪里？
- 6. 全连接层的结构灵活性体现在什么方面？
- 7. 为什么全连接层适合作为网络的输出层？
- 8. 全连接层在小数据集上的表现如何？
- 9. 全连接层的计算逻辑是否容易理解和调试？
- 10. 全连接层与其他层（如卷积层）结合时，能发挥什么优势？
- 11. 全连接层的主要缺点是什么？
- 12. 全连接层参数数量过多会导致什么问题？
- 13. 全连接层为什么容易发生过拟合？
- 14. 全连接层在处理高维输入时存在什么局限性？
- 15. 全连接层的计算效率如何？为什么？
- 16. 全连接层对输入数据的空间结构信息利用程度如何？
- 17. 全连接层在处理大尺寸图像时会面临什么问题？
- 18. 全连接层的存储开销主要来自哪里？
- 19. 为什么全连接层在深度学习网络中的占比逐渐降低？
- 20. 全连接层对噪声的鲁棒性如何？
- 21. 如何缓解全连接层参数过多的问题？
- 22. Dropout技术如何改善全连接层的过拟合问题？
- 23. 正则化（L1、L2）对全连接层的作用是什么？
- 24. 能否用其他层替代全连接层的功能？举例说明。
- 25. 全连接层与全局平均池化层（GAP）相比，各有什么优缺点？
- 26. 全连接层在移动端部署时面临什么挑战？
- 27. 如何在保持全连接层性能的同时减少其计算量？
- 28. 全连接层的“全连接”特性在哪些场景下会成为劣势？

…（答案因过长被截断）

> ⚠️ 答案较长（4550 字），此处截断，完整原文见 AIGC-Interview-Book/深度学习基础/03_网络层.md

## 2. 如何测试 AI 生成代码的正确性

> 被问 **2** 次｜来源：zero2Agent｜答案 3348 字  
> 来源：蚂蚁集团 Agent 开发一面 【字节实习Agent开发一面追问：代码Agent生成结果有效性/准确率量化】【小红书 Agent 岗一面追问：Agent 自主生成测试程序的实现】 / [字节中国交易与广告 AI 全栈二面](https://www.nowcoder.com/feed/main/detail/0f77410f8b1b4daca879d5ff99c7ae07) / [蚂蚁 Agent 开发一面](https://www.nowcoder.com/feed/main/detail/39451cad5d2245b491d16778f2a9ca01)；本轮追问：看程序找出当前程序中存在的问题，然后进行修改（[本轮追问](https://www.nowcoder.com/discuss/926928449204129792)）；本轮追问：站在测试开发角度，怎么验证功能是否符合预期？（[本轮追问](https://www.nowcoder.com/discuss/927594784770764800)）；本轮追问：AI 生成代码后，怎么做测试校验和部署测试？（[本轮追问](https://www.nowcoder.com/feed/main/detail/d0be5ebcc6a0480d8975498fba408250)）；本轮追问：这个项目中哪些代码和设计是你亲自完成的，哪些是 AI Coding 辅助完成的？你如何验收 AI 生成的代码？（[本轮追问](https://www.nowcoder.com/feed/main/detail/ed25d2f60ddc4436b0139a7c52e62a61)）；本轮追问：AI智能体编写的SQL出现错误，如何发现并处理？（[4399-agent开发面经](https://www.nowcoder.com/feed/main/detail/b040e00a505344deac8f0d2b4968b171)）；本轮追问：除了编译成功和测试通过，还应该使用哪些标准评价代码结果？（[9.14小红书 PE（产品工程师/全栈方向--实习）二面 (流程泡到9.21挂)](https://www.nowcoder.com/discuss/929891805049421824)）；[度小满 AI 全栈二面](https://www.nowcoder.com/discuss/931952631340077056)；本轮追问：会让 AI 提前生成测试吗？只做函数单测，还是也做整体测试？（[9.15快手二面AI应用](https://www.nowcoder.com/feed/main/detail/5356d768dc7a4c62a989ee425bef7b12)）；[合肥某头部企业软件开发实习生面试问题汇总（时长1个小时）](https://www.nowcoder.com/feed/main/detail/d2c3a96201704d98b060db827c0ca808)；[美团ai全栈二面](https://www.nowcoder.com/feed/main/detail/064725eb6da14cda9efabb2a51a68681)；[虾皮秋招 研发工程师](https://www.nowcoder.com/feed/main/detail/dcb2bf1c6b7c4b6a9f4c095ba9329bce)

**新手答**：“跑一下看能不能通过。”
**高手答**：
“跑一下”只能验证“能不能运行”，不能验证“逻辑对不对”。AI 生成的代码最危险的问题不是编译报错，而是**看起来能跑、但行为不符合预期**。
测试 AI 生成代码的正确性，分**三个层次**：
**第一层：静态验证（零成本、秒级反馈）**

| 检查项 | 工具 | 能抓什么问题 |
|-|-|-|
| 类型检查 | TypeScript / mypy | 参数类型不匹配、返回值类型错误 |
| Lint 规则 | ESLint / Ruff | 代码风格违规、常见 bug 模式 |
| …（答案因过长被截断） |  |  |

> ⚠️ 答案较长（3348 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/11-ai-code-testing/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/11-ai-code-testing.md`  
> …（答案因过长被截断）

## 3. 为什么离开当前公司？下一份工作最看重什么

> 被问 **2** 次｜来源：zero2Agent｜答案 2889 字

#大模型# oc #agent开发# 面经 #秋招# 实习 #应届生# 字节 #牛客AI配图神器#

12
2
26
分享
真题解析
浏览
755
大家都在搜：agent面经
9
一键发评
蹲架构细节
接好运
耐忍王
技能体系求分享
Prompt调优太真实
快捷表情
畅所欲言吧～
图片
话题
表情
同时转发到我的动态
评论
全部评论(12)
推荐
最新
楼层
哈哈哈，你是老六
门头沟学院 大数据开发工程师
这个有后续吗
点赞
回复
分享
发布于 08-02 21:09
北京
来自Android客户端
回复TA
后续啥时候出
有后续踢踢我👋
蹲后续消息😆
盼后续更新
期待后续内容😜
offerF助
楼主
回复
offer了
点赞
回复
发布于 昨天 15:57
北京
来自Android客户端
哈哈哈，你是老六
门头沟学院 大数据开发工程师
有后续流程吗
点赞
回复
分享
发布于 08-02 21:09
北京
来自Android客户端
哈哈哈，你是老六
门头沟学院 大数据开发工程师
看着聊的还挺多呢
点赞
回复
分享
发布于 08-02 21:09
北京
来自Android客户端
offerF助
楼主
回复
有的 需要可以帮忙过面试
点赞
回复
发布于 08-02 22:28
北京
来自Android客户端
Throw7_Expert
门头沟学院 Java
OC就好，拷打都值了
点赞
回复
分享
发布于 07-30 17:59
上海
稳赢秋招的人在查天气
门头沟学院 测试工程师
Python的GIL、Attention、TUI架构放一桌问，也太猛了
点赞
回复
分享
发布于 07-30 17:29
湖南
努力找工作
门头沟学院 Java
Prompt调优修一类坏一类，这题太像真实线上问题了
点赞
回复
分享
发布于 07-30 17:17
广东
vibe_78
门头沟学院 算法工程师
oc就值了，接好运
点赞
回复
分享
发布于 07-30 16:51
浙江
秋招赶场忘了吃早餐
门头沟学院 前端工程师
二面开始问插桩原理，我已经想退出会议了
点赞
回复
分享
发布于 07-30 16:51
湖南
求职小伙伴
门头沟学院 Java
Agent二面问到Skills体系和Badcase定位，这项目要很熟才能扛得住
点赞
回复
分享
发布于 07-30 16:44
北京
St0rm
门头沟学院 C++
这场真不是一般的拷打
点赞
回复
分享
发布于 07-30 14:49
北京
相关推荐
offerF助
07-29 19:21
Université d’Auvergne-Clermont-Ferrand 1 信息技术岗
滴滴 agent开发二面
一、架构对比与源码理解
Q1： 对比Claude Code和Hermes在设计模式上有什么区别？为什么不同的应用场景会有不同的设计？ ... 查看更多
Ignatius_2...：二面还要求读框架源码，滴滴这个岗门槛不低
发面经攒人品
6
5
21
分享
ai_learner
07-29 17:07
门头沟学院 人工智能
字节跳动 AI Agent 秋招一面
面试时间：7月21号
面试官问的很细，即使提前准备了2天也还是被追问的瑟瑟发抖，来发个面经攒攒人品 ... 查看更多
查看12道真题和解析
6
15
55
分享
Sunny_rain\_
07-31 21:21
已编辑
门头沟学院 全栈开发
双非大二下周入职阿b有什么需要注意的
   岗位是agent后端
长图
我的求职进度条
1
5
收藏
分享
可盐可甜梗小姐
07-30 16:32
百度_开发测试实习生(实习员工)
字节agent测评一面（data）
7月29日（44分钟）
1、自我介绍 ... 查看更多
查看10道真题和解析
4
7
10
分享
calm_79
07-30 14:52
门头沟学院 算法工程师
快手AI Agent开发一面面经
面试时间：7月20日
面试岗位：AI Agent开发 ... 查看更多
查看25道真题和解析
10
13
96
分享
全站热榜
更多
从已读不回到9个offer，我靠这9个投递细节翻盘
8044
字节AI全栈开发一面面经(已过)
5927
半导体秋招，其实不止芯片公司能看
5825
…（答案因过长被截断）

> ⚠️ 答案较长（2889 字），此处截断，完整原文见 zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-07-29-字节Agent开发二面（依旧被拷打但OC版）.md`　知识点  
> #大模型# oc #agent开发# 面经 #秋招# 实习 #应届生# 字节 #牛客AI配图神器#  
> 12  
> 2  
> 26  
> 分享  
> 真题解析  
> 浏览  
> 755  
> 大家都在搜：agent面经  
> 9  
> 一键发评  
> 蹲架构细节  
> 接好运  
> 耐忍王  
> 技能体系求分享  
> Prompt调优太真实  
> 快捷表情  
> 畅所欲言吧～  
> 图片  
> 话题  
> 表情  
> 同时转发到我的动态  
> 评论  
> 全部评论(12)  
> 推荐  
> 最新  
> 楼层  
> 哈哈哈，你是老六  
> 门头沟学院 大数据开发工程师  
> 这个有后续吗  
> 点赞  
> 回复  
> 分享  
> 发布于 08-02 21:09  
> 北京  
> 来自Android客户端  
> 回复TA  
> 后续啥时候出  
> 有后续踢踢我👋  
> 蹲后续消息😆  
> 盼后续更新  
> 期待后续内容😜  
> offerF助  
> 楼主  
> 回复  
> offer了  
> 点赞  
> 回复  
> 发布于 昨天 15:57  
> 北京  
> 来自Android客户端  
> 哈哈哈，你是老六  
> 门头沟学院 大数据开发工程师  
> 有后续流程吗  
> 点赞  
> 回复  
> 分享  
> 发布于 08-02 21:09  
> 北京  
> 来自Android客户端  
> 哈哈哈，你是老六  
> 门头沟学院 大数据开发工程师  
> 看着聊的还挺多呢  
> 点赞  
> 回复  
> 分享  
> 发布于 08-02 21:09  
> 北京  
> 来自Android客户端  
> offerF助  
> 楼主  
> 回复  
> 有的 需要可以帮忙过面试  
> 点赞  
> 回复  
> 发布于 08-02 22:28  
> 北京  
> 来自Android客户端  
> Throw7_Expert  
> 门头沟学院 Java  
> OC就好，拷打都值了  
> 点赞  
> 回复  
> 分享  
> 发布于 07-30 17:59  
> 上海  
> 稳赢秋招的人在查天气  
> 门头沟学院 测试工程师  
> Python的GIL、Attention、TUI架构放一桌问，也太猛了  
> 点赞  
> 回复  
> 分享  
> 发布于 07-30 17:29  
> 湖南  
> 努力找工作  
> 门头沟学院 Java  
> Prompt调优修一类坏一类，这题太像真实线上问题了  
> 点赞  
> 回复  
> 分享  
> 发布于 07-30 17:17  
> 广东  
> vibe_78  
> 门头沟学院 算法工程师  
> oc就值了，接好运  
> 点赞  
> 回复  
> 分享  
> 发布于 07-30 16:51  
> 浙江  
> …（答案因过长被截断）

## 4. 你的实习薪酬期望是多少

> 被问 **2** 次｜来源：zero2Agent｜答案 2362 字

21. 请综合评价一下自己，包括优势和不足。
六、候选人反问

#面经##发面经攒人品##找实习##实习##AI应用##AI##面试问题记录##面试#

2
2
18
分享
真题解析
浏览
1186
大家都在搜：agent面经
9
一键发评
FOSHO是哪家
忍耐王
谁问你了....
二面挂了？
长视频项目细节
快捷表情
畅所欲言吧～
图片
话题
表情
同时转发到我的动态
评论
全部评论(2)
推荐
最新
楼层
给您一个offer行不行
鸟取环境大学 算法工程师
又是一年找工作，欢迎加入我们
点赞
回复
分享
发布于 08-01 22:00
江苏
来自iOS客户端
回复TA
求职进度咋样
接好运
一起加油呀💪
求面经收藏📑
祝早日上岸🎉
jiavyi
暨南大学珠海校区 Java
评价来了个转折是什么情况
点赞
回复
分享
发布于 07-21 12:01
广东
来自iOS客户端
相关推荐
想要成为大佬的王土豆
07-26 21:55
四川轻化工大学 Python
想跳槽，现在这个简历还需要补充什么才能找到Agent的开发呢？
二本院校毕业，非计算机专业，是信息与计算科学，归属于数学类，但是学过Python，然后毕业之后找了一个Python开发的工作，在成都干到了现在，已经差不多3年了，一直在这家公司，想要往上走，按照现在这个市场 ... 查看更多
长图
点赞
2
1
分享
Code_Agent
07-24 19:49
广西大学 算法工程师
快手 AI应用开发 一面
1. 请做一下自我介绍2. 介绍一下 PulseGate 实时内容风险拦截系统，为什么没有全部交给 Agent 处理？答案：PulseGate 接收直播评论、举报和内容变更事件，根据规则、轻量模型和人工审核结果决定放行、限流、折叠 ... 查看更多
AI-Agent面试实战...
点赞
1
14
分享
Luxlord
07-16 17:47
河海大学 Java
嘉为科技 ai应用开发
7.15 1.自我介绍
2.讲讲你的项目哪个钻研的最久?怎么学的?做了什么?(我说的拼团) ... 查看更多
疯狂变强的张昭奋：好难，感觉自己无法入行
查看24道真题和解析
7
11
25
分享
程序员小白条
07-22 20:09
门头沟学院 Java
AI 开发高频面试题
岗位：大模型应用开发1. 问题：什么是 RAG？RAG 相比直接 Prompt 有哪些优缺点？题解RAG（Retrieval-Augmented Generation，检索增强生成）：先从私有知识库检索相关上下文，再把检索结果连同用户问题送入 ... 查看更多
查看5道真题和解析
4
10
18
分享
Ot3
07-30 21:09
商丘工学院 Python
Agent开发
做了一个代码agent，但是只跑在控制台里，没有tui界面能行吗，需不需要再整个tui
点赞
2
1
分享
全站热榜
更多
从已读不回到9个offer，我靠这9个投递细节翻盘
8044
字节AI全栈开发一面面经(已过)
5927
半导体秋招，其实不止芯片公司能看
5825
字节剪映Agent一面，跪了！！！
5197
感觉今年嵌入式硬件也不好投啊。。
5197
这一天终于到了….
3320
今年字节卡学历吗
3087
好恶心，男实习生把我的泳装照设成手机壁纸
2940
腾讯天美_应届实习_游戏客户端_一面面经
2926
一个 Skill，把你的项目经历变成简历亮点🔥
2912
创作者周榜
更多
雾行0x00
更新了爆文
字节跳动 后端开发(实习)
2.1W
osillow
更新了爆文
中南大学 Java
9511
牛客小飞舞
非技术top1
蚌埠第二中学 保险理赔
8348
Musennnn
更新了爆文
黑龙江大学 人工智能
7649
头比板子硬
通信/硬件top1
北京航空航天大学 嵌入式软件工程师
6553
Wrong_Answer_on_pretest_1
苏州大学 Unity3D客户端
5294
能跑就不改
武汉大学 C++
5180
AIGC小白入门记
浙江大学 算法工程师
4206
牛客872774558号
门头沟学院 运维工程师
4173
零世界的我们
哈尔滨工业大学 Web前端
3367
正在热议
更多
…（答案因过长被截断）

> ⚠️ 答案较长（2362 字），此处截断，完整原文见 zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-07-20-某小厂AI应用开发Agent开发---二面.md`　知识点  
> 21. 请综合评价一下自己，包括优势和不足。  
> 六、候选人反问  
> #面经##发面经攒人品##找实习##实习##AI应用##AI##面试问题记录##面试#  
> 2  
> 2  
> 18  
> 分享  
> 真题解析  
> 浏览  
> 1186  
> 大家都在搜：agent面经  
> 9  
> 一键发评  
> FOSHO是哪家  
> 忍耐王  
> 谁问你了....  
> 二面挂了？  
> 长视频项目细节  
> 快捷表情  
> 畅所欲言吧～  
> 图片  
> 话题  
> 表情  
> 同时转发到我的动态  
> 评论  
> 全部评论(2)  
> 推荐  
> 最新  
> 楼层  
> 给您一个offer行不行  
> 鸟取环境大学 算法工程师  
> 又是一年找工作，欢迎加入我们  
> 点赞  
> 回复  
> 分享  
> 发布于 08-01 22:00  
> 江苏  
> 来自iOS客户端  
> 回复TA  
> 求职进度咋样  
> 接好运  
> 一起加油呀💪  
> 求面经收藏📑  
> 祝早日上岸🎉  
> jiavyi  
> 暨南大学珠海校区 Java  
> 评价来了个转折是什么情况  
> 点赞  
> 回复  
> 分享  
> 发布于 07-21 12:01  
> 广东  
> 来自iOS客户端  
> 相关推荐  
> 想要成为大佬的王土豆  
> 07-26 21:55  
> 四川轻化工大学 Python  
> 想跳槽，现在这个简历还需要补充什么才能找到Agent的开发呢？  
> 二本院校毕业，非计算机专业，是信息与计算科学，归属于数学类，但是学过Python，然后毕业之后找了一个Python开发的工作，在成都干到了现在，已经差不多3年了，一直在这家公司，想要往上走，按照现在这个市场 ... 查看更多  
> 长图  
> 点赞  
> 2

>

> 分享  
> Code_Agent  
> 07-24 19:49  
> 广西大学 算法工程师  
> 快手 AI应用开发 一面  
> 1. 请做一下自我介绍2. 介绍一下 PulseGate 实时内容风险拦截系统，为什么没有全部交给 Agent 处理？答案：PulseGate 接收直播评论、举报和内容变更事件，根据规则、轻量模型和人工审核结果决定放行、限流、折叠 ... 查看更多  
> AI-Agent面试实战...  
> 点赞

>

> 14  
> 分享  
> Luxlord  
> 07-16 17:47  
> 河海大学 Java  
> 嘉为科技 ai应用开发  
> 7.15 1.自我介绍  
> …（答案因过长被截断）

## 5. ColumnQdrantRepository 在这条链路里负责什么

> 被问 **2** 次｜来源：ai-agents-from-zero｜答案 1864 字  
> 其他问法：MetricQdrantRepository 在这条链路里负责什么

项目对应文件路径：`shopkeeper-agent/app/repositories/qdrant/column_qdrant_repository.py`

```Python

class ColumnQdrantRepository:
    # 字段向量统一写入这个 collection
    collection_name = "column_info_collection"
    def __init__(self, client: AsyncQdrantClient):
        self.client = client
    async def ensure_collection(self):
        if not await self.client.collection_exists(self.collection_name):
            await self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config=VectorParams(
                    # 必须和 Embedding 模型输出维度一致
                    size=app_config.qdrant.embedding_size,
                    # 用余弦距离衡量文本语义相似度
                    distance=Distance.COSINE,
                ),
            )
    async def upsert(
        self,
        ids: list[str],
        embeddings: list[list[float]],
        payloads: list[dict],
        batch_size: int = 10,
    ):
        # 三个列表必须保持同一顺序，才能正确拼成 Qdrant 需要的向量记录
        points: list[PointStruct] =
            PointStruct(id=id, vector=embedding, payload=payload)
            for id, embedding, payload in zip(ids, embeddings, payloads)

        for i in range(0, len(points), batch_size):
            await self.client.upsert(
                collection_name=self.collection_name,
                # 分批写入，降低单次 upsert 压力
                points=points[i : i + batch_size],
            )

```

这个仓储层主要负责两件事：

1. 确保字段 collection 已经建好
2. 把已经准备好的向量点稳定写入 `Qdrant`

这里的职责边界也很清楚：`Service` 决定一个字段该拆成哪些 point，`Repository` 负责 collection 创建和批量落库。
这里还可以再多看懂两个实现细节。
第一个细节是 `ensure_collection()` 里的这段配置：

```Python

VectorParams(
    # collection 的向量维度必须和 Embedding 输出维度一致
    size=app_config.qdrant.embedding_size,
    # 字段语义召回通常用余弦距离比较文本向量相似度
    distance=Distance.COSINE,
)

```

…（答案因过长被截断）

> ⚠️ 答案较长（1864 字），此处截断，完整原文见 ai-agents-from-zero/实战项目-电商问数/9-字段与指标检索能力构建.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `ai-agents-from-zero/实战项目-电商问数/9-字段与指标检索能力构建.md`　知识点  
> 项目对应文件路径：`shopkeeper-agent/app/repositories/qdrant/metric_qdrant_repository.py`

```Python

class MetricQdrantRepository:
    collection_name = "metric_info_collection"
    def __init__(self, client: AsyncQdrantClient):
        self.client = client
    async def ensure_collection(self):
        if not await self.client.collection_exists(self.collection_name):
            await self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config=VectorParams(
                    # 必须和 Embedding 模型输出维度一致
                    size=app_config.qdrant.embedding_size,
                    # 指标语义召回同样使用余弦距离比较文本向量相似度
                    distance=Distance.COSINE,
                ),
            )
    async def upsert(
        self,
        ids: list[str],
        embeddings: list[list[float]],
        payloads: list[dict],
        batch_size: int = 10,

```

> …（代码块因答案过长被截断）

## 6. 给你场景，就是环境异常了，你就进行切换，那后面环境正常了，有自动恢复的手段吗，怎么做的

> 被问 **2** 次｜来源：zero2Agent｜答案 1604 字

我直接说不能自动恢复，我就讲了讲我那个粗糙的项目。

1. 好的，假如你现在就遇到这种场景，需要处理，你打算怎么做呢

然后面试官就说我的方法做得太粗糙了，肯定不能这么做，然后指点了一下

1. 看了你项目，你应该对 api 提供商的接口都很熟吧，能讲讲他们的区别吗
2. 你的项目有用过 mcp 吗，能介绍一下吗
3. 你的 mcp 是不是为了学习而写的，你觉得这种算不算是一种过度设计呢
4. 我看你简历说你还会 langragh，可以给我讲讲吗
5. 你有对 langragh 进行二次开发吗

我回答没有，然后就开始写题了
leetcode mid

1. 你对我们公司了解吗，之前的面试官跟你讲过工作时间吗

反问环节
面试官很温柔，也很好。

---

#### vp 电商 一面

> 发布日期：2026-08-12  
> 来源：https://www.nowcoder.com/feed/main/detail/64c0631bfa1d4dfa9be3d5956f8a3b97

归档说明：保留原帖完整面试流程，并保持原有顺序；已移除账号、学校、作者所在地、个人结果、互动区和相关推荐，未补充答案或改写问题。

---

最近遇到的故障怎么处理
工作地意向，询问跳槽原因
开发一个测试Agent，需要交付什么
Agent的用户规模（日活、数据处理量）。
agent任务自动分配机制如何涉及
Agent出错的兜底机制。
Agent架构调用链路举例
MCP框架的选型与传输协议。
Agent的bad case及调试方式。
Text to SQL了解吗
tRPC Go与原生gRPC的差异。
gRPC的服务发现与负载均衡机制。
GMP调度模型
GC STW 了解吗？
重构项目一致性与易用性
回滚机制与AB测试系统的应用。
流量分桶机制与AB结果显著性判定（P值）。
multi agent的分配机制，以及Leader Agent挂掉时的兜底方案。
异步队列的消息丢失风险
过往项目中未达成目标或遭遇重大挫折的经历。
如何快速上手AI内容
引入Open Spec规范时团队的接受度与推进难点
日常AI编码提效
AI频繁打断解决
测试拖慢交付解决。
研发效能体系中质量与速度平衡。
Agent评测漏测后的优化

---

#### DeepSeek Agent开发岗三面，再面一轮就offer啦！！！

> AIGC小白入门记 | 08-03 21:48

**标签**：我的求职进度条、大厂实习后，我收获了什么...
**来源**：https://www.nowcoder.com/discuss/913902338543259648

---

DeepSeek Agent开发岗三面，再面一轮就offer啦！！！
DeepSeek Agent开发岗三面，再面一轮就offer啦！！！
面完出来，我在地铁上反复回味了两个小时。
这次的面试体验跟之前高德那次完全不同。高德是压力感拉满，DeepSeek这轮面完反而有点上头。面试官像一个经验丰富的技术合伙人，全程在跟我"聊设计"，而不是"考知识点"。
整个面试接近一个半小时，从项目架构一路深挖到评测体系、Badcase回流、Loop Engineering，中间还穿插了一道手撕算法。能感觉到对方是真的在评估你能不能独立负责一个Agent项目。
说实话面到后半程我已经有点兴奋了，因为讨论的问题正好是我最近一直在琢磨的方向。
下面整理一下还记得的问题和自己的一些复盘。

1. 自我介绍

开门见山问了这个问题。我大概花了两分钟，把自己的技术背景、最近一年主要做的事情、以及对Agent开发这个方向的兴趣点说了一下。
要点：不要背简历，要突出"你解决了什么问题"和"你为什么想做这个方向"。

1. 重点介绍AI私人助理项目

面试官对这个项目很感兴趣，让我详细讲一下。
我介绍的是一个AI私人助理，能接入日历、邮件、待办事项、知识库，帮用户做日程管理和信息汇总。用户可以说"帮我整理一下下周的日程并提醒我准备会议材料"，Agent会自动查询日历、生成待办、设置提醒。
面试官没有打断我，等我介绍完之后才开始提问。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-08-12-pdd-提前批-ai-agent-2面.md`　知识点  
> 我直接说不能自动恢复，我就讲了讲我那个粗糙的项目。

1. 好的，假如你现在就遇到这种场景，需要处理，你打算怎么做呢

> 然后面试官就说我的方法做得太粗糙了，肯定不能这么做，然后指点了一下

1. 看了你项目，你应该对 api 提供商的接口都很熟吧，能讲讲他们的区别吗
2. 你的项目有用过 mcp 吗，能介绍一下吗
3. 你的 mcp 是不是为了学习而写的，你觉得这种算不算是一种过度设计呢
4. 我看你简历说你还会 langragh，可以给我讲讲吗
5. 你有对 langragh 进行二次开发吗

> 我回答没有，然后就开始写题了  
> leetcode mid

1. 你对我们公司了解吗，之前的面试官跟你讲过工作时间吗

> 反问环节  
> 面试官很温柔，也很好。

## 7. 实际运行输出怎么读

> 被问 **2** 次｜来源：ai-agents-from-zero｜答案 1534 字  
> 其他问法：实际运行输出怎么看

在项目根目录运行：`uv run python -m app.tools.tavily_tool`
一次真实输出会先看到工具监控事件：

```Plaintext

[Monitor:tool_start] 开始执行工具: 网络搜索工具

```

这说明 `internet_search` 里的 `monitor.report_tool(...)` 已经生效：工具真正请求 Tavily 之前，先把“网络搜索工具开始执行”这件事汇报给监控模块。后面接着才是 Tavily 返回的搜索结果。
下面是把实际输出压缩后的结构，重点看字段，不需要把很长的网页正文都放进教程或报告里：

```Python

{
    "answer": None,
    "follow_up_questions": None,
    "images":
    "query": "2026中国法定节假日放假安排表，我天天都想要放假",
    "request_id": "6005dc62-...",
    "response_time": 0.75,
    "results":

            "title": "国务院办公厅关于2026年部分节假日安排的通知",
            "url": "http://www.scio.gov.cn/zdgz/jj/202511/t20251110_938367.html",
            "content": "经国务院批准，现将2026年元旦、春节、清明节、劳动节、端午节、中秋节和国庆节放假调休日期的具体安排通知如下...",
            "score": 0.86981434,
            "raw_content": None,

            "title": "國務院辦公廳關於2026年部分節假日安排的通知 - 中國政府網",
            "url": "http://big5.www.gov.cn/gate/big5/www.gov.cn/gongbao/2025/issue_12406/202511/content_7048922.html",
            "content": "經國務院批准，現將2026年元旦、春節、清明節、勞動節、端午節、中秋節和國慶節放假調休日期的具體安排通知如下...",
            "score": 0.8215175,
            "raw_content": None,

        "... 其余结果省略 ..."

}

```

这段输出里有几个很值得注意的点：

| 现象 | 说明 |
|-|-|
| `answer` 是 `None` | 当前调用主要拿搜索结果列表，不依赖 Tavily 直接生成最终答案 |
| `follow_up_questions` 是 `None`、`images` 是空列表 | 本次搜索没有返回追问建议和图片，这不是报错 |
| `request_id` 有值 | 每次 Tavily 请求的追踪 ID，排查接口问题时有用 |
| …（答案因过长被截断） |  |

> ⚠️ 答案较长（1534 字），此处截断，完整原文见 ai-agents-from-zero/实战项目-深度研搜/10-网络搜索子智能体与Tavily工具.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `ai-agents-from-zero/实战项目-深度研搜/12-RAGFlow子智能体与知识库准备.md`　知识点  
> 运行知识库示例：

```Bash

uv run -m app.ragflow.knowledge_demo

```

> 如果创建成功，终端会打印类似下面的内容。实际字段很多，不需要逐个背下来，先看几个关键字段就够了：

```Plaintext

创建知识库成功：
  'document_count': 0,
  'chunk_count': 0,
  'embedding_model': 'text-embedding-v3@Tongyi-Qianwen',
  'llm_id': 'qwen-flash@Tongyi-Qianwen',
  'id': 'ab8e7870510c11f18369b59a2b1324d3',
  'name': '乌萨奇的知识库',
  ...
},ab8e7870510c11f18369b59a2b1324d3

```

> 这段输出重点看四件事：

| 输出字段 | 说明 |
|-|-|
| `创建知识库成功` | 说明 API Key、服务地址和 RAGFlow SDK 初始化都已经跑通 |
| `id` | 这是 RAGFlow 知识库的 Dataset ID，后续上传文件、查询知识库时会用到 |
| `embedding_model` / `llm_id` | 说明本次知识库使用了哪个 Embedding 和 LLM，要和页面模型配置一致 |
| …（答案因过长被截断） |  |

## 8. 字段向量索引的主流程

> 被问 **2** 次｜来源：ai-agents-from-zero｜答案 1531 字  
> 其他问法：指标向量索引的主流程

项目对应文件路径：`shopkeeper-agent/app/services/meta_knowledge_service.py`

```Python

async def _save_column_info_to_qdrant(self, column_infos: list[ColumnInfo]):
    await self.column_qdrant_repository.ensure_collection()
    # 暂存“待向量化文本 + 业务 payload”，此时还不是 Qdrant 的 PointStruct
    points: list[dict] =
    for column_info in column_infos:
        points.append(

                # 一个字段会拆成多个 point，所以 point id 不能直接复用 column_info.id
                "id": uuid.uuid4(),
                # 字段名也作为一个语义入口，例如 order_amount
                "embedding_text": column_info.name,
                # payload 保存完整字段上下文，方便检索命中后直接使用
                "payload": asdict(column_info),

        )
        points.append(

                "id": uuid.uuid4(),
                # 字段描述更接近用户自然语言表达，例如“订单金额”
                "embedding_text": column_info.description,
                "payload": asdict(column_info),

        )
        for alia in column_info.alias:
            points.append(

                    "id": uuid.uuid4(),
                    # 每个别名单独建 point，用来覆盖“销售额”“成交金额”等不同说法
                    "embedding_text": alia,
                    "payload": asdict(column_info),

            )
    embeddings: list[list[float]] =
    embedding_texts = [point["embedding_text"] for point in points]
    # 分批调用 Embedding，避免单次请求过大
    embedding_batch_size = 20
    for i in range(0, len(embedding_texts), embedding_batch_size):
        batch_embedding_texts = embedding_texts[i : i + embedding_batch_size]
        # 返回顺序要和输入文本顺序一致，后面才能和 id、payload 对齐
        batch_embeddings = await self.embedding_client.aembed_documents(
            batch_embedding_texts
        )
        embeddings.extend(batch_embeddings)

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（1531 字），此处截断，完整原文见 ai-agents-from-zero/实战项目-电商问数/9-字段与指标检索能力构建.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `ai-agents-from-zero/实战项目-电商问数/9-字段与指标检索能力构建.md`　知识点  
> 项目对应文件路径：`shopkeeper-agent/app/services/meta_knowledge_service.py`

```Python

async def _save_metrics_to_qdrant(self, metric_infos: list[MetricInfo]):
    await self.metric_qdrant_repository.ensure_collection()
    points: list[dict] =
    for metric_info in metric_infos:
        points.append(

                # 一个指标会拆成多个 point，所以每个 point 都需要独立 ID
                "id": uuid.uuid4(),
                "embedding_text": metric_info.name,
                "payload": asdict(metric_info),

        )
        points.append(

                "id": uuid.uuid4(),
                "embedding_text": metric_info.description,
                "payload": asdict(metric_info),

        )
        for alia in metric_info.alias:
            points.append(

                    "id": uuid.uuid4(),

```

> …（代码块因答案过长被截断）

## 9. 如何估算 All-Reduce/All-to-All 通信量并实现计算通信重叠？拓扑和 RDMA 如何影响结果

> 被问 **2** 次｜来源：zero2Agent｜答案 1505 字  
> 来源：[阶跃星辰 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/320def38cd484da3bb26b01932996ef2)、[快手 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/eccb5cafdfce452c8d56374ef070685d)、[字节 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/b99b6a7c7ff54453a2451d43488ade5a)、[AI Infra 小厂面经](https://www.nowcoder.com/feed/main/detail/166e576d5afa4a298cf9492ed51bed04)、[数坤科技 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/f6b2716a6e1b4c0f96564ca06af3609b)、[阿里控股 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/7d75c82afe80416ea8a489a18b79b144)、[爱奇艺 AI 平台研发面经](https://www.nowcoder.com/discuss/918635351327924224)【[华为 - 大模型算法岗（AI Infra / 训练优化）](https://www.nowcoder.com/discuss/926272625410674688)追问：如何优化分布式推理中的 AllReduce 通信？】【[阿里巴巴（阿里云）- Agent Infra](https://www.nowcoder.com/discuss/926273487512113152)追问：如何优化分布式 AllReduce 通信？；如何平衡多机多卡推理中的通信与计算？】；[腾讯混元 AI Infra 一面](https://www.nowcoder.com/feed/main/detail/848f8b4430be4385ba403732f3a64cd0)

**新手答**：“All-Reduce 用 Ring，通信和反向计算异步执行就能隐藏开销。”
**高手答**：
先从并行切分推导每次 Collective 的参与组、Payload 和依赖，再用 `通信时间 ≈ 启动时延 × 轮次 + 字节数 / 有效带宽` 建模。All-Reduce 常用于聚合梯度或 TP 部分结果；MoE 的 All-to-All 还会受 Token 路由不均和 Straggler 影响。重叠不是简单开异步：只有某个 Bucket 已就绪且后续计算不依赖其结果时，才能用独立 Stream/通信引擎覆盖，并要防止计算和通信争抢同一带宽。实际性能还取决于 NVLink/NVSwitch、PCIe、NUMA、跨机网络和 RDMA 路径。最终用 Timeline 检查依赖与空洞，并按拓扑选择分组、Bucket 和 Collective 算法。
**追问补充**：通信 payload 先按实际张量元素数乘 dtype 字节数计算，注意当前张量是否已经分片。对 N 卡、每卡输入 M 字节的 Ring All-Reduce，单卡发送量约为 `2 × (N−1) / N × M`，全体发送量为单卡量乘 N，不能混用统计口径。结果只需每卡分片可用 Reduce-Scatter，需要完整结果再 All-Gather；以时间线验证是否真正与计算重叠。
**差距在哪**：新手只背通信算子，高手能从张量形状估量、识别依赖，并用真实拓扑验证重叠。

---

> 出处：`zero2Agent/learn-agent-interview/17-ai-infra/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/17-ai-infra.md`  
> …（答案因过长被截断）

## 10. 时间紧张，“快速上线规则方案”和“训练一个更智能的 AI 方案”之间怎么选

> 被问 **2** 次｜来源：zero2Agent｜答案 1386 字  
> 来源：网易 AI Agent 开发实习；[阿里国际 Agent 开发三面](https://www.nowcoder.com/feed/main/detail/747f07e71f4448bebdce6ada5de800cd)；[字节中国交易与广告 AI 全栈二面](https://www.nowcoder.com/feed/main/detail/0f77410f8b1b4daca879d5ff99c7ae07)；[秋招第二挂 小红书](https://www.nowcoder.com/feed/main/detail/90c05c87e0414708976ab28b20a51d36)

**新手答**：“先上规则方案，后面再换 AI。”
**高手答**：
方向没错，但决策框架不能只有“先上再说”。需要从三个维度判断：
**1. 问题的确定性**

| 确定性 | 特征 | 推荐方案 |
|-|-|-|
| 高确定性 | 规则可穷举、边界清晰、异常少 | 规则引擎，AI 是过度设计 |
| 中确定性 | 大部分可枚举，少量长尾 case | 规则 + AI 兜底（混合方案） |
| 低确定性 | 输入多变、无法穷举、需要泛化 | 必须上 AI，规则撑不住 |

**2. 数据就绪度**
没有训练数据或标注数据，AI 方案就是空中楼阁。这时候先上规则不是妥协，是**唯一选择**——同时用规则方案跑线上积累数据，为后续 AI 方案准备训练集。
**3. 切换成本**
架构设计时预留 AI 接入口：

```Plaintext

用户请求 → 路由层 → 规则引擎（当前）
                  → AI 模型（预留接口，AB 测试切换）

```

如果一开始就把规则逻辑写死在业务代码里，后面换 AI 的改造成本会很高。好的做法是把决策逻辑抽象成**策略接口**，规则和 AI 只是两种实现。
混合方案要先写清责任矩阵：合规红线、资格校验、金额上限和不可逆操作由规则做硬约束；模型负责意图理解、语义判断和规则难以穷举的长尾。两者都输出结构化决策，携带规则/模型版本、置信度、证据和拒绝原因。发生冲突时，硬性 deny 不得被模型覆盖；模型低置信或证据不足时回退规则或转人工；确需模型覆盖的软规则必须有显式白名单、审计和业务 owner，而不是让最后返回的结果自然胜出。
上线前用历史流量回放比较“纯规则、纯模型、混合策略”，按关键风险、长尾覆盖、误拒、人工率、延迟和成本切片；上线时先 shadow，再按租户或场景灰度，并同时保留旧规则与模型版本以便回滚。模型学习线上数据前要过滤规则兜底和人工修改造成的选择偏差，避免把临时策略重新学成永久事实。
**核心认知**：这道题考的不是“AI 还是规则”的二选一，而是你有没有**渐进式落地**的工程思维——先用确定性方案兜底，同时积累数据和信任，再逐步引入 AI。90% 的生产系统都是这么演进的。
**追问补充**：即使预判 Token 偏高，也不能直接投入更复杂方案：流量规模、真实质量收益、训练数据和长尾分布往往不确定，过早建设可能增加研发、延迟和维护成本。应先设成本、质量和容量门槛，用小流量或离线回放验证，达到触发条件再切换，并提前保留策略接口。
**差距在哪**：新手的“先上规则后面换”缺乏判断框架。高手从问题确定性、数据就绪度、切换成本三个维度给出决策依据，且在架构上预留了演进空间。面试官考的是你对 AI 落地的务实认知——不是“AI 万能”，而是“什么时候该用什么”。

---

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：网易 AI Agent 开发实习；[阿里国际 Agent 开发三面](https://www.nowcoder.com/feed/main/detail/747f07e71f4448bebdce6ada5de800cd)；[字节中国交易与广告 AI 全栈二面](https://www.nowcoder.com/feed/main/detail/0f77410f8b1b4daca879d5ff99c7ae07)；[秋招第二挂 小红书](https://www.nowcoder.com/feed/main/detail/90c05c87e0414708976ab28b20a51d36)  
> **新手答**：“先上规则方案，后面再换 AI。”  
> **高手答**：  
> 方向没错，但决策框架不能只有“先上再说”。需要从三个维度判断：  
> **1. 问题的确定性**

| 确定性 | 特征 | 推荐方案 |
|-|-|-|
| 高确定性 | 规则可穷举、边界清晰、异常少 | 规则引擎，AI 是过度设计 |
| 中确定性 | 大部分可枚举，少量长尾 case | 规则 + AI 兜底（混合方案） |
| 低确定性 | 输入多变、无法穷举、需要泛化 | 必须上 AI，规则撑不住 |

> **2. 数据就绪度**  
> 没有训练数据或标注数据，AI 方案就是空中楼阁。这时候先上规则不是妥协，是**唯一选择**——同时用规则方案跑线上积累数据，为后续 AI 方案准备训练集。  
> **3. 切换成本**  
> 架构设计时预留 AI 接入口：

```Plaintext

用户请求 → 路由层 → 规则引擎（当前）
                  → AI 模型（预留接口，AB 测试切换）

```

> 如果一开始就把规则逻辑写死在业务代码里，后面换 AI 的改造成本会很高。好的做法是把决策逻辑抽象成**策略接口**，规则和 AI 只是两种实现。  
> …（答案因过长被截断）

## 11. 生成内容哪些环节需要人工审核，如何设计人机协同闭环

> 被问 **2** 次｜来源：zero2Agent｜答案 1195 字  
> 来源：[携程 AI 应用开发二面（已oc）](https://www.nowcoder.com/feed/main/detail/781cfc04e3bc4697acf0a5c913543a28)；本轮追问：如果让AI一次性生成成千上万行代码，代码审查（Code Review）应该交由AI自动审，还是由人工审核？人机审查的边界在哪里？（[9.20 汇川技术 数字化全栈工程师 一面](https://www.nowcoder.com/feed/main/detail/28032c48a90c4f69827704deb3fae34c)）；[美团Agent一面凉经](https://www.nowcoder.com/feed/main/detail/18fa4134edb14e8c901787ee5cd33ace)；[10.10 无锡赫玛科技](https://www.nowcoder.com/feed/main/detail/24a0ee8b5d2c4d65aaf5fc1e18bfcc23)；[秋招-字节跳动-抖音电商-Agent开发一/二/三面](https://www.nowcoder.com/discuss/937314680270311424)

**新手答**：“涉及事实准确性、敏感内容、品牌风险和最终发布的内容，通常需要运营人工审核。”
**高手答**：
人工审核不应覆盖所有内容，而应集中在高风险和机器不确定的环节：发布前审核事实、敏感主题、版权与隐私线索、品牌语气及关键业务结论；低风险内容可自动放行，并保留抽检。系统先用规则、分类器和模型评审做预筛，输出风险标签、证据片段和置信度，再按风险等级路由给运营、专业人员或升级负责人。审核结果要结构化记录为通过、修改、拒绝及原因，修改后的内容需再次校验，避免人工改坏或绕过安全检查。用抽检集、误放率、误拦率、处理时延、申诉率和线上事故复盘评估闭环；对重复问题回流提示词、知识库、策略和训练数据。还要控制权限、审计日志、隐私暴露和单点人工瓶颈，不能把人工审核当作绝对正确保证。
对大段代码应采用人机分层：AI 先做格式、依赖、静态扫描、测试生成和逐文件风险摘要，必须在隔离环境编译运行并检查权限、数据访问和关键路径；人工聚焦架构变更、鉴权、并发、迁移、外部副作用及高风险告警，不能仅凭 AI 通过结论合并。高风险或测试覆盖不足时由人工强制签字，并保留差异、证据和审查记录。
**追问补充**：若当前只生成根因报告，Agent 不应直接执行修改；自动改代码会引入回滚、权限、测试不足和生产副作用风险，因此默认只生成补丁并由人工确认。差异无需逐行人工阅读，可让 AI 按模块聚类、标注风险、关联测试与证据，人工聚焦高风险和抽样复核。
**差距在哪**：浅层回答只会说“敏感内容人工审核”，面试官考察的是风险分层、审核路由、可追溯反馈和人力成本之间的工程闭环。

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：[携程 AI 应用开发二面（已oc）](https://www.nowcoder.com/feed/main/detail/781cfc04e3bc4697acf0a5c913543a28)；本轮追问：如果让AI一次性生成成千上万行代码，代码审查（Code Review）应该交由AI自动审，还是由人工审核？人机审查的边界在哪里？（[9.20 汇川技术 数字化全栈工程师 一面](https://www.nowcoder.com/feed/main/detail/28032c48a90c4f69827704deb3fae34c)）；[美团Agent一面凉经](https://www.nowcoder.com/feed/main/detail/18fa4134edb14e8c901787ee5cd33ace)；[10.10 无锡赫玛科技](https://www.nowcoder.com/feed/main/detail/24a0ee8b5d2c4d65aaf5fc1e18bfcc23)；[秋招-字节跳动-抖音电商-Agent开发一/二/三面](https://www.nowcoder.com/discuss/937314680270311424)  
> **新手答**：“涉及事实准确性、敏感内容、品牌风险和最终发布的内容，通常需要运营人工审核。”  
> **高手答**：  
> 人工审核不应覆盖所有内容，而应集中在高风险和机器不确定的环节：发布前审核事实、敏感主题、版权与隐私线索、品牌语气及关键业务结论；低风险内容可自动放行，并保留抽检。系统先用规则、分类器和模型评审做预筛，输出风险标签、证据片段和置信度，再按风险等级路由给运营、专业人员或升级负责人。审核结果要结构化记录为通过、修改、拒绝及原因，修改后的内容需再次校验，避免人工改坏或绕过安全检查。用抽检集、误放率、误拦率、处理时延、申诉率和线上事故复盘评估闭环；对重复问题回流提示词、知识库、策略和训练数据。还要控制权限、审计日志、隐私暴露和单点人工瓶颈，不能把人工审核当作绝对正确保证。  
> …（答案因过长被截断）

## 12. 平时用哪些AI协助开发

> 被问 **2** 次｜来源：zero2Agent｜答案 1150 字

GPT、Codex，GPT不可用了就接入Deepseek。其他特殊任务会用Gemini或者Doubao
手撕 有序数字数组原数组去重，O(1)空间复杂度
第一次写了个append的，空间复杂度不对
第二次写了个[low:high]的，空间复杂度也不对...
然后放弃了...
正确做法应该用快慢指针替换原数组if ... num[slow++] = num[fast], fast++,结束后用[:slowPointer]把去重后的数组返回
反问,公司技术栈？基础设施有哪些？业务？
Doris\ES\Redis\PGSQL\Grafana\K8s(最重要，最加分)\Clickhouse\MongoDB...
Bot（不是网安行业的马，就是传统Bot）、AI客服、低代码SaaS等
公司最核心的基础设施是K8s，看得出来有技术热情但是感觉你要学的还很多。

##### 人事面

上一家的薪资？
期望薪资？
高一点就行，更看重个人发展（对钱兴趣不是很大，能学到东西就够了，上家在Go侧已经没太多可学的了）
反问，部门构成？

##### 产品/测试面

你在之前公司怎么和产品对接的，流程、协作？
你在之前公司怎么和测试对接的，单元测试、QA、自测等？

---

#### hr 系统 一面

> 发布日期：2026-08-12  
> 来源：https://www.nowcoder.com/feed/main/detail/520a8fd058b64965a036b5c92376fc90

归档说明：保留原帖完整面试流程，并保持原有顺序；已移除账号、学校、作者所在地、个人结果、互动区和相关推荐，未补充答案或改写问题。

---

时延问题重构如何解决
推动上下游改方案，有没有遇到协作或推进上的问题？
AB 测试系统具体是什么？为什么要做这套系统，原来的问题是什么？
Agent 的具体技术选型是什么？
内外部这么多开源 Agent 轮子怎么选？
MCP 和 Skill 为什么这样组合，不用脚本/命令行？
知识库为什么单独拆出来，放在哪一层？
预发布环境怎么做自动化验证？
真实流量执行完，你怎么判断结果好不好？
从效果上（准召）怎么评估，不只是性能？
需求边界会不会造成额外沟通开销？非研发会不会嫌麻烦？
AI Coding 时代，软件工程经验还有没有价值？
什么是 AI native 团队？你们现在离它还有多远？
阻碍 AI first 的是什么？

---

#### pdd 提前批 ai agent 2面

> 发布日期：2026-08-12  
> 来源：https://www.nowcoder.com/feed/main/detail/8975c55d755b4741be8805be22280659

归档说明：保留原帖完整面试流程、原作者作答与面试官反馈，并保持原有顺序；已移除账号、学校、作者所在地、个人结果、互动区、相关推荐与推广，未补充答案或改写术语。

---

1. 自我介绍

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-08-12-Golang社招-·-二面、hr面、产品面-·-成都晓多科技Agent开发岗.md`　知识点  
> GPT、Codex，GPT不可用了就接入Deepseek。其他特殊任务会用Gemini或者Doubao  
> 手撕 有序数字数组原数组去重，O(1)空间复杂度  
> 第一次写了个append的，空间复杂度不对  
> 第二次写了个[low:high]的，空间复杂度也不对...  
> 然后放弃了...  
> 正确做法应该用快慢指针替换原数组if ... num[slow++] = num[fast], fast++,结束后用[:slowPointer]把去重后的数组返回  
> 反问,公司技术栈？基础设施有哪些？业务？  
> Doris\ES\Redis\PGSQL\Grafana\K8s(最重要，最加分)\Clickhouse\MongoDB...  
> Bot（不是网安行业的马，就是传统Bot）、AI客服、低代码SaaS等  
> 公司最核心的基础设施是K8s，看得出来有技术热情但是感觉你要学的还很多。

##### 人事面

> 上一家的薪资？  
> 期望薪资？  
> 高一点就行，更看重个人发展（对钱兴趣不是很大，能学到东西就够了，上家在Go侧已经没太多可学的了）  
> 反问，部门构成？

##### 产品/测试面

> 你在之前公司怎么和产品对接的，流程、协作？  
> 你在之前公司怎么和测试对接的，单元测试、QA、自测等？

## 13. 每次都查太麻烦，再想想

> 被问 **2** 次｜来源：zero2Agent｜答案 1047 字

整体面了快80分钟，学到很多，面试官技术确实很强

---

#### CVTE ai应用开发一面面经

> 发布日期：2026-08-14  
> 来源：https://www.nowcoder.com/feed/main/detail/fe214e3233344c859ec79076179115f1

归档说明：保留原帖完整面试流程，并保持原有顺序；已移除账号、学校、作者所在地、个人结果、互动区和相关推荐，未补充答案或改写问题。

---

1.自我介绍
2.rag进行检索的原理
3.prompt注入怎么解决
4.对于agent的prompt你一般会怎么写
5.上下文压缩怎么实现
6.文档切片都有哪些，你提到的按照语义进行切片是什么，原理是什么，是否会有硬编码上限
7.介绍一下进程和线程
8.线程竞争同一块资源怎么解决冲突；除了加锁是否还有别的办法
9.介绍一下java的jvm的内存是怎么划分的
10.ai现场面试编程题
进行到ai现场面试编程题时候我傻眼了，没带电脑，无法继续进行，不过面试官人很好，还安慰我，可惜

---

#### 阿里云ai全栈一面

> 发布日期：2026-08-13  
> 来源：https://www.nowcoder.com/feed/main/detail/e67dfce683ea4a82bbf6e48456a22b92

归档说明：保留原帖完整面试流程，并保持原有顺序；已移除账号、学校、作者所在地、个人结果、互动区和相关推荐，未补充答案或改写问题。

---

阿里云 秋招
AI全栈开发工程师
8月12日一面
1.自我介绍
2.算法题 力扣2958. 最多 K 个重复元素的最长子数组，用的阿里的平台，不能运行代码
3.问我是不是熟悉python，然后开始问python八股了
4.python的函数参数
5.\*和\*\*什么意思，怎么用
6.鸭子类型
7.说到迭代器，生成器，在这两方面问了一堆，比如他俩的区别，底层原理等等
8.数组切片的原理
9.如何检验agent生成代码的质量
10.如何提升agent生成代码的质量
11.agent原理
12.反问

---

#### 百度AI Infra提前批一面面经

> 发布日期：2026-08-13  
> 来源：https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420

归档说明：保留原帖完整面试流程，并保持原有顺序；已移除账号、学校、作者所在地、个人结果、互动区和相关推荐，未补充答案或改写问题。

---

昨天面的，下面是面试问题：
1.简单介绍一下自己的背景和经历。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 14. 你平时用什么AI ？一个需求给到你，你通常怎么用AI辅助完成开发

> 被问 **2** 次｜来源：zero2Agent｜答案 990 字

17 你在使用AI的过程中，会怎么拆需求、读代码、让模型改代码、跑测试和review结果？
🙌面试感想：
感觉学的还不够，还要继续努力

#发面经攒人品# #我的求职进度条# #牛客在线求职答疑中心# #如何成为1个AI工程师？#

5
1
10
分享
真题解析
浏览
367
大家都在搜：agent面经
收到1人送花1朵
9
一键发评
法本AI岗？
接好运
沾沾喜气
面经太硬核
求项目链接
快捷表情
畅所欲言吧～
图片
话题
表情
同时转发到我的动态
评论
全部评论(5)
推荐
最新
楼层
不知道怎么取名字\_
西安工程大学 嵌入式工程师
那就继续加油，抓住以后的每一个机会
点赞
回复
分享
发布于 08-03 22:21
陕西
回复TA
一起加油💪
接好运
期待下次成功
冲呀别放弃
加油必有offer
Star_Shiny
门头沟学院 推荐算法
收藏了
点赞
回复
分享
发布于 07-31 17:46
湖南
睡前刷手机必刷到深夜
门头沟学院 全栈开发
感谢分享
点赞
回复
分享
发布于 07-31 15:22
上海
龙珠传说
门头沟学院 Java
Agent Harness和Memory两个一起问，项目得真跑过才能答的好啊
点赞
回复
分享
发布于 07-31 14:07
辽宁
Urien_35
门头沟学院 后端工程师
上下文压缩连校验都问到了，法本这轮不算浅啊
点赞
回复
分享
发布于 07-31 13:35
上海
相关推荐
mimimi1
昨天 08:57
仲恺农业工程学院 前端工程师
现在这个时间段，别说前端了，全栈在珠海都难找工作
在珠海已经投了半个月的简历了，连面试机会都没有，年龄32岁也不算大吧，刚从珠海某电力行业大公司出来的，有人可以内推吗，全栈开发偏前端，懂linux运维。
2
3
收藏
分享
offer多多的丹尼尔很热情
07-28 21:03
广东工业大学 前端工程师
CVTE 视源股份 前端实习面经
一面 讲一下nestjs
ts对比js有什么不同 ... 查看更多
查看17道真题和解析
点赞
2
收藏
分享
牛客673413270号
07-30 15:13
哈尔滨商业大学 Java
哈尔滨亚信面经
没问啥啊感觉，不知道是不是KPI
数据库两条重复数据怎么删除 ... 查看更多
查看2道真题和解析
点赞
1
收藏
分享
在改简历的大老虎
08-03 16:32
已编辑
河南工业大学 人力资源其它
咱招聘的还能遇到正常人吗。。。
都说就业环境差，看看我们hr招聘的时候遇到的这些神人呢？还有正常人吗，我服了
2
17
1
分享
香脆炸粉
07-28 16:01
广东工业大学 Java
腾讯PCG-应用效能技术-日常实习一面凉经（发面经攒人品）

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-07-30-面经分享.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`　知识点  
> 17 你在使用AI的过程中，会怎么拆需求、读代码、让模型改代码、跑测试和review结果？  
> 🙌面试感想：  
> 感觉学的还不够，还要继续努力  
> #发面经攒人品# #我的求职进度条# #牛客在线求职答疑中心# #如何成为1个AI工程师？#  
> 5

>

> 10  
> 分享  
> 真题解析  
> 浏览  
> 367  
> 大家都在搜：agent面经  
> 收到1人送花1朵  
> 9  
> 一键发评  
> 法本AI岗？  
> 接好运  
> 沾沾喜气  
> 面经太硬核  
> 求项目链接  
> 快捷表情  
> 畅所欲言吧～  
> 图片  
> 话题  
> 表情  
> 同时转发到我的动态  
> 评论  
> 全部评论(5)  
> 推荐  
> 最新  
> 楼层  
> 不知道怎么取名字\_  
> 西安工程大学 嵌入式工程师  
> 那就继续加油，抓住以后的每一个机会  
> 点赞  
> 回复  
> 分享  
> 发布于 08-03 22:21  
> 陕西  
> 回复TA  
> 一起加油💪  
> 接好运  
> 期待下次成功  
> 冲呀别放弃  
> 加油必有offer  
> Star_Shiny  
> 门头沟学院 推荐算法  
> 收藏了  
> 点赞  
> 回复  
> 分享  
> 发布于 07-31 17:46  
> 湖南  
> 睡前刷手机必刷到深夜  
> 门头沟学院 全栈开发  
> 感谢分享  
> 点赞  
> 回复  
> 分享  
> 发布于 07-31 15:22  
> 上海  
> 龙珠传说  
> 门头沟学院 Java  
> Agent Harness和Memory两个一起问，项目得真跑过才能答的好啊  
> 点赞  
> 回复  
> 分享  
> 发布于 07-31 14:07  
> 辽宁  
> Urien_35  
> 门头沟学院 后端工程师  
> 上下文压缩连校验都问到了，法本这轮不算浅啊  
> 点赞  
> 回复  
> 分享  
> 发布于 07-31 13:35  
> 上海  
> 相关推荐  
> mimimi1  
> 昨天 08:57  
> 仲恺农业工程学院 前端工程师  
> 现在这个时间段，别说前端了，全栈在珠海都难找工作  
> 在珠海已经投了半个月的简历了，连面试机会都没有，年龄32岁也不算大吧，刚从珠海某电力行业大公司出来的，有人可以内推吗，全栈开发偏前端，懂linux运维。  
> 2

>

> 收藏  
> 分享  
> offer多多的丹尼尔很热情  
> 07-28 21:03  
> 广东工业大学 前端工程师  
> CVTE 视源股份 前端实习面经  
> 一面 讲一下nestjs  
> ts对比js有什么不同 ... 查看更多  
> 查看17道真题和解析  
> 点赞  
> 2  
> 收藏  
> 分享  
> …（答案因过长被截断）

## 15. AI 生成的代码线下测试没问题，上线后出了问题怎么办

> 被问 **2** 次｜来源：zero2Agent｜答案 875 字  
> 来源：字节实习二面

**新手答**：“回滚，然后重新让 AI 生成。”
**高手答**：
这个问题的核心是**线下和线上环境的差异导致测试覆盖不足**。回滚只是止血，关键是搞清楚为什么线下测没出来。
**第一步：定位“差在哪”**
线下测试和线上环境的常见差异：

| 差异维度 | 线下环境 | 线上环境 |
|-|-|-|
| 数据规模 | 几百条测试数据 | 百万级真实数据 |
| 并发量 | 单线程跑测试 | 高并发请求 |
| 数据分布 | 干净、均匀 | 存在脏数据、极端值、编码问题 |
| 依赖服务 | Mock 或测试环境 | 真实服务（可能超时、降级） |
| 配置差异 | 本地配置 | 线上配置（环境变量、Feature Flag） |

**第二步：分类处理**

```Plaintext

flowchart TB
    A[“线上问题”] --> B{“问题类型？”}
    B -->|”功能错误”| C[“对比线下/线上数据差异\n补充边界测试用例”]
    B -->|”性能问题”| D[“压测 + Profiling\n找到瓶颈”]
    B -->|”兼容性问题”| E[“检查依赖版本\n配置差异”]
    C --> F[“修复后加入回归套件”]
    D --> F
    E --> F

```

**第三步：建立防复发机制**

1. **线上流量回放**：录制线上真实请求，在测试环境回放。这是缩小线下/线上差异最有效的手段
2. **灰度发布**：AI 生成的代码不直接全量上线，先灰度 5% 流量，观察错误率和性能指标
3. **AI 代码标记**：在 git commit 中标记哪些代码是 AI 生成的，线上出问题时优先排查这些文件
4. **断言增强**：在 AI 生成的代码关键路径加 assertion，线上触发时直接报警而不是静默错误

**差距在哪**：新手的“回滚重新生成”是事后补救，没有分析根因。高手从定位差异（为什么线下没测出来）、分类处理（不同问题类型的排查路径）、防复发（流量回放/灰度/标记/断言）三层建立了系统化的应对方案。面试官考的是你对“测试环境和生产环境差异”的工程认知——这不是 AI 特有的问题，传统软件开发也一样，但 AI 生成代码的不可预测性让这个问题更突出。

---

> 出处：`zero2Agent/learn-agent-interview/11-ai-code-testing/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/11-ai-code-testing.md`  
> 来源：字节实习二面  
> **新手答**：“回滚，然后重新让 AI 生成。”  
> **高手答**：  
> 这个问题的核心是**线下和线上环境的差异导致测试覆盖不足**。回滚只是止血，关键是搞清楚为什么线下测没出来。  
> **第一步：定位“差在哪”**  
> 线下测试和线上环境的常见差异：

| 差异维度 | 线下环境 | 线上环境 |
|-|-|-|
| 数据规模 | 几百条测试数据 | 百万级真实数据 |
| 并发量 | 单线程跑测试 | 高并发请求 |
| 数据分布 | 干净、均匀 | 存在脏数据、极端值、编码问题 |
| 依赖服务 | Mock 或测试环境 | 真实服务（可能超时、降级） |
| 配置差异 | 本地配置 | 线上配置（环境变量、Feature Flag） |

> **第二步：分类处理**  
> **第三步：建立防复发机制**

1. **线上流量回放**：录制线上真实请求，在测试环境回放。这是缩小线下/线上差异最有效的手段
2. **灰度发布**：AI 生成的代码不直接全量上线，先灰度 5% 流量，观察错误率和性能指标
3. **AI 代码标记**：在 git commit 中标记哪些代码是 AI 生成的，线上出问题时优先排查这些文件
4. **断言增强**：在 AI 生成的代码关键路径加 assertion，线上触发时直接报警而不是静默错误

> **差距在哪**：新手的“回滚重新生成”是事后补救，没有分析根因。高手从定位差异（为什么线下没测出来）、分类处理（不同问题类型的排查路径）、防复发（流量回放/灰度/标记/断言）三层建立了系统化的应对方案。面试官考的是你对“测试环境和生产环境差异”的工程认知——这不是 AI 特有的问题，传统软件开发也一样，但 AI 生成代码的不可预测性让这个问题更突出。

---

## 16. FP8、NVFP4、INT8 与 W4A16 的数值格式、缩放粒度和硬件执行路径有何不同

> 被问 **2** 次｜来源：zero2Agent｜答案 850 字  
> 来源：[混元 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/2a9106374f0842c6af57cdb3acb51190)、[讯飞飞星 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/aed72ed951f54745b240e723df9a9f96)、[AI Infra 小厂面经](https://www.nowcoder.com/feed/main/detail/166e576d5afa4a298cf9492ed51bed04)、[智谱 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/846a09e34fea4fe9a7e14da2a88e3f72)、[摩尔线程 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/a908b218f4824f2bbae0dc8262aadf8c)

**新手答**：“位宽越低越省显存、速度越快，FP8 比 INT8 精度更好。”
**高手答**：
先区分存储格式、计算格式和累加格式。INT8 是定点量化，真实值由整数与 Scale/Zero Point 共同表达；W4A16 表示权重低位存储而激活保留较高精度，执行时可能需要解包和反量化。FP8 是低位浮点格式家族，不同指数/尾数分配在动态范围与精度间取舍；NVFP4 等格式还会绑定特定的分块缩放和硬件路径。Per-Tensor、Per-Channel、Per-Group 或更细粒度会影响 Scale 元数据、Kernel 复杂度和误差。最终收益取决于目标设备是否原生支持对应输入、乘法与累加路径，以及框架能否为实际 Shape 选择高效 Kernel；格式名称本身不能证明端到端更快。
**差距在哪**：新手只比较位宽，高手会核对 Scale、Accumulator、Kernel 和硬件支持组成的完整执行契约。

---

> 出处：`zero2Agent/learn-agent-interview/17-ai-infra/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/17-ai-infra.md`  
> 来源：[混元 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/2a9106374f0842c6af57cdb3acb51190)、[讯飞飞星 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/aed72ed951f54745b240e723df9a9f96)、[AI Infra 小厂面经](https://www.nowcoder.com/feed/main/detail/166e576d5afa4a298cf9492ed51bed04)、[智谱 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/846a09e34fea4fe9a7e14da2a88e3f72)、[摩尔线程 AI Infra 面经](https://www.nowcoder.com/feed/main/detail/a908b218f4824f2bbae0dc8262aadf8c)  
> **新手答**：“位宽越低越省显存、速度越快，FP8 比 INT8 精度更好。”  
> **高手答**：  
> 先区分存储格式、计算格式和累加格式。INT8 是定点量化，真实值由整数与 Scale/Zero Point 共同表达；W4A16 表示权重低位存储而激活保留较高精度，执行时可能需要解包和反量化。FP8 是低位浮点格式家族，不同指数/尾数分配在动态范围与精度间取舍；NVFP4 等格式还会绑定特定的分块缩放和硬件路径。Per-Tensor、Per-Channel、Per-Group 或更细粒度会影响 Scale 元数据、Kernel 复杂度和误差。最终收益取决于目标设备是否原生支持对应输入、乘法与累加路径，以及框架能否为实际 Shape 选择高效 Kernel；格式名称本身不能证明端到端更快。  
> **差距在哪**：新手只比较位宽，高手会核对 Scale、Accumulator、Kernel 和硬件支持组成的完整执行契约。

---

## 17. Mock 是怎么实现的？在自动化生成测试的场景下

> 被问 **2** 次｜来源：zero2Agent｜答案 822 字  
> 来源：抖音基础架构 Agent 一面

**新手答**：“用 `unittest.mock` 替换依赖。”
**高手答**：
Mock 的实现分三步：**识别依赖 → 生成 Mock 对象 → 注入测试**。
**第一步：识别需要 Mock 的依赖**
从 AST 和 import 分析中提取外部调用——数据库连接、HTTP 请求、文件 I/O、第三方 SDK 调用。判断标准是：**这个依赖在测试环境里能不能正常运行**。能运行的不 Mock，不能运行的才 Mock。
**第二步：生成 Mock 对象**
根据依赖的接口签名生成 Mock：

- 函数调用：Mock 返回值，类型和实际返回一致
- 类实例：Mock 整个类，保留方法签名，返回值用合理的默认值
- 异步调用：生成 `AsyncMock`，保持 `await` 语义

```Python

# 自动生成的 Mock 示例

@patch('module.db_client.query')
def test_get_user(mock_query):
    mock_query.return_value = {"id": 1, "name": "test"}
    result = get_user(1)
    assert result["name"] == "test"
    mock_query.assert_called_once_with(user_id=1)

```

**第三步：注入策略**
不同语言注入方式不同——Python 用 `@patch` 装饰器或 `with` 语句，Java 用依赖注入框架（Mockito），JavaScript 用 `jest.mock`。关键是 Mock 的粒度：Mock 太多会让测试脱离真实行为，Mock 太少会因为环境依赖跑不起来。
**差距在哪**：新手只知道用 Mock 库替换依赖。高手的回答展示了自动化场景下的完整 Mock 生成流程——先识别、再生成、再注入——且点出了 Mock 粒度的核心取舍。面试官考的不是你会不会用 Mock 库，而是你能不能让 Agent 自动决定“Mock 什么、怎么 Mock”。

---

> 出处：`zero2Agent/learn-agent-interview/02-tool-management/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/02-tool-management.md`  
> 来源：抖音基础架构 Agent 一面  
> **新手答**：“用 `unittest.mock` 替换依赖。”  
> **高手答**：  
> Mock 的实现分三步：**识别依赖 → 生成 Mock 对象 → 注入测试**。  
> **第一步：识别需要 Mock 的依赖**  
> 从 AST 和 import 分析中提取外部调用——数据库连接、HTTP 请求、文件 I/O、第三方 SDK 调用。判断标准是：**这个依赖在测试环境里能不能正常运行**。能运行的不 Mock，不能运行的才 Mock。  
> **第二步：生成 Mock 对象**  
> 根据依赖的接口签名生成 Mock：

- 函数调用：Mock 返回值，类型和实际返回一致
- 类实例：Mock 整个类，保留方法签名，返回值用合理的默认值
- 异步调用：生成 `AsyncMock`，保持 `await` 语义

```Python

# 自动生成的 Mock 示例

@patch('module.db_client.query')
def test_get_user(mock_query):
    mock_query.return_value = {"id": 1, "name": "test"}
    result = get_user(1)
    assert result["name"] == "test"
    mock_query.assert_called_once_with(user_id=1)

```

> **第三步：注入策略**  
> 不同语言注入方式不同——Python 用 `@patch` 装饰器或 `with` 语句，Java 用依赖注入框架（Mockito），JavaScript 用 `jest.mock`。关键是 Mock 的粒度：Mock 太多会让测试脱离真实行为，Mock 太少会因为环境依赖跑不起来。  
> …（答案因过长被截断）

## 18. 设计订单客服 Agent 时，如何处理转人工和意图识别调优

> 被问 **2** 次｜来源：zero2Agent｜答案 808 字  
> 来源：某 Java/Agent 岗面经（2026-08-12）；本轮追问：意图识别有误时有什么逻辑兜底？（[本轮追问](https://www.nowcoder.com/discuss/926539013991796736)）；本轮追问：是否有人工介入？（[本轮追问](https://www.nowcoder.com/feed/main/detail/39ba19b7cc204f339ce07a6aced7565b)）

**新手答**：“分类用户意图，查订单后回答；模型不会就转人工。”
**高手答**：
订单客服应采用“意图路由 + 确定性工作流 + LLM 交互”的混合架构。查物流、取消订单、退款等操作由带权限和幂等保护的业务工作流执行；LLM 负责理解表达、补槽位、解释结果和安抚情绪，不能自行编造订单状态或赔付规则。
转人工是一个显式状态，而不是失败后的兜底字符串。触发条件包括：用户主动要求；连续两轮未解决或重复表达；低置信度/多意图冲突；高风险退款、投诉和账号安全；工具连续失败；情绪升级。交接包要包含用户目标、订单号、已验证身份、已执行动作、工具结果、失败原因和最近关键对话，避免人工重新问一遍。
意图调优使用线上闭环：

1. 从“转人工后人工选择的真实原因”、用户纠正、重复提问和失败 Trace 中采集 hard cases。
2. 建分层标签体系，先区分咨询/操作/投诉，再细分业务意图；同时保留 `unknown` 和多标签能力。
3. 先做规则、Prompt、few-shot 和 query rewrite；若错误集中且样本稳定，再训练分类器或 SFT。
4. 用 macro-F1、关键意图召回率、误路由率、澄清率、转人工率和任务成功率共同评估；不能为了压低转人工率把高风险请求强留给 Agent。

**差距在哪**：新手把客服 Agent 视为问答机器人。高手把意图、业务动作、风险门禁、人工交接和数据回流组成闭环，并知道转人工率不是越低越好。

---

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：某 Java/Agent 岗面经（2026-08-12）；本轮追问：意图识别有误时有什么逻辑兜底？（[本轮追问](https://www.nowcoder.com/discuss/926539013991796736)）；本轮追问：是否有人工介入？（[本轮追问](https://www.nowcoder.com/feed/main/detail/39ba19b7cc204f339ce07a6aced7565b)）  
> **新手答**：“分类用户意图，查订单后回答；模型不会就转人工。”  
> **高手答**：  
> 订单客服应采用“意图路由 + 确定性工作流 + LLM 交互”的混合架构。查物流、取消订单、退款等操作由带权限和幂等保护的业务工作流执行；LLM 负责理解表达、补槽位、解释结果和安抚情绪，不能自行编造订单状态或赔付规则。  
> 转人工是一个显式状态，而不是失败后的兜底字符串。触发条件包括：用户主动要求；连续两轮未解决或重复表达；低置信度/多意图冲突；高风险退款、投诉和账号安全；工具连续失败；情绪升级。交接包要包含用户目标、订单号、已验证身份、已执行动作、工具结果、失败原因和最近关键对话，避免人工重新问一遍。  
> 意图调优使用线上闭环：

1. 从“转人工后人工选择的真实原因”、用户纠正、重复提问和失败 Trace 中采集 hard cases。
2. 建分层标签体系，先区分咨询/操作/投诉，再细分业务意图；同时保留 `unknown` 和多标签能力。
3. 先做规则、Prompt、few-shot 和 query rewrite；若错误集中且样本稳定，再训练分类器或 SFT。
4. 用 macro-F1、关键意图召回率、误路由率、澄清率、转人工率和任务成功率共同评估；不能为了压低转人工率把高风险请求强留给 Agent。

> **差距在哪**：新手把客服 Agent 视为问答机器人。高手把意图、业务动作、风险门禁、人工交接和数据回流组成闭环，并知道转人工率不是越低越好。

---

## 19. 有害内容安全改写如何兼顾风险控制与用户真实诉求，并验证语义保持

> 被问 **2** 次｜来源：zero2Agent｜答案 629 字  
> 来源：[中国电信风控 Agent 二面](https://www.nowcoder.com/feed/main/detail/22e18a3d20734429aec41b37744beadc)

**新手答**：“先检测敏感词，再让大模型把危险部分改得委婉一点。”
**高手答**：
先把“识别风险”和“改写内容”拆开。审核层根据组织的当前政策与场景输出风险类别、证据跨度、置信度和允许动作；处置层只能在授权范围内选择原样通过、最小删除/替换、澄清、转人工或拒绝。不要把模型输出称为法律合规结论，也不要让改写模型自行扩大或放宽政策。
改写前建立语义契约：用户合法目标、必须保留的实体/数字/立场、不得输出的操作性细节和可修改跨度。生成多个候选后，用独立检查器比较事实实体、否定关系、因果、语气和风险片段；高风险或语义差异大的候选转人工。评测集使用成对样本，覆盖引用、批判、求助、新闻、虚构和真实执行意图，同时观察风险残留率、合法内容误改率、语义保持和人工接受率。
[NIST GenAI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)将治理、部署前测试、内容来源和事件披露列为生成式 AI 风险管理的重要考虑，这些可用于组织检查清单，但不能替代适用场景的专业审查。
**差距在哪**：新手只做词语替换，高手分离政策判定与受约束改写，用证据、语义契约和独立验收控制“改安全了但意思也变了”的风险。

---

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：[中国电信风控 Agent 二面](https://www.nowcoder.com/feed/main/detail/22e18a3d20734429aec41b37744beadc)  
> **新手答**：“先检测敏感词，再让大模型把危险部分改得委婉一点。”  
> **高手答**：  
> 先把“识别风险”和“改写内容”拆开。审核层根据组织的当前政策与场景输出风险类别、证据跨度、置信度和允许动作；处置层只能在授权范围内选择原样通过、最小删除/替换、澄清、转人工或拒绝。不要把模型输出称为法律合规结论，也不要让改写模型自行扩大或放宽政策。  
> 改写前建立语义契约：用户合法目标、必须保留的实体/数字/立场、不得输出的操作性细节和可修改跨度。生成多个候选后，用独立检查器比较事实实体、否定关系、因果、语气和风险片段；高风险或语义差异大的候选转人工。评测集使用成对样本，覆盖引用、批判、求助、新闻、虚构和真实执行意图，同时观察风险残留率、合法内容误改率、语义保持和人工接受率。  
> [NIST GenAI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)将治理、部署前测试、内容来源和事件披露列为生成式 AI 风险管理的重要考虑，这些可用于组织检查清单，但不能替代适用场景的专业审查。  
> **差距在哪**：新手只做词语替换，高手分离政策判定与受约束改写，用证据、语义契约和独立验收控制“改安全了但意思也变了”的风险。

---

## 20. GPU 上的同步方法代码可能有哪些问题，如何排查

> 被问 **2** 次｜来源：zero2Agent｜答案 576 字  
> 来源：[本轮面经（文章 11）](https://www.nowcoder.com/feed/main/detail/64868531af8d424b8aa55f46e313b478)

**新手答**：“调用同步 API 等待 GPU 完成即可。”
**高手答**：先区分 host/device、stream/event 和 kernel 内线程同步。`cudaDeviceSynchronize()` 会等待设备上所有工作并把异步错误暴露到当前点，范围过大可能串行化；`cudaStreamSynchronize()` 只等待指定 stream，event 可表达跨 stream 依赖（具体语义可查 [CUDA Runtime API](https://docs.nvidia.com/cuda/cuda-runtime-api/group__CUDART__STREAM.html)）。代码还要检查是否在错误的 stream 上同步、是否遗漏 memory copy 的方向/生命周期、是否把 kernel launch 错误延迟到后续调用，以及同步是否发生在循环热路径。用 CUDA error check、event 计时和 Nsight Systems/Compute 对照依赖图，验证正确性后再缩小同步范围。
**差距在哪**：新手只会“全局同步”，高手能定位同步域、异步错误、生命周期和性能串行化。

---

> 出处：`zero2Agent/learn-agent-interview/17-ai-infra/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/17-ai-infra.md`  
> 来源：[本轮面经（文章 11）](https://www.nowcoder.com/feed/main/detail/64868531af8d424b8aa55f46e313b478)  
> **新手答**：“调用同步 API 等待 GPU 完成即可。”  
> **高手答**：先区分 host/device、stream/event 和 kernel 内线程同步。`cudaDeviceSynchronize()` 会等待设备上所有工作并把异步错误暴露到当前点，范围过大可能串行化；`cudaStreamSynchronize()` 只等待指定 stream，event 可表达跨 stream 依赖（具体语义可查 [CUDA Runtime API](https://docs.nvidia.com/cuda/cuda-runtime-api/group__CUDART__STREAM.html)）。代码还要检查是否在错误的 stream 上同步、是否遗漏 memory copy 的方向/生命周期、是否把 kernel launch 错误延迟到后续调用，以及同步是否发生在循环热路径。用 CUDA error check、event 计时和 Nsight Systems/Compute 对照依赖图，验证正确性后再缩小同步范围。  
> **差距在哪**：新手只会“全局同步”，高手能定位同步域、异步错误、生命周期和性能串行化。

---

## 21. 分支覆盖率是怎么统计的？原理有没有了解过？代码插桩具体是怎么实现的

> 被问 **2** 次｜来源：zero2Agent｜答案 558 字  
> 来源：抖音基础架构 Agent 一面

**新手答**：“用 coverage 工具跑一下就行。”
**高手答**：
分支覆盖率 = 被执行的分支数 / 总分支数。核心是**代码插桩（Instrumentation）**：

1. **解析阶段**：先把源代码解析成 AST，识别所有分支点——`if/else`、`switch/case`、三元表达式、`&&`/`||` 短路运算
2. **插桩阶段**：在每个分支入口插入计数器代码
3. **执行阶段**：运行插桩后的代码，计数器记录每个分支被执行的次数
4. **统计阶段**：汇总所有计数器，计算覆盖率

```Python

# 插桩前

if x > 0:
    return x
else:
    return -x

# 插桩后（概念示意）

if x > 0:
    __cov[12] += 1  # branch 12: if-true
    return x
else:
    __cov[13] += 1  # branch 13: if-false
    return -x

```

具体实现方式分两类：

- **源码级插桩**（Istanbul/nyc、coverage.py）：在 AST 层面改写代码，插入计数器
- **字节码级插桩**（JaCoCo）：不改源码，在类加载时修改字节码，性能开销更小

**差距在哪**：新手只知道“跑工具”。高手理解工具背后的四个阶段和两种实现路径。面试官考的是底层原理认知。

---

> 出处：`zero2Agent/learn-agent-interview/11-ai-code-testing/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/11-ai-code-testing.md`  
> 来源：抖音基础架构 Agent 一面  
> **新手答**：“用 coverage 工具跑一下就行。”  
> **高手答**：  
> 分支覆盖率 = 被执行的分支数 / 总分支数。核心是**代码插桩（Instrumentation）**：

1. **解析阶段**：先把源代码解析成 AST，识别所有分支点——`if/else`、`switch/case`、三元表达式、`&&`/`||` 短路运算
2. **插桩阶段**：在每个分支入口插入计数器代码
3. **执行阶段**：运行插桩后的代码，计数器记录每个分支被执行的次数
4. **统计阶段**：汇总所有计数器，计算覆盖率

```Python

# 插桩前

if x > 0:
    return x
else:
    return -x

# 插桩后（概念示意）

if x > 0:
    __cov[12] += 1  # branch 12: if-true
    return x
else:
    __cov[13] += 1  # branch 13: if-false
    return -x

```

> 具体实现方式分两类：

- **源码级插桩**（Istanbul/nyc、coverage.py）：在 AST 层面改写代码，插入计数器
- **字节码级插桩**（JaCoCo）：不改源码，在类加载时修改字节码，性能开销更小

> **差距在哪**：新手只知道“跑工具”。高手理解工具背后的四个阶段和两种实现路径。面试官考的是底层原理认知。

---

## 22. 后续可以继续扩展什么

> 被问 **2** 次｜来源：ai-agents-from-zero｜答案 500 字

如果要继续把「深度研搜」往生产级方向推进，可以沿着这些方向加能力：

| 方向 | 可以继续补充的能力 |
|-|-|
| 任务队列 | 把后台任务交给队列系统，支持排队、重试、超时和失败恢复 |
| 权限控制 | 用户只能查看自己的任务、上传文件和生成文件 |
| 文件治理 | 增加大小限制、类型校验、对象存储、过期清理和下载鉴权 |
| SQL 安全 | 限制只读查询、表名白名单、查询超时、结果行数上限 |
| 事件持久化 | 保存 WebSocket 历史事件，前端刷新后可以恢复进度 |
| 评测体系 | 构建任务集，评估搜索质量、数据库查询准确率、知识库回答质量和文件生成成功率 |
| 生产部署 | 容器化部署，接入日志平台、监控告警、链路追踪和配置中心 |
| 前端体验 | 增加任务历史、文件预览、事件筛选、结果对比和报告编辑 |

这些扩展都不是推翻当前架构，而是在当前架构上继续加层。只要 `thread_id`、`session_dir`、主从智能体分工、工具边界和事件协议这些基础设计保住，项目就有继续生长的空间。

> 出处：`ai-agents-from-zero/实战项目-深度研搜/14-FastAPI接口与项目闭环.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `ai-agents-from-zero/实战项目-电商问数/17-前后端联调与日志追踪.md`　知识点  
> 当前项目已经完成了主链路，但如果要继续往生产级方向推进，还可以考虑这些方向：

| 方向 | 可以继续补充的能力 |
|-|-|
| 权限控制 | 不同用户只能查询自己有权限的数据范围 |
| SQL 安全 | 增加只读限制、黑名单关键字、查询超时和结果行数限制 |
| 多轮问数 | 支持基于上一次结果继续追问，引入会话记忆理解上下文 |
| 结果解释 | 不只返回表格，还解释 SQL、指标口径和查询结果含义 |
| 缓存性能 | 对元数据召回、Embedding、热点问题结果做缓存 |
| 评测体系 | 构建问题集，评估 SQL 正确率、召回质量和端到端成功率 |
| 部署运维 | 容器化部署，接入监控、告警、链路追踪和完整日志平台 |

> 这些扩展都不是推翻当前架构，而是在当前架构上继续加能力。也就是说，这套项目已经打好了一个可以继续生长的底座。后续如果在其他实战项目中实现记忆、多轮对话、权限、评测或生产部署，也可以把这里的分层思想继续带过去。

## 23. 为什么 type 和 examples 不是直接从配置里来

> 被问 **2** 次｜来源：ai-agents-from-zero｜答案 490 字  
> 其他问法：为什么不配置 type 和 examples

看 `ColumnInfo` 的构造代码：

```Python

column_info = ColumnInfo(
    id=f"{table.name}.{column.name}",
    name=column.name,
    type=column_types[column.name],
    role=column.role,
    examples=column_values,
    description=column.description,
    alias=column.alias,
    table_id=table.name,
)

```

这里很值得注意：

- `role`、`description`、`alias` 来自配置
- `type`、`examples` 来自运行时查询

这背后对应的是一个很重要的工程原则：**能从系统自动获取的真实信息，就尽量不要让用户手工重复维护。**
字段类型本来就是数据库表结构的一部分，示例值本来就存在于真实数据里。如果这些内容也要求用户在配置里手填，会带来两个明显问题：维护成本高，很容易和真实数仓脱节。所以配置文件主要负责描述**业务语义**，而程序运行时负责补齐**真实结构和真实样本**。

---

> 出处：`ai-agents-from-zero/实战项目-电商问数/8-表与字段信息同步到元数据库.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `ai-agents-from-zero/实战项目-电商问数/7-元数据知识库总览与构建入口.md`　知识点  
> 这也是这里非常容易让初学者困惑的点。很多同学第一次看到这里，会觉得有点奇怪：

- 元数据库里的 `column_info` 明明有 `type`
- 字段信息里后面也会有 `examples`
- 为什么配置文件里却没有这两个字段

> 原因其实很简单：**能通过程序自动查到的信息，就尽量不要再让用户手工填写。**  
> 比如：

- `type` 可以直接去数仓里查字段类型
- `examples` 可以直接去数仓里查字段示例值

> 这样做有两个明显好处：配置文件更精简，自动读取通常比人工填写更准确。所以这里的配置文件，只要求你填写那些**程序无法自动推断、必须由业务方声明**的内容，比如：表和字段的角色、描述信息、别名、是否同步取值。

---

## 24. 面试流程（2025-2026 最新）

> 被问 **2** 次｜来源：agent-interview-hub｜答案 482 字

```Plaintext

Stage 1: 招聘方初筛（30min）
   - 背景介绍，岗位了解，薪资期望
Stage 2: Coding Assessment（CodeSignal 在线题或 Take-home）
   - CodeSignal：4道题，75分钟（主要考算法+Python实现）
   - Take-home：3-5小时开放项目（考察真实代码质量）
Stage 3: Hiring Manager Interview（45-60min）
   - 技术深度：深挖过往项目
   - 系统设计初探：如何设计 Agent 相关系统
Stage 4: Technical Loop（3-4轮，每轮 45-60min）
   - 轮次1：Coding（算法题，Python）
   - 轮次2：系统设计（Agent Infrastructure 或 LLM 系统）
   - 轮次3：Context Engineering 专题（上下文设计方法论）
   - 轮次4：Past Work Deep Dive（精选一个最复杂的项目拆解）
Stage 5: Values Interview（45-60min，专门独立轮次）⚠️
   - 考察对 AI Safety 和 Anthropic 使命的理解
   - 讨论你在实际工程中如何权衡能力与安全

```

---

> 出处：`agent-interview-hub/Anthropic/岗位要求.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `agent-interview-hub/OpenAI/岗位要求.md`　知识点

```Plaintext

1. 招聘方初筛（15-30min 电话）

   - 背景了解、岗位匹配度、薪资预期

2. 有偿 Work Trial（5-8小时，付费约$200-500）

   - 模拟真实工作任务，评估生产级代码质量
   - 典型题目：设计并实现一个 mini Agent 工具调用系统
   - 评估维度：代码质量、架构设计、错误处理、测试覆盖

3. 技术电话面（60min）

   - LeetCode 算法题（Medium/Hard）
   - ML 基础概念考察

4. Onsite Loop（4-5轮，可远程）

   - 轮次1：Coding（算法 + 数据结构）
   - 轮次2：系统设计（重点：Inference Serving、RAG Pipeline、Agent Infrastructure）
   - 轮次3：ML/AI 深度（LLM 原理、Agent 设计、Safety）
   - 轮次4：Mission Alignment（价值观、对 AI Safety 的理解）
   - 轮次5：Cross-functional（与 PM/Research 合作经验）

```

---

## 25. 顶尖 AI Agent 工程师应具备哪些核心素质

> 被问 **2** 次｜来源：agent-interview-hub｜答案 470 字

1. **LLM 底层理解**：不仅会用 API，要理解 Transformer 架构、训练范式、推理优化，才能做出正确的技术决策
2. **系统工程能力**：Agent 是系统工程而非单纯算法，需要考虑延迟、成本、容错、监控、部署
3. **产品思维**：理解用户需求，知道什么场景适合 Agent、什么不适合，避免"技术自嗨"
4. **全栈能力**：前后端、数据库、DevOps 都要懂，Agent 串联的是整个技术栈
5. **评估驱动**：建立严格的评估体系，用数据而非直觉做决策
6. **安全意识**：深刻理解 prompt injection、数据泄露等安全风险
7. **快速学习**：领域发展极快（6个月一个时代），需要持续跟进论文、开源项目和行业动态
8. **工程品味**：知道何时用简单方案（prompt engineering）vs 复杂方案（微调/Agent），避免过度工程化

---

> 📌 本答案集基于 2024-2025 年的技术发展编写，具体数据和模型表现请以最新信息为准。  
> 建议结合自己的项目经验补充个性化的案例和见解，面试中有真实经验支撑的回答远比背诵更有说服力。  
> 出处：`agent-interview-hub/通用知识/八股文完整答案集.md`

## 26. 如何生成既有吸引力又不重复的推荐理由

> 被问 **2** 次｜来源：zero2Agent｜答案 462 字  
> 来源：[小红书多模态秋招二面](https://www.nowcoder.com/discuss/930755993066041344)

**新手答**：“可以结合用户兴趣和笔记内容生成个性化文案，并用相似度检测和模板轮换减少重复。”
**高手答**：
把系统拆成“证据抽取、候选生成、去重校验、质量评估”四层：先从笔记标题、主题、作者特征和用户行为中抽取可验证亮点，要求生成结果引用这些证据，避免泛化夸赞或编造内容；再用模板、受控解码或多个候选生成不同表达。去重不能只做字符串比较，还应结合 n-gram、向量相似度和用户近期曝光历史，设置全局、用户级与时间窗口阈值。对长度、敏感词、事实一致性、语气和可读性做规则及模型校验，失败则回退到安全模板。离线评估覆盖点击、阅读、隐藏和重复率，线上用分桶实验观察长期指标，并限制延迟、成本和曝光频次；多样性过强可能损害相关性，因此要按场景调节权重。
**差距在哪**：浅层回答停留在“个性化加去重”，深入回答会明确证据约束、分层去重、失败回退、离线与线上评估及相关性和多样性的权衡。

---

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：[小红书多模态秋招二面](https://www.nowcoder.com/discuss/930755993066041344)  
> **新手答**：“可以结合用户兴趣和笔记内容生成个性化文案，并用相似度检测和模板轮换减少重复。”  
> **高手答**：  
> 把系统拆成“证据抽取、候选生成、去重校验、质量评估”四层：先从笔记标题、主题、作者特征和用户行为中抽取可验证亮点，要求生成结果引用这些证据，避免泛化夸赞或编造内容；再用模板、受控解码或多个候选生成不同表达。去重不能只做字符串比较，还应结合 n-gram、向量相似度和用户近期曝光历史，设置全局、用户级与时间窗口阈值。对长度、敏感词、事实一致性、语气和可读性做规则及模型校验，失败则回退到安全模板。离线评估覆盖点击、阅读、隐藏和重复率，线上用分桶实验观察长期指标，并限制延迟、成本和曝光频次；多样性过强可能损害相关性，因此要按场景调节权重。  
> **差距在哪**：浅层回答停留在“个性化加去重”，深入回答会明确证据约束、分层去重、失败回退、离线与线上评估及相关性和多样性的权衡。

---

## 27. 网站访问量激增时，如何设计系统承载

> 被问 **2** 次｜来源：zero2Agent｜答案 442 字  
> 来源：[9.11 Boss直聘--一面](https://www.nowcoder.com/feed/main/detail/51ff89e97d4949bd9db8e12a605b7aa9)；本轮追问：如何设计营销会场秒杀系统？（[字节广告团队agent面经（一二面）](https://www.nowcoder.com/discuss/930870582843805696)）

**新手答**：用缓存、限流、负载均衡和水平扩展分担流量。
**高手答**：
先容量压测定位瓶颈；静态资源 CDN，热点数据多级缓存，入口限流和排队，服务无状态化后水平扩展，数据库读写分离与连接池保护。对突发流量启用熔断和降级，关键接口保底；以 P99、错误率和饱和度驱动扩容，并准备回滚和演练。
秒杀场景还要保护库存一致性：预热商品和库存，入口限流排队，使用原子扣减或预占库存防超卖；下单异步削峰，订单接口幂等，支付超时释放库存，并校验重复请求和风控规则。
**差距在哪**：考察从容量评估到稳定性保护的完整链路。

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：[9.11 Boss直聘--一面](https://www.nowcoder.com/feed/main/detail/51ff89e97d4949bd9db8e12a605b7aa9)；本轮追问：如何设计营销会场秒杀系统？（[字节广告团队agent面经（一二面）](https://www.nowcoder.com/discuss/930870582843805696)）  
> **新手答**：用缓存、限流、负载均衡和水平扩展分担流量。  
> **高手答**：  
> 先容量压测定位瓶颈；静态资源 CDN，热点数据多级缓存，入口限流和排队，服务无状态化后水平扩展，数据库读写分离与连接池保护。对突发流量启用熔断和降级，关键接口保底；以 P99、错误率和饱和度驱动扩容，并准备回滚和演练。  
> 秒杀场景还要保护库存一致性：预热商品和库存，入口限流排队，使用原子扣减或预占库存防超卖；下单异步削峰，订单接口幂等，支付超时释放库存，并校验重复请求和风控规则。  
> **差距在哪**：考察从容量评估到稳定性保护的完整链路。

## 28. 什么是MySQL两阶段提交？为什么需要这个机制

> 被问 **2** 次｜来源：zero2Agent｜答案 392 字

1. 算法题：合并两个有序数组
2. 反问环节

整体面试感觉比较偏 AI Agent + 后端基础能力结合，前半部分主要考察对Agent体系的理解，后半部分又回到了Java和数据库基础，项目部分虽然也会问，但没有特别深挖业务细节。

---

#### Golang社招 · 二面、hr面、产品面 · 成都晓多科技Agent开发岗

> 发布日期：2026-08-12  
> 来源：https://www.nowcoder.com/feed/main/detail/46fb9f8bb8434687921f5363fe1db94f

归档说明：保留原帖完整面试流程、原作者作答与面试官反馈，并保持原有顺序；已移除账号、学校、作者所在地、具体薪资、个人结果、互动区、相关推荐与推广，未补充答案或改写术语。

---

二面加上后面的hr、产品面全程约100分钟。
离职后面试的第一家，面试官主要问简历上写的内容，整体体验还可以😺

##### 二面

1. 自我介绍

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 29. AI Coding 如何完成多来源账单分析应用，并证明交付结果可信

> 被问 **2** 次｜来源：zero2Agent｜答案 368 字  
> 来源：CVTE 视源股份 AI Coding（2026-08-12）；本轮追问：如果不让模型读取算法内容，系统如何完成必须深入算法细节的归因？（[本轮追问](https://www.nowcoder.com/discuss/926528416512315392)）

**新手答**：“读取微信和支付宝 CSV，分类后生成图表。”
**高手答**：先探查两类账单 schema、编码、时区、金额符号和唯一键，定义统一交易模型；退款、转账、朋友还款和消费必须用可解释规则并保留原始行与转换血缘。用对账不变量验证总收入/支出、重复记录和退款关联，未知类型进入待确认清单。交付代码、依赖锁定、README、测试、分析报告和可复现命令；敏感字段脱敏，结论引用具体交易集合。
**差距在哪**：新手只做图表，高手解决数据契约、可解释分类、对账和可复现交付。

---

> 出处：`zero2Agent/learn-agent-interview/11-ai-code-testing/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/11-ai-code-testing.md`  
> 来源：CVTE 视源股份 AI Coding（2026-08-12）；本轮追问：如果不让模型读取算法内容，系统如何完成必须深入算法细节的归因？（[本轮追问](https://www.nowcoder.com/discuss/926528416512315392)）  
> **新手答**：“读取微信和支付宝 CSV，分类后生成图表。”  
> **高手答**：先探查两类账单 schema、编码、时区、金额符号和唯一键，定义统一交易模型；退款、转账、朋友还款和消费必须用可解释规则并保留原始行与转换血缘。用对账不变量验证总收入/支出、重复记录和退款关联，未知类型进入待确认清单。交付代码、依赖锁定、README、测试、分析报告和可复现命令；敏感字段脱敏，结论引用具体交易集合。  
> **差距在哪**：新手只做图表，高手解决数据契约、可解释分类、对账和可复现交付。

---

## 30. 音视频 Agent 如何保护隐私并提供可验证删除

> 被问 **2** 次｜来源：zero2Agent｜答案 340 字  
> 来源：字节 TikTok AI Agent 开发一面（2026-08-13）；本轮追问：你对音视频领域有哪些了解或实践？（[本轮追问](https://www.nowcoder.com/discuss/926528416512315392)）

**新手答**：“传输和存储加密，用户删除时删数据库。”
**高手答**：采集前取得明确同意，原始音视频、转写、声纹、摘要和向量按敏感等级使用独立权限、密钥和保留期。删除请求沿数据血缘清理对象存储副本、缓存、索引、离线样本和派生结果，并记录任务状态与证明；不可立即修改的备份通过密钥销毁和恢复后重放删除日志处理。日志只保留脱敏元数据，第三方模型调用还要限制地域与二次使用。
**差距在哪**：新手只删主表，高手覆盖派生数据、备份和可审计证明。

---

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：字节 TikTok AI Agent 开发一面（2026-08-13）；本轮追问：你对音视频领域有哪些了解或实践？（[本轮追问](https://www.nowcoder.com/discuss/926528416512315392)）  
> **新手答**：“传输和存储加密，用户删除时删数据库。”  
> **高手答**：采集前取得明确同意，原始音视频、转写、声纹、摘要和向量按敏感等级使用独立权限、密钥和保留期。删除请求沿数据血缘清理对象存储副本、缓存、索引、离线样本和派生结果，并记录任务状态与证明；不可立即修改的备份通过密钥销毁和恢复后重放删除日志处理。日志只保留脱敏元数据，第三方模型调用还要限制地域与二次使用。  
> **差距在哪**：新手只删主表，高手覆盖派生数据、备份和可审计证明。

---

## 31. 如果让你自由探索，你最想创造一个什么样的Agent来解决什么问题

> 被问 **2** 次｜来源：AgentGuide｜答案 336 字

**难度**：⭐⭐
**岗位**：通用
**标签**：#创新思维 #问题解决
**公司**：所有公司（展示创造力）
**答题技巧**：

1. **选择一个真实的痛点**

   - 自己遇到的问题
   - 行业痛点
   - 社会问题

2. **设计Agent的核心能力**

   - 需要什么样的规划能力
   - 需要调用哪些工具
   - 如何与用户交互

3. **分析可行性**

   - 技术可行性
   - 数据可得性
   - 实现难度

4. **展望影响**

   - 能解决什么问题
   - 创造什么价值
   - 可能的挑战
**示例方向**：

- **研究助手Agent**：帮助科研人员文献综述、实验设计
- **健康管理Agent**：个性化健康建议、就医指导
- **创业导师Agent**：商业分析、资源对接、决策建议
- **心理陪伴Agent**：情感支持、心理健康监测

---

##### 第三部分：学习与成长

> 出处：`AgentGuide/docs/04-interview/15-open-discussion.md`

## 32. 为什么要除以 $√dk$

> 被问 **2** 次｜跨 2 个仓库：LLM-Agent-Interview-Guide、llm-master｜答案 307 字

```Python

# 缩放:除以 sqrt(d_k)

scaled_scores = attention_scores / np.sqrt(d_k)
print("\n缩放后的分数形状:", scaled_scores.shape)  # (7, 7)
print("缩放前的值范围:", attention_scores.min(), "到", attention_scores.max())
print("缩放后的值范围:", scaled_scores.min(), "到", scaled_scores.max())

```

**输出:**

```Plaintext

缩放后的分数形状: (7, 7)
缩放前的值范围: -4.23 到 3.87
缩放后的值范围: -2.12 到 1.94

```

> 出处：`llm-master/docs/llm/transformer/attention_code.md`

## 33. 什么是 AST，代码测试中如何使用

> 被问 **2** 次｜来源：zero2Agent｜答案 307 字  
> 来源：[Walmart-Onesec-Intern一面（已offer）](https://www.nowcoder.com/feed/main/detail/c639e7ea920b49b1834839f2a090809e)

**新手答**：AST 是把源代码解析成表达语法结构的树，可用于静态检查和代码转换。
**高手答**：
解析器将源码转为节点、作用域和类型关系；规则可在 AST 上检测危险调用、复杂度或接口使用，避免正则误报。修改代码时保留位置信息并重新格式化、编译和测试；不同语言使用对应 parser，遇到宏、动态代码或语法错误要降级处理。
**差距在哪**：考察是否理解 AST 的结构化优势及解析、改写、验证边界。

> 出处：`zero2Agent/learn-agent-interview/11-ai-code-testing/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/11-ai-code-testing.md`  
> 来源：[Walmart-Onesec-Intern一面（已offer）](https://www.nowcoder.com/feed/main/detail/c639e7ea920b49b1834839f2a090809e)  
> **新手答**：AST 是把源代码解析成表达语法结构的树，可用于静态检查和代码转换。  
> **高手答**：  
> 解析器将源码转为节点、作用域和类型关系；规则可在 AST 上检测危险调用、复杂度或接口使用，避免正则误报。修改代码时保留位置信息并重新格式化、编译和测试；不同语言使用对应 parser，遇到宏、动态代码或语法错误要降级处理。  
> **差距在哪**：考察是否理解 AST 的结构化优势及解析、改写、验证边界。

## 34. 污点分析通常包含哪三类核心节点

> 被问 **2** 次｜来源：zero2Agent｜答案 295 字  
> 来源：[Walmart-Onesec-Intern一面（已offer）](https://www.nowcoder.com/feed/main/detail/c639e7ea920b49b1834839f2a090809e)

**新手答**：核心是污点源、传播节点和污点汇。
**高手答**：
源节点表示外部可控输入，传播节点表示赋值、拼接、函数参数等数据流转，汇节点表示敏感操作如 SQL 执行、命令调用或文件写入。分析器沿 CFG/调用图传播污点，结合 sanitizer 清除规则和跨过程摘要，最终输出路径与证据；要控制别名、反射和路径爆炸。
**差距在哪**：考察数据流定义、跨过程分析和误报控制。

> 出处：`zero2Agent/learn-agent-interview/11-ai-code-testing/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/11-ai-code-testing.md`  
> 来源：[Walmart-Onesec-Intern一面（已offer）](https://www.nowcoder.com/feed/main/detail/c639e7ea920b49b1834839f2a090809e)  
> **新手答**：核心是污点源、传播节点和污点汇。  
> **高手答**：  
> 源节点表示外部可控输入，传播节点表示赋值、拼接、函数参数等数据流转，汇节点表示敏感操作如 SQL 执行、命令调用或文件写入。分析器沿 CFG/调用图传播污点，结合 sanitizer 清除规则和跨过程摘要，最终输出路径与证据；要控制别名、反射和路径爆炸。  
> **差距在哪**：考察数据流定义、跨过程分析和误报控制。

## 35. 你知道客户端面向盲人的一些入口吗

> 被问 **2** 次｜来源：zero2Agent｜答案 273 字

2.怎么用ai测试前端客户端
跟实习相关的也问的很深
八股
1.es查询流程
2.倒排索引
3.es有12个分片，但是qps只有1，查询特别慢，怎么排查，es应该怎么重建索引
4.设计模式有23个，根据用途分一下类
5.为什么要用设计模式
6.ddd跟mvc的区别
7.mvc不能区分业务吗
8.ddd的分层，为什么ddd的domain不依赖infra层，充血模型是什么
9.mysql索引，聚簇索引
10.事务隔离级别
10.mysql跟es同步
11.现在有关订单场景需要同步，订单有状态流转，怎么保证状态不出错，完成态怎么不被未完成覆盖
12.顺序写太慢了，想想别的办法

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-08-14-小红书实习一面.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`　知识点  
> 2.怎么用ai测试前端客户端  
> 跟实习相关的也问的很深  
> 八股  
> 1.es查询流程  
> 2.倒排索引  
> 3.es有12个分片，但是qps只有1，查询特别慢，怎么排查，es应该怎么重建索引  
> 4.设计模式有23个，根据用途分一下类  
> 5.为什么要用设计模式  
> 6.ddd跟mvc的区别  
> 7.mvc不能区分业务吗  
> 8.ddd的分层，为什么ddd的domain不依赖infra层，充血模型是什么  
> 9.mysql索引，聚簇索引  
> 10.事务隔离级别  
> 10.mysql跟es同步  
> 11.现在有关订单场景需要同步，订单有状态流转，怎么保证状态不出错，完成态怎么不被未完成覆盖  
> 12.顺序写太慢了，想想别的办法

## 36. 如何说明一个 AI 系统在信审链路中的位置和职责

> 被问 **2** 次｜来源：zero2Agent｜答案 273 字  
> 来源：[阿里 Token Foundry AI应用研发一面面经](https://www.nowcoder.com/feed/main/detail/6a7fbdcf484a4b2bbe4b900b2dbd5750)

**新手答**：明确它的输入、输出以及对上游和下游的依赖。
**高手答**：
画出申请、数据采集、规则初筛、模型评分、人工审核和放款链路，标明系统是决策前特征补充、风险筛查还是审核辅助。定义接口契约、超时和降级：模型不可用时回退规则，所有决策保留版本、特征和审计记录，禁止越权直接放款。
**差距在哪**：考察业务边界、责任归属和可审计性。

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：[阿里 Token Foundry AI应用研发一面面经](https://www.nowcoder.com/feed/main/detail/6a7fbdcf484a4b2bbe4b900b2dbd5750)  
> **新手答**：明确它的输入、输出以及对上游和下游的依赖。  
> **高手答**：  
> 画出申请、数据采集、规则初筛、模型评分、人工审核和放款链路，标明系统是决策前特征补充、风险筛查还是审核辅助。定义接口契约、超时和降级：模型不可用时回退规则，所有决策保留版本、特征和审计记录，禁止越权直接放款。  
> **差距在哪**：考察业务边界、责任归属和可审计性。

## 37. AI生成代码安全性问题如何解决

> 被问 **2** 次｜来源：zero2Agent｜答案 261 字

这道题问的是代码执行的安全边界。
我的回答（跟面试官确认了一下理解）：
AI生成的代码不能直接在宿主环境里跑，必须用沙箱隔离。具体来说：
用Docker容器限制资源（CPU、内存、磁盘）
设置网络隔离，禁止访问内网
限制系统调用，不允许文件写入和进程创建
设置超时和内存上限，防止死循环和OOM
面试官追问：Python的exec和eval能直接用吗？
我说：不能。exec在Python里是不安全的，可以执行任意代码。即使限制了globals，仍然有办法绕过。必须用沙箱，比如pypy在受限环境中运行，或者用nsjail这种系统级隔离。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-08-03-DeepSeek-Agent开发岗三面，再面一轮就offer啦！！！.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`　知识点  
> 这道题问的是代码执行的安全边界。  
> 我的回答（跟面试官确认了一下理解）：  
> AI生成的代码不能直接在宿主环境里跑，必须用沙箱隔离。具体来说：  
> 用Docker容器限制资源（CPU、内存、磁盘）  
> 设置网络隔离，禁止访问内网  
> 限制系统调用，不允许文件写入和进程创建  
> 设置超时和内存上限，防止死循环和OOM  
> 面试官追问：Python的exec和eval能直接用吗？  
> 我说：不能。exec在Python里是不安全的，可以执行任意代码。即使限制了globals，仍然有办法绕过。必须用沙箱，比如pypy在受限环境中运行，或者用nsjail这种系统级隔离。

## 38. 如何过滤广告、系统消息等垃圾信息

> 被问 **2** 次｜来源：zero2Agent｜答案 254 字  
> 来源：[要务科技-面筋](https://www.nowcoder.com/discuss/926539013991796736)

**新手答**：先用规则过滤明显广告，再用分类模型识别复杂文本。
**高手答**：
建立标签体系和负样本集，流水线依次做来源白名单、规则/正则、轻量分类、语义模型与人工抽检；输出垃圾类型和置信度，低置信度隔离。对抗样本、概念漂移和误杀需持续回流，分渠道评估 precision/recall，保留申诉和审计。
**差距在哪**：考察内容治理的分层策略、误杀成本和运营闭环。

---

---

> 出处：`zero2Agent/learn-agent-interview/12-business-ai-engineering/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/12-business-ai-engineering.md`  
> 来源：[要务科技-面筋](https://www.nowcoder.com/discuss/926539013991796736)  
> **新手答**：先用规则过滤明显广告，再用分类模型识别复杂文本。  
> **高手答**：  
> 建立标签体系和负样本集，流水线依次做来源白名单、规则/正则、轻量分类、语义模型与人工抽检；输出垃圾类型和置信度，低置信度隔离。对抗样本、概念漂移和误杀需持续回流，分渠道评估 precision/recall，保留申诉和审计。  
> **差距在哪**：考察内容治理的分层策略、误杀成本和运营闭环。

---

---

## 39. 如果让你自由探索，你想创造什么 Agent

> 被问 **2** 次｜来源：agent-interview-hub｜答案 235 字

**面试建议**：展示技术视野和创造力，同时体现对实际问题的思考。示例结构：

1. **问题描述**：针对什么痛点？
2. **Agent 设计**：核心能力、使用的技术栈
3. **技术挑战**：预见的难点和解决思路
4. **可行性**：为什么当前技术可以/接近实现

例如："我想做一个持续学习型个人研究助手——它会跟踪我关注的研究领域，自动发现新论文，阅读后给我写简报，帮我维护一个知识图谱。核心挑战是长期记忆管理和个性化偏好学习。技术上可以用 RAG + 知识图谱 + 定时爬虫实现。"

---

> 出处：`agent-interview-hub/通用知识/八股文完整答案集.md`

## 40. PTQ vs QAT 对比总结

> 被问 **2** 次｜跨 2 个仓库：AIGC-Interview-Book、LLM-Agent-Interview-Guide｜答案 209 字  
> 其他问法：PTQ vs QAT

| 维度 | PTQ | QAT |
|-|-|-|
| 是否需要训练 | 否（仅需少量校准数据） | 是（需要微调） |
| 计算成本 | 低（分钟级） | 高（小时→天级） |
| 精度保持 | 较高位宽（INT8）良好 | 低位宽（INT4）更佳 |
| 适用模型规模 | 大模型常用 | 适合中小模型 |
| 大模型中的角色 | 主流方案 | 较少使用（成本高） |
| 典型工具 | AWQ, GPTQ, bitsandbytes | PyTorch QAT, TensorRT QAT |

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.3大模型部署技术.md`

## 41. 高准确性场景怎么控制幻觉

> 被问 **2** 次｜来源：zero2Agent｜答案 206 字

这个问题问的是Agent在需要精确输出的场景下如何保证可靠性。
我的回答：
控制幻觉有几种手段：
约束解码：对于特定输出格式，用JSON Schema约束LLM的输出结构
检索增强：所有事实性内容必须来自检索结果，而不是依赖模型参数记忆
引用溯源：每个事实点都带上来源引用
自我反思：生成后让模型自检一遍，或者用另一个模型做验证
最核心的一点：凡是涉及具体数据（时间、地点、数字）的，必须从工具返回结果中提取，不允许模型自己编。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-08-03-DeepSeek-Agent开发岗三面，再面一轮就offer啦！！！.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`　知识点  
> 这个问题问的是Agent在需要精确输出的场景下如何保证可靠性。  
> 我的回答：  
> 控制幻觉有几种手段：  
> 约束解码：对于特定输出格式，用JSON Schema约束LLM的输出结构  
> 检索增强：所有事实性内容必须来自检索结果，而不是依赖模型参数记忆  
> 引用溯源：每个事实点都带上来源引用  
> 自我反思：生成后让模型自检一遍，或者用另一个模型做验证  
> 最核心的一点：凡是涉及具体数据（时间、地点、数字）的，必须从工具返回结果中提取，不允许模型自己编。

## 42. AI开发有什么心得

> 被问 **2** 次｜来源：zero2Agent｜答案 190 字

我的回答：
AI辅助开发主要用在三个场景：
代码生成：重复性代码（CRUD、DTO、配置类）交给AI，从10分钟降到1分钟。
Debug：报错日志贴给Claude Code分析，快速定位NPE、空指针之类的问题。
测试生成：写完业务逻辑后让AI生成单元测试用例，框架性的东西省很多时间。
整体效率提升了大概30%-40%。但有个原则必须坚持：AI生成的代码要人工审查+测试验证，不能直接上线。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 43. OpenClaw 的 Dreaming 系统解决什么问题

> 被问 **2** 次｜跨 2 个仓库：AgentGuide、zero2Agent｜答案 159 字  
> 其他问法：OpenClaw 的 Dreaming 系统怎么工作的？给你什么启发？  
> 解决记忆质量随时间退化的问题。三阶段（Light/Deep/REM）定时合成——扫描候选记忆、合并相似主题、跨主题关联。通过加权评分（relevance 0.30 + frequency 0.24 + ...）决定哪些记忆提升为长期存储，哪些退休。只有 grounded snippets（有证据支撑的）才能被提升——防止幻觉记忆。  
> 出处：`zero2Agent/learn-openclaw/09-interview/index.md`

## 44. 什么是 Needle In A Haystack

> 被问 **2** 次｜来源：AIGC-Interview-Book｜答案 159 字  
> 其他问法：面试问题：什么是 Needle In A Haystack 和 lost in the middle？它们分别暴露什么问题？

Needle In A Haystack 是一种长上下文测试方法：**在很长的文本中插入一条关键信息，然后要求模型找出这条信息**。它用于测试模型是否真的能利用长上下文，而不是只看开头、结尾或局部片段。评估时通常会改变：文档总长度；needle 插入位置；needle 的表述形式；干扰信息数量；问题是否需要简单检索或进一步推理。

> 出处：`AIGC-Interview-Book/大模型基础/06_模型评估：多维评估大语言模型.md`

## 45. 如果在PPO训练过程中，KL散度惩罚项的系数 β 设置得过大或过小，分别会导致什么样的问题？你将如何通过实验和观察来调整这个超参数

> 被问 **2** 次｜来源：AgentGuide｜答案 140 字

1. 什么是“奖励作弊/奖励黑客”（Reward Hacking）？请结合一个具体的LLM应用场景给出一个例子，并探讨几种可能的缓解策略。
2. RLHF流程复杂且不稳定。近年来出现了一些替代方案，例如DPO。请解释DPO的核心思想，并比较它与传统RLHF（基于PPO）的主要区别和优势。

> 出处：`AgentGuide/docs/archive/2.md`

## 46. 如果要修改多个数据库表怎么办？ 都用事务吗？ 跨库怎么办

> 被问 **2** 次｜来源：zero2Agent｜答案 120 字

3. 讲一讲主从复制用到了什么日志？ 只用到了binlog吗？ （当时面试官说还有一个啥的我给忘了， 我反问了这个是用于解决多写入时候的冲突问题的吗？）
4. 讲一讲redis 如果断电了 怎么恢复？ 你觉得为啥要用两个日志？ 有没有更本质的原因？ （写入时延）

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 47. 这里有什么稳定性风险？ 你能想到什么

> 被问 **2** 次｜来源：zero2Agent｜答案 81 字

手撕：
简单题， 最长连续不重复子串。
二面：
10min 聊天， 因为之前约面的时候接触过 简单聊了一下后开始做题。
1. 这几个项目你都讲讲吧， 过程中问了一些细节跟个人的思考。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 48. provider怎么抽象的

> 被问 **2** 次｜来源：zero2Agent｜答案 72 字

讲了一下抽核心schema和适配器适配每一家厂商做差异化的schema，最终统一schema返回给自己的系统。stream和chat各抽一个接口

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-08-12-Golang社招-·-二面、hr面、产品面-·-成都晓多科技Agent开发岗.md`

## 49. 最快什么时候能到岗

> 被问 **2** 次｜来源：zero2Agent｜答案 68 字

三面：
聊天局， 简单算法。 第二天沟通了一下意向，第三天沟通想加一面。
1. 为啥1年考虑换工作了？ 你对新工作有什么期望。
2. 讲讲你们干的事情。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`