# 工具篇：Spec Kit 与 OpenSpec 双线实操

> **黑马程序员 · AI 大模型应用开发课程 · 工具实操**
> 目标：不只会"讲 SDD"，而是能在一小时内用工具把一轮完整变更跑通
> 前置：已完成 `02-实战手册` 阶段 A（认证模块），知道三份文档长什么样
> 提醒：命令与目录以你安装的版本为准，执行前先跑 `--help` 核对，本文以 2026 年主流版本为例

---

## 0. 先破除一个误解：工具不是魔法

很多同学以为装了 OpenSpec 或 Spec Kit，AI 就"自动会写规范了"。真相是：

```text
这些工具 = 提示词模板 + 文件目录约定 + 状态推进脚本

它们做的事只有三件：
① 把"该写什么文档、按什么顺序写"变成固定流程，不让你漏
② 把文档存到固定位置，让 AI 下次会话能找回来
③ 用脚本管状态（哪些任务做完了、哪些变更还开着），避免 AI 凭感觉改
```

**它们不会替你思考业务。** 它们只是逼你按顺序把该想的事情想完。这就是为什么同一个工具，有人用完质量飙升，有人用完只是多了一堆没人看的 Markdown——差别在你会不会写内容，不在工具。

一句话记住两者的定位：

| 工具 | 一句话定位 | 类比 |
|---|---|---|
| **OpenSpec** | 以"变更（Change）"为单位，轻量、可定制、自带增量规格 | 像 Git：每次改动是一个 commit，历史可追溯 |
| **Spec Kit** | 以"功能（Feature）"为单位，流程重、文档全、审查环节多 | 像 CMMI 流程：步骤多，但每一步都有交付物和检查点 |

---

## 第一部分：OpenSpec 线（轻量、变更驱动）

### 1.1 安装与初始化

```bash
# 1. 全局安装 CLI（需要 Node 20+）
npm install -g @fission-ai/openspec@latest

# 2. 验证
openspec --version

# 3. 在项目根目录初始化，并指定你要用的 AI 工具
cd zhiyuan
openspec init --tools claude
# 也支持一次配多个：openspec init --tools claude,cursor,copilot
```

初始化时会问你两件事：用哪个 AI 工具、要不要生成项目配置（`openspec/config.yaml`）。**建议生成**，因为后面所有项目级约束都写在这里。

初始化完成后，目录长这样：

```text
zhiyuan/
├── openspec/
│   ├── config.yaml            # 工作流 schema + 项目上下文 + 单文档规则
│   ├── specs/                 # 单一事实来源（当前系统"是什么样"）
│   └── changes/               # 进行中的变更
│       └── archive/           # 归档的历史变更（按日期命名）
├── .claude/
│   ├── commands/opsx/         # 斜杠命令：propose.md / apply.md / archive.md ...
│   └── skills/                # 技能：openspec-propose/、openspec-apply-change/ ...
└── （你的业务代码）
```

> **一个关键认知**：`openspec/specs/` 是"现在的系统长什么样"，`openspec/changes/` 是"我打算改成什么样"。这两者的关系，就是 OpenSpec 全部设计思想的来源。

### 1.2 两档工作流：core 和 expanded

OpenSpec 默认只给你 4 条命令（core），因为大部分人用不上全部。想要更细的控制，切换到扩展档：

```bash
openspec config profile        # 交互式选择工作流档位
openspec update                # 按新档位重新生成命令与技能文件
```

| 档位 | 命令 | 适用 |
|---|---|---|
| **core**（默认） | `/opsx:explore`、`/opsx:propose`、`/opsx:apply`、`/opsx:archive` | 日常开发，需求相对清楚 |
| **expanded** | 追加 `/opsx:new`、`/opsx:continue`、`/opsx:ff`、`/opsx:verify`、`/opsx:sync`、`/opsx:bulk-archive`、`/opsx:onboard` | 需求模糊要一步一步来，或团队需要严格校验 |

命令速查：

