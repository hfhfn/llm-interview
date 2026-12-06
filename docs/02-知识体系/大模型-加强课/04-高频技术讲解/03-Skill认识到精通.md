# 03-Skill认识到精通

## 一、什么是 Skill？

### 这个场景你遇到了吗?

你有没有过这样的经历：换一个 AI 编程助手、或者新开一个对话窗口，你就要**把同一套团队规范重新教一遍**？
"我们公司规定接口返回统一用 `{code, data, msg}` 结构。"
"变量名用英文，注释写中文。"
"这个项目里，用户 ID 在数据库里叫 `user_id`，在鉴权服务里叫 `uid`，在计费 API 里叫 `accountId`，三个是同一个东西。"
你每换一次会话，这段话就要重贴一遍。更麻烦的是——**这些"项目里才有的知识"，模型自己永远学不到**。它的训练数据里没有你们公司的规范，没有你们数据库的字段约定，没有你们踩过的坑。
你会说："那我写一个长长的 system prompt 不就行了？"
确实能解决一部分。但 system prompt 有两个致命问题：

1. **每次对话都全额加载**。你把 5 套规范全塞进 system prompt，哪怕这次对话根本用不到其中的 4 套，token 也照扣不误，还会挤占上下文、分散模型注意力。
2. **没法带"程序"**。很多项目规范不只是"怎么说"，还包含"怎么跑"——一个校验脚本、一个切块工具、一张 schema 表。纯 prompt 只能描述，不能携带可执行代码。

**Skill 就是来解决这两个问题的。**

