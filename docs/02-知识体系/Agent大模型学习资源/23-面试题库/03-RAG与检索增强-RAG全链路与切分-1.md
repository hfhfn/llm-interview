<title>03-RAG与检索增强-RAG全链路与切分-1</title>

# RAG与检索增强 · 题库（RAG 全链路与切分）

> 本文件 **15 题**｜多来源命中 15 题｜有成型答案 15 题。  
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。  
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 为什么在检索阶段引入BM25？它和向量检索怎样组合

> 被问 **4** 次｜来源：zero2Agent｜答案 5367 字  
> 其他问法：为什么在检索阶段引入 BM25？  
> 来源：快手 AI Agent 开发一面 【字节二面同题：多路检索 + 向量/关键词各解决什么】【淘天Agent开发同题：为什么加 BM25 + 具体解决了什么 bad case】【钉学科技 FDE 实习一面追问：双路短板、融合与分类 bad case 验证】【[9.4 某小厂 AI Agent hr+技术面](https://www.nowcoder.com/feed/main/detail/10b2fcaf73d2401f8636bd0459e1cd08)追问：在混合检索中，除了向量语义检索，常结合的基于关键词词频与文档相关性的检索算法是什么？】【[虾皮Agent一面](https://www.nowcoder.com/feed/main/detail/409dc8793a7b450eb51ee32c2b923d49)追问：BM25 检索结果和向量检索结果，两套数据如何做结果融合？】；[字节 aime 一面 9.10](https://www.nowcoder.com/feed/main/detail/ed5e9d17f26e489da94afbf1241b885e)；[字节Agent开发后端 日常实习一面凉面](https://www.nowcoder.com/discuss/932295617999622144)；本轮追问：为什么这个场景更适合关键词检索？（[小红书 Product Engineer（AI与全栈方向）-社区工程 一面面经](https://www.nowcoder.com/feed/main/detail/70ad5ead2f784676b0b399eab877d3d4)）；本轮追问：用户提供了一个非常明确的错误，用向量检索反而可能查不到，你觉得是为什么？然后怎么改进？（[淘天供应链ai应用研发一面](https://www.nowcoder.com/feed/main/detail/8656f1483ebd441bac7c17c313e5394a)）；[经纬恒润ai应用开发一面面经](https://www.nowcoder.com/feed/main/detail/32d60ac358504e86aab2d634a15b996b)；[多益网络面试](https://www.nowcoder.com/discuss/935573069089820672)；[合肥某头部企业软件开发实习生面试问题汇总（时长1个小时）](https://www.nowcoder.com/feed/main/detail/d2c3a96201704d98b060db827c0ca808)；[shopee ai基础设施一面](https://www.nowcoder.com/discuss/939225085016031232)；[高斯信息技术，ai开发工程师，一面](https://www.nowcoder.com/feed/main/detail/80a2ffb74adf42d9adec69ee3b7c73eb)；[10.8 pdd秋招 agent 一面](https://www.nowcoder.com/feed/main/detail/b7c5a262265f41e6ab95c008f7dd31de)

**新手答**：“BM25 是传统检索方法，加上它可以互补。”
**高手答**：
**为什么引入 BM25**：向量检索擅长语义匹配，但在三类场景下表现很差：

1. **精确术语**：错误码 `ERR_OOM_KILL`、API 名称 `getUserProfile`——向量化后精确信息被稀释
2. **低频专业词**：Embedding 模型对训练数据中低频的词 embedding 质量差
3. **新词/缩写**：近期出现的产品名、术语，Embedding 模型没见过

BM25 基于词频和逆文档频率做精确匹配，恰好弥补这三个短板；但它对同义词、改写和没有词面重合的语义查询较弱。两路是互补关系，不应预设固定增益，是否有效必须由本业务评测集证明。
**组合方式**：主流有两种融合策略：

```Plaintext

方案一：分数融合（Score Fusion）

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（5367 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> …（答案因过长被截断）

## 2. 基于关键词的命令行代码搜索与基于 Embedding/RAG 的代码搜索，各有什么优缺点

> 被问 **4** 次｜来源：zero2Agent｜答案 1563 字  
> 来源：某小厂FOSHO/AI应用开发二面；本轮追问：你的搜索引擎和直接使用云博客搜索有什么区别？（[本轮追问](https://www.nowcoder.com/discuss/927223254320676864)）；本轮追问：code agent 怎么根据 PRD 的描述定位到要修改的代码？（[本轮追问](https://www.nowcoder.com/feed/main/detail/77660a0c109d42f89001980a8f94c1a6)）；本轮追问：如何基于 AST 识别代码中的硬编码路径？（[本轮追问](https://www.nowcoder.com/feed/main/detail/c639e7ea920b49b1834839f2a090809e)）；本轮追问：有什么办法能让 AI 看代码时看得更准？代码库规模较大时，怎么确认 AI 为什么找不准？（[淘天供应链ai应用研发一面](https://www.nowcoder.com/feed/main/detail/8656f1483ebd441bac7c17c313e5394a)）；[虾皮agent开发一面](https://www.nowcoder.com/feed/main/detail/4d4b1c6d952942cea43417678fe5ea53)

**新手答**：“关键词搜索快但不智能，RAG搜索智能但慢。”
**高手答**：

| 维度 | 关键词搜索（grep/ripgrep） | Embedding/RAG搜索 |
|-|-|-|
| 速度 | 极快（ms级，直接扫文本） | 较慢（需要embedding+向量检索） |
| 精确度 | 完全精确匹配（函数名、变量名） | 可能有语义偏移 |
| 语义理解 | 零（只看字符串） | 强（理解“授权”=“authentication”） |
| 索引成本 | 零/极低 | 需要预计算embedding，增量更新成本高 |
| 跨语言能力 | 无 | 有（理解不同语言的同一概念） |
| 代码更新 | 实时（直接搜文件） | 有延迟（需要重新embedding） |
| 最佳场景 | 找函数定义、变量引用、精确错误信息 | 找“做XX功能的代码在哪”、理解性搜索 |

**为什么 Claude Code 选 grep 而非 RAG**：

1. 代码库变化频繁，embedding 索引维护成本高
2. 开发者搜索多数是精确搜索（函数名、类名、错误信息）
3. grep 结果确定性强——不会出现“检索到语义相似但不相关的代码”
4. 可以用 AST 结构化搜索补充 grep 的语义不足

**最佳实践**：混合方案——先 grep 精确匹配，无结果时再 fallback 到语义搜索。

```Plaintext

flowchart TB
    Q["代码搜索需求"] --> D{"查询类型？"}
    D -->|"精确符号/函数名/错误码"| G["grep/ripgrep\n（ms级，100%精确）"]
    D -->|"概念级/功能描述"| R["Embedding/RAG\n（语义匹配）"]
    D -->|"不确定"| F["先 grep → 无结果 → fallback RAG"]
    G --> RES["结果"]
    R --> RES
    F --> RES

```

让 AI 看得准要结合符号索引、AST、调用关系和分层上下文，检索后按路径、类型与相关性重排，并附来源片段。大库查不准时记录查询、候选集、得分、最终采用片段和索引版本，分别排查术语不匹配、切片丢上下文、召回不足、重排错误及索引过期；用标注问题集评估召回和命中率。
**差距在哪**：面试官考的是对“搜索”本质的理解——不同场景下最优解不同，不是新技术一定比老技术好。能说出 Claude Code 选择 grep 的四个工程理由，说明你对代码搜索有深入的实践经验。

---

> 出处：`zero2Agent/learn-agent-interview/09-rag-retrieval/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> 来源：某小厂FOSHO/AI应用开发二面；本轮追问：你的搜索引擎和直接使用云博客搜索有什么区别？（[本轮追问](https://www.nowcoder.com/discuss/927223254320676864)）；本轮追问：code agent 怎么根据 PRD 的描述定位到要修改的代码？（[本轮追问](https://www.nowcoder.com/feed/main/detail/77660a0c109d42f89001980a8f94c1a6)）；本轮追问：如何基于 AST 识别代码中的硬编码路径？（[本轮追问](https://www.nowcoder.com/feed/main/detail/c639e7ea920b49b1834839f2a090809e)）；本轮追问：有什么办法能让 AI 看代码时看得更准？代码库规模较大时，怎么确认 AI 为什么找不准？（[淘天供应链ai应用研发一面](https://www.nowcoder.com/feed/main/detail/8656f1483ebd441bac7c17c313e5394a)）；[虾皮agent开发一面](https://www.nowcoder.com/feed/main/detail/4d4b1c6d952942cea43417678fe5ea53)  
> **新手答**：“关键词搜索快但不智能，RAG搜索智能但慢。”  
> **高手答**：

| 维度 | 关键词搜索（grep/ripgrep） | Embedding/RAG搜索 |
|-|-|-|
| 速度 | 极快（ms级，直接扫文本） | 较慢（需要embedding+向量检索） |
| 精确度 | 完全精确匹配（函数名、变量名） | 可能有语义偏移 |
| 语义理解 | 零（只看字符串） | 强（理解“授权”=“authentication”） |
| 索引成本 | 零/极低 | 需要预计算embedding，增量更新成本高 |
| …（答案因过长被截断） |  |  |

## 3. RAG 中为什么引入父子索引

> 被问 **4** 次｜来源：zero2Agent｜答案 1028 字  
> 其他问法：为什么引入父子索引？  
> 来源：快手 AI Agent 开发一面；本轮追问：你的父子切割 RAG 是如何实现的？为什么要使用父子切割？父块和子块分别设置多大，为什么这样设置？（[飞书深诺（全栈AI应用开发方向）](https://www.nowcoder.com/feed/main/detail/46a9336c7ead4586bae34e521d4f61d0)）

**新手答**：“为了更精确地检索。”
**高手答**：
父子索引解决的是 chunk 粒度的两难问题——**检索精度和生成质量对 chunk 大小的需求是矛盾的**。

```Plaintext

小 chunk（100-200 字）：
  ✅ Embedding 语义集中，检索精度高
  ❌ 上下文断裂，模型拿到的信息不完整
大 chunk（500-1000 字）：
  ✅ 上下文完整，模型能理解前因后果
  ❌ Embedding 被多个主题稀释，检索精度下降

```

父子索引的设计思路是**解耦检索粒度和上下文粒度**：

```Plaintext

flowchart TB
    D["原始文档"] --> P1["父 chunk 1（500字，完整段落）"]
    D --> P2["父 chunk 2（500字）"]
    P1 --> C1["子 chunk 1a（150字）"]
    P1 --> C2["子 chunk 1b（150字）"]
    P1 --> C3["子 chunk 1c（150字）"]
    P2 --> C4["子 chunk 2a（150字）"]
    P2 --> C5["子 chunk 2b（150字）"]

```

**检索时用子 chunk**（小粒度，精度高），**返回时取父 chunk**（大粒度，上下文完整）。这样同时拿到了检索精度和生成上下文质量。
实现方式：

1. 离线阶段把文档切成大块（父 chunk），再把每个父 chunk 切成若干小块（子 chunk），子 chunk 记录 `parent_id`
2. 对子 chunk 做 embedding 入向量库
3. 检索时用 query 匹配子 chunk，拿到结果后通过 `parent_id` 取出对应的父 chunk
4. 父 chunk 去重后送入 rerank 和 LLM

进阶：还可以做**多级索引**——文档摘要作为最顶层，段落作为中间层，句子作为最底层。先粗筛文档，再定位段落，最后精确到句子，逐层缩小范围。
**差距在哪**：新手只说了“更精确”但不知道为什么需要两层。高手点出了核心矛盾——检索需要小 chunk 精度、生成需要大 chunk 上下文——父子索引用“小粒度检索、大粒度返回”同时满足两个需求。面试官考的是你对 chunk 策略的深入理解。

---

> 出处：`zero2Agent/learn-agent-interview/09-rag-retrieval/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> 来源：快手 AI Agent 开发一面；本轮追问：你的父子切割 RAG 是如何实现的？为什么要使用父子切割？父块和子块分别设置多大，为什么这样设置？（[飞书深诺（全栈AI应用开发方向）](https://www.nowcoder.com/feed/main/detail/46a9336c7ead4586bae34e521d4f61d0)）  
> **新手答**：“为了更精确地检索。”  
> **高手答**：  
> 父子索引解决的是 chunk 粒度的两难问题——**检索精度和生成质量对 chunk 大小的需求是矛盾的**。

```Plaintext

小 chunk（100-200 字）：
  ✅ Embedding 语义集中，检索精度高
  ❌ 上下文断裂，模型拿到的信息不完整
大 chunk（500-1000 字）：
  ✅ 上下文完整，模型能理解前因后果
  ❌ Embedding 被多个主题稀释，检索精度下降

```

> 父子索引的设计思路是**解耦检索粒度和上下文粒度**：  
> **检索时用子 chunk**（小粒度，精度高），**返回时取父 chunk**（大粒度，上下文完整）。这样同时拿到了检索精度和生成上下文质量。  
> 实现方式：

1. 离线阶段把文档切成大块（父 chunk），再把每个父 chunk 切成若干小块（子 chunk），子 chunk 记录 `parent_id`
2. 对子 chunk 做 embedding 入向量库
3. 检索时用 query 匹配子 chunk，拿到结果后通过 `parent_id` 取出对应的父 chunk
4. 父 chunk 去重后送入 rerank 和 LLM

> 进阶：还可以做**多级索引**——文档摘要作为最顶层，段落作为中间层，句子作为最底层。先粗筛文档，再定位段落，最后精确到句子，逐层缩小范围。  
> …（答案因过长被截断）

## 4. 5. RAG 系统在实际部署中可能面临哪些挑战

> 被问 **3** 次｜跨 2 个仓库：AgentGuide、ai-agents-from-zero｜答案 854 字  
> 其他问法：RAG 系统在实际部署中可能面临哪些挑战？

RAG 真正上线后，难点通常不在“能不能检索”，而在“这条从索引到回答的完整链路能不能长期稳定运行”。
这里首先要强调的是：RAG 不是单点能力，而是“索引阶段 + 检索与生成阶段”的工程链路。很多线上问题，本质上都是这两阶段里某一层出了问题。
先把挑战拆成六类：

- 数据侧：文档解析质量、切块策略、表格和 PDF 处理、知识更新时效。如果源数据脏、切块不合理，后面检索和生成都会被拖垮。
- 检索侧：Embedding 选型、召回质量、混合检索、重排效果、metadata 过滤。很多系统离线看起来能答，线上一放大就会暴露“召回不准、噪声太多、漏关键片段”的问题。
- 生成侧：上下文组装、引用溯源、忠实度控制、拒答策略。RAG 不是“检索了就不会幻觉”，如果上下文拼接差、Prompt 弱、引用不清，模型照样会编。
- 治理侧：权限隔离、版本管理、引用可追溯、知识回滚。企业里最怕的不是答错，而是答了权限外内容，或者答出来了却说不清依据来自哪里。
- 评测侧：badcase 建设、离线评测和在线指标闭环。没有评测，你很难知道问题到底出在切块、召回、重排还是生成。
- 工程侧：延迟、成本、缓存、可观测性、索引重建和线上运维。比如知识库一更新，是全量重建还是增量更新？查询慢是卡在检索、重排还是模型？这些都得拆开看。

所以面试里更稳的答法不是只说“部署会有很多工程问题”，而是明确讲出：RAG 是一条从数据接入、索引构建、检索召回到生成回答的完整链路，任何一层出问题，最终答案都会出问题。
**常见追问：**

- 如果 RAG 线上效果不好，你会优先从哪一层开始排查？
- 知识库频繁更新时，你怎么处理索引重建和版本回滚？

**重要度：**`高频`（出现次数：1次） | **难度：**`较难`
**考察点：**是否有生产系统思维。
**对应章节：**19 RAG检索增强生成 §2、RAG 文本处理核心知识；7 企业级大模型部署 §1、企业级大模型部署概述

> 出处：`ai-agents-from-zero/AI智能体与大模型应用开发面试题库.md`

## 5. GraphRAG 在处理 Agent 复杂关联查询时的优势在哪里

> 被问 **2** 次｜来源：zero2Agent｜答案 4273 字  
> 来源：淘天 AI Agent 一面 【蚂蚁AI应用开发二面同题：GraphRAG 理解与应用】【字节二面追问：多跳推理/复杂逻辑查询场景下 RAG 架构优化】

**新手答**：“用知识图谱检索，比向量搜索更准。”
**高手答**：
先说清一个常见误解：GraphRAG ≠ 知识图谱检索。传统知识图谱检索是在预构建的三元组上做 SPARQL 查询，而 GraphRAG 是微软提出的一套完整架构——**从文档自动构建知识图谱 + 社区摘要 + 本地/全局双搜索**。
**传统 RAG 的瓶颈**：
传统 RAG 的检索单元是“文本块”（chunk），本质是扁平的。当用户的问题涉及**多跳推理**（A 和 B 的关系 → B 和 C 的关系 → 推导 A 和 C 的关系）或**跨文档关联**（信息分散在多个文档中）时，靠向量相似度只能找到局部相关的片段，无法把分散的信息串联起来。

```Plaintext

传统 RAG 的困境：
用户问：”项目 A 的技术负责人和项目 B 的技术负责人之间有什么合作关系？”
文档1 提到：张三是项目 A 的技术负责人
文档2 提到：李四是项目 B 的技术负责人
文档3 提到：张三和李四共同发表了论文 X
→ 向量检索可能只召回文档1和文档2，漏掉关键的文档
→ 即使三个都召回了，模型也需要自己做推理串联

```

**GraphRAG 的架构与流程**：

```Plaintext

flowchart TB
    D[“源文档集合”] --> EE[“实体与关系抽取\n（LLM 逐段提取）”]
    EE --> G[“构建知识图谱\n（实体节点 + 关系边）”]
    G --> CD[“社区检测\n（Leiden 算法）”]
    CD --> CS[“社区摘要生成\n（LLM 为每个社区\n生成主题摘要）”]
    Q[“用户查询”] --> R{“查询路由”}
    R -->|”具体实体/关系查询”| LS[“本地搜索\nLocal Search”]
    R -->|”全局性/主题性查询”| GS[“全局搜索\nGlobal Search”]
    LS --> G
    LS --> D
    LS -->|”从目标实体出发\n沿关系边遍历\n收集关联实体和原文”| A1[“聚合上下文”]
    GS --> CS
    GS -->|”遍历社区摘要\n提取相关主题\n逐层汇总”| A2[“Map-Reduce 聚合”]
    A1 --> LLM[“LLM 生成最终回答”]
    A2 --> LLM

```

**GraphRAG 的三大核心优势**：
**1. 多跳推理能力**
知识图谱天然支持关系链遍历。上面那个例子，在图中就是：项目A → 技术负责人 → 张三 → 合作论文 → 李四 → 技术负责人 → 项目B。沿着关系边走两三跳就能拿到完整的关联信息，不需要模型自己推理。
**2. 全局理解能力**
这是 GraphRAG 最大的创新——**社区摘要**。通过社区检测算法把图中紧密关联的实体聚成社区，再用 LLM 为每个社区生成主题摘要。当用户问“这个领域的整体趋势是什么”这类全局性问题时，传统 RAG 只能拼凑零散的片段，GraphRAG 可以直接基于社区摘要回答。
**3. 结构化实体消歧**
同一个实体在不同文档中可能有不同的名称（“OpenAI”、“openai”、“Open AI”），图构建过程中会做实体合并和消歧，保证检索的一致性。
**不同查询类型下的对比**：

| 查询类型 | 传统 RAG | GraphRAG |
|-|-|-|
| 单跳事实题（“X 是什么”） | 效果好，向量检索足够 | 效果好，但构建成本更高 |
| 多跳关系题（“A 和 C 什么关系”） | 容易漏召回，依赖模型推理 | 图遍历直接获取关系链 |
| 全局摘要题（“整体趋势是什么”） | 只能拼凑片段，质量差 | 社区摘要直接回答，质量显著更好 |
| 对比分析题（“X 和 Y 的异同”） | 需要分别检索再交叉，效果不稳定 | 两个实体的关联属性在图中直接可比 |
| …（答案因过长被截断） |  |  |

> ⚠️ 答案较长（4273 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> 来源：淘天 AI Agent 一面 【蚂蚁AI应用开发二面同题：GraphRAG 理解与应用】【字节二面追问：多跳推理/复杂逻辑查询场景下 RAG 架构优化】  
> **新手答**：“用知识图谱检索，比向量搜索更准。”  
> **高手答**：  
> 先说清一个常见误解：GraphRAG ≠ 知识图谱检索。传统知识图谱检索是在预构建的三元组上做 SPARQL 查询，而 GraphRAG 是微软提出的一套完整架构——**从文档自动构建知识图谱 + 社区摘要 + 本地/全局双搜索**。  
> **传统 RAG 的瓶颈**：  
> 传统 RAG 的检索单元是“文本块”（chunk），本质是扁平的。当用户的问题涉及**多跳推理**（A 和 B 的关系 → B 和 C 的关系 → 推导 A 和 C 的关系）或**跨文档关联**（信息分散在多个文档中）时，靠向量相似度只能找到局部相关的片段，无法把分散的信息串联起来。

```Plaintext

传统 RAG 的困境：
用户问：”项目 A 的技术负责人和项目 B 的技术负责人之间有什么合作关系？”
文档1 提到：张三是项目 A 的技术负责人
文档2 提到：李四是项目 B 的技术负责人
文档3 提到：张三和李四共同发表了论文 X
→ 向量检索可能只召回文档1和文档2，漏掉关键的文档
→ 即使三个都召回了，模型也需要自己做推理串联

```

> **GraphRAG 的架构与流程**：  
> **GraphRAG 的三大核心优势**：  
> **1. 多跳推理能力**  
> 知识图谱天然支持关系链遍历。上面那个例子，在图中就是：项目A → 技术负责人 → 张三 → 合作论文 → 李四 → 技术负责人 → 项目B。沿着关系边走两三跳就能拿到完整的关联信息，不需要模型自己推理。  
> **2. 全局理解能力**  
> …（答案因过长被截断）

## 6. RAG 系统如何评测？有哪些评测维度和指标？评测数据集怎么构建

> 被问 **2** 次｜来源：zero2Agent｜答案 4124 字

…（答案因过长被截断）

> ⚠️ 答案较长（4124 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/05-eval-and-vision/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/05-eval-and-vision.md`  
> …（答案因过长被截断）

## 7. RAG 文档切分中遇到代码块、表格、标题等特殊内容怎么处理

> 被问 **2** 次｜来源：zero2Agent｜答案 3124 字  
> 来源：最有料 AI 实习生面经【[虾皮Agent一面](https://www.nowcoder.com/feed/main/detail/409dc8793a7b450eb51ee32c2b923d49)追问：PDF 电子表格如果很长、超出 chunk 长度，切分时会从表格中间截断吗？截断后如何避免表格行数据残缺带来的问题？】【[阿里边缘bu 秋招一面 （已过）](https://www.nowcoder.com/feed/main/detail/bdebbb6088b6405e9eb2bd2c345acb6e)追问：同一文档中的两个表格存在逻辑关联时，应该如何切分和维护这种关联？】；本轮追问：如果Markdown没有标题，你怎么切分？（[美团AI全栈一面，AICoding把我整不会了](https://www.nowcoder.com/discuss/929871920625963008)）；本轮追问：如果一段内容有 1,000 个 token，chunk size 为 400，最后剩余的 200 如何处理？是否会向前补充内容，凑成 400？ / Markdown 中的图片、ul 等内容是如何处理的？（[字节 Agent 秋招二面](https://www.nowcoder.com/discuss/932657562825027584)）；本轮追问：切块除了按段落、标题，还有做其他优化吗？（[小红书 Product Engineer（AI与全栈方向）-社区工程 一面面经](https://www.nowcoder.com/feed/main/detail/70ad5ead2f784676b0b399eab877d3d4)）；本轮追问：如果搭建财务知识库，里面有制度文档、Excel报表表格，不同文件怎么做Chunking切分？如何规避新旧版本制度冲突导致回答错误？（[药明康德（AI数据方向-二面）](https://www.nowcoder.com/feed/main/detail/365904cd189149ffb52c36286ab23b37)）；[小厂智能体凉经](https://www.nowcoder.com/feed/main/detail/d78471d0602c46d89795594f12a8995d)

**新手答**：“按固定长度切就行，遇到什么都一样处理。”
**高手答**：
通用的固定长度切分对纯文本效果还行，但遇到代码块、表格、标题这类结构化内容，会导致**语义断裂和检索质量骤降**。每种特殊内容需要专门的处理策略。
**核心原则：结构化内容是不可切断的原子单元**

```Plaintext

flowchart TD
    A["原始文档"] --> B["结构识别\n标记特殊内容边界"]
    B --> C["分类处理"]
    C --> D1["代码块 → 独立 chunk\n保持完整性"]
    C --> D2["表格 → 独立 chunk\n保留表头"]
    C --> D3["标题 → 作为 metadata\n注入子 chunk"]
    C --> D4["纯文本 → 语义切分\n正常处理"]
    D1 --> E["统一入库\n附带结构类型标签"]
    D2 --> E
    D3 --> E
    D4 --> E

```

**各类特殊内容的处理策略**：

| 内容类型 | 问题 | 处理方案 | 关键细节 |
|-|-|-|-|
| **代码块** | 切断后语义完全丧失 | 整块作为独立 chunk | 附带前后文描述（“以下代码实现了XX功能”） |
| **表格** | 切断后失去表头，数据无意义 | 整表独立 chunk；超长表格按行切分但每段保留表头 | 额外生成表格的文字摘要用于语义检索 |
| **标题层级** | 切分后子内容脱离标题上下文 | 标题作为 metadata 注入所有子 chunk | 层级路径：“第三章 > 3.2 节 > 数据库设计” |
| …（答案因过长被截断） |  |  |  |

> ⚠️ 答案较长（3124 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> …（答案因过长被截断）

## 8. Deep Research 在代码层面是怎么实现的？和普通 RAG 有什么区别

> 被问 **2** 次｜来源：zero2Agent｜答案 2826 字  
> 来源：bilibili AI研发实习一面【字节火山引擎 Managed Agent 一面追问：如何用 Agent 做 Auto Research】；[斑头雁（Agent实习生面试一面）](https://www.nowcoder.com/discuss/930139676764102656)；[10.10 无锡赫玛科技](https://www.nowcoder.com/feed/main/detail/24a0ee8b5d2c4d65aaf5fc1e18bfcc23)

**新手答**：“就是多搜几次，然后总结一下。”
**高手答**：
Deep Research 不是“多搜几次”——它是一种**Agent 驱动的迭代检索-合成架构**，核心区别在于检索策略是动态的、由 Agent 在运行时根据已有信息决定下一步查什么。
**和普通 RAG 的本质区别**：

| 维度 | 普通 RAG | Deep Research |
|-|-|-|
| 检索次数 | 一次（query → 检索 → 生成） | 多次迭代（每轮检索结果影响下一轮查询） |
| 查询生成 | 用户原始 query 或简单改写 | Agent 根据已有信息动态生成子查询 |
| 知识综合 | 拼接检索结果给模型 | 逐步构建结构化的知识图，跨文档关联 |
| 覆盖判断 | 无——检索一次就结束 | Agent 评估“信息是否足够”，不够则继续检索 |
| 输出 | 短回答 | 长篇结构化报告 |

**代码层面的核心实现**：
用 LangGraph 实现 Deep Research 的典型架构：

```Plaintext

flowchart TB
    Q["用户研究问题"] --> PLAN["规划节点\n生成研究大纲 + 子问题列表"]
    PLAN --> SEARCH["检索节点\n对当前子问题做多源检索"]
    SEARCH --> ANALYZE["分析节点\n提取关键信息 + 评估覆盖率"]
    ANALYZE --> CHECK{"覆盖率\n足够？"}
    CHECK -->|"否：发现知识缺口"| REFINE["改写节点\n生成新的子查询"]
    REFINE --> SEARCH
    CHECK -->|"是"| SYNTH["综合节点\n跨文档知识整合"]
    SYNTH --> REPORT["报告生成节点\n结构化输出 + 引用标注"]

```

**关键实现细节**：
**1. 规划节点——把大问题拆成可检索的子问题**

```Python

def plan_node(state):
    prompt = f"""将以下研究问题拆解成 3-5 个具体的子问题，
    每个子问题应该能通过一次文献检索回答：
    研究问题：{state["research_question"]}
    """
    sub_questions = llm.invoke(prompt)
    return {"sub_questions": sub_questions, "current_index": 0}

```

**2. 检索节点——对每个子问题做多源并行检索**

```Python

async def search_node(state):
    query = state["sub_questions"][state["current_index"]]
    results = await asyncio.gather(
        search_semantic_scholar(query),
        search_arxiv(query),
        search_web(query),
    )
    merged = deduplicate(flatten(results))
    return {"search_results": merged}

```

和普通 RAG 只查一个向量库不同，Deep Research 通常并行查询多个数据源（学术数据库、网页、专利库），然后合并去重。
…（答案因过长被截断）

> ⚠️ 答案较长（2826 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> 来源：bilibili AI研发实习一面【字节火山引擎 Managed Agent 一面追问：如何用 Agent 做 Auto Research】；[斑头雁（Agent实习生面试一面）](https://www.nowcoder.com/discuss/930139676764102656)；[10.10 无锡赫玛科技](https://www.nowcoder.com/feed/main/detail/24a0ee8b5d2c4d65aaf5fc1e18bfcc23)  
> **新手答**：“就是多搜几次，然后总结一下。”  
> **高手答**：  
> Deep Research 不是“多搜几次”——它是一种**Agent 驱动的迭代检索-合成架构**，核心区别在于检索策略是动态的、由 Agent 在运行时根据已有信息决定下一步查什么。  
> **和普通 RAG 的本质区别**：

| 维度 | 普通 RAG | Deep Research |
|-|-|-|
| 检索次数 | 一次（query → 检索 → 生成） | 多次迭代（每轮检索结果影响下一轮查询） |
| 查询生成 | 用户原始 query 或简单改写 | Agent 根据已有信息动态生成子查询 |
| 知识综合 | 拼接检索结果给模型 | 逐步构建结构化的知识图，跨文档关联 |
| 覆盖判断 | 无——检索一次就结束 | Agent 评估“信息是否足够”，不够则继续检索 |
| 输出 | 短回答 | 长篇结构化报告 |

> **代码层面的核心实现**：  
> 用 LangGraph 实现 Deep Research 的典型架构：  
> **关键实现细节**：  
> **1. 规划节点——把大问题拆成可检索的子问题**

```Python

def plan_node(state):
    prompt = f"""将以下研究问题拆解成 3-5 个具体的子问题，
    每个子问题应该能通过一次文献检索回答：

```

> …（代码块因答案过长被截断）

## 9. RAG 的性能如何提升

> 被问 **2** 次｜来源：zero2Agent｜答案 2683 字

25、当前的上下文是如何处理的？ #发面经攒人品#
13
10
96
分享
真题解析
浏览
1808
大家都在搜：agent面经
9
一键发评
mark
接好运
耐挂王
面经太硬核了
求分享代码
快捷表情
畅所欲言吧～
图片
话题
表情
同时转发到我的动态
评论
全部评论(13)
推荐
最新
楼层
赵泽峰
石家庄石门实验学校 算法工程师
40 分钟问了 25 个问题？
1
回复
分享
发布于 07-31 16:45
河北
回复TA
节奏好快啊😮
举报了
问题好多呀😲
能答完吗🤔
这压力好大😣
chuanna
回复
节奏好快啊😮
点赞
回复
发布于 08-02 14:06
上海
PGDream
回复
chuanna
我当时上海某游戏厂技术终面1小时问了43个问题（包括非技术问题），已挂被压力哭了
点赞
回复
发布于 08-03 11:56
北京
唯我独尊
南京大学 代理商销售
mark mark
1
回复
分享
发布于 07-30 14:53
江苏
在找内推的柯基很讲文明
内蒙古大学 生物制药岗
佬
1
回复
分享
发布于 07-30 14:53
内蒙古
Midnight0Sonata
吉林大学 嵌入式软件工程师
mark
1
回复
分享
发布于 07-30 14:53
吉林
小黄人
国防科技大学 光传输工程师
码住
1
回复
分享
发布于 07-30 14:53
湖南
靠谱的做题家在线蹲牛友
东南大学 人工智能
面经太硬核了
点赞
回复
分享
发布于 08-02 09:44
河南
不知道怎么取名字\_
西安工程大学 嵌入式工程师
你这个一面后还有啥后续不
点赞
回复
分享
发布于 08-01 20:12
陕西
任山城
南华大学 Java
mark
点赞
回复
分享
发布于 08-01 11:31
安徽
你必ssp
哈尔滨工程大学 Java
mark
点赞
回复
分享
发布于 07-31 22:23
黑龙江
offer吸引力
门头沟学院 Java
mark
点赞
回复
分享
发布于 07-31 19:18
陕西
selkkaO
门头沟学院 前端工程师
mk
点赞
回复
分享
发布于 07-31 14:53
湖北
来自Android客户端
相关推荐
CavendishCoding
08-01 22:43
武汉大学 后端工程师
7.30 PDD AI Agent开发一面
先闲聊十分钟。
1.算法：升序数组，返回=target的元素下标，不存在返回-1。简单二分拿下了。面试官加问了如果有重 ... 查看更多
幻風：agent拷打Java,吓哭了😨😭
查看5道真题和解析
5
7
11
分享
free_17
07-30 14:56
门头沟学院 算法工程师
腾讯AI应用开发一面
面试时间：7月25号
面试岗位：AI应用开发 ... 查看更多
查看15道真题和解析
14
16
90
分享
匿名牛油
不愿透露姓名的神秘牛友
07-31 11:59
字节agent开发实习生一面面经 29届
背景 boss上有hr让我发简历，我看感觉挺对口的，一看居然是字节，于是抱着试试看的心理投了一下，没想到一周后居然约面了。 ... 查看更多
查看18道真题和解析
10
11
25
分享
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
钠钠
07-30 12:49
已编辑
门头沟学院 产品经理
腾讯实习的性价比竟然这么低
算了一下腾讯产品实习的性价比，好吧，实在太低了。好奇一下大家的性价比都是多少
长图
产运销实习日记
2
12
收藏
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
…（答案因过长被截断）

> ⚠️ 答案较长（2683 字），此处截断，完整原文见 zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-07-30-快手AI-Agent开发一面面经.md`　知识点  
> 25、当前的上下文是如何处理的？ #发面经攒人品#

>

> 10  
> 96  
> 分享  
> 真题解析  
> 浏览  
> 1808  
> 大家都在搜：agent面经  
> 9  
> 一键发评  
> mark  
> 接好运  
> 耐挂王  
> 面经太硬核了  
> 求分享代码  
> 快捷表情  
> 畅所欲言吧～  
> 图片  
> 话题  
> 表情  
> 同时转发到我的动态  
> 评论  
> 全部评论(13)  
> 推荐  
> 最新  
> 楼层  
> 赵泽峰  
> 石家庄石门实验学校 算法工程师  
> 40 分钟问了 25 个问题？

>

> 回复  
> 分享  
> 发布于 07-31 16:45  
> 河北  
> 回复TA  
> 节奏好快啊😮  
> 举报了  
> 问题好多呀😲  
> 能答完吗🤔  
> 这压力好大😣  
> chuanna  
> 回复  
> 节奏好快啊😮  
> 点赞  
> 回复  
> 发布于 08-02 14:06  
> 上海  
> PGDream  
> 回复  
> chuanna  
> 我当时上海某游戏厂技术终面1小时问了43个问题（包括非技术问题），已挂被压力哭了  
> 点赞  
> 回复  
> 发布于 08-03 11:56  
> 北京  
> 唯我独尊  
> 南京大学 代理商销售  
> mark mark

>

> 回复  
> 分享  
> 发布于 07-30 14:53  
> 江苏  
> 在找内推的柯基很讲文明  
> 内蒙古大学 生物制药岗  
> 佬

>

> 回复  
> 分享  
> 发布于 07-30 14:53  
> 内蒙古  
> Midnight0Sonata  
> 吉林大学 嵌入式软件工程师  
> mark

>

> 回复  
> 分享  
> 发布于 07-30 14:53  
> 吉林  
> 小黄人  
> 国防科技大学 光传输工程师  
> 码住

>

> 回复  
> 分享  
> 发布于 07-30 14:53  
> 湖南  
> 靠谱的做题家在线蹲牛友  
> 东南大学 人工智能  
> 面经太硬核了  
> 点赞  
> 回复  
> 分享  
> 发布于 08-02 09:44  
> 河南  
> 不知道怎么取名字\_  
> 西安工程大学 嵌入式工程师  
> 你这个一面后还有啥后续不  
> 点赞  
> 回复  
> 分享  
> 发布于 08-01 20:12  
> 陕西  
> 任山城  
> 南华大学 Java  
> mark  
> 点赞  
> 回复  
> 分享  
> 发布于 08-01 11:31  
> 安徽  
> 你必ssp  
> 哈尔滨工程大学 Java  
> mark  
> 点赞  
> 回复  
> 分享  
> 发布于 07-31 22:23  
> 黑龙江  
> offer吸引力  
> …（答案因过长被截断）

## 10. RAG 中如何提高文档召回率

> 被问 **2** 次｜来源：zero2Agent｜答案 2566 字  
> 来源：蚂蚁集团智能体与大模型应用一面；本轮追问：如果 RAG 检索时文档内明明存在目标内容但召回失败，你会怎么一步步排查定位问题？（[本轮追问](https://www.nowcoder.com/feed/main/detail/11e40634018b47a7974bf5c96605024c)）；[阳光电源 AI应用开发工程师 一面](https://www.nowcoder.com/feed/main/detail/122fd928ee824ed99c8f834233d1ac23)；[字节跳动Agent开发1面凉经](https://www.nowcoder.com/discuss/929406267141914624)；本轮追问：RAG 可以使用哪些召回方式？ / 如何保证 RAG 召回结果的准确度？ / 如何通过 Query Rewrite、调整 TopK、替换模型等方式优化召回？（[字节 aime 一面 9.10](https://www.nowcoder.com/feed/main/detail/ed5e9d17f26e489da94afbf1241b885e)）；[九方智投 一面凉经](https://www.nowcoder.com/feed/main/detail/92efed84eb68493d82132e03b7e43ae0)；[小红书 Product Engineer（AI与全栈方向）-社区工程 一面面经](https://www.nowcoder.com/feed/main/detail/70ad5ead2f784676b0b399eab877d3d4)；本轮追问：最初测召回时，20条召回结果里会漏掉正确的文档片段，当时你们是怎么一步步排查定位出漏召的根本原因的？（[27秋招-恒生电子AI面试-AI应用开发岗-26.9.23](https://www.nowcoder.com/feed/main/detail/724b6bc0f02b42e58ff7397be51df3b5)）；本轮追问：RAG 的召回率一般从哪些角度提升？父子文档索引解决什么问题？（[字节 AI Agent 开发 一面（抖音电商 · 一面掉池子里面了）](https://www.nowcoder.com/discuss/932407145864130560)）；[度小满 - AI 全栈研发 - 三面](https://www.nowcoder.com/feed/main/detail/e98c29d76e854e2bbd1b40731d6ce715)；[美团一面全栈开发日常实习面经](https://www.nowcoder.com/feed/main/detail/95e9fc44397d4118ba3946ef0d33b6da)

**新手答**：“换更好的 Embedding 模型。”
**高手答**：
召回率低意味着**正确文档没有进入候选集**——模型连看到正确答案的机会都没有。提升召回率要从离线和在线两端同时入手：
**离线端——提升文档的“可被检索性”**：

1. **Chunk 策略优化**：

   - 块太大 → 一个 chunk 混了多个主题，语义被平均化，精准匹配变弱
   - 块太小 → 上下文断裂，语义不完整
   - 最佳实践：语义分块（按段落/标题/逻辑边界切割）+ overlap（相邻 chunk 重叠 10-20%）

2. **文档增强**：给每个 chunk 附加元信息——标题、所属章节、关键词标签、生成摘要。检索时不只匹配 chunk 正文，还匹配元信息
3. **Embedding 模型适配**：通用模型在专业领域（医疗/法律/代码）的表现可能大幅下降。用业务数据微调 Embedding 模型，Recall 通常能提升 10-20%

**在线端——提升查询的“被理解度”**：

1. **查询改写**：用大模型对用户 query 做多维度改写（同义替换、意图展开、实体补全），从不同角度匹配文档
2. **混合召回**：不只用向量检索，同时用 BM25 关键词检索 + 标签检索，多路结果合并。向量路抓语义，关键词路抓精确匹配，互补覆盖

…（答案因过长被截断）

> ⚠️ 答案较长（2566 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> …（答案因过长被截断）

## 11. 如何系统性提升 RAG 的检索相关度与生成效果

> 被问 **2** 次｜来源：zero2Agent｜答案 2255 字  
> 来源：快手 AI Agent 开发一面【[抖音电商Agent全栈开发工程师一面](https://www.nowcoder.com/discuss/925066865183858688)追问：底层检索做了哪些提升？】；[本轮来源](https://www.nowcoder.com/feed/main/detail/08b8ba3555674c7b9d1de6c7d68c9b9d)；[本轮来源](https://www.nowcoder.com/feed/main/detail/8f0f005a1f7a48958ac5f07bea3c5d88)；本轮追问：RAG 怎么做的？针对 RAG 做了哪些优化？如果继续改进还有哪些措施？（[cvte应用软件开发一面](https://www.nowcoder.com/feed/main/detail/c2155d2308de452c8a6e3cf2bbb482f3)）；本轮追问：检索后的重排是怎么做的？（[字节 Agent 秋招二面](https://www.nowcoder.com/discuss/932657562825027584)）；本轮追问：如果最初的检索方向走偏了，系统有哪些机制能把它拉回来？（[9.20 汇川技术 数字化全栈工程师 一面](https://www.nowcoder.com/feed/main/detail/28032c48a90c4f69827704deb3fae34c)）

**新手答**：“换更好的 Embedding 模型。”
**高手答**：
优化要分**检索阶段**和**生成阶段**，两者瓶颈不同、手段不同：
**检索阶段优化（提升相关度）**：

| 优化方向 | 具体手段 | 预期效果 |
|-|-|-|
| Query 侧 | 查询改写、意图识别、HyDE | 提升 query 和文档的匹配度 |
| 索引侧 | 父子索引、语义分块、元信息增强 | 提升文档的可检索性 |
| 模型侧 | Embedding 微调、ReRank 微调 | 提升语义匹配精度 |
| 召回策略 | 混合检索（BM25 + 向量）、多路召回 | 提升覆盖率 |

**生成阶段优化（提升回答效果）**：

| 优化方向 | 具体手段 | 预期效果 |
|-|-|-|
| 上下文质量 | 精排后截断、去除低分块、冲突检测 | 减少噪声干扰 |
| Prompt 工程 | 引用约束、格式要求、拒答指令 | 提升回答的忠实度和格式规范 |
| 模型选择 | 复杂问题用强模型、简单问题用轻量模型 | 平衡质量和成本 |
| 后处理 | 答案事实性校验、引用来源标注 | 降低幻觉风险 |

**优先级排序**（投入产出比从高到低）：

```Plaintext

① 混合检索（加 BM25 路，成本几乎为零，Recall 提升 10-15%）
② Chunk 策略优化（父子索引、语义分块，一次性投入，长期受益）
③ 查询改写（显著提升长尾 query 的召回率）
④ ReRank 引入/微调（精排对最终质量影响大）
⑤ Embedding 微调（效果好但需要标注数据，成本较高）
⑥ Prompt 优化（持续迭代，每次小幅提升）

```

**如何验证优化是否有效**：

```Plaintext

离线评估：
  检索指标：Recall@K、MRR、NDCG
  生成指标：Faithfulness、Answer Relevancy、Completeness
  工具：RAGAS 框架自动化评估
在线验证：
  A/B 测试：新旧方案同时上线，对比用户满意度和任务完成率
  灰度发布：先 10% 流量验证，确认无回退再全量
关键原则：每次只改一个变量，否则无法归因

```

…（答案因过长被截断）

> ⚠️ 答案较长（2255 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> 来源：快手 AI Agent 开发一面【[抖音电商Agent全栈开发工程师一面](https://www.nowcoder.com/discuss/925066865183858688)追问：底层检索做了哪些提升？】；[本轮来源](https://www.nowcoder.com/feed/main/detail/08b8ba3555674c7b9d1de6c7d68c9b9d)；[本轮来源](https://www.nowcoder.com/feed/main/detail/8f0f005a1f7a48958ac5f07bea3c5d88)；本轮追问：RAG 怎么做的？针对 RAG 做了哪些优化？如果继续改进还有哪些措施？（[cvte应用软件开发一面](https://www.nowcoder.com/feed/main/detail/c2155d2308de452c8a6e3cf2bbb482f3)）；本轮追问：检索后的重排是怎么做的？（[字节 Agent 秋招二面](https://www.nowcoder.com/discuss/932657562825027584)）；本轮追问：如果最初的检索方向走偏了，系统有哪些机制能把它拉回来？（[9.20 汇川技术 数字化全栈工程师 一面](https://www.nowcoder.com/feed/main/detail/28032c48a90c4f69827704deb3fae34c)）  
> **新手答**：“换更好的 Embedding 模型。”  
> **高手答**：  
> 优化要分**检索阶段**和**生成阶段**，两者瓶颈不同、手段不同：  
> **检索阶段优化（提升相关度）**：

| 优化方向 | 具体手段 | 预期效果 |
|-|-|-|
| Query 侧 | 查询改写、意图识别、HyDE | 提升 query 和文档的匹配度 |
| 索引侧 | 父子索引、语义分块、元信息增强 | 提升文档的可检索性 |
| …（答案因过长被截断） |  |  |

## 12. 为什么在复杂的 Agent 闭环场景中，仅靠 RAG 无法彻底解决幻觉问题

> 被问 **2** 次｜来源：zero2Agent｜答案 2168 字  
> 来源：淘天 AI Agent 一面 【腾讯金融科技一面追问：知识库无内容但模型输出正确时的信任边界】；本轮追问：输出不按约定输出、幻觉和降级检索之间是什么因果关系？（[本轮追问](https://www.nowcoder.com/feed/main/detail/fbd28b541e1b4f498a58e84efb7314cf)）

**新手答**：“加了 RAG 就不会幻觉了。”
**高手答**：
RAG 解决的是幻觉的**一个来源**：知识空白——模型不知道答案，所以编造一个。有了 RAG，模型至少有参考材料可以依据。但 RAG 本身会**引入新的幻觉类型**，而且 Agent 场景下还有 RAG 根本覆盖不到的幻觉。
**RAG 引入的新幻觉类型**：

| 幻觉类型 | 表现 | 根因 |
|-|-|-|
| 检索失败幻觉 | 召回了错误文档，模型基于不相关内容生成答案 | 检索质量差，语义匹配不精准 |
| 忠实度失败幻觉 | 召回了正确文档，但模型忽略文档内容，用自己的“知识”回答 | 模型对训练数据的先验太强，覆盖了检索结果 |
| 合成幻觉 | 模型正确读取了多篇文档，但在文档之间建立了不存在的关联 | 多文档推理时，模型“脑补”了跨文档的因果关系 |
| 上下文溢出幻觉 | 检索了太多 chunk，模型从噪声片段中提取信息生成错误内容 | 上下文窗口中信噪比太低 |

**Agent 特有的幻觉——RAG 完全无法解决**：

```Plaintext

flowchart TB
    subgraph rag["RAG 能解决的"]
        H1["知识空白幻觉\n模型不知道答案，编造一个"]
    end
    subgraph norag["RAG 无法解决的"]
        H2["工具幻觉\n模型「发明」不存在的工具调用\n或伪造工具返回值"]
        H3["规划幻觉\n模型生成包含不可能步骤\n或循环依赖的执行计划"]
        H4["状态幻觉\n模型「记住」了对话中\n不存在的内容（训练数据混入）"]
    end
    rag -.->|"RAG 只覆盖这一层"| norag

```

1. **工具幻觉**：模型“发明”不存在的工具名称来调用，或者在没有实际调用工具的情况下伪造工具返回结果。RAG 检索的是知识文档，管不了模型对工具的幻觉。
2. **规划幻觉**：模型生成看似合理但实际不可执行的计划——步骤之间存在循环依赖、某个步骤依赖了不存在的前置条件、或者计划的步骤顺序违反了业务约束。
3. **状态幻觉**：模型“记住”了当前对话中从未出现过的信息——来自训练数据的记忆和当前上下文混淆，产生虚假的“回忆”。

**为什么 RAG 是必要但不充分的**：
RAG 是防幻觉的一层防线，但只是一层。完整的防幻觉体系需要多层叠加：

```Plaintext

第一层：RAG → 解决知识空白
第二层：输出校验 → 检查事实性和格式正确性
第三层：工具调用验证 → 模型请求的工具是否存在、参数是否合法
第四层：计划合理性检查 → 规划的步骤是否可执行、是否有循环依赖
第五层：高风险决策人工介入 → 关键节点不信任模型的任何输出

```

每层解决一类幻觉，单独任何一层都不够。
**差距在哪**：新手以为 RAG 是银弹——加了就不幻觉了。高手理解 RAG 只解决知识空白幻觉这一种，且 RAG 本身会引入检索失败、忠实度失败、合成幻觉、上下文溢出四种新问题。更关键的是，Agent 场景下的工具幻觉、规划幻觉和状态幻觉是 RAG 根本覆盖不到的。面试官考的是你对幻觉问题的全面认知——不是“知道 RAG 能防幻觉”，而是“知道 RAG 防不了什么”。
**追问：从数据、检索、生成三个方面，系统性降低 Agent 幻觉的具体手段？**
上面讲了 RAG 的局限，这道追问要求给出**全链路的降幻觉方案**：

| 阶段 | 手段 | 原理 | 实操要点 |
|-|-|-|-|
| …（答案因过长被截断） |  |  |  |

> ⚠️ 答案较长（2168 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/03-fault-tolerance/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/03-fault-tolerance.md`  
> 来源：淘天 AI Agent 一面 【腾讯金融科技一面追问：知识库无内容但模型输出正确时的信任边界】；本轮追问：输出不按约定输出、幻觉和降级检索之间是什么因果关系？（[本轮追问](https://www.nowcoder.com/feed/main/detail/fbd28b541e1b4f498a58e84efb7314cf)）  
> **新手答**：“加了 RAG 就不会幻觉了。”  
> **高手答**：  
> RAG 解决的是幻觉的**一个来源**：知识空白——模型不知道答案，所以编造一个。有了 RAG，模型至少有参考材料可以依据。但 RAG 本身会**引入新的幻觉类型**，而且 Agent 场景下还有 RAG 根本覆盖不到的幻觉。  
> **RAG 引入的新幻觉类型**：

| 幻觉类型 | 表现 | 根因 |
|-|-|-|
| 检索失败幻觉 | 召回了错误文档，模型基于不相关内容生成答案 | 检索质量差，语义匹配不精准 |
| 忠实度失败幻觉 | 召回了正确文档，但模型忽略文档内容，用自己的“知识”回答 | 模型对训练数据的先验太强，覆盖了检索结果 |
| 合成幻觉 | 模型正确读取了多篇文档，但在文档之间建立了不存在的关联 | 多文档推理时，模型“脑补”了跨文档的因果关系 |
| 上下文溢出幻觉 | 检索了太多 chunk，模型从噪声片段中提取信息生成错误内容 | 上下文窗口中信噪比太低 |

> **Agent 特有的幻觉——RAG 完全无法解决**：

1. **工具幻觉**：模型“发明”不存在的工具名称来调用，或者在没有实际调用工具的情况下伪造工具返回结果。RAG 检索的是知识文档，管不了模型对工具的幻觉。
2. **规划幻觉**：模型生成看似合理但实际不可执行的计划——步骤之间存在循环依赖、某个步骤依赖了不存在的前置条件、或者计划的步骤顺序违反了业务约束。
3. **状态幻觉**：模型“记住”了当前对话中从未出现过的信息——来自训练数据的记忆和当前上下文混淆，产生虚假的“回忆”。

> **为什么 RAG 是必要但不充分的**：  
> …（答案因过长被截断）

## 13. PDF 解析用什么工具？Layout-aware Parsing 是怎么做的

> 被问 **2** 次｜来源：zero2Agent｜答案 2131 字  
> 来源：腾讯 AI 应用开发二面；本轮追问：PDF转写从31分钟优化到2.5分钟，怎么做的？（[本轮追问](https://www.nowcoder.com/discuss/926539013991796736)）；本轮追问：你的 Agent 在实现文件解析方面做了哪些优化，图表解析有什么优化思路？（[本轮追问](https://www.nowcoder.com/feed/main/detail/439125efe93b460baea2f71a5d454650)）；本轮追问：目前你的 RAG 项目可以读取哪些文件？可以读取 PDF 和 PPT 吗？（[本轮追问](https://www.nowcoder.com/feed/main/detail/a8854ce3fa4b45cb8d73ec92c798a63b)）；[阳光电源 AI应用开发工程师 一面](https://www.nowcoder.com/feed/main/detail/122fd928ee824ed99c8f834233d1ac23)；本轮追问：RAG中PDF从上传到最终召回经历哪些阶段？（[字节全栈一面](https://www.nowcoder.com/feed/main/detail/a01aeac81ad342d88252f899c47f2dc4)）；本轮追问：怎么解决文档解析出错的问题？（[拼多多 agent 一面凉经](https://www.nowcoder.com/feed/main/detail/4dd4b979b1f74625aaef3e7b975142ba)）；[经纬恒润ai应用开发一面面经](https://www.nowcoder.com/feed/main/detail/32d60ac358504e86aab2d634a15b996b)；[合肥某头部企业软件开发实习生面试问题汇总（时长1个小时）](https://www.nowcoder.com/feed/main/detail/d2c3a96201704d98b060db827c0ca808)

**新手答**：“用 PyPDF 读文本就行。”
**高手答**：
PyPDF 只能提取纯文本流，**完全丢失版面布局信息**——表格变成散乱的文字、双栏论文的左右栏被混在一起、图片标注和正文混淆。RAG 的质量上限取决于解析质量，解析错了后面全链路都救不回来。
**主流 PDF 解析工具对比**：

| 工具 | 原理 | 优势 | 劣势 | 适合场景 |
|-|-|-|-|-|
| PyPDF / pdfplumber | 文本流提取 | 快、零依赖 | 丢失布局，表格乱 | 纯文本 PDF |
| Unstructured | 规则 + ML 混合 | 支持多格式，社区活跃 | 表格准确率一般 | 通用文档 |
| Marker | 视觉模型 | 版面还原度高 | 速度慢 | 学术论文 |
| MinerU (PDF-Extract-Kit) | 版面检测 + OCR | 表格还原强，开源 | 资源消耗大 | 复杂排版 PDF |
| 商业方案（Azure Document Intelligence） | 云端 ML | 准确率最高 | 收费、数据出境 | 企业级生产 |

**Layout-aware Parsing 的核心思路**：

```Plaintext

flowchart LR
    A[“PDF 页面图像”] --> B[“版面检测\n（识别文本/表格/图片区域）”]
    B --> C[“区域分类\n（标题/正文/表格/脚注）”]
    C --> D[“分区提取\n（文本用OCR，表格用专门解析器）”]
    D --> E[“阅读顺序重建\n（双栏→单栏序列）”]
    E --> F[“结构化输出\n（带标签的文本块）”]

```

关键是**先“看”再“读”**——不是直接提取文本流，而是先用视觉模型识别页面上每个区域的类型和位置，然后按阅读顺序依次提取。
…（答案因过长被截断）

> ⚠️ 答案较长（2131 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> 来源：腾讯 AI 应用开发二面；本轮追问：PDF转写从31分钟优化到2.5分钟，怎么做的？（[本轮追问](https://www.nowcoder.com/discuss/926539013991796736)）；本轮追问：你的 Agent 在实现文件解析方面做了哪些优化，图表解析有什么优化思路？（[本轮追问](https://www.nowcoder.com/feed/main/detail/439125efe93b460baea2f71a5d454650)）；本轮追问：目前你的 RAG 项目可以读取哪些文件？可以读取 PDF 和 PPT 吗？（[本轮追问](https://www.nowcoder.com/feed/main/detail/a8854ce3fa4b45cb8d73ec92c798a63b)）；[阳光电源 AI应用开发工程师 一面](https://www.nowcoder.com/feed/main/detail/122fd928ee824ed99c8f834233d1ac23)；本轮追问：RAG中PDF从上传到最终召回经历哪些阶段？（[字节全栈一面](https://www.nowcoder.com/feed/main/detail/a01aeac81ad342d88252f899c47f2dc4)）；本轮追问：怎么解决文档解析出错的问题？（[拼多多 agent 一面凉经](https://www.nowcoder.com/feed/main/detail/4dd4b979b1f74625aaef3e7b975142ba)）；[经纬恒润ai应用开发一面面经](https://www.nowcoder.com/feed/main/detail/32d60ac358504e86aab2d634a15b996b)；[合肥某头部企业软件开发实习生面试问题汇总（时长1个小时）](https://www.nowcoder.com/feed/main/detail/d2c3a96201704d98b060db827c0ca808)  
> …（答案因过长被截断）

## 14. 向量数据库怎么选型？不同规模下该用什么方案

> 被问 **2** 次｜来源：zero2Agent｜答案 2031 字  
> 来源：阿里国际 AI 应用研发二面 【淘天Agent开发追问：为什么选 pgvector 而不是其他向量数据库】；[中兴软开一面](https://www.nowcoder.com/feed/main/detail/0b39815babfb47108464ffabdf929eba)；[钉钉一面](https://www.nowcoder.com/discuss/923765750446202880)；本轮追问：对于百万级、千万级更大规模的知识库，这类检索方案你有什么了解？（[本轮追问](https://www.nowcoder.com/feed/main/detail/6a241d73effc4540a857a752d987a6f8)）；本轮追问：Qdrant向量数据库特点及选型理由？（[本轮追问](https://www.nowcoder.com/feed/main/detail/9908477cdd4041fabacbfbf02febb13c)）；本轮追问：Embedding 模型和向量数据库是如何选择的？（[本轮追问](https://www.nowcoder.com/feed/main/detail/ed25d2f60ddc4436b0139a7c52e62a61)）；本轮追问：为什么用 Milvus 向量数据库？（[cherrystudio面试](https://www.nowcoder.com/feed/main/detail/84ecd256fe4d4a1597a0f29f18f853fb)）；本轮追问：现在 Milvus 里有一千亿个向量，你怎么设计索引？（[奇怪の字节二面面经（大概率凉经）](https://www.nowcoder.com/feed/main/detail/bcf0b8497fcb4982b2292cafbcb08d69)）

**新手答**：“用 Milvus 就行。”
**高手答**：
向量数据库的选型不是“挑一个最有名的”，而是**按数据规模分层选择，再根据业务需求做筛选**。
**按数据规模分层推荐**：
**小规模（< 10 万条向量）**：pgvector / SQLite-VSS
直接在现有关系型数据库上加向量扩展。运维成本几乎为零，不需要额外部署服务。对于早期项目和 PoC 阶段完全够用。
**中等规模（10 万 - 1000 万条向量）**：Milvus Lite / Qdrant / Weaviate
需要专用的向量数据库。这个量级对索引类型（HNSW / IVF）、过滤能力、持久化都有要求。这三个都支持元数据过滤，且社区活跃、文档完善。
**大规模（1000 万条以上）**：Milvus 集群 / Pinecone / Zilliz Cloud
需要分布式架构和水平扩展能力。Milvus 集群支持多副本和分片；Pinecone 和 Zilliz Cloud 是全托管服务，运维成本低但按量计费。
**选型维度对比**：

| 选型维度 | 关键问题 | 影响选择 |
|-|-|-|
| 数据规模 | 当前多少条？预期增长到多少？ | 决定单机 vs 分布式 |
| 过滤需求 | 是否需要 metadata 过滤（按时间、类别筛选）？ | 排除不支持过滤的纯 ANN 方案 |
| 延迟要求 | P99 延迟要求多少 ms？ | 影响索引类型和部署架构 |
| 运维复杂度 | 团队有没有专人运维？ | 决定自建 vs 托管服务 |
| 成本 | 预算约束是什么？ | 开源自建 vs 商业托管 |
| 混合检索 | 是否需要向量 + 关键词混合搜索？ | 部分方案原生支持（Qdrant、Weaviate），部分需要外接 ES |

**关键考量**：大多数真实 Agent 场景都需要**元数据过滤**——比如“只检索最近 30 天的文档”“只查某个品类下的内容”。这个需求会直接淘汰一些纯 ANN 方案（如裸用 FAISS），因为它们不支持带条件的向量检索。
…（答案因过长被截断）

> ⚠️ 答案较长（2031 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> 来源：阿里国际 AI 应用研发二面 【淘天Agent开发追问：为什么选 pgvector 而不是其他向量数据库】；[中兴软开一面](https://www.nowcoder.com/feed/main/detail/0b39815babfb47108464ffabdf929eba)；[钉钉一面](https://www.nowcoder.com/discuss/923765750446202880)；本轮追问：对于百万级、千万级更大规模的知识库，这类检索方案你有什么了解？（[本轮追问](https://www.nowcoder.com/feed/main/detail/6a241d73effc4540a857a752d987a6f8)）；本轮追问：Qdrant向量数据库特点及选型理由？（[本轮追问](https://www.nowcoder.com/feed/main/detail/9908477cdd4041fabacbfbf02febb13c)）；本轮追问：Embedding 模型和向量数据库是如何选择的？（[本轮追问](https://www.nowcoder.com/feed/main/detail/ed25d2f60ddc4436b0139a7c52e62a61)）；本轮追问：为什么用 Milvus 向量数据库？（[cherrystudio面试](https://www.nowcoder.com/feed/main/detail/84ecd256fe4d4a1597a0f29f18f853fb)）；本轮追问：现在 Milvus 里有一千亿个向量，你怎么设计索引？（[奇怪の字节二面面经（大概率凉经）](https://www.nowcoder.com/feed/main/detail/bcf0b8497fcb4982b2292cafbcb08d69)）  
> **新手答**：“用 Milvus 就行。”  
> **高手答**：  
> 向量数据库的选型不是“挑一个最有名的”，而是**按数据规模分层选择，再根据业务需求做筛选**。  
> **按数据规模分层推荐**：  
> …（答案因过长被截断）

## 15. RAG 架构与模型微调（Fine-tuning）相比，各自的适用场景和优缺点是什么

> 被问 **2** 次｜来源：zero2Agent｜答案 1981 字  
> 来源：字节后端 Agent 开发二面 【淘天转正实习一面追问：预训练语料已包含相关知识为什么还要RAG】【[字节二面（Trae）](https://www.nowcoder.com/discuss/924821959647440896)追问：RAG 主要用来做什么？】；本轮追问：你做过多模态大模型微调，什么场景下需要做模型微调？微调可以解决什么问题？（[本轮追问](https://www.nowcoder.com/feed/main/detail/ac25d49b0692473c8f65654adda82b9b)）；[滴滴一些面经合集（算法）](https://www.nowcoder.com/feed/main/detail/37cae17c5f2a49ee81375721f53bbf9b)；[帆软终面-人生最烂的面试体验](https://www.nowcoder.com/feed/main/detail/d9692bcb798a4574a3d9abd2b82caff2)；本轮追问：rag是什么，具体场景有哪些，如何分片（[赛诺贝斯 面经 一面过 笔试过 hc无](https://www.nowcoder.com/discuss/930126120177926144)）；[美团agent一面](https://www.nowcoder.com/feed/main/detail/554bdcc695ae42f8b0d78e3c44dd17d5)；本轮追问：RAG、传统检索+生成、微调三种方案的本质区别是什么？分别在什么场景下选用？（[27秋招-恒生电子AI面试-AI应用开发岗-26.9.23](https://www.nowcoder.com/feed/main/detail/724b6bc0f02b42e58ff7397be51df3b5)）；[0924恒生电子｜AI 应用开发工程师 ｜AI面](https://www.nowcoder.com/feed/main/detail/5e0a75e9cf4941a9861b1948fb7f4e60)

**新手答**：“RAG 不需要训练，Fine-tuning 效果更好。”
**高手答**：
这两种方案不是互斥的，而是解决**不同类型知识注入问题**的工具。核心判断框架：
**RAG 本质是「外挂知识」——检索时注入**

| 维度 | RAG |
|-|-|
| 知识更新 | 改文档即生效，无需重新训练 |
| 可追溯性 | 每个回答都能追溯到来源文档 |
| 成本 | 无训练成本，主要是检索基础设施 |
| 知识容量 | 理论上无上限，取决于文档库规模 |
| 适用场景 | 知识频繁更新、需要引用来源、企业知识库 |

**Fine-tuning 本质是「内化知识」——训练时注入**

| 维度 | Fine-tuning |
|-|-|
| 知识更新 | 需重新训练和部署 |
| 可追溯性 | 无法追溯到具体来源 |
| 成本 | 训练 + 数据标注 + GPU 资源 |
| 知识容量 | 受模型参数量限制 |
| 适用场景 | 固化领域风格/格式、提升特定任务能力、降低推理成本 |

**关键决策点**：

```Plaintext

flowchart TD
    A["知识会频繁变化吗？"] -->|"是"| B["RAG"]
    A -->|"否"| C["需要引用来源吗？"]
    C -->|"是"| B
    C -->|"否"| D["是格式/风格问题\n还是知识问题？"]
    D -->|"格式/风格"| E["Fine-tuning"]
    D -->|"知识"| F["数据量够吗？"]
    F -->|"充足"| G["Fine-tuning + RAG 混合"]
    F -->|"不足"| B

```

**最优解往往是混合方案**：用 Fine-tuning 让模型学会领域的「语言」和「格式」（怎么说），用 RAG 注入具体的「事实」和「知识」（说什么）。例如医疗场景——微调让模型学会医学术语和问诊风格，RAG 提供最新的诊疗指南和药品信息。
…（答案因过长被截断）

> ⚠️ 答案较长（1981 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/09-rag-retrieval/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/09-rag-retrieval.md`  
> 来源：字节后端 Agent 开发二面 【淘天转正实习一面追问：预训练语料已包含相关知识为什么还要RAG】【[字节二面（Trae）](https://www.nowcoder.com/discuss/924821959647440896)追问：RAG 主要用来做什么？】；本轮追问：你做过多模态大模型微调，什么场景下需要做模型微调？微调可以解决什么问题？（[本轮追问](https://www.nowcoder.com/feed/main/detail/ac25d49b0692473c8f65654adda82b9b)）；[滴滴一些面经合集（算法）](https://www.nowcoder.com/feed/main/detail/37cae17c5f2a49ee81375721f53bbf9b)；[帆软终面-人生最烂的面试体验](https://www.nowcoder.com/feed/main/detail/d9692bcb798a4574a3d9abd2b82caff2)；本轮追问：rag是什么，具体场景有哪些，如何分片（[赛诺贝斯 面经 一面过 笔试过 hc无](https://www.nowcoder.com/discuss/930126120177926144)）；[美团agent一面](https://www.nowcoder.com/feed/main/detail/554bdcc695ae42f8b0d78e3c44dd17d5)；本轮追问：RAG、传统检索+生成、微调三种方案的本质区别是什么？分别在什么场景下选用？（[27秋招-恒生电子AI面试-AI应用开发岗-26.9.23](https://www.nowcoder.com/feed/main/detail/724b6bc0f02b42e58ff7397be51df3b5)）；[0924恒生电子｜AI 应用开发工程师 ｜AI面](https://www.nowcoder.com/feed/main/detail/5e0a75e9cf4941a9861b1948fb7f4e60)  
> …（答案因过长被截断）