| 命令 | 干什么 | 什么时候用 |
|---|---|---|
| `/opsx:explore` | 只讨论、只调研，不产出文件 | 想法还很模糊，需要 AI 反问你 |
| `/opsx:propose` | 一步创建变更 + 生成全部规划文档（proposal / specs / design / tasks） | 需求已清楚，直接开工 |
| `/opsx:new` | 只建变更目录骨架，展示第一个文档模板 | 想一个文档一个文档地审 |
| `/opsx:continue` | 按依赖关系生成"下一个"文档 | 逐份精修时用 |
| `/opsx:ff` | 一次性按依赖顺序补齐所有规划文档 | 需求明确但要快 |
| `/opsx:apply` | 按 tasks.md 逐条实现并勾选 | 开始写代码 |
| `/opsx:verify` | 三维校验：完整性、正确性、一致性 | 归档前自查 |
| `/opsx:sync` | 只把 delta spec 合并进主 specs，不归档 | 想先同步文档再继续开发 |
| `/opsx:archive` | 归档变更，自动合并 delta 进主 specs | 功能验收通过 |

### 1.3 实战：给知源加"多轮追问"（一轮完整变更）

这是 `02-实战手册` 里的 FR-07，正好适合演示——它涉及检索链路改动，不是纯新增。

#### 第 1 步：`/opsx:explore` —— 先让 AI 反问你

在 Claude Code 里输入：

```text
/opsx:explore 我想给知源加多轮追问，用户问完"X100 保修几年"，
接着问"那 X200 呢"，系统要能理解"那 X200 呢"指的是保修。
```

AI 不会立刻写文档，而是反问你。**这一步的价值就在这些反问里**，它逼你把没想到的边界想清楚：

| AI 的反问 | 为什么必须回答 | 你的决策 |
|---|---|---|
| 追问轮次上限多少？ | 无限轮会导致上下文越来越长、成本失控 | 3 轮内，第 4 次提示"请开启新会话" |
| 超轮次是硬拒绝还是自动开新会话？ | 影响前端交互 | 提示 + 保留当前答案，不自动开 |
| 改写失败（指代不明）怎么办？ | "那它呢"这种问题改写不出来 | 回到原文检索，并在答案里提示"请补充型号" |
| 追问时权限按哪一轮算？ | 用户可能切换部门身份 | 按当前会话的 dept，每轮重新过滤 |
| 要不要把历史对话带给模型？ | 带 → 成本高但连贯；不带 → 便宜但可能答非所问 | 只带最近 1 轮 Q&A + 改写后的问题 |

> **这就是"explore"真正的用途**：不是让 AI 帮你想，是让 AI 逼你想。你答不上来的问题，就是 Spec 里会漏的洞。

#### 第 2 步：`/opsx:propose` —— 生成规划文档

```text
/opsx:propose 给知源加多轮追问能力
```

它会在 `openspec/changes/add-multi-turn-followup/` 下生成：

```text
openspec/changes/add-multi-turn-followup/
├── proposal.md        # 为什么做、做什么、不做什么
├── design.md          # 技术方案：改写怎么做、上下文怎么带
├── tasks.md           # 任务清单（带 [ ] 勾选框）
└── specs/
    └── qa/
        └── spec.md    # delta 规格：相对当前系统"增/改/删"了什么
```

**`proposal.md` 的样子**（这是 AI 生成后你还要手改的，别当圣旨）：

```markdown
## Why
工程师在排查故障时会连续追问（"E-203 怎么处理"→"那 E-204 呢"），
当前每次提问都当独立问题检索，导致第二轮召回完全跑偏。

## What Changes
- 新增：会话内 3 轮追问，追问前做问题改写
- 新增：改写失败时回退到原文检索
- 修改：检索接口增加 session 上下文入参
- 不变：拒答逻辑、权限过滤逻辑

## Impact
- 受影响能力：检索、生成、日志埋点
- 受影响代码：app/services/retrieve.py、app/api/qa.py
- 不影响：文档入库、评测脚本（但需新增多轮评测题）
```

**`specs/qa/spec.md`（delta 规格）的样子**——注意它的写法，只写"变化"，不重复整个系统：

