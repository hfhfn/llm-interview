# 当下10种主流LLM Agent Memory方案统一分析对比

## 背景

### 为什么需要 Agent Memory

- LLM 原生上下文窗口有限，长对话、多轮交互、跨会话任务易丢失信息；
- **Memory 让 Agent 实现知识累积、迭代推理、持续进化，支撑复杂长程任务**；
- **区别于 RAG：Memory 聚焦交互态、会话内 / 跨会话动态信息，RAG 聚焦外部知识库**

### Agent Memory vs LLM Memory

- LLM Memory：模型预训练知识（静态）
- Agent Memory：智能体运行时记忆（动态）

![图片展示了naive long-context prompting和memory-augmented prompting两种prompting方法。上方naive long-context prompting因消息历史过长导致上下文溢出，响应token密集、延迟高、不可靠。下方memory-augmented prompting通过记忆系统筛选相关历史信息，使prompt token高效、延迟低、可靠。图片与上下文紧密相关，直观呈现了两种方法在信息处理效率、响应速度及可靠性方面的差异，辅助理解Agent Memory工作流程中记忆增强prompting的概念。](images/UsXdbuGJ5oQIXRxTE5DcXMFbn8c.webp)
naive long-context prompting和记忆增强prompting概述

### Agent Memory工作流程

Agent通常通过以下几步来有效地管理记忆：

- **记忆存储**（Memory Storage）：设计策略存储重要的交互信息
- **记忆更新**（Memory Update）：随着交互不断更新，优化响应
- **记忆检索**（Memory Retrieval）：根据当下需求检索相关内容

## 一、代表性Agent Memory方案

![图片为当下10种主流LLM Agent Memory方案对比表，包含Method、信息抽取、管理操作、存储结构、检索机制五个方面。如A - MEM \[91\]信息抽取为直接归档，基于摘要的抽取；管理操作为连接、更新；存储结构为扁平、向量；检索机制基于向量。该表](images/DjfSbtyCgoTRimx1xxXcpv8Bnfb.jpg)
代表性Agent Memory方法的分类

### A-MEM

![图片展示了传统记忆系统与A-MEM架构的对比。左侧（a）为传统记忆系统，环境与LLM Agent交互后，LLM Agent将信息写入Memory，Memory再读取信息反馈给LLM Agent。右侧（b）是A-MEM架构，LLM Agent与环境交互后，直接与Agentic Memory进行双向交互，无需中间Memory环节。该图直观呈现了A-MEM通过去中间化，增强LLM Agent灵活性的特点，与上下文介绍的A-MEM架构相呼应。](images/WQqqbhJQsoSFXGxprP8cKXctn9b.webp)
传统记忆系统都需要预先定义workflow中指定的Memory访问模式，这限制了它们对各种场景的适应性。相比之下，A-MEM 通过支持动态Memory操作，增强了 LLM Agent的灵活性。
![图片展示了ALLM Agent Memory (A-MEM) 的核心过程。左侧是笔记构建过程，LLM与环境交互生成笔记，结合上下文等属性完成结构化存储；中间是链接生成过程，基于Zettelkasten思想检索相关记忆，由LLM判断建立关联，单条记忆可归属多个盒子；右侧是记忆进化与检索，LLM检索记忆，生成上下](images/WL0vbTgxBoo0ctxt0wnc9zFSnIg.webp)
A-MEM 架构

#### A-MEM 核心过程

1. **笔记构建过程**：新增交互记忆时，自动生成**结构化多维笔记**，结合上下文描述、关键词、标签等属性，完成单条记忆的标准化结构化存储
2. **链接生成过程**：基于**Zettelkasten卡片盒思想**：先检索与新记忆最相关的历史记忆，再由LLM判断并建立记忆间关联链接；创新支持**单条记忆可归属多个关联盒子**，打破单一归类限制，构建互通互联的知识网络。
3. **记忆检索过程**：利用文本编码模型生成查询Embedding，在记忆库中检索匹配记忆；命中目标记忆后，**自动联动跳转同盒子内所有关联链接记忆**，实现语义检索+关联网络完善和加深对知识的理解。

