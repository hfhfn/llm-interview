---

hide:
  - navigation
  - toc
  - path
title: 首页
---

<style>.md-typeset h1:first-of-type{display:none}</style>

<div class="hero" markdown>

**就业冲刺期，时间不够按周学。这份资料按「面试会被问什么」倒排，先保命，再补深度。**

<div class="hero-actions">
<a class="md-button md-button--primary" href="#speedrun">🚀 3 天速成路线</a>
<a class="md-button" href="#by-role">🎯 按岗位选路线</a>
<a class="md-button" href="#stats">📊 高频统计</a>
</div>
</div>

---

## 30 秒看懂这个站 {: #overview }

<div class="grid cards" markdown>

- :material-target: **先看统计，别瞎背**

    ---
    977 道真实面经题的分类统计。**项目深挖 54.5%、RAG 51.9%、工程化 54.5%** 的公司会问——这三块是主战场，不是模型八股。
    [看统计 →](00-速成总纲/01-高频面试题库-分类统计版.md)

- :material-book-open-variant: **再补机制**

    ---
    15 个模块的系统讲解。每章按「概念 20 秒 → 机制 40 秒 → 工程 60 秒」三层组织，直接对着面试的追问深度准备。

    [打开手册 →](00-速成总纲/02-AI大模型应用开发-系统知识手册.md)

- :material-format-list-checks: **最后刷原题**

    ---
    977 道原题清单，带公司名。按目标公司筛，看同类公司怎么问、追问到第几层。
    [查原题 →](00-速成总纲/03-面经原题清单（977题-按分类）.csv)

- :material-account-hard-hat: **FDE 岗单独准备**

    ---
    FDE 是另一套考法：五层落差、八工作流、Echo/Delta、客户沟通。有 9 篇 83 讲 + 6 本教材。
    [进入 FDE →](04-FDE/README.md)

- :material-robot: **Vibe Coding / AI 编程**

    ---
    六阶段四门禁 SOP、三版面试话术、Coding Agent 八层架构、可直接安装的 Skill 工具包。

    [进入 VibeCoding →](05-VibeCoding/README.md)
</div>

---

## 3 天速成路线 {: #speedrun }

> 适用：**明天/后天就要面试**，没有时间系统学。只做"能被问到不翻车"的最低准备。