```markdown
## ADDED Requirements

### Requirement: 会话内追问改写
系统 SHALL 在收到追问时，结合上一轮问题将当前问题改写为独立可检索的问题。

#### Scenario: 指代明确的追问
- **WHEN** 上一轮问"X100 保修几年"，本轮问"那 X200 呢"
- **THEN** 改写为"X200 保修几年"，并按改写后的问题检索
- **AND** 回答中引用的文档属于 X200

#### Scenario: 指代不明
- **WHEN** 本轮问"那它呢"，且无法从上一轮确定指代对象
- **THEN** 不做改写，按原文检索，并在回答中提示"请补充具体型号"

## MODIFIED Requirements

### Requirement: 多轮上限
系统 SHALL 限制单会话最多 3 轮追问。（原：无限制）
超过后返回提示，不自动创建新会话。
```

> **重点看 `ADDED` / `MODIFIED` 这两个标记**。这是 OpenSpec 和普通文档最大的区别：**它记录的是"差异"，不是"全貌"**。全貌由主 `specs/` 维护，差异由这次变更维护，归档时自动合并。

#### 第 3 步：人工审这三份文档（15 分钟，不能省）

| 审什么 | 具体动作 |
|---|---|
| proposal 的范围对不对 | 有没有偷偷加"顺便做语音输入" |
| delta 的 Scenario 够不够 | 至少覆盖：正常追问、指代不明、超轮次、跨部门追问 |
| design 有没有超出 spec | 有没有引入新的向量库、新的模型 |
| tasks 粒度 | 有没有"完成多轮功能"这种一句话任务 |

#### 第 4 步：`/opsx:apply` —— 按任务实现

```text
/opsx:apply
```

AI 会读 `tasks.md`，逐条实现并勾选。执行过程中你要盯三件事：

```text
① 它有没有改 tasks 之外的文件（用 git diff --stat 看）
② 它勾选的任务，verify 命令是否真的跑过（要求贴输出）
③ 它有没有偷偷放宽阈值让测试过（搜 config 里的阈值改动）
```

#### 第 5 步：`/opsx:archive` —— 归档，双轨生效

```text
/opsx:archive
```

归档干两件事，一定要理解：

```text
① 历史轨：changes/add-multi-turn-followup/ → changes/archive/2026-11-23-add-multi-turn-followup/
   （整包移走，保留每次变更的完整决策过程）

② 现状轨：把 delta spec 合并进 openspec/specs/qa/spec.md
   （三种智能操作：新增文档 / 追加场景 / 修改原描述）
```

合并规则值得单独记住：

| delta 标记 | 合并动作 |
|---|---|
| `ADDED` | 在目标 spec 里新增一个 Requirement 块 |
| `MODIFIED` | 找到同名 Requirement，替换描述，保留其余场景 |
| `REMOVED` | 删除对应 Requirement（历史仍在 archive 里） |

> **一句话记住**：**archive 文件夹保留历史轨迹，specs 文件夹保存当前最新状态。**
> 以后想知道"系统现在能干什么"，看 `specs/`；想知道"为什么变成这样"，翻 `archive/`。

### 1.4 让它更懂你的项目：config.yaml

```yaml
# openspec/config.yaml
schema: spec-driven

# 注入到所有文档的项目上下文（相当于"轻量宪法"）
context: |
  项目：知源，企业售后知识库问答平台
  技术栈：Python 3.11 + FastAPI + PostgreSQL 15 + pgvector
  模型：对话 Qwen 系列；向量 bge-m3（1024 维）；重排 bge-reranker
  约定：
  - 所有接口返回 {code, msg, data}，HTTP 状态码语义正确
  - 检索链路任何外部调用必须有超时与降级
  - 文档语言用中文，代码标识符用英文
  质量门槛：Recall@5 ≥ 0.85；拒答准确率 ≥ 0.90；单次成本 ≤ 0.03 元

# 针对单个文档的规则（按 artifact id 匹配：proposal / specs / design / tasks）
rules:
  proposal:
    - 必须包含"不做什么"一节，至少 3 条
    - 全文不超过 800 字
  specs:
    - 每个 Requirement 至少 1 个 Scenario
    - Scenario 必须用 WHEN/THEN 句式
  design:
    - 必须包含失败与降级链路
    - 技术选型必须写明"否决了哪个方案"
  tasks:
    - 每个任务必须带 verify 命令
    - 单个任务预计不超过 2 小时
```