2025 年 10 月 16 日，Anthropic 正式发布了 **Agent Skills**：一种用"文件夹"给 AI Agent 增加能力的新方式（[Anthropic 工程博客](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)）。2025 年 12 月 18 日，它被进一步发布为**开放标准**，实现跨平台可移植（[agentskills.io](https://agentskills.io/)）。

### 第一个类比：给新员工的入职手册

Anthropic 官方博客里有一句非常精准的类比：

**"Building a skill for an agent is like putting together an onboarding guide for a new hire."**

—— 给 Agent 建一个 Skill，就像给新员工准备一份入职手册。
一个聪明但刚入职的新人，能力再强，也不知道：

- 你们公司的仓库怎么组织；
- 哪些字段是"历史遗留但必须兼容"的；
- 报错 `ERR_502` 具体指向哪个内部系统；
- 出事了该先查哪个 runbook。

所以公司会给他一本**入职手册**：该做什么、不该做什么、遇到什么情况查哪一页。手册平时放在工位抽屉里，**用到哪页翻哪页**，不会一入职就让他把整本手册背下来。

Skill 就是这本手册。它躺在 Agent 的文件系统里，**用到的时候才被翻开**。

### 第二个类比：可插拔的"技能卡"

再换一个更"工程化"的视角。你可以把 Agent 想象成一个通用的"主机"，把 Skill 想象成一张张**可插拔的技能卡**：

- 主机本身什么都能干，但干得不精；
- 插上一张"PDF 处理"技能卡，它立刻学会了填表单、抽文本；
- 插上一张"RAG 切块"技能卡，它立刻学会了按你们团队的方式切文档；
- 换一台主机（从 Claude Code 换到 Cursor、VS Code、TRAE），只要技能卡格式兼容，**插上去照样能用**。

这正是 Skill 最核心的价值之一：**"Build once, use anywhere"**——写一次，跨所有支持 Skill 的 Agent 复用（[agentskills.io 概述](https://agentskills.io/)）。

### 一句话定义

把上面两个类比收拢成一句人话：
Skill 是一个文件夹，里面放着一个 `SKILL.md`（写"做什么、怎么做、何时用"的指令），以及可选的脚本、参考文档、模板等资源。Agent 在启动时只记住每个 Skill 的"名字 + 一句话简介"，等到真正需要时，才去文件夹里把详细内容读出来、把脚本跑起来。

最小形态，一个 Skill 可以简单到只有一个 `SKILL.md` 文件。官方原文：

> "At its simplest, a skill is a directory that contains a `SKILL.md` file."（[Anthropic 工程博客](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)）

### 核心机制：渐进式披露（Progressive Disclosure）

Skill 能"规模化"（装几十上百个 Skill 都不卡）的秘密，全在一个设计原则上：**渐进式披露**。

它把内容分三层，**加载时机各不相同**（[官方文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)、[开放规范](https://agentskills.io/specification)）：

| **层级** | **内容** | **何时加载** | **Token 成本** |
|-|-|-|-|
| **Level 1：元数据** | `name` + `description`（YAML 头） | **启动时**，自动注入 system prompt | 每个 Skill 约 \~100 token |
| **Level 2：指令** | `SKILL.md` 正文（工作流、最佳实践） | **被触发时**，Agent 用 bash 读入上下文 | 建议 < 5000 token |
| **Level 3：资源** | `scripts/`、`references/`、`assets/` 里的文件 | **按需**，用到了才读/才跑 | 未访问时为 0 |

拿"PDF 处理"这个官方 Skill 举例（官方博客里的真实例子）：

1. **启动时**：Agent 的 system prompt 里多了一行 —— `pdf - 从 PDF 提取文本和表格、填表单、合并文档。当用户提到 PDF、表单、文档抽取时使用。` 只有这么一句，占 \~100 token。
2. **用户说"帮我把这个 PDF 的文本抽出来"**：Agent 判断这句简介对得上，于是 `cat pdf/SKILL.md`，把详细指令读进来。
3. **指令里提到"填表单看 forms.md"**：Agent 判断这次只需要抽文本、不用填表单，于是**根本不去读**`forms.md`，那部分 token 一分不花。

结果就是：**一个 Skill 可以捆绑几十个参考文件、大段 API 文档，但只要这次任务用不到，就一个 token 都不占。** 官方原话是"bundled content that isn't used 没有上下文代价"，因此"可以捆绑的内容在理论上没有上限"（[官方文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)）。

### 为什么不用 Prompt 解决？—— 一张对照表

到这里你可能还有疑问：那我把这套东西写成一个超详细的 prompt，不是也能用吗？区别是本质的（[官方文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)）：

| **维度** | **Prompt** | **Skill** |
|-|-|-|
| **加载方式** | 每次对话全额进上下文 | **按需加载**，不用不占 token |
| **生命周期** | 一次性、跟着这一次对话走 | 持久存在，跨会话自动生效 |
| **能否携带程序** | 只能描述，不能带可执行代码 | 可捆绑 `scripts/` 脚本，确定性执行 |
| **可复用性** | 每次都要复制粘贴 | 写一次，装进环境就永远在 |
| **本质** | "一次性口头交代" | "沉淀下来的工作手册" |

官方文档的原话点得很透：

> "Unlike prompts (conversation-level instructions for one-off tasks), Skills load on demand, so you don't have to repeat the same guidance across conversations."（[官方文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)）

翻译一下：**Prompt 是"每次都要重新交代一遍"；Skill 是"交代一次，以后自动遵守"。**

### 小结

骂"模型不懂我们项目" → 其实是"项目知识没沉淀下来" → Prompt 每次要重贴、且带不了程序 → 换一种承载方式（文件夹 + 按需加载）→ 这层东西叫 **Skill** → 它靠**渐进式披露**做到装很多也不卡 → 本质是"给 Agent 的新员工入职手册"。
**一句话收口**：Skill 是把"团队/个人才知道的程序性知识 + 组织上下文"，打包成 Agent 能**按需发现、按需加载、按需执行**的可移植文件夹。

---

## 二、Skill 的解剖：格式规范与最佳实践

这一节我们把它拆开看。学完这节，你就能看懂任何一个 Skill 的"零件"，也为自己手搓 Skill 打基础。

### 目录结构

一个 Skill 就是一个目录，**唯一必须存在的文件是**`SKILL.md`（[开放规范](https://agentskills.io/specification)）：

```abap

my-skill/
├── SKILL.md          # 必选：元数据 + 指令
├── scripts/          # 可选：可执行代码
├── references/       # 可选：参考文档
├── assets/           # 可选：模板、静态资源
└── ...               # 其他任意文件/目录

```

三个可选目录的分工（[开放规范](https://agentskills.io/specification)）：

| **目录** | **放什么** | **典型例子** |
|-|-|-|
| `scripts/` | 可执行代码，Agent 用 bash 跑 | `chunk.py`、`validate.py`、`fill_form.py` |
| `references/` | 按需阅读的详细文档 | `REFERENCE.md`、`schema.md`、`api-errors.md` |
| `assets/` | 静态资源（模板、图片、数据文件） | `report_template.md`、`fields.json` |

关键点：**脚本是"跑"的，不是"读"的。** Agent 执行 `python scripts/validate.py` 时，脚本代码本身**不会进入上下文**，只有它的输出（如 "Validation passed" 或具体报错）会占 token。这比让 Agent 现场生成等价代码要高效得多（[官方文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)）。

### SKILL.md 的解剖：frontmatter

`SKILL.md` 必须以一段 YAML frontmatter 开头，后面跟 Markdown 正文。frontmatter 里的字段（[开放规范](https://agentskills.io/specification)）：

| **字段** | **是否必填** | **约束** |
|-|-|-|
| `name` | ✅ 必填 | 最多 64 字符；只能是小写字母、数字、连字符；不能以连字符开头/结尾；不能出现连续连字符 `--`；**必须和目录名一致** |
| `description` | ✅ 必填 | 最多 1024 字符；非空；必须说清楚**做什么 + 何时用** |
| `license` | 可选 | 许可证名称或指向捆绑的 LICENSE 文件 |
| `compatibility` | 可选 | 最多 500 字符；声明环境要求（目标产品、系统依赖、网络需求等） |
| `metadata` | 可选 | 字符串键值对，存额外信息（如 `author`、`version`） |
| `allowed-tools` | 可选 | 空格分隔的预授权工具白名单（**实验性**） |

一个最小合法例子：

```yaml

---

name: pdf-processing
description: Extract PDF text, fill forms, merge files. Use when handling PDFs.

---

```

### 两个必填字段，怎么才算写好

`name` 的**合法**与**非法**对照（[开放规范](https://agentskills.io/specification)）：

| **合法** | **非法** | **原因** |
|-|-|-|
| `pdf-processing` | `PDF-Processing` | 不能有大写 |
| `data-analysis` | `-pdf` | 不能以连字符开头 |
| `code-review` | `pdf--processing` | 不能有连续连字符 |

`description` 的**好**与**差**对照：

- ❌ 差：`description: Helps with PDFs.` —— 没写"做什么"也没写"何时用"，Agent 无从判断何时触发。
- ✅ 好：`description: Extracts text and tables from PDF files, fills PDF forms, and merges multiple PDFs. Use when working with PDF documents or when the user mentions PDFs, forms, or document extraction.` —— 既写了能力，又给了触发关键词。

**这条是全书最重要的一条工程纪律**：`description` 是 Agent 决定"要不要触发这个 Skill"的**唯一依据**。官方文档的原话是——

> "The `description` is what Claude matches your request against when determining whether to trigger the Skill, so it must say both what the Skill does and when to use it."（[官方文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)）

description 写模糊了，Skill 做得再好，也可能永远不被触发。

### 最佳实践：怎么写一个"真的好用"的 Skill

开放标准给出了一套写 Skill 的方法论（[agentskills.io 最佳实践](https://agentskills.io/skill-creation/best-practices)），我把它压缩成五条，每一条都对应一个常见翻车点：

**① 从真实经验出发，而不是让 LLM 凭空生成。**

最常见的错误：直接让 LLM "帮我生成一个 RAG skill"，不喂任何项目上下文。结果就是一堆"正确处理错误""遵循最佳实践"之类的**正确的废话**——通用、空泛、没用。
正确做法有两个来源：

- **从一次真实任务里提取**：真的跟 Agent 一起把一个活干完，记录下"哪些步骤奏效了、你在哪里纠正过它、输入输出长什么样、你额外提供了哪些它本来不知道的上下文"，再提炼成 Skill。
- **从现有项目产物里合成**：把你的内部文档、runbook、API spec、代码评审记录、版本历史（尤其是 bug 修复记录）喂进去合成。**一个用你团队真实事故报告合成的数据管道 Skill，一定比用一篇"数据工程最佳实践"文章合成的强**——因为它捕捉的是_你的\_ schema、*你的* 故障模式。

**② 用真实执行去迭代。**

第一版 Skill 通常需要改。把它跑在真实任务上，把结果（**包括成功的，不只是失败的**）喂回去迭代。读执行轨迹，看 Agent 是不是在没用的步骤上浪费时间——那通常意味着指令太模糊、指令不适用于当前任务、或者选项太多没有默认值。

**③ 省着用上下文：加 Agent 缺的，删 Agent 已知的。**

Skill 一旦激活，它的 `SKILL.md` 正文会**全额**进上下文。所以每个 token 都在跟对话历史抢注意力。对每一段内容问一句：**"没有这条指令，Agent 会做错吗？"** 答"不会"就删掉。你不需要解释"什么是 PDF"——Agent 知道；你要写的是"扫描件要用 `pdf2image` + `pytesseract` 做 OCR"这种它自己不知道的。

**④ 校准控制强度：specificity 要匹配 fragility。**

不是每个步骤都要写死。**任务容错高、多种做法都行时**，给 Agent 自由度，多解释"为什么"；**操作脆弱、必须严格按顺序时**，才写得命令式。对比一下：

```markdown

<!-- 容错高：给方向，不写死步骤 -->

## Code review process

1. Check all database queries for SQL injection (use parameterized queries)
2. Verify authentication checks on every endpoint
3. Look for race conditions in concurrent code paths

```

```bash

# 脆弱操作：写死命令，禁止改动

python scripts/migrate.py --verify --backup

# Do not modify the command or add additional flags.

```

**⑤ 提供默认值，而不是菜单；教"方法"，而不是给"答案"。**

多个工具都能用时，**选一个默认的**，备选一笔带过，别并列摆一排让 Agent 纠结。同时，Skill 应该教 Agent "怎么处理一类问题"（可复用的方法），而不是"这次这个具体问题的答案"（一次性）。

### 有效指令的几个"模式"

开放标准还总结了几个可复用的写法模式（[agentskills.io 最佳实践](https://agentskills.io/skill-creation/best-practices)），手搓 Skill 时直接套用：

| **模式** | **解决什么问题** | **例子** |
|-|-|-|
| **Gotchas（易错点）** | Agent 会"想当然"犯的错 | `users` 表是软删除，查询必须带 `WHERE deleted_at IS NULL` |
| **模板（输出格式）** | 要固定输出结构 | 给一份 Markdown 报告骨架，让 Agent 套 |
| **Checklist（检查清单）** | 多步骤流程别漏步 | `- [ ] 1. 分析表单  - [ ] 2. 建映射 ...` |
| **Validation loop（校验循环）** | 让 Agent 自检再交卷 | 改完 → 跑 `validate.py` → 没过就改 → 过了才继续 |
| **Plan-validate-execute** | 批量/破坏性操作前先对计划校验 | 先出 `field_values.json` → 校验 → 再执行填写 |
| **Bundling scripts（捆绑脚本）** | Agent 反复"重新发明同一段逻辑" | 把每次都手写的切块/解析逻辑写成脚本放 `scripts/` |

其中 **Gotchas** 被官方点名为"很多 Skill 里价值最高的内容"——它不是泛泛的"要正确处理错误"，而是**具体纠正 Agent 没被告知就一定会犯的错**。当你发现 Agent 犯了一个必须你口头纠正的错，**把它写进 Gotchas**，这是迭代 Skill 最直接的方式之一。

## 三、Demo 实操：手搓一个 Skill（一步步来，每步都不漏）

### 先看终点：最后会得到什么

做完后，你的目录长这样：

```plain

项目根/
├── skill_loader.py                 # 最小宿主（第三节写过，用来演示加载机制）
├── docs/
│   └── demo.md                     # 测试数据（要切的文档）
└── demo-skill/
    └── rag-chunking/               # ← 目录名 = skill 的 name
        ├── SKILL.md                # 指令：做什么、怎么做、何时用
        ├── references/
        │   └── chunking-strategies.md   # 第三层：按需读的详细参考
        └── scripts/
            └── chunk_markdown.py        # 第三层：可执行的切块脚本

```

**任务**：做一个 `rag-chunking` skill——把 `docs/` 下的 Markdown 按标题层级切成 chunk，为每个 chunk 保留"上下文头"（父标题路径），输出 JSONL。

---

### 步骤 0：建项目骨架

在 PyCharm 里打开（或新建）一个空项目，用左侧 **Project 工具窗口**一层层建目录：

1. 右键项目根 → **New → Directory**，输入 `demo-skill`，回车。
2. 右键 `demo-skill` → **New → Directory**，输入 `rag-chunking`，回车。
3. 右键 `rag-chunking` → **New → Directory**，输入 `scripts`，回车。
4. 右键 `rag-chunking` → **New → Directory**，输入 `references`，回车。
5. 右键项目根 → **New → Directory**，输入 `docs`，回车。

建完后 Project 窗口应该是这样：

```plain

项目根/
├── demo-skill/
│   └── rag-chunking/
│       ├── scripts/        # 空
│       └── references/     # 空
└── docs/                   # 空

```

> **关键坑**：`rag-chunking` 这个目录名就是 skill 的 `name`，必须和后面 `SKILL.md` frontmatter 里的 `name` 字段**完全一致**（格式规范的硬性要求）。先定好名字，后面别改。

**✅**\*\* 确认\*\*：能看到 `demo-skill/rag-chunking/scripts` 和 `demo-skill/rag-chunking/references` 两个空目录。

---

### 步骤 1：写测试数据 docs/demo.md

先造要切的文档，后面脚本跑完要用它验收。

1. 右键 `docs` → **New → File**，输入 `demo.md`，回车。
2. 把下面内容**原样**粘进去（`##`、`###` 要顶格写，前面不能有空格）：

```markdown

# 产品介绍

## 功能总览

我们的产品是一个知识库问答系统。

### 检索模块

检索模块支持 BM25 与向量混合检索。

### 生成模块

生成模块基于大模型做摘要与引用。

## 部署说明

系统支持 Docker 一键部署，需要预装 docker 与 docker-compose。

```

1. 保存（`⌘S` / `Ctrl+S`）。

**✅**\*\* 确认\*\*：`docs/demo.md` 存在，里面正好有 1 个 `#`、2 个 `##`、2 个 `###`。

---

### 步骤 2：写切块脚本 scripts/chunk_markdown.py

这是 skill 的"确定性部分"，也是唯一能立刻验证的部分，所以先写它。

1. 右键 `demo-skill/rag-chunking/scripts` → **New → Python File**，输入 `chunk_markdown`，回车。
2. 把下面代码**整段**粘进去：

```python

# scripts/chunk_markdown.py

# 作用：把一个目录下的 Markdown 文档，按标题层级切成可供 RAG 检索的 chunk，

#       并为每个 chunk 保留"上下文头"（父标题路径），最后输出 JSONL。

# 用法：python chunk_markdown.py <输入目录> <输出文件> --max-chars 800

import argparse
import json
import re
from pathlib import Path
def parse_args():
    """解析命令行参数：输入目录、输出文件、单块最大字符数。"""
    parser = argparse.ArgumentParser(description="按标题切分 Markdown 文档为 RAG chunk")
    parser.add_argument("input_dir", type=str, help="包含 .md 文件的目录")
    parser.add_argument("output_file", type=str, help="输出 JSONL 文件路径")
    parser.add_argument("--max-chars", type=int, default=800,
                        help="单个 chunk 的最大字符数（默认 800）")
    return parser.parse_args()
def list_markdown_files(input_dir: str) -> list:
    """递归列出目录下所有 .md 文件，按路径排序保证结果稳定。"""
    root = Path(input_dir)
    return sorted(root.rglob("*.md"))
def split_top_headings(text: str) -> list:
    """按二级标题（##）把全文切成 (标题, 正文) 的段落列表。
    用捕获组让标题本身保留在 split 结果里，便于后续重组。
    """
    pattern = re.compile(r"^##\s+(.+)$", flags=re.MULTILINE)
    parts = pattern.split(text)
    sections =
    if parts[0].strip():
        sections.append(("", parts[0].strip()))          # 标题之前的引言部分
    for i in range(1, len(parts), 2):
        sections.append((parts[i].strip(), parts[i + 1].strip()))
    return sections
def split_sub_headings(title: str, body: str) -> list:
    """在二级标题块内，再按三级标题（###）细分，返回 (父标题, 子标题, 正文)。"""
    pattern = re.compile(r"^###\s+(.+)$", flags=re.MULTILINE)
    parts = pattern.split(body)
    chunks =
    if parts[0].strip():
        chunks.append((title, "", parts[0].strip()))
    for i in range(1, len(parts), 2):
        chunks.append((title, parts[i].strip(), parts[i + 1].strip()))
    return chunks
def break_long(text: str, max_chars: int) -> list:
    """把过长的正文按空行（段落）进一步切小，尽量不超过 max_chars。"""
    if len(text) <= max_chars:
        return [text]
    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
    out, cur = [], ""
    for p in paragraphs:
        if len(cur) + len(p) + 2 > max_chars and cur:
            out.append(cur)
            cur = p
        else:
            cur = f"{cur}\n\n{p}" if cur else p
    if cur:
        out.append(cur)
    return out
def make_header_path(title: str, subtitle: str) -> str:
    """拼接上下文头：'父标题 > 子标题'，缺失的部分自动跳过。"""
    parts = [p for p in (title, subtitle) if p]
    return " > ".join(parts)
def main():
    """主流程：读文件 -> 切块 -> 写 JSONL。"""
    args = parse_args()
    files = list_markdown_files(args.input_dir)
    out_rows =
    chunk_id = 0
    for path in files:
        text = path.read_text(encoding="utf-8")
        for title, body in split_top_headings(text):
            for parent, sub, content in split_sub_headings(title, body):
                for piece in break_long(content, args.max_chars):
                    chunk_id +=
                    out_rows.append({
                        "id": f"chunk-{chunk_id:04d}",
                        "source": str(path),
                        "header_path": make_header_path(parent, sub),
                        "content": piece,
                        "char_count": len(piece),
                    })
    out_path = Path(args.output_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("w", encoding="utf-8") as f:
        for row in out_rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")
    print(f"完成：共 {len(files)} 个文件，切出 {len(out_rows)} 个 chunk，输出到 {out_path}")
if __name__ == "__main__":
    main()

```

1. 保存。
2. **立刻验证**。打开 PyCharm 底部 **Terminal**（菜单 **View → Tool Windows → Terminal**），先 `cd` 进 skill 目录：

```bash

cd demo-skill/rag-chunking
python scripts/chunk_markdown.py ../../docs ./chunks.jsonl --max-chars 800

```

> 这里 `../../docs` 是因为你现在在 `rag-chunking` 目录里，要往上两级才到项目根下的 `docs`。

预期输出：

```plain

完成：共 1 个文件，切出 5 个 chunk，输出到 chunks.jsonl

```

1. 看一眼产物前 3 行：

```bash

head -3 chunks.jsonl

```

预期输出：

```json

{"id": "chunk-0001", "source": "../../docs/demo.md", "header_path": "", "content": "# 产品介绍", "char_count": 6}
{"id": "chunk-0002", "source": "../../docs/demo.md", "header_path": "功能总览", "content": "我们的产品是一个知识库问答系统。", "char_count": 16}
{"id": "chunk-0003", "source": "../../docs/demo.md", "header_path": "功能总览 > 检索模块", "content": "检索模块支持 BM25 与向量混合检索。", "char_count": 20}

```

看到 `header_path` 里的 `功能总览 > 检索模块` 了吗？这就是"上下文头"——chunk 被单独检索出来时，模型也知道它来自哪一章哪一节。

> **两个真实细节，别慌**：

>

> 1. `chunk-0001` 的 `header_path` 是空的、`content` 是 `# 产品介绍`——因为脚本只按 `##`/`###` 切分，一级标题 `#` 被当"引言"保留。这是脚本的真实行为，后面写 Gotchas 时会用上。
> 2. 你看到的 `source` 路径如果和这里不完全一样（取决于你 `cd` 到哪、传的相对路径），没关系——只要 `header_path` 和 `content` 对得上，就说明脚本工作正常。

**✅**\*\* 确认\*\*：终端打印"切出 5 个 chunk"，`head -3` 是合法 JSON，第二条的 `header_path` 是"功能总览"。

---

### 步骤 3：写 SKILL.md（核心指令）

现在写 skill 的"大脑"——`SKILL.md`。它告诉 Agent：这是什么、怎么用、什么时候用。

1. 右键 `demo-skill/rag-chunking` → **New → File**，输入 `SKILL.md`（注意全大写），回车。
2. 粘入下面内容：

```markdown

---

name: rag-chunking
description: 把 Markdown 文档按标题层级切成可检索的 chunk，并保留上下文头，输出 JSONL。当用户需要构建 RAG 知识库、切分文档、准备向量化语料，或提到"chunk / 切块 / 入库"时使用。

---

# RAG 文档切块

## 快速开始

在 skill 目录下运行：`python scripts/chunk_markdown.py <输入目录> <输出文件> --max-chars 800`

## 工作流（按顺序执行，每步打勾）

- [ ] 1. 确认输入目录里只有 .md 文件
- [ ] 2. 运行切块脚本，生成 chunks.jsonl
- [ ] 3. 抽样检查 3 条 chunk：header_path 有意义、content 完整无截断
- [ ] 4. 统计 chunk 数量与平均长度；过长/过短则调 --max-chars 后重跑
- [ ] 5. 只有检查通过，才进入下一步向量化

## 校验循环（务必执行，不要跳过）

1. 运行切块后，检查 chunks.jsonl 前 3 行是否为合法 JSON
2. 若任何一行解析失败或 header_path 为空，回到"工作流"第 4 步修正
3. 确认无误后，再写入正式输出路径

## Gotchas（易错点，动手前必读）

+ 二级标题 `##` 会重置上一级三级标题的上下文，不要跨二级标题拼接父标题。
+ 一级标题 `#` 不被切分，会作为引言块保留（header_path 为空），必要时让文档从 `##` 开始。
+ 代码块或表格内若出现以 `##` 开头的行，会被误判为标题。
+ 输出是 JSONL（每行一个 JSON 对象），不是 JSON 数组，下游必须按行解析。

## 何时改用其他切块策略

默认用"标题层级切块"。遇到以下情况时，先读 references/chunking-strategies.md 再决定：
+ 文档没有标题（纯流水文本）→ 滑窗切块
+ 需要跨块保留语义 → 语义切块
+ 表格密集的技术文档 → 结构化切块

```

1. 保存。

然后**停下来读 3 个关键点**（每点都对应前面学过的概念）：

1. \*\*frontmatter 的 \*\*`name` 是 `rag-chunking`，和目录名一致（步骤 0 强调过）。
2. \*\*frontmatter 的 \*\*`description` 同时写了"做什么"（切块、输出 JSONL）和"何时用"（构建 RAG、提到 chunk/切块/入库）——这就是触发关键词。
3. **正文用了三个最佳实践模式**：`工作流`是带 `- [ ]` 的 Checklist（不漏步）、`校验循环`是让 Agent 自检再交卷、`Gotchas`是纠正它"没被告知就一定会犯的错"。

**✅**\*\* 确认\*\*：`SKILL.md` 存在，顶部前两行是 `name:` 和 `description:`。

---

### 步骤 4：写 references/chunking-strategies.md（第三层参考）

`SKILL.md` 里的"何时改用其他切块策略"指向了 `references/chunking-strategies.md`。这份详细参考**只在需要时才读**，所以单独拆出来——这就是渐进式披露的第三层。

1. 右键 `demo-skill/rag-chunking/references` → **New → File**，输入 `chunking-strategies.md`，回车。
2. 粘入下面内容：

```markdown

# 切块策略参考

按需阅读：只有当默认的"标题层级切块"不适用时才加载本文件。

## 1. 滑窗切块（Sliding Window）

适用：文档没有标题结构，或语义连续性强。
做法：固定窗口大小 + 相邻窗口重叠（overlap），保证跨边界的语义不被切断。
典型参数：窗口 512 token，重叠 50–100 token。

## 2. 语义切块（Semantic Chunking）

适用：需要按语义边界（而非固定大小）切分。
做法：计算相邻句子的嵌入相似度，在相似度骤降处断开。

## 3. 上下文头（Contextual Chunk Headers）

适用：小块独立检索时丢失"这段话来自哪个章节"。
做法：为每个 chunk 前缀拼接其父标题路径（本 skill 已默认处理）。

## 4. 分层/多级切块（Hierarchical Chunking）

适用：文档本身有多级结构（书 -> 章 -> 节）。
做法：父子两层索引，检索时先命中父块，再精确定位子块。

## 选择速查表

| 场景 | 策略 |
| --- | --- |
| 有标题的规范文档 | 标题层级切块（默认） |
| 无标题流水文本 | 滑窗切块 |
| 语义完整优先 | 语义切块 |
| 需要溯源到章节 | 上下文头 |
| 多级结构文档 | 分层切块 |

```

1. 保存。

**✅**\*\* 确认\*\*：`references/chunking-strategies.md` 存在，里面有"选择速查表"。

---

### 步骤 5：用 skill_loader.py 演示三层加载

到这里，skill 的文件齐了。最后用一个最小宿主 `skill_loader.py`，把"渐进式披露"跑出来看。

1. **准备 skill**\*\*\_\*\***loader.py**：右键项目根 → **New → Python File**，输入 `skill_loader`，把下面代码整段粘进去（只用标准库，不用装任何包）：

```python

#!/usr/bin/env python3

"""
skill_loader.py —— 一个"最小 Skill 宿主"。
在没有 AI Assistant / 任何 AI 插件的情况下，用纯 Python 演示
Agent 加载 Skill 时的"渐进式披露"三层机制：
  Level 1: 启动时只扫描每个 SKILL.md 的 name + description（元数据）
  Level 2: 命中关键词后，才读入该 SKILL.md 的正文（指令）
  Level 3: 正文引用 references/ 里的文件时，才按需读取（资源）
用法:
  python skill_loader.py <skills目录>            # 只演示 Level
  python skill_loader.py <skills目录> <关键词>    # 演示 Level 1 -> 2 ->
"""
import re
import sys
from pathlib import Path
def parse_frontmatter(text: str):
    """解析 SKILL.md 顶部 YAML frontmatter，返回 (name, description)。"""
    m = re.match(r"^---\s*\n(.*?)\n---", text, re.DOTALL)
    if not m:
        return None, None
    name = desc = None
    for line in m.group(1).splitlines():
        if line.startswith("name:"):
            name = line.split(":", 1)[1].strip()
        elif line.startswith("description:"):
            desc = line.split(":", 1)[1].strip()
    return name, desc
def discover(skills_dir: Path):
    """Level 1：递归扫描目录下所有 SKILL.md，只取元数据。"""
    found =
    for sk_md in sorted(skills_dir.rglob("SKILL.md")):
        name, desc = parse_frontmatter(sk_md.read_text(encoding="utf-8"))
        if name:
            found.append((name, desc, sk_md))
    return found
def main():
    if len(sys.argv) < 2:
        print('用法: python skill_loader.py <skills目录> [关键词]')
        sys.exit(2)
    skills_dir = Path(sys.argv[1])
    keyword = sys.argv[2] if len(sys.argv) > 2 else None
    # ---- 诊断 1：目录是否存在 ----
    if not skills_dir.exists():
        print("=" * 62)
        print("[诊断] 目录不存在")
        print("=" * 62)
        print(f"  你让我扫的目录：{skills_dir.resolve()}")
        print(f"  当前工作目录：  {Path.cwd()}")
        print()
        print("  常见原因：")
        print("    1. 目录名大小写/连字符不对（比如 demo-skill 写成了 demo_skill）")
        print("    2. 目录建到了别的层级（比如建到了项目根之外）")
        print()
        print("  排查：在当前目录跑 `ls` 看看下面到底有哪些目录/文件。")
        return
    skills = discover(skills_dir)
    # ---- 诊断 2：有没有扫到 SKILL.md ----
    if not skills:
        print("=" * 62)
        print("[诊断] 目录存在，但一个 SKILL.md 都没找到")
        print("=" * 62)
        print(f"  我扫的是：{skills_dir.resolve()}")
        print()
        print("  常见原因：")
        print("    1. SKILL.md 没建，或建错了层级")
        print("       正确位置应该是：<目录>/<skill名>/SKILL.md")
        print("    2. 文件名大小写不对——必须是全大写 SKILL.md")
        print("       （skill.md、SKILL.MD 都扫不到）")
        print()
        print(f"  这个目录下实际有什么：")
        for p in sorted(skills_dir.rglob("*")):
            print(f"    {p}")
        return
    print("=" * 62)
    print("[Level 1] 启动时，只注入每个 skill 的 name + description（约 100 token/个）")
    print("=" * 62)
    for name, desc, _ in skills:
        print(f"  - {name}: {desc}")
    print(f"\n共 {len(skills)} 个 skill。此刻只有元数据在上下文里，正文一份都没读。")
    if not keyword:
        print("\n（没给关键词，演示停在 Level 1。加个关键词试试，如：切块 / 排版）")
        return
    print("\n" + "=" * 62)
    print(f"[Level 2] 用户说："{keyword}\" → Agent 匹配 description，读入命中的 SKILL.md 正文")
    print("=" * 62)
    hits = [(n, d, p) for n, d, p in skills if d and keyword in d]
    if not hits:
        print("没有 skill 的 description 命中这个关键词。")
        print("这正说明：description 写得好不好，直接决定 skill 会不会被触发。")
        print(f"\n[诊断] 当前 {len(skills)} 个 skill 的 description 分别是：")
        for n, d, _ in skills:
            print(f"  - {n}: {d}")
        return
    for name, desc, path in hits:
        body = path.read_text(encoding="utf-8")
        print(f"\n>>> 触发 {name}，读入 {path} 正文：")
        print("-" * 62)
        print(body)
        refs = re.findall(r"references/[\w\-./]+", body)
        if refs:
            print("\n  [Level 3] 正文里引用了 references/，按需读取（此刻才占 token）：")
            for ref in dict.fromkeys(refs):
                print(f"    - 读 {path.parent / ref}")
    print("\n" + "=" * 62)
    print("对比：Level 1 只花 ~100 token；Level 2 才读正文；Level 3 按需才读。")
    print("这就是\"能装几十上百个 skill 却不占上下文\"的原因。")
    print("=" * 62)
if __name__ == "__main__":
    main()

```

1. 在 Terminal 里，先回到项目根：

```bash

cd ../..        # 从 rag-chunking 回到项目根

```

1. 只扫元数据（Level 1）：

```bash

python skill_loader.py demo-skill

```

预期输出：

```plain

[Level 1] 启动时，只注入每个 skill 的 name + description（约 100 token/个）
  - rag-chunking: 把 Markdown 文档按标题层级切成可检索的 chunk...
共 1 个 skill。此刻只有元数据在上下文里，正文一份都没读。

```

1. 给关键词触发（Level 1 → 2 → 3）：

```bash

python skill_loader.py demo-skill 切块

```

这次会读入 `SKILL.md` 正文（Level 2），并发现正文引用了 `references/chunking-strategies.md`（Level 3），于是按需读取。
**✅**\*\* 确认\*\*：`skill_loader.py demo-skill` 只显示元数据、不读正文；加了 `切块` 才读正文和 references。**这就是"渐进式披露"——没被触发的 skill 不占上下文。**

---

### 步骤 6：自检清单

对照打勾，全部打上才算做完：

- [ ] `demo-skill/rag-chunking/SKILL.md` 存在，`name` 与目录名一致
- [ ] `demo-skill/rag-chunking/scripts/chunk_markdown.py` 存在
- [ ] `demo-skill/rag-chunking/references/chunking-strategies.md` 存在
- [ ] `docs/demo.md` 存在
- [ ] 跑脚本输出"切出 5 个 chunk"，`chunks.jsonl` 是合法 JSONL
- [ ] `python skill_loader.py demo-skill` 只显示元数据
- [ ] `python skill_loader.py demo-skill 切块` 读入正文并识别 references

全部打勾，你就完整走完了"写一个 Skill"的闭环：**建结构 → 写脚本 → 造数据 → 跑通 → 写指令 → 拆参考 → 演示按需加载**。

---

### 步骤 7：包一层"外层自动化"，一键跑出结果

步骤 5 的 `skill_loader.py` 只演示"加载"，它不会真的帮你切文档——所以你会觉得"没跑出结果"。这很正常：**切块这个活儿是脚本干的，不是加载器干的**。

那没有 AI 宿主，怎么让这个 skill "真的跑起来"？再写一个 `run_chunking.py`，把 SKILL.md 里的「工作流 + 校验循环」用代码自动执行——它扮演的就是 Agent 的"执行"这一半。

右键项目根 → **New → Python File**，输入 `run_chunking`，粘入：

```python

#!/usr/bin/env python3

"""
run_chunking.py —— 外层自动化：一键跑通 rag-chunking skill。
它做的事，就是把 SKILL.md 里写好的"工作流 + 校验循环"用代码自动执行：
  1. 找到 skill 的脚本 scripts/chunk_markdown.py
  2. 执行它，把输入目录里的 Markdown 切成 chunks.jsonl
  3. 按 SKILL.md 的"校验循环"检查输出
用法（在项目根目录跑）:
  python run_chunking.py                          # 默认 docs -> chunks.jsonl
  python run_chunking.py docs chunks.jsonl        # 自定义输入/输出
  python run_chunking.py docs chunks.jsonl 800    # 自定义 --max-chars
"""
import json
import subprocess
import sys
from pathlib import Path
SKILL_DIR = Path(__file__).resolve().parent / "demo-skill" / "rag-chunking"
SCRIPT = SKILL_DIR / "scripts" / "chunk_markdown.py"
def main():
    input_dir = sys.argv[1] if len(sys.argv) > 1 else "docs"
    output_file = sys.argv[2] if len(sys.argv) > 2 else "chunks.jsonl"
    max_chars = sys.argv[3] if len(sys.argv) > 3 else "800"
    if not SCRIPT.exists():
        print(f"[runner] 找不到 skill 脚本：{SCRIPT}")
        print("[runner] 请先完成步骤 2，把 chunk_markdown.py 写好。")
        sys.exit(2)
    print(f"[runner] 执行 skill「rag-chunking」的脚本：{SCRIPT.name}")
    result = subprocess.run(
        [sys.executable, str(SCRIPT), input_dir, output_file, "--max-chars", max_chars],
        capture_output=True, text=True,
    )
    sys.stdout.write(result.stdout)
    if result.returncode != 0:
        sys.stderr.write(result.stderr)
        print(f"[runner] 脚本执行失败，退出码 {result.returncode}")
        sys.exit(result.returncode)
    # —— 下面就是 SKILL.md 里「校验循环」要求做的事，交给代码自动做 ——
    out_path = Path(output_file)
    if not out_path.exists():
        print(f"[runner] 没生成 {output_file}，请检查输入目录对不对。")
        sys.exit(1)
    rows = [json.loads(line) for line in out_path.read_text(encoding="utf-8").splitlines() if line.strip()]
    empty_headers = [r for r in rows if not r.get("header_path")]
    print(f"\n[校验] 共 {len(rows)} 个 chunk，其中 {len(empty_headers)} 个 header_path 为空")
    print("[校验] 前 3 条：")
    for r in rows[:3]:
        header = r["header_path"] or "(空)"
        print(f"  {r['id']} | {header} | {r['content'][:24]}…")
    if empty_headers:
        print("\n[校验] 提示：有 header_path 为空的 chunk（通常是一级标题 # 被当成了引言）。")
        print("       不影响使用，但如果你希望它们也带上章节信息，见 SKILL.md 的 Gotchas。")
    print(f"\n[runner] 完成。结果在 {output_file}，可以直接拿去向量化入库。")
if __name__ == "__main__":
    main()

```

然后在项目根一键跑：

```bash

python run_chunking.py

```

实际输出：

```plain

[runner] 执行 skill「rag-chunking」的脚本：chunk_markdown.py
完成：共 1 个文件，切出 5 个 chunk，输出到 chunks.jsonl
[校验] 共 5 个 chunk，其中 1 个 header_path 为空
[校验] 前 3 条：
  chunk-0001 | (空)            | # 产品介绍…
  chunk-0002 | 功能总览        | 我们的产品是一个知识库问答系统。…
  chunk-0003 | 功能总览 > 检索模块 | 检索模块支持 BM25 与向量混合检索。…
[runner] 完成。结果在 chunks.jsonl，可以直接拿去向量化入库。

```

现在，从"写 skill"到"拿到可用的 chunk"，整条链路就通了。三个脚本各管一段：

| 脚本 | 角色 | 干什么 |
|-|-|-|
| `skill_loader.py` | 「加载」 | 演示 Agent 怎么按需读进 SKILL.md |
| `run_chunking.py` | 「执行」 | 按 SKILL.md 指令跑脚本 + 校验 |
| `chunk_markdown.py` | 「干活」 | 真正把 Markdown 切成 chunk |

**没有 AI 宿主时，**`run_chunking.py`\*\* 就是你的"人肉执行器"\*\*——它把 SKILL.md 定义的流程自动跑完，产出能直接用的 `chunks.jsonl`。

### 这个 Skill 对你项目到底有什么用

回到一个最实际的问题：**花这么大劲手搓一个 skill，到底值不值？**
诚实地说，它分两部分，作用兑现方式不一样：

| 部分 | 现在有没有用 | 怎么兑现 |
|-|-|-|
| `scripts/chunk_markdown.py`（脚本） | ✅ 现在就能用 | 跑 `run_chunking.py` 就能切块、产出 chunks.jsonl |
| `SKILL.md` + `references/`（指令+知识） | ⏳ 要有 Agent 宿主才兑现 | 需要一个支持 Skill 的 Agent 来加载它 |

> 假设你已经在一个支持 Skill 的 Agent 里装好了 `rag-chunking`（Claude Code、Cursor、TRAE 都行），你只需要说一句：

```latex

你：帮我把 docs/ 下的文档切成 chunk，准备入库
Agent：已切完 docs/ 下 1 个文件，共 5 个 chunk，输出到 chunks.jsonl。
      其中 1 个 chunk 的 header_path 为空（是一级标题 # 被当成引言，见 SKILL.md 的 Gotchas），
      其余 4 个已带上下文头，可以直接向量化入库。

```

> 你看到的是"一句话 → 结果"。但 Agent 背后实际做了四步，正好对应前面跑过的那两件事：

>

> 1. 关键词"切 chunk"命中 `rag-chunking` 的 description → 读入 SKILL.md 正文（这是 `skill_loader.py` 演示的「加载」）；
> 2. 按 SKILL.md 的「工作流」执行 `scripts/chunk_markdown.py`（这是 `run_chunking.py` 演示的「执行」）；
> 3. 按「校验循环」检查 chunks.jsonl；
> 4. 回报结果。

>

> 所以，"需要一个支持 Skill 的 Agent 来加载它"翻译成人话就是：**那份 SKILL.md 里的指令、references 里的知识，现在躺在硬盘上是死文字；只有 Agent 把它们读进去、再按指令把脚本跑起来，才会变成上面这段"一句话出结果"的体验。**

具体到 RAG 项目，有了 Agent 之后，这个 skill 带来 5 个直接作用：

1. **省重复劳动**：以后切文档不用再翻脚本命令、不用重新跟 AI 解释"按 `##` 切、保留上下文头、输出 JSONL"，一句话"帮我切一下 docs"就触发。
2. **保证一致**：团队所有人、所有会话，切出来的 chunk 字段、上下文头逻辑、JSONL 格式完全统一。
3. **确定性兜底**：`chunk_markdown.py` 是确定代码，比让 AI 现场写一段切块逻辑更可靠、可复现。
4. **知识沉淀**：`references/chunking-strategies.md` 沉淀了"什么场景该用滑窗/语义/分层切块"的决策知识，新人不用从头学。
5. **可迁移**：它是标准文件夹，换 Claude Code、Cursor、TRAE 都能用——**写一次，处处复用**。

**补充：怎么把这个 skill 装到别的项目 / 别的机器**

Skill 就是一个文件夹，不绑定项目，所以"迁移"就是把它**放到宿主会扫描的 skills 目录**。以 Claude Code 为例，有两个位置：

| 位置 | 路径 | 作用范围 |
|-|-|-|
| 全局 | `~/.claude/skills/rag-chunking/` | 这台机器**所有项目**都能用 |
| 项目级 | `<项目>/.claude/skills/rag-chunking/` | 只有这个项目能用 |

三种装法，从简到繁：

```bash

# A. 直接拷贝（自己手搓的 skill 就这么做）

cp -r demo-skill/rag-chunking ~/.claude/skills/

# B. git clone（用别人维护的三方 skill，能跟随上游更新）

git clone <仓库地址> ~/.claude/skills/rag-chunking

# C. 宿主自带的插件市场（图形界面点几下，如果宿主支持）

```

两个不能忘的前提：

- **目录名 = `SKILL.md` 的 `name` 字段**——拷贝时别顺手改名（`rag-chunking` 改成 `rag_chunking` 就扫不到了）。
- **得有一个支持 Skill 的 Agent**——拷贝只是"放对位置"，真正的"加载"是 Agent 启动时扫描这个目录、读它的 SKILL.md；没有 Agent，拷过去仍是死文件。

放到全局目录的好处是"拷一次、处处可用"；项目级适合"这个 skill 只和某个项目强相关"的场景。

一句话总结：**脚本让你"现在"就能自动化切块；SKILL.md 让你"以后"能一句话让 AI 切块、且团队切法统一。** 两者合起来，才是一个完整的、有实际价值的 Skill。

---

## 四、把几个问题一次说清

### Skill vs Prompt

这是最高频的混淆点。一句话分开：

> **Prompt 是"这一次对话里，求模型这么做"；Skill 是"把这个能力沉淀下来，以后每次自动这么做"。**

- Prompt：对话级、一次性、全额进上下文、只能描述不能带程序。
- Skill：文件级、持久、按需加载、能带可执行脚本。

判断标准很简单：**这个知识，你以后还要不要反复用？** 要 → 值得做成 Skill；只用这一次 → 写进 prompt 就够了。

### Skill vs MCP

两者**不是竞争关系，是互补关系**。官方博客明确表达了这个意图（[Anthropic 工程博客](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)）：

|  | Skill | MCP Server |
|-|-|-|
| **本质** | 打包"程序性知识 + 内部工作流" | 连接"外部工具与系统" |
| **典型内容** | SKILL.md、脚本、参考文档、模板 | 数据库、浏览器、Slack、GitHub 等外部服务的连接器 |
| **回答的问题** | "这事该怎么一步步做" | "我能访问哪些外部能力" |
| **运行位置** | Agent 的文件系统里 | 通常是一个独立的服务/进程 |

一个直观的组合：**MCP server 给 Agent 接上了"数据库"这个外部工具，Skill 则教 Agent "拿到数据库后，按我们团队的规范怎么查、怎么校验、怎么格式化结果"**。前者是"接线"，后者是"教用法"。

### 什么时候不该用 Skill？

Skill 有成本（要写、要迭代、要维护），不是越多越好。不该用/不用急着用的情况：

- **一次性任务**：跑完就扔，写 Skill 比直接干还慢。
- **通用常识**：模型本来就知道的（比如"什么是 HTTP"），写进 Skill 纯属浪费 token，违反"加它缺的，删它已知的"。
- **病根不是"缺知识"**：如果问题是模型推理错了、而不是"不知道规范"，加 Skill 治不了根。
- **知识本身不清晰**：你自己都说不清流程，硬写成 Skill 只会得到一份"正确的废话"。

判断标准就一句：**这个知识会不会反复用、而且 Agent 自己一定不知道？** 两个条件都满足，才值得做成 Skill。

### 安全注意事项

Skill 通过"指令 + 代码"给 Agent 新增能力，**这也意味着一个恶意 Skill 可能引入漏洞、诱导 Agent 外泄数据、或执行非预期操作**。官方明确建议（[官方文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)）：

1. **只从可信来源安装 Skill**（自己写的，或来自 Anthropic 官方的）。
2. **从不那么可信的来源装之前，先审计**：通读 Skill 里捆绑的所有文件，重点看代码依赖、捆绑的图片/脚本。
3. **警惕外部网络来源**：会从外部 URL 拉取内容的 Skill 风险最高，拉取的内容可能夹带恶意指令。
4. **像安装软件一样对待 Skill**：尤其别把来源不明的 Skill 接进有敏感数据、关键操作的生产系统。

一句话：**Skill 的"能力"和"风险"是同一枚硬币的两面，用之前先看清它到底要干什么。**

---

## 附：高频面试题

### 一、概念题

**Q1. 什么是 Agent Skill？它和 Prompt 有什么区别？**
**参考答法：** Agent Skill 是 Anthropic 在 2025 年 10 月发布的一种用"文件夹"扩展 Agent 能力的方式：一个包含 `SKILL.md`（元数据 + 指令）和可选脚本/参考文档/模板的目录，Agent 能按需发现、加载和执行。核心区别有三点：

1. **加载方式**：Prompt 每次对话全额进上下文；Skill 靠**渐进式披露**按需加载，不用不占 token。
2. **生命周期**：Prompt 是一次性、跟随单次对话；Skill 持久存在、跨会话自动生效。
3. **能否带程序**：Prompt 只能描述；Skill 能捆绑 `scripts/` 脚本确定性执行。

一句话：Prompt 是"这次求它这么做"，Skill 是"沉淀下来以后自动这么做"。

**Q2. 什么是"渐进式披露"（Progressive Disclosure）？为什么它是 Skill 能规模化的关键？**
**参考答法：** 渐进式披露是把 Skill 内容分三层、在不同时机加载：

1. **元数据**（name + description）：启动时加载，每个 Skill 约 100 token；
2. **指令**（SKILL.md 正文）：被触发时才读入，建议 < 5000 token；
3. **资源**（scripts/references/assets）：用到了才读/才跑，未访问时 0 token。

它的意义在于：**Agent 可以装上几十上百个 Skill，但任意时刻只有"相关的那一个"的详细内容占据上下文**。没有这个机制，把所有 Skill 全塞进上下文，上下文窗口很快就被撑爆，模型注意力也会被无关内容稀释。所以渐进式披露是 Skill"可组合、可规模化"的基石。

### 二、格式 / 规范题

**Q3. SKILL.md 的 frontmatter 里，name 和 description 字段各有哪些硬性要求？**
**参考答法：**

- `name`：必填；最多 64 字符；只能小写字母、数字、连字符；不能以连字符开头/结尾；不能出现连续连字符 `--`；**必须与所在目录名一致**。
- `description`：必填；最多 1024 字符；非空；**必须同时说清楚"这个 Skill 做什么"和"何时使用它"**，并带上能帮 Agent 识别任务的关键词。

举例：`Helps with PDFs.` 是坏的（没写做什么、何时用）；`Extracts text and tables from PDF files... Use when working with PDF documents or when the user mentions PDFs, forms, or document extraction.` 是好的。

**Q4. 一个 Skill 目录里可以放哪些东西？scripts/、references/、assets/ 分别放什么？**
**参考答法：** 目录里唯一必需的是 `SKILL.md`，其余可选：

- `scripts/`：可执行代码，Agent 用 bash 跑，**脚本代码不进上下文，只有输出占 token**；
- `references/`：按需阅读的详细文档（如 REFERENCE.md、schema、领域说明），Agent 判断需要时才读；
- `assets/`：静态资源，如输出模板、图片、查找表。

三者对应渐进式披露的第三层：脚本是"跑"的，参考是"读"的，模板是"套"的。

### 三、工程落地题

**Q5. 要把团队内部的一套 RAG 最佳实践沉淀成 Skill，怎么写才不变成"正确的废话"？**
**参考答法：** 关键是从**真实经验**出发，而不是让 LLM 凭空生成。两个落地来源：

1. **从真实任务提取**：记录真实干活时"哪些步骤奏效、你在哪里纠正过 Agent、输入输出格式、你额外提供的项目上下文"，提炼成 Skill。
2. **从现有产物合成**：喂入内部文档、runbook、API spec、代码评审记录、版本历史（尤其 bug 修复），合成出带有_你们\_ schema 和故障模式的 Skill。

同时遵守"加 Agent 缺的，删 Agent 已知的"——对每段内容问"没有这条，Agent 会做错吗？"不会就删。这样出来的才是"项目专属的程序性知识"，而不是"通用最佳实践的正确废话"。

**Q6. 一个 Skill 的 description 写得太模糊（比如 "Helps with PDFs"）会有什么后果？怎么写才对？**
**参考答法：** 后果是**这个 Skill 很可能永远不被触发**——因为 description 是 Agent 决定"要不要触发"的唯一依据。写模糊了，Agent 无法把用户请求和这个 Skill 对上。
正确写法要满足两点：**做什么 + 何时用**，并带触发关键词。例：`Extracts text and tables from PDF files, fills PDF forms, and merges multiple PDFs. Use when working with PDF documents or when the user mentions PDFs, forms, or document extraction.`

**Q7. 一个 Skill 越写越大，SKILL.md 已经 800 行了，怎么优化？**
**参考答法：** 用渐进式披露重构，三步：

1. **收敛主文件**：把 `SKILL.md` 压到 500 行 / 5000 token 以内，只留"每次运行都要用到的核心指令"。
2. **拆分到 references/**：把详细参考（API 文档、领域细节、切块策略表）移到 `references/` 下的独立文件。
3. **写清触发条件**：在 SKILL.md 里写"读到 `references/api-errors.md` 当 API 返回非 200"这样的**带条件引用**，而不是泛泛的"见 references/"。

这样详细内容只在需要时才加载，既不撑爆上下文，又保留了完整知识。

### 四、对比题

**Q8. Skill、MCP Server、子代理（Subagent）三者有什么区别和关系？什么时候用哪个？**
**参考答法：**

- **Skill**：打包"程序性知识 + 内部工作流 + 脚本"，由当前 Agent 按需加载执行。用来补"知识/流程"。
- **MCP Server**：连接"外部工具与系统"（数据库、浏览器、第三方服务），是外部能力的接入层。用来"接线"。
- **子代理**：一个独立上下文、独立角色的 Agent 实例，用来隔离复杂子任务。用来"雇人"。

关系上，Skill 与 MCP 是**互补**：MCP 接外部工具，Skill 教 Agent 怎么把这些工具组合成工作流。选择标准：缺"知识/规范"用 Skill；缺"外部连接"用 MCP；需要"隔离上下文/独立角色"用子代理。

### 五、开放 / 权衡题

**Q9. 从网上下载了一个三方 Skill 想直接用，有哪些安全风险？该怎么审查？**
**参考答法：** Skill 通过指令 + 代码给 Agent 新增能力，恶意 Skill 可能引入漏洞、诱导外泄数据、执行非预期操作。风险点：

1. 捆绑代码里有恶意逻辑（网络调用、异常文件访问）；
2. 指令诱导 Agent 连接不可信的外部 URL，拉取内容夹带恶意指令；
3. 在生产系统里被赋予敏感数据/关键操作权限后被利用。

审查要点：只从可信来源安装；安装前**通读所有捆绑文件**（SKILL.md、脚本、图片、资源）；重点看代码依赖和网络访问；警惕"会从外部拉取内容"的 Skill；像对待软件安装一样对待 Skill，别把来源不明的 Skill 接进生产。

**Q10. 什么时候不该花时间做一个 Skill？**
**参考答法：** 做 Skill 有写 + 迭代 + 维护的成本，不是越多越好。不该做的情况：

1. **一次性任务**：跑完就扔，写 Skill 更慢。
2. **通用常识**：模型本来就知道，写了纯浪费 token。
3. **病根不是"缺知识"**：模型是推理错了而非"不知道规范"，Skill 治不了根。
4. **知识本身不清晰**：自己都说不清流程，硬写只会得到"正确的废话"。

判断标准一句话：**这个知识会不会反复用、而且 Agent 自己一定不知道？** 两个都满足才值得做——这正好是"渐进式披露"和"加它缺的，删它已知的"两条原则的推论。