=== "Day 1 · 项目 + RAG（最重要）"

    **目标**：能把自己的项目讲 15 分钟，RAG 追问到第 3 层不卡。

    | 时段 | 做什么 | 材料 |
    |---|---|---|
    | 上午 2h | 把项目写成「九问九答」：背景/架构/你的模块/难点/指标/上线/团队/重做/缺口 | [项目与求职](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#s13-2) |
    | 下午 3h | RAG 全链路 + 切块 + 混合检索 + Rerank + 幻觉治理 | [RAG 章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#s3-1) |
    | 晚上 2h | 出声讲 RAG 的 32 个高频题骨架（不是看，是说） | [RAG 精编](00-速成总纲/01-高频面试题库-分类统计版.md#cat-c) |

    **过关标准**：能脱稿说清 chunk 大小、topK、RRF 的 k、rerank 为什么需要、权限为什么必须检索前过滤。

=== "Day 2 · Agent + 工具"

    **目标**：Agent 追问到「死循环怎么办」「状态怎么存」能答。

    | 时段 | 做什么 | 材料 |
    |---|---|---|
    | 上午 2h | Agent 四组件 + ReAct/Plan 对比 + 死循环三道闸 | [Agent 章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-app-3) |
    | 下午 2h | Function Calling 四步 + MCP 三原语 + 工具数量治理 | [工具章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-app-4) |
    | 晚上 2h | 上下文管理：预算模型 + 压缩四法 + 缓存命中 | [上下文章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#ch2) |

    **过关标准**：能说清"大模型不执行工具，执行永远在应用层"，能画出 FC 的四次网络交互。

=== "Day 3 · 补漏 + 模拟"

    **目标**：把最容易翻车的三块补齐——评估、部署、HR。

    | 时段 | 做什么 | 材料 |
    |---|---|---|
    | 上午 1.5h | 评估：准确率怎么算、测试集怎么来、LLM-as-Judge 怎么防偏 | [评估章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-app-5) |
    | 上午 1.5h | 部署：vLLM 为什么快、KV 显存怎么算、自建 vs API | [部署章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-algo-3) |
    | 下午 2h | 自我介绍 90 秒 + 离职原因 + 期望薪资 + 反问 | [HR 精编](00-速成总纲/01-高频面试题库-分类统计版.md#cat-m) |
    | 晚上 2h | 完整模拟一遍，录音，只听自己的"然后…""就是…" | [模拟面试题](01-面试真题/模拟面试参考题.md) |

    **过关标准**：自我介绍不超 90 秒；每个数字都能说出样本量和口径。

---

## 按岗位选路线 {: #by-role }

<div class="grid cards" markdown>

- ### 应用开发 / Agent 开发

    ---
    **重心**：项目 50% + RAG + Agent
    1. [项目九问九答](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-app-1)
    2. [RAG 章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#s3-1)
    3. [Agent 章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-app-3)
    4. [工具/MCP 章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-app-4)
    5. [评估章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-app-5)

- ### 算法 / 微调

    ---
    **重心**：基础 + 微调 40%
    1. [基础架构章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-algo-1)
    2. [微调章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-algo-2)
    3. [微调精编](00-速成总纲/01-高频面试题库-分类统计版.md#cat-g)
    4. [部署章](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#role-algo-3)

- ### FDE / 交付

    ---
    **重心**：岗位认知 + 交付方法
    1. [FDE 教程 02 岗位认知](04-FDE/00-核心教程/FDE教程/02-岗位认知篇.md)
    2. [FDE 教程 03 交付流程](04-FDE/00-核心教程/FDE教程/03-交付流程篇.md)
    3. [FDE 教程 07 就业面试](04-FDE/00-核心教程/FDE教程/07-就业与面试篇.md)
    4. [绿皮书 + 8 行业案例](04-FDE/03-绿皮书与训练计划/FDE绿皮书v2-分层教程与8行业案例.md)

- ### Vibe Coding / AI 编程

    ---
    **重心**：SOP + 面试话术 + Agent 机制
    1. [VC-SOP 规范](05-VibeCoding/01-SOP/VC-SOP-v1.0.md)
    2. [面试话术](05-VibeCoding/02-面试话术/面试话术与详细流程.md)
    3. [Coding Agent 技术栈](05-VibeCoding/03-技术栈/CodingAgent技术栈拆解.md)
    4. [Skill 工具包](05-VibeCoding/04-Skill工具包/vibe-coding-sop/README.md)

- ### 私有化 / 部署

    ---
    **重心**：vLLM + 显存 + 成本
    1. [部署全流程](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#s8-1)
    2. [显存与 KV Cache](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#s8-4)
    3. [vLLM 关键参数](00-速成总纲/02-AI大模型应用开发-系统知识手册.md#s8-8)
    4. [核心知识库 vLLM 节](02-知识体系/面试核心知识库-分享版.md#vllm)
</div>

---

## 高频统计长什么样 {: #stats }

> 口径：4 份面经 Excel 清洗后 977 道有效题，覆盖 77 家公司。完整分析见[题库文档](00-速成总纲/01-高频面试题库-分类统计版.md)。

| 主题 | 题量占比 | 公司覆盖率 | 结论 |
|---|---:|---:|---|
| 项目深挖 | 15.3% | **54.5%** | 面试耗时最长，准备最不足 |
| RAG 与知识库 | 11.9% | **51.9%** | 覆盖最广，人人被问 |
| 工程化与系统设计 | 10.2% | **54.5%** | "AI 岗不考后端"是误解 |
| Agent 核心与编排 | 5.6% | 36.4% | 题量不高但存在感强 |
| 工具 / MCP / Skill | 7.5% | 33.8% | 2025 后新增热点 |
| 推理部署与成本 | 5.6% | 29.9% | 私有化岗位必问 |
| 评估与可观测 | 4.0% | 31.2% | 题少但一追问就见底 |
| 微调与训练 | 2.0% | 15.6% | 窄而深，算法岗必考 |

**三条读法**

1. **项目 + RAG + 工程化合计覆盖 70%+ 的公司**，是必须过的线。
2. **评估题量只占 4%，但决定你是"做过"还是"背过"**——因为它追问三层就见底。
3. **项目追问吃掉一半面试时间**。题库是补漏，项目是主战场。

---

## 学习进度

> 勾选后自动保存在浏览器本地（换设备/清缓存会丢）。用于自己掌握节奏，不是给别人看的。

<div id="progress-panel">
<ul>
<li><label><input type="checkbox" data-progress="0"> Day 1：项目九问九答写完</label></li>
<li><label><input type="checkbox" data-progress="1"> Day 1：RAG 32 题能脱稿</label></li>
<li><label><input type="checkbox" data-progress="2"> Day 2：Agent + 工具能讲到第 3 层</label></li>
<li><label><input type="checkbox" data-progress="3"> Day 2：上下文管理能说清预算与压缩</label></li>
<li><label><input type="checkbox" data-progress="4"> Day 3：评估口径能说出样本量</label></li>
<li><label><input type="checkbox" data-progress="5"> Day 3：部署显存能现场算</label></li>
<li><label><input type="checkbox" data-progress="6"> Day 3：自我介绍压到 90 秒</label></li>
<li><label><input type="checkbox" data-progress="7"> Day 3：完整模拟一次并录音复盘</label></li>
</ul>
</div>

---

## 资料地图

<div class="grid" markdown>
<div markdown>

### 📚 [00-速成总纲](00-速成总纲/README.md)

面试主线。3 份文件：

- 高频题库（统计 + Top 120 + 14 类精编）
- 系统知识手册（15 模块）
- 原题清单 CSV（977 题）

</div>
<div markdown>

### 📝 [01-面试真题](01-面试真题/README.md)

真实面经与求职素材：

- 4 份 Excel 原始面经
- 简历素材 / 优化专项
- 面试逐字稿
- 项目素材（80 个）
- 求职流程（投递/背调/离职）

</div>
<div markdown>

### 🧠 [02-知识体系](02-知识体系/README.md)

系统教材与题库（555 篇）：

- Agent大模型学习资源（23 主题 + 7,405 题）
- 大模型-加强课
- AI-Agent 专题
- 3 份核心知识文档

</div>
<div markdown>

### 🔬 [03-专题深挖](03-专题深挖/README.md)

单点技术深度拆解：

- LangGraph 工业级记忆
- MinerU / PaddleOCR 文档解析
- Harness 架构
- 微调与部署课件 + 计算器

</div>
<div markdown>

### 🤖 [05-VibeCoding](05-VibeCoding/README.md)

AI 编程 SOP 与面试话术：

- VC-SOP 六阶段四门禁
- 三版面试话术 + 32 题
- Coding Agent 八层架构
- 可安装 Skill 工具包
- 118 篇课程原始资料

</div>
<div markdown>

### 🏗️ [04-FDE](04-FDE/README.md)

FDE 专项（133MB）：

- 核心教程 9 篇 83 讲
- 6 本教材与白皮书
- 绿皮书 + 90 天/14 天计划
- 7 篇飞书专题长文

</div>
<div markdown>

### ⚙️ 关于本站

- 内容来自公开面经、课程资料与开源文档
- 个人信息已脱敏（姓名/电话/薪资为占位符）
- 仅供学习交流，请勿用于商业用途

</div>
</div>

---

## 怎么用这个站最省时间

1. **别从头读到尾**。先看上面的统计，确认目标岗位的 P0 模块。
2. **每个主题只读"精编"部分**（`00-速成总纲/01` 的第四章），那是压缩过的骨架。
3. **遇到不懂的再跳去手册**（`00-速成总纲/02`）补机制。
4. **原题 CSV 用来验证**：按公司筛，看自己能不能答。
5. **FDE 岗另开一条线**，不要和 AI 应用岗混着准备。
6. **Vibe Coding 单独成模块**——它考的是"你怎么用 AI 做交付"，和"你怎么做 AI 产品"是两套话术。