配置改动**立即生效**，不用重启。这是它比"改提示词文件"好用的地方。

> 常见坑：`rules` 里的 key 必须和 schema 的 artifact id 一致，写错了会警告但不报错。用 `openspec schemas --json` 查当前 schema 的 artifact 列表。

### 1.5 进阶：改成你自己的文档体系

OpenSpec 的架构很清晰，三层解耦：

```text
Skill（管流程：先做什么后做什么）
   ↓ 调用
CLI（动态组装：读 config + schema + 依赖文档，返回 JSON 指令）
   ↓ 依据
Schema / Templates（定义：要生成哪些文档、每个文档什么模板、依赖谁）
```

所以想改文档体系，改配置就行，不用改代码：

```bash
# 1. 看当前有哪些 schema
openspec schemas

# 2. 复制一份默认 schema 到项目里改
#    常见命令是 openspec schema fork，若你的版本没有该子命令，
#    直接把默认 schema 目录复制到 openspec/schemas/ 下改名即可
openspec schema fork spec-driven my-flow

# 3. 改 schema 里的 artifacts（增删文档节点）、requires（依赖顺序）、template（模板）

# 4. 在 config.yaml 里切换：schema: my-flow
```

> **动手前先跑 `openspec schema --help`**。工具迭代很快，子命令可能改名或调整参数；本文给的是思路与结构，具体命令以你安装的版本为准。

`schema` 的四个核心字段：

| 字段 | 作用 | 改了会怎样 |
|---|---|---|
| `artifacts` | 这次流程要生成哪些文档 | 删掉 `design`，AI 就不写设计文档 |
| `template` | 每份文档的骨架 | 换成团队模板，输出结构跟着变 |
| `instruction` | 写这份文档的指导语 | 加"必须引用 FR 编号"，输出就会带编号 |
| `requires` | 前置依赖 | 决定生成顺序，也决定 AI 写之前先读谁 |

> **避坑**：如果你把 `specs` 节点删了，归档时就享受不到"delta 自动合并进主 spec"的能力——因为没东西可合并。魔改之前先想清楚你要放弃什么。

### 1.6 CI 里怎么用（这是团队落地的关键）

OpenSpec 的 CLI 可以脱离 AI 会话单独跑，正好用来做 CI 卡点：

```bash
# 列出进行中的变更（PR 描述里可以带上）
openspec list

# 看某个变更的完成度
openspec status --change add-multi-turn-followup

# 校验变更是否合法（字段齐全、依赖满足）
openspec validate add-multi-turn-followup --strict

# 归档（一般在合并后由人执行，不建议放进 CI 自动跑）
openspec archive add-multi-turn-followup --yes
```

一个最小可用的 PR 检查脚本：

```bash
#!/usr/bin/env bash
# .github/workflows/spec-check.sh
set -euo pipefail

echo "== 检查是否有未归档的变更 =="
openspec list

echo "== 校验所有进行中的变更 =="
# 字段名以 `openspec list --json` 的实际输出为准，先跑一次看看结构再写死
for c in $(openspec list --json | jq -r '.[].name'); do
  openspec validate "$c" --strict
done

echo "== 检查代码改动是否伴随 spec 改动 =="
CHANGED_CODE=$(git diff --name-only origin/main...HEAD -- 'src/**' | wc -l)
CHANGED_SPEC=$(git diff --name-only origin/main...HEAD -- 'openspec/**' | wc -l)
if [ "$CHANGED_CODE" -gt 0 ] && [ "$CHANGED_SPEC" -eq 0 ]; then
  echo "❌ 改了代码但没改规格。若属纯修复请加 [no-spec] 标签。"
  exit 1
fi
```