### Zep (Graphiti)

![图片图片展示了Zep记忆模型的架构。上方是“Your Agent”和“LLM](images/PLVcbJBKSoX02PxOGDQccZ7Ynwe.webp)
**Zep记忆模型核心结构**

在Zep中，内存通过一个时间感知的动态知识图 (G = (N, E, *φ*) 提供，其中 (N) 表示节点，(E) 表示边，(\varphi) 是一个形式的关联函数。知识图包括三层次的子图：

1. **情节子图**：包含原始输入数据的节点，并通过边连接到提及的语义实体。
2. **语义实体子图**：构建于情节子图之上，节点表示从情节中提取的实体。
3. **社区子图**：表示强连接实体的集群，并提供其摘要。

**核心机制**：时间感知知识图谱引擎。融合非结构化对话与结构化业务数据，保持历史关系演化轨迹，属于GraphRAG*()*变体。

### MemoryBank

![图片展示了MemoryBank addCriterionBank的框架。左侧分为记忆存储和记忆更新机制。记忆存储包含过往对话、事件摘要和用户画像，如4月28日和29日的对话内容、书本和礼物推荐、公园体验等。记忆更新机制基于艾宾浩斯遗忘曲线，通过Transformer层插入可更新的Memory Tokens，实现记忆衰减。右侧是SiliconFriend，展示Meta Prompt、History和Query，History addCriterion，MemoryBank的Memory Retrieval与SiliconFriend的查询相连接。](images/I0tob7lFHoFoxXxiMNjcfm5Jnhc.webp)
MemoryBank框架，SiliconFriend是一款基于LLM的AI助手，并集成了Memoryank的功能。

#### MemoryBank概述

- 记忆存储：存储过往对话、事件摘要和用户画像
- 记忆更新机制：更新记忆存储。
- 记忆检索：用于召回相关记忆。

#### 核心机制

在每层Transformer中插入可更新的Memory Tokens：

- 固定参数：预训练的模型参数（不变）
- Memory Tokens：可读写的记忆单元（可更新）
- 终身学习：持续学习新知识，对抗遗忘

<callout emoji="🌌">
核心机制：基于艾宾浩斯遗忘曲线的记忆衰减模型。根据时间流逝和重要性动态调整记忆强度，实现自适应遗忘与强化。
</callout>

### MemoChat

![图片展示了MemoChat流程的整体架构。左侧为聊天流，用户与聊天机器人交互，机器人对用户问题进行回答。右侧是聊天机器人的内部思考系统，包含主题、摘要、对话等模块。当接收过多信息时，系统会更新结构化突出部分；有箭 addCriterion图片位于文档中介绍MemoChat流程整体架构的内容处，是对该流程架构的直观呈现，帮助理解MemoChat在维护人类用户和聊天机器人聊天流的同时，如何通过内部思考系统进行迭代式“记忆-检索-回复”循环，以优化开放域多轮交互。](images/GA9zbFtkqoVTGpx7LZycWCDtnYb.webp)
MemoChat 流程的整体架构。在维护人类用户和聊天机器人之间的聊天流（左侧部分）的同时，聊天机器人将拥有一个配备备忘录功能的内部思考系统（右侧部分）。
<callout emoji="💡">
核心机制：迭代式"记忆-检索-回复"循环。通过结构化备忘录维护长程对话一致性，优化开放域多轮交互。
</callout>

### MemGPT

![图片展示了MemGPT在处理生日相关对话时的示例。左侧图中，MemGPT收到系统警报后，将“Birthday is February 7”和“Boyfriend named James”写入持久Memory。右侧图中，MemGPT搜索“six flags”相关信息，显示了相关对话内容。该图片与上下文紧密相关，直观呈现了MemGPT在收到系统警报后将数据写入持久Memory及能搜索上下文外数据以带入当前上下文窗口的核心思想。](images/Bnkfbah9QoX3T6xvQgYcwjgqn7c.webp)
MemGPT（左图）在收到关于上下文空间有限的系统警报后，会将数据写入持久Memory。MemGPT（左图）可以搜索上下文之外的数据，以便将相关信息带入当前上下文窗口。
![图片展示了MemGPT的架构。LLM有限上下文窗口（8k tokens）包含系统指令、工作上下文和FIFO队列。系统指令为只读静态提示，工作上下文可读写，FIFO队列也读写。工作上下文通过函数写入，FIFO队列通过队列管理器写入。Archival Storage可读写，Recall Storage可读写，两者都通过函数与Function Executor交互，Recall Storage还与Queue Manager交互。该图直观呈现了MemGPT中LLM处理器通过分层内存系统和函数进行增强，以管理Memory的核心思想。](images/IvvAbZ4BBoWlHvxTabLcmFWOnlf.webp)
在 MemGPT 中，固定上下文的 LLM 处理器通过分层内存系统和函数进行增强，使其能够管理自身的Memory

**核心思想**：

> 把 LLM 当成“CPU + 少量Memory”，再配一个“外部大内存 + OS 风格调度”。LLM 的prompt tokens (（输入），或称主上下文，由系统指令、工作上下文和一个 FIFO 队列组成。LLM 的completion tokens（输出）由函数执行器解释为function call。

MemGPT 使用函数在主上下文和外部上下文（归档和调用存储数据库）之间移动数据。LLM 可以通过在其输出中生成一个特殊的关键字参数（request heartbeat=true）来请求立即进行后续 LLM 推理，从而将函数调用链接起来；函数链接使得 MemGPT 能够执行多步骤检索以回答用户查询。
主要分为三个步骤：

1. **虚拟上下文（Virtual Context）**

   - 把 LLM 的 context window 当成“物理内存”，再在外部（向量库/数据库）构造一个“虚拟、无限大”的上下文空间
   - 当前对话只放最关键的少量信息；历史内容被有选择地持久化到外部存储

2. **系统式的缺页/换页逻辑**

   - 把近期对话或中间状态**总结成记忆块**写入持久 memory
   - 当系统检测到“上下文空间不足”（system alert），MemGPT 触发写操作：
   - 当模型需要某个不在上下文里的信息时，通过检索工具**从外部记忆中拉回相关片段**，再注入到当前 prompt

3. **LLM 自己管理记忆**

   - 写入 memory（决定哪些内容值得长期记住）
   - 搜索 memory（根据当前任务需要拉回什么）
   - 不是外部程序决定存什么、取什么，而是**LLM 自己通过工具调用来：**

### MemoryOS

![图片展示了该图展示了MemoryOS的三层存储架构。短期记忆（STM）为固定长度FIFO队列，存储近期对话页；中期记忆（MTM）按主题聚合成segment，以语义+关键词相似度为指标；长期记忆（LPM）包含用户档案、代理档案等。STM、MTM、LPM分别通过检索（Retrieve）获取内容，LPM还与Response Generation相关。图片直观呈现了各存储mtm addCriterion图片位于文档中介绍MemoryOS核心机制的上下文，是对三层存储架构的图示说明，帮助理解其工作流程。](images/QSlEbP4lro4nhLxZIfPcUN5Xnod.webp)

> 核心机制：三层存储架构（短期/中期/长期）。短期→中期采用FIFO策略，中期→长期基于热度评分（访问频率+时间衰减）。

#### 三层存储架构

**三层存储架构**

- 短期记忆（STM）：固定长度FIFO队列，存储近期对话页，聚焦即时上下文。
- 中期记忆（MTM）：按主题将对话页聚合成segment，以语义+关键词相似度为聚合指标，作为近期重要话题缓存。
- 长期个人记忆（LPM）：存储稳定的用户/Agent画像、知识库及偏好，保障跨会话个性化一致性。

**迁移策略**

- STM→MTM：FIFO驱动，队列满时将最旧页面合并至对应MTM主题段。
- MTM→LPM：基于热度评分（访问次数+对话页数+时间衰减），热度超阈值则转化为LPM条目，低热度则优先驱逐

### MemOS

![这张图展示了MemOS方案对应的记忆分层抽象模型（MemCube），包含Plaintext Memory、Activation Memory、Parameter Memory三类记忆单元，以及它们之间的交互与转化关系。左侧Plaintext Memory是显式存储、结构化组织的外部文本记忆，以临床知识、药物信息为例，可通过Encoding或Decoding与中间的Activation Memory双向交互，后者是与推理耦合、随状态变化的运行时记忆，以医生的表达模式为例；中间的Activation Memory可通过Caching或Latent Activation与右侧Parameter Memory关联，后者是隐式嵌入、静态编码的模型权重知识，以症状-机制推理器为例；三类记忆单元还分别对应Consolidation、Parametric Decoding、Activation三类路径，实现记忆的调度与演化。](images/Yd8Obm1GOoOhwaxKoegc7BG1nPc.webp)
**Memory的形式化建模（MemCube 抽象）**

- 论文里强调三大类记忆：

  - Parametric：模型权重里的知识
  - Activation：运行时上下文、隐藏状态等
  - Plaintext：外部文本/数据库中的显式记忆

> **MemOS 引入一个统一的记忆单元抽象（MemCube），用于把这些不同形态的数据变成一个统一可管理的对象，标注来源、重要性、使用历史,支持迁移、合并、追踪溯源**

1. **把记忆当“系统资源”来调度**

   - 表示（representation）
   - 组织（organization）
   - 调度（scheduling）
   - 演化（evolution）
   - 类似 OS 对 CPU/内存/IO 的调度，MemOS 对记忆进行：

> **任务在跑的时候，系统可以动态决定加载哪些记忆、淘汰哪些记忆、如何在不同形式的记忆之间迁移**

1. **记忆中心的执行框架**

   - 下一个 token 怎么生成，不仅看 prompt，还看“当前可访问的记忆视图”和记忆策略
   - MemOS 建立一个“memory-centric”的运行框架：
<callout emoji="🚀">
核心机制：将记忆视为可管理系统资源，构建完整的记忆操作系统抽象层，包含复杂的资源调度与生命周期管理。
</callout>

### Mem0

![图片展示了Mem0的工作流程。左侧输入消息，进入提取阶段，LLM对最后m条消息进行总结，生成摘要。摘要与数据库中存储的总结及过往消息交互，检索相似记忆。进入更新阶段，LLM从工具库中选择工具，对新提取的记忆进行操作，生成新记忆，新记忆与数据库中记忆更新。该图直观呈现了Mem0从输入到输出的处理流程，与上下文介绍的Mem0工作流程相契合。](images/Tu64bYEiVomXCIxxRrdcnNDnnld.webp)
Mem0的工作流程
![图片展示了Mem0的动态个性化记忆提取工作流程。左侧为提取阶段，输入消息后，LLM先通过Entity Extractor提取实体，再由Relations Generator生成关系，两者输出节点；右侧为更新阶段，LLM通过Conflict Detector检测冲突，更新Graph Memories，同时LLM还负责Update Resolver。该图与上下文紧密相关，直观呈现了Mem0核心机制中动态抽取和多信号检索的具体操作流程。](images/Gzcibb4hSoMWnoxBvTAcXOiwnfd.webp)
Mem0ᵍ的工作流程
核心机制：动态个性化记忆提取。从持续对话中实时提取、整合、检索用户特定信息，变体引入图结构。

- **动态抽取**：精准识别用户身份、偏好、任务等信息，结构化抽取为记忆条目，避免冗余存储。
- **多信号检索**：融合语义相似度、实体匹配、会话作用域与时间衰减，高效筛选关键记忆。
- **图结构**：构建实体关系有向图，支持多跳推理，快速关联相关记忆片段。

### MemTree

![图片展示了MemTree记忆结构在对话中的应用。上方是MemTree的层级树状结构，从顶层主题到底层具体片段，如“Nvidia”“Joe Biden”等。下方是对话场景，用户询问“最喜欢的菜是什么”“住在哪里”，系统回复。新信息“我最近搬到西雅图”加入后，系统依据语义相似度进行节点合并、新建或分支扩展，如将“住在旧金山”更新为“现在住在西雅图”，并新建“搬到西雅图”节点。该图直观呈现了MemTree随对话动态调整记忆的过程。](images/Q1cAb0ZACoRns8xKmltcLhw7nlh.webp)
MemTree 提出的是一种**层级树状记忆结构**，核心是用“树 + 语义嵌入 + 动态重构”来管理长期记忆。

- **树状层级表示**：节点包含聚合文本、语义嵌入与抽象层级，从顶层主题到底层具体片段，结构清晰。
- **动态结构调整**：新信息到来时，依据语义相似度实现节点合并、新建或分支扩展，随对话动态演化。
- **检索优势**：高层粗筛、底层细粒度搜索，减少检索空间，适配多轮对话与长文档问答，保持全局记忆结构。

<callout emoji="🚪">
核心机制：动态树状记忆表示。将记忆以树状结构组织，每个节点封装聚合文本、语义嵌入及跨层抽象信息，通过实时语义相似度计算动态调整树的结构（如节点合并、拆分、层级调整），实现记忆的分层抽象与高效检索，适配复杂场景下的多粒度记忆需求
</callout>

---

## 二、统一框架下的模块化分解

将现有的智能体记忆系统分解为统一框架下的 模块化组件，该框架包含四个关键组件：

- 信息提取
- 记忆管理
- 大型记忆存储
- 大型信息检索。

![图片展示了智能体记忆系统的架构。上方为历史消息和当前查询，中间是信息抽取和信息检索，下方依次为记忆存储、记忆管理。信息抽取包括直接归档、基于摘要、基于图，信息检索基于词汇、向量、结构、大语言模型辅助检索。记忆存储有平面、层级、向量、图式四种方式。记忆管理包含连接、整合、转换、过滤、更新。该图与上下文紧密相关，直观呈现了Agent Memory系统中信息提取、记忆管理等模块化分解的架构。](images/UCNPbwQy4oxi9sxjoB3cuDESnGc.webp)
Agent Memory系统的统一框架概述,用户消息 → 信息提取 → 记忆管理 → 记忆存储 → 信息检索 → LLM生成回复

### 2.1 信息提取（Information Extraction）

#### **三种实现范式：**

1. **直接归档**：零处理存储原始消息+时间戳（MemoryBank、MemGPT）
2. **摘要式提取**：LLM生成简洁摘要或提取关键词/标签（A-MEM、Mem0），依赖prompt工程

![这张图片是LLM Agent记忆方案中“摘要式提取”范式对应的示例prompt。该prompt明确要求针对给定的消息，通过提取显著关键词、识别核心主题和上下文元素并分配相关类别标签，生成结构化分析内容，并将响应格式化为包含“summary”（一句话摘要）、“keywords”（关键概念关键词）、“tags”（宽泛分类主题）三个字段的JSON对象，以此实现对消息的结构化摘要提取，是摘要式提取实现范式的具体应用示例。](images/OtQWb1BlYo4X35xtmQacIS2rnub.webp)
基于摘要提取的示例prompt

1. **图式提取**：提取SPO三元组构建知识图谱，保留结构化关联（Mem0ᵍ、Zep），同样基于prompt

![这张图对应文档中Agent Memory系统信息提取模块的三种实现范式，清晰呈现了直接归档、摘要式提取、图式提取三类方案的流程。直接归档对应图中序号①，将带时间戳的消息直接存储，是零处理的存储方式；摘要式提取对应序号②，通过AI将消息处理为摘要、关键词、标签；图式提取对应序号③，由AI从消息中提取SPO三元组，构建具备结构化关联的知识图谱，三类方案均依托提示词工程实现相关功能，是该模块的具体落地方式。](images/IUoJbRyJ4oCTisxbJRhcHOtMnBh.webp)
基于图的提取

### 2.2 记忆管理（Memory Management）

![图片展示了记忆管理流程的工作机制，包含关联相关经验、整合碎片化信息、跨层级转换、更新现有记忆、过滤无效信息等五大核心操作。其中，关联相关经验通过结构边和关联链接实现；整合碎片化信息涉及MemoryBank和MemoChat；跨层级转换有MemoryOS和Zep；更新现有记忆有MemoryBank、MemoryOS、MemTree和MemGPT；过滤无效信息基于使用和内容。该图与上下文紧密相关，直观呈现了记忆管理流程的各个环节及操作方式。](images/GEuabzYQGoU3htxz3DZcgp5mnwg.webp)
Memory Management流程的工作机制
该过程模拟人类记忆生命周期，包含五项核心操作：**关联相关经验、整合碎片化信息、将短期记忆转化为长期记忆、更新过时内容以及过滤陈旧知识**

#### **五大核心操作：**

1. **关联相关经验**

   - 基于语义相似度/时间接近性/上下文相关性建立连接
   - A-MEM/MemoryOS*()*：语义关联链接
   - Zep/Mem0ᵍ：实体节点连接

2. **整合碎片化记忆**

   - MemoryBank：日常记录→事件摘要→全局用户画像
   - MemoChat：主题分组+主题级摘要

3. **跨层级转换**

   - MemoryOS：FIFO短期→中期，热度评分中期→长期
   - Zep：语义社区形成机制

4. **更新现有记忆**

   - 规则驱动：MemoryBank的遗忘曲线、MemoryOS的相似度整合
   - LLM驱动：MemTree的聚合操作（压缩+泛化）
   - Agent驱动：MemGPT的自主工具调用

5. **过滤无效信息**

   - 基于使用：MemoryOS的访问频率+时间衰减
   - 基于内容：Mem0的语义去重（粒度控制困难）

### 2.3 记忆存储（Memory Storage）

**组织方式：**

- 扁平式：FIFO队列/JSON文件（MemoryBank）
- 分层式：多粒度存储池（MemoryOS三层架构）

**表示方式：**

- 向量存储：高维嵌入+相似度检索（FAISS/Qdrant，主流方案）
- 图存储：

  - MemTree：层次化树结构，节点封装不同抽象层级
  - Zep：时序知识图谱，原始消息节点+SPO三元组+实体社区

### 2.4 信息检索（Information Retrieval）

#### **四种检索范式：**

1. **词汇检索**：BM25/Jaccard相似度，适合精确匹配
2. **向量检索**：余弦相似度+ANN算法，解决词汇失配（最主流）
3. **结构检索**：

   - Mem0ᵍ：相似度搜索→子图构建
   - Zep：BFS图遍历增强初始结果

4. **LLM辅助检索**：查询重构+实体识别（MemoChat）

---

## 三、性能评估

### 实验设置

**LOCOMO**：人类间长程对话

- 10个对话，平均198.6问题/27.2会话/588.2轮次
- 评估：单跳/多跳检索、时间推理、开放域知识

**LONGMEMEVAL**：用户-AI长程交互

- 500问题，平均50.2会话/11.5万token
- 评估：信息提取、多会话推理、知识更新、时间推理

### 实验结果

![图片为各方法在LONGMEMEVAL上的对比表格，展示了用户、助手、偏好、多会话、时序、知识更新、](images/BbAqbBRGZoDaxCxzt3ccDxwenFf.webp)
各方法在 LONGMEMEVAL 上的对比
<callout emoji="💡">
MemTree、MemOS（树状）、MemoryOS（分层）性能最优。树结构在上层保留概念摘要、叶节点保留细节，实现高效信息流动。
</callout>
保留原始消息的方法优于纯图三元组提取（Mem0 > Mem0ᵍ）。结构化提取易导致语义丢失，这是图式方法的固有缺陷。说明信息完整性是记忆管理的基础。
![图片展示了Qwen2.5-7B-Instruct和Qwen2.5-72B-Instruct两个模型在单跳、多跳、时序、开放域、总体五个任务上的F1和BLEU-1指标对比。表格中列出了A-MEM、MemoryBank、MemGPT等10种方法的性能数据，如A-MEM在Qwen2.5-7B-Instruct模型的单跳任务中F1为33.11，BLEU-1为27.59。该图与上下文紧密相关，直观呈现了各方法在不同任务上的性能表现，为性能评估提供了数据支撑。](images/Ebz6bkH0kowI6Fx9iv3caw4Nnyd.webp)
各方法在 LOCOMO 上的对比
**信息完整性是记忆管理的基础：**保留原始消息的方法优于纯图三元组提取（Mem0 > Mem0ᵍ）。结构化提取易导致语义丢失，这是图式方法的固有缺陷。说明信息完整性是记忆管理的基础。
**关联能力决定多跳推理上限：**缺乏关联操作的方法（MemoryBank、MemGPT）在多会话任务中表现极差。Mem0通过相似记忆同步更新实现隐式关联，性能显著提升。
**时间推理强依赖模型能力：**模型从7B→72B时，时间推理任务性能翻倍（MemoryOS、MemoChat）。现有方法普遍缺乏专门的时空信息处理组件。
![图片为LOCOMO上性能与token成本之间的总体权衡图，横轴为F1 Score，纵轴为Average Token Costs。图中展示了MemGPT、MemoChat、MemoryBank、Mem0、Mem09、A-MEM、MemTree、MemOS等8种方法的性能与成本情况。MemOS和MemTree在F1 Score和Average Token Costs上表现较好，MemGPT、MemoChat、MemoryBank等方法成本较低但F1 Score较低。该图与上下文紧密相关，直观呈现了不同方法在LOCOMO任务中的性能与成本权衡情况。](images/BaxybWYXloM4Jnxmf4Hcg5wdnce.webp)
LOCOMO 上性能与 token 成本之间的总体权衡
MemTree和MemOS实现高准确率但token开销显著。F1得分与平均token消耗呈正相关。
![图片展示了LOCOMO上各会话的平均每对话token成本。横轴为会话数，从1到10；纵轴为平均token成本，范围为0到8000。不同颜色线条代表不同方案，如Zep、MemoryBank、Mem0等。各方案成本在不同会话数下波动，部分方案成本随会话数增加而上升，部分则相对稳定。该图与上下文紧密相关，直观呈现了各方案在LOCOMO上的成本表现，辅助分析方案性能。](images/LXf0bhFX3oG4f9xmOSIckIC3n7g.webp)
LOCOMO 上各会话的平均每对话 token 成本

**处理粒度影响成本**

- MemoryOS：对话片段粒度（中期存储）
- MemoryBank：每日粒度摘要
- 粗粒度处理不一定降低性能，甚至可能因LLM泛化能力而提升效果

**索引机制的扩展性瓶颈**

- MemTree：树深度增加导致自顶向下插入成本上升
- Zep：图复杂度增长导致去重与一致性维护成本攀升
- 频繁更新场景下需权衡索引精度与维护开销

### PDF链接

- https://arxiv.org/pdf/2504.19413
- https://arxiv.org/pdf/2505.22101
- https://arxiv.org/pdf/2410.14052
- https://arxiv.org/pdf/2604.08224