**最后这段"代码改了但 spec 没改就拦下来"，是防止规范漂移最有效的一招。** 它比任何口号都管用，因为它让"忘记更新文档"变成了一件提交不了的事。

---

## 第二部分：Spec Kit 线（重型、功能驱动）

### 2.1 安装与初始化

```bash
# 1. 安装 CLI（推荐 uv）
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git

# 2. 环境自检
specify check

# 3. 初始化项目（--ai 指定你的编码工具）
specify init zhiyuan --ai claude
# 在当前目录初始化：specify init . --ai claude
# 不初始化 git：--no-git
```

初始化后目录结构：

```text
zhiyuan/
├── .specify/
│   ├── memory/
│   │   └── constitution.md        # 项目宪法（全局，只写一次）
│   ├── templates/                 # spec / plan / tasks 的模板
│   ├── scripts/                   # 辅助脚本（建分支、校验等）
│   └── extensions/                # 可选扩展
├── specs/
│   └── 001-doc-versioning/        # 每个功能一个编号目录
│       ├── spec.md                # 做什么（What/Why）
│       ├── plan.md                # 怎么做（How）
│       ├── research.md            # 调研结论
│       ├── data-model.md          # 数据模型
│       ├── quickstart.md          # 验收场景
│       ├── contracts/             # 接口契约
│       └── tasks.md               # 任务清单
└── .claude/commands/              # 斜杠命令文件
```

> 一眼就能看出区别：**Spec Kit 一个功能产出 6-8 个文件，OpenSpec 一个变更产出 4 个文件。** 这就是"重型"和"轻量"的具体含义。

### 2.2 九条核心命令

| 命令 | 作用 | 是否必跑 |
|---|---|---|
| `/speckit.constitution` | 生成/更新项目宪法 | 项目初始化时一次 |
| `/speckit.specify` | 把需求写成 spec（用户故事 + 验收标准） | 必跑 |
| `/speckit.clarify` | AI 反问，把模糊处问清并回写 spec | **强烈建议**（最有价值） |
| `/speckit.plan` | 出技术方案（含数据模型、契约） | 必跑 |
| `/speckit.checklist` | 生成质量检查清单 | 可选 |
| `/speckit.tasks` | 拆任务 | 必跑 |
| `/speckit.analyze` | 交叉校验 spec / plan / tasks 是否一致 | 建议跑 |
| `/speckit.implement` | 执行实现 | 必跑 |
| `/speckit.converge` | 代码与 spec/plan/tasks 对照，把缺口变新任务 | 建议跑 |
| `/speckit.taskstoissues` | 把任务转成 GitHub Issue | 团队协作用 |

### 2.3 实战：给知源加"文档版本管理与旧版失效"

选这个功能，是因为它业务规则密集，正好体现 Spec Kit 的"重"是值得的。

**业务背景**：知识管理员上传《X100 维护手册 v3》后，旧版 v2 不该再被检索到。但处理历史工单时，工程师可能要看 v2。

#### 第 1 步：`/speckit.constitution`

```text
/speckit.constitution 生成项目宪法：
- 后端 Python 3.11 + FastAPI + PostgreSQL 15 + pgvector
- 所有检索必须带权限过滤，越权内容不得进入上下文
- 外部调用必须有超时与降级
- 文档与代码同仓，规格变更走 PR
- 测试覆盖率门槛 70%
```

产出 `.specify/memory/constitution.md`。这份文件之后会被 `plan`、`tasks`、`implement` 反复引用——**它相当于给整个项目装了"系统提示词"**。

#### 第 2 步：`/speckit.specify`

```text
/speckit.specify 支持文档版本管理：
知识管理员上传新版手册时，系统自动将同名的旧版置为 archived；
默认检索只命中 active 版本；
工程师可在提问时显式指定版本（用于处理历史工单），指定后只检索该版本；
若指定版本不存在，返回明确提示，不静默回退到最新版。
```

它产出 `specs/001-doc-versioning/spec.md`，包含用户故事和验收标准。**注意：这一步不许出现表名、字段名、框架名。** 如果你看到 AI 写了 `documents.status='archived'`，删掉——那是 plan 的事。

#### 第 3 步：`/speckit.clarify`（本流程最值钱的一步）

```text
/speckit.clarify
```

AI 会逐个问你：

| AI 的问题 | 你如果没想过，会怎样 |
|---|---|
| 同名不同版本如何判定？按 title 还是 title+dept？ | 不同部门有同名手册，会被误归档 |
| 旧版是"立即不可检索"还是"保留 N 天过渡期"？ | 上线当天历史工单全部查不到资料 |
| 显式指定版本时，权限怎么算？ | 用旧版绕过部门权限 |
| 归档的文档，其 chunk 要不要删？ | 删了无法回溯引用；不删则检索必须过滤 |
| 一个文档被归档后又被重新上传同版本，怎么处理？ | 唯一键冲突，入库直接报错 |

每一个回答都会**直接回写进 spec.md**。这一步做完，你会发现 spec 从 40 行变成了 120 行，而多出来的 80 行全是你原本会漏掉的边界。

> **这就是"clarify 比 specify 更值钱"的原因**：specify 写的是"你想得到的"，clarify 挖的是"你想不到的"。

#### 第 4 步：`/speckit.plan`

```text
/speckit.plan
```

产出 `plan.md`、`data-model.md`、`contracts/`、`research.md`。重点看三处：

```text
① data-model.md：documents 表加 status + superseded_by 字段；
   chunk 不删除，检索时 join documents 过滤 status
② contracts/：POST /api/v1/qa/ask 增加 doc_version 可选参数
③ research.md：为什么用"逻辑归档"而不是"物理删除"
   （答案：引用要能回溯，物理删除会让历史回答的引用 404）
```

第③点就是 ADR 的价值。**没有它，三个月后有人问"为什么不直接删"，没人答得上来。**

#### 第 5 步：`/speckit.tasks` + `/speckit.analyze`

```text
/speckit.tasks
/speckit.analyze
```

`analyze` 会做跨文档一致性检查，典型输出：

```text
⚠️ 覆盖缺口：spec 中的"指定版本不存在时返回明确提示"在 tasks 中无对应任务
⚠️ 术语不一致：spec 用 "archived"，plan 用 "inactive"
✅ 所有 FR 均有对应任务
建议：补充 T09「版本不存在时的错误处理」，并统一术语为 archived
```

**这一步能在写代码之前抓出 60% 的遗漏。** 花 5 分钟跑一遍，比写完代码再返工划算得多。

#### 第 6 步：`/speckit.implement` + `/speckit.converge`

```text
/speckit.implement
```

实现完成后：

```text
/speckit.converge
```

`converge` 做的是"收口"：把最终代码与 spec/plan/tasks 逐项对照，把没做的、做偏的，**自动追加成新任务**。

典型输出：

```text
对照结果：
✅ 版本归档逻辑已实现
✅ 默认只检索 active
❌ 显式指定版本不存在时的提示未实现 → 追加 T12
⚠️ 权限过滤在指定版本分支未复用 → 追加 T13（重构）
```

> **别忽略 `converge`**。它是 SDD 和"写完就算完"的分水岭：它承认"实现一定会有遗漏"，然后给你一份可执行的补齐清单。

### 2.4 Spec Kit 的三个坑（提前告诉你）

| 坑 | 表现 | 应对 |
|---|---|---|
| **太重** | 一个小改动也要跑 8 步，产出 7 个文件 | 小改动只跑 specify → plan → tasks → implement；跳过 checklist/analyze |
| **文档太长** | plan.md 写到 500 行，没人看 | 在 constitution 里限制篇幅：plan 不超过 150 行 |
| **converge 反复** | 每次 converge 都追加任务，永远收敛不了 | 追加的任务必须当天做完；同一问题出现两次，说明 spec 有问题，回去改 spec |

---

## 第三部分：怎么选（这是面试常考题）

### 3.1 一张对比表

| 维度 | OpenSpec | Spec Kit |
|---|---|---|
| 组织单位 | 变更（Change） | 功能（Feature，带编号） |
| 文档数量 | 4 个（proposal/specs/design/tasks） | 6-8 个（+research/data-model/contracts/quickstart） |
| 核心机制 | **Delta Specs（增量规格）** + 自动归档合并 | 全量 spec + 多阶段审查 |
| 单一事实来源 | `openspec/specs/`（自动维护） | `specs/<feature>/spec.md`（按功能分散） |
| 定制性 | 高（config + 自定义 schema） | 中（presets / extensions / 模板覆盖） |
| 学习成本 | 低（4 条命令） | 中（9 条命令 + 多文档） |
| 适合场景 | 存量项目迭代、频繁变更、个人/小团队 | 从 0 到 1、强合规、多团队协作、大企业 |
| 主要风险 | 容易"过度轻量"，需求复杂时文档不够 | 容易"仪式过重"，拖慢节奏 |

### 3.2 选型决策树

```text
开始
 │
 ├─ 项目是从零开始，且需求边界清晰？
 │     ├─ 是 → 团队 > 5 人或有合规要求？
 │     │         ├─ 是 → Spec Kit（文档全，审查环节多）
 │     │         └─ 否 → OpenSpec（快，够用）
 │     └─ 否（存量项目 / 需求持续变）
 │           → OpenSpec（delta spec 天生适合"改"）
 │
 ├─ 团队里有人完全不懂技术（产品、法务要签字）？
 │     → Spec Kit（文档结构更正式，便于非技术方评审）
 │
 ├─ 你只有 1-2 人，且要快速验证？
 │     → OpenSpec，甚至只用 4 条 core 命令
 │
 └─ 公司已有强制流程（CMMI、等保、ISO）？
       → Spec Kit + 自定义 preset（把公司模板套进去）
```

### 3.3 混搭：成年人不必二选一

真实项目里最常见的组合是：

```text
日常小改动          → OpenSpec（propose → apply → archive，半小时一轮）
跨模块大功能        → Spec Kit（specify → clarify → plan → tasks → implement → converge）
团队统一约束        → constitution.md / AGENTS.md（两边共用）
CI 一致性检查       → openspec validate + 自定义脚本（两边共用）
```

**判断标准只有一条**：这次改动的"返工代价"有多大。代价大就走重流程，代价小就走轻流程。

---

## 第四部分：自建框架——什么时候值得，怎么做最小版

### 4.1 先说结论

**90% 的团队不需要自建。** 因为：

1. 你能想到的定制，OpenSpec 的 config + schema 基本都能覆盖；
2. 自建框架没有经过大规模验证，你不知道自己比成熟方案差在哪；
3. 自建框架本身也是束缚——你只是把别人的规则换成了自己的规则。

**真正值得自建的三种情况**：

| 情况 | 为什么 |
|---|---|
| 公司有强制文档规范（字段、编号、审批流） | 改开源工具的模板改不动，不如自己套壳 |
| 需要和内部系统深度集成（Jira、内部审批、私有模型网关） | 改造成本高于重写 |
| 团队只有 3-5 人，需求极简，不想要任何多余文件 | 最小骨架 4 个文件就够 |

### 4.2 最小可行骨架（4 个文件 + 1 个脚本）

```text
specs/
├── constitution.md      # 全局约束（一次写好，长期不变）
├── spec.md              # 当前功能的行为契约
├── design.md            # 实现方案
├── tasks.yaml           # 任务 + 状态 + verify
└── check.sh             # 状态推进与校验（唯一写入 tasks 状态的入口）
```

`tasks.yaml` 的格式：

```yaml
feature: doc-versioning
tasks:
  - id: T01
    title: documents 表加 status / superseded_by
    status: done          # todo | doing | done | blocked
    verify: pytest tests/test_migration.py -k versioning
  - id: T02
    title: 上传时自动归档同名旧版
    status: doing
    verify: pytest tests/test_ingest.py -k supersede
```

`check.sh` 只做三件事：

```bash
#!/usr/bin/env bash
set -euo pipefail
case "$1" in
  next)   # 打印下一个 todo 任务
    yq '.tasks[] | select(.status=="todo") | .id + " " + .title' specs/tasks.yaml | head -1 ;;
  done)   # 标记完成前，必须先跑通 verify
    id="$2"
    cmd=$(yq ".tasks[] | select(.id==\"$id\") | .verify" specs/tasks.yaml | tr -d '"')
    bash -c "$cmd"
    yq -i "(.tasks[] | select(.id==\"$id\") | .status) = \"done\"" specs/tasks.yaml ;;
  *) echo "usage: check.sh next|done <id>"; exit 1 ;;
esac
```

**这个骨架的全部价值在最后一行**：`done` 之前必须跑通 verify。**状态只能由脚本改，不能由 AI 凭感觉改。** 这一条比任何提示词都管用。

---

## 第五部分：工具之外的三个工程习惯

### 5.1 用 AGENTS.md 做总索引

不管用哪个工具，都在仓库根放一个索引文件，让 AI 每次会话能"按图索骥"：

```markdown
# AGENTS.md

## 先读什么
1. specs/constitution.md —— 技术栈与红线（必读）
2. specs/spec.md —— 当前功能的行为契约
3. specs/design.md —— 实现方案与降级策略
4. specs/tasks.yaml —— 当前进度

## 目录说明
- src/         业务代码
- tests/       单测与集成测试
- eval/        评测集与指标脚本（**只读，禁止修改**）

## 硬规则
- 只改当前任务涉及的文件
- 不得修改 specs/ 下的文档（除当前任务明确要求）
- 完成后必须贴出 verify 的原始输出
```

### 5.2 一个任务一个会话

上下文腐烂（Context Rot）是长会话的必然结果。做法很简单：

```text
任务开始 → 新会话 → 注入宪法 + 当前任务 → 执行 → verify → 关闭会话
```

不要在一个会话里连续做 5 个任务。省下的那点"重新解释"的时间，远小于它带来的偏差成本。

### 5.3 文档与代码同仓同 PR

```text
❌ 文档放飞书/网盘，代码放 Git → 三个月后彻底失联
✅ 文档放 specs/，和代码同一次 PR 提交 → 评审时一起看
```

CI 里加一条检查：**改了 `src/` 却没改 `specs/`，就拦下来要求说明**。这条规则能拦住 80% 的规范漂移。

---

## 常见问题（课堂上问得最多的六个）

**Q1：装了工具，AI 还是乱写，怎么办？**

先检查三件事：① `config.yaml` 里的 context 写了没有；② 有没有项目宪法；③ 你是不是一次丢给它 5 个任务。三件事都做了还乱，再看任务粒度是不是太粗。

**Q2：OpenSpec 的 delta spec 和普通 spec 到底差在哪？**

普通 spec 写"系统现在是什么样"，delta 写"这次改了什么"。前者是状态，后者是操作。归档时把操作应用到状态上，就得到了新状态——这和 Git 的 commit 与工作区是一个道理。

**Q3：Spec Kit 的 plan.md 动辄 300 行，能不能砍？**

能，而且应该砍。在 constitution 里加一句"plan 不超过 150 行，只写关键决策与数据模型"，输出就会收敛。**文档长度不设上限，AI 就会把想到的都写进去。**

**Q4：AI 把测试改了让测试通过，怎么防？**

三道锁：① 评测集/测试文件设只读或纳入 CODEOWNERS；② 要求贴 verify 原始输出；③ CI 上重跑一遍，不信本地结果。**别指望用提示词管住这件事，要用权限。**

**Q5：小改动也要走全流程吗？**

不要。用决策表：影响 1 个文件、无外部依赖、可回滚 → 直接改，补一句注释即可。判断标准是"返工代价"，不是"流程完整性"。

**Q6：团队里有人不用工具，怎么协同？**

工具是个人生产力，规范是团队契约。**工具可以不同，`specs/` 目录必须统一。** 他用 Cursor 你用 Claude Code 都没关系，只要提交的 spec、design、tasks 结构一致，评审就能进行。
