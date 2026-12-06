# LangGraph 工业级多智能体记忆机制

> 一次讲清：记忆如何分层、如何形成、如何检索、如何治理——从一条用户消息到一条可用记忆的完整链路。

**标签**：`基于 08/09/10 三份设计文档` · `L0→L1→L2→L3 沉淀` · `双路召回 + RRF` · `四级权限隔离` · `反馈闭环`

---

## 目录

1. [总体架构：六层 + 两个横切](#01-总体架构六层--两个横切)
2. [记忆分层：L0→L3 沉淀金字塔 + 八类记忆](#02-记忆分层l0l3-沉淀金字塔--八类记忆)
3. [记忆形成链路：从一条消息到一条可用记忆](#03-记忆形成链路从一条消息到一条可用记忆)
4. [一次请求的完整时序：读 / 写 / 反馈三条路径](#04-一次请求的完整时序读--写--反馈三条路径)
5. [检索管线：双路召回 → RRF → 精排 → 注入](#05-检索管线双路召回--rrf--精排--注入)
6. [多智能体协作拓扑：共享记忆 + 隔离边界](#06-多智能体协作拓扑共享记忆--隔离边界)
7. [四级权限隔离：team / user / agent / session](#07-四级权限隔离team--user--agent--session)
8. [数据模型：7 张表的职责与关系](#08-数据模型7-张表的职责与关系)
9. [治理状态机 + 反馈闭环：记忆如何“自我修正”](#09-治理状态机--反馈闭环记忆如何自我修正)
10. [网络部署拓扑：从单机到生产集群](#10-网络部署拓扑从单机到生产集群)
11. [设计要点：10 条金句 + 验收标准](#11-设计要点10-条金句--验收标准)

---

## 01 总体架构：六层 + 两个横切 {: #01-总体架构六层--两个横切 }

整个系统从下到上分六层：基础设施承载一切，存储层提供记忆载体，管理层做提炼与整理，接口层让 agent 读写，多智能体层负责协作。左侧横切是审计（单一事实源），右侧横切是身份权限。

### 图 1-1 · 六层总体架构图

```mermaid

flowchart TB
    subgraph CrossA["横切 A · 审计日志（memory_audit，单一事实源）"]
        A_Note["记录所有记忆读写、治理判定与变更溯源"]
    end
    subgraph Core["六层核心架构"]
        subgraph L1["L1 · 多智能体层（Agent Layer）"]
            SUP["Supervisor<br/>编排 · 全局记忆"]
            RES["Research<br/>ns=(t,u,'research')"]
            COD["Coding<br/>ns=(t,u,'coding')"]
            REV["Reviewer<br/>ns=(t,u,'review')"]
        end
        subgraph L2["L2 · 记忆接口层（Memory Tools）"]
            T1["memory_write"]
            T2["memory_search"]
            T3["memory_update"]
            T4["memory_delete"]
            T5["memory_recall"]
            T6["memory_remember"]
            T7["@thread / @memory 引用"]
        end
        subgraph L3["L3 · 记忆管理层（Memory Manager & Scheduler）"]
            M1["提取 extract"]
            M2["整理 consolidate/rephrase/conflict"]
            M3["遗忘 forget"]
            M4["归档 archive"]
            M5["时间旅行 time-travel"]
            M6["导出 AGENTS.md 同步"]
        end
        subgraph L4["L4 · 记忆存储层（Memory Store，BaseStore 可插拔）"]
            S1["工作记忆<br/>Checkpointer<br/>thread_id · 会话状态"]
            S2["情景记忆<br/>episodic_events<br/>按月分区 · 时间分桶"]
            S3["语义/长期记忆<br/>memory_entries<br/>pgvector 语义索引"]
            S4["程序性记忆<br/>memory_entries + 文件<br/>AGENTS.md 层级"]
            S5["摘要记忆<br/>session_summaries<br/>三级树 · 画像"]
        end
        subgraph L5["L5 · 基础设施层"]
            I1["PostgreSQL 16 + pgvector"]
            I2["SQLite / FTS5（可选）"]
            I3["Redis（缓存/队列）"]
            I4["文件系统（AGENTS.md）"]
            I5["对象存储（冷归档）"]
        end
        L1 --> L2 --> L3 --> L4 --> L5
    end
    subgraph CrossB["横切 B · 身份与权限（namespace 白名单 + actor）"]
        B_Note["代码层强制鉴权，隔离多租户/多用户/多智能体"]
    end
    CrossA -.-> Core
    Core -.-> CrossB

```

> **架构要点**：① 多智能体共享同一 checkpointer + store，隔离靠 namespace；② 管理层对模型不可见（异步后台）；③ 存储层全部实现 BaseStore 接口，可整体替换为 Mem0 / Qdrant / Zep。

### 核心设计原则

- **为什么读/写分离？**

  读路径要快（用户等着回答，检索 ≤300ms）；写路径可以慢（提取/摘要/治理是异步后台）。在线只做低延迟检索，离线做高成本提炼——工业系统的基本纪律。

- **为什么写路径异步？**

  摘要、提取、治理都要调用 LLM（1~10 秒）。同步等它会卡住对话。会话结束后任务进队列，后台 worker 慢慢处理，用户无感。

- **为什么 L0→L3 四层？**

  原始对话信息最全但最难用；画像最好用但有损。四层是“从全到精”的渐进精炼，且每层可溯源回上一层——精不脱离实。

---

## 02 记忆分层：L0→L3 沉淀金字塔 + 八类记忆 {: #02-记忆分层l0l3-沉淀金字塔--八类记忆 }

记忆不是“一张表”，而是四层沉淀的金字塔：从原始对话（L0）逐层精炼到一句话画像（L3）。每一层都带溯源链——任何画像结论都能下钻到“哪一天的哪句话”。

### 图 2-1 · 记忆沉淀金字塔（L0 → L3）

```mermaid

flowchart BT
    L0["L0 · 原始对话（唯一事实源）<br/>memory.messages：append-only · 永不改写 · 支持消息级幂等<br/>所有上层提炼最终都能回溯到这里 —— 记忆可信度的根基"]
    L1["L1 · 会话摘要 + 事件（摘要记忆 / 情景记忆）<br/>session_summaries 摘要 | episodic_events 事件 | 三级摘要树（会话/周/用户）<br/>每次会话 1 份摘要 + N 条事件 · 带 source_l0 溯源区间 · 按月分区"]
    L2["L2 · 结构化记忆（长期事实 / 偏好 / 程序规则）<br/>semantic 事实 | preference 偏好 | procedural 规则 | goal 目标<br/>每条可独立更新 · 带版本/来源 · 治理判定 ADD/UPDATE/DELETE/NOOP"]
    L3["L3 · 核心画像 Portrait<br/>“该用户是资深后端工程师，偏好 Python 微服务架构”<br/>≤200 字 · 每次请求必注入 · 带 source_l2 溯源链"]
    L0 -->|"沉淀（LLM 摘要 + 事件切分）"| L1
    L1 -->|"抽取（LLM 提取 + 治理）"| L2
    L2 -->|"聚合（频率+重要性+时效加权）"| L3

```

- **溯源链示例（可审计）**：`画像 ← fact-8842 ← sum-2026-03-12 ← conv-001 seq 45-132`（任何画像结论可下钻到“哪一天的哪句话”）。
- **沉淀时机**：会话结束 → L1；每日 → L2；每日/反馈后 → L3。每层精炼、每层溯源。

### 图 2-2 · 八类记忆一览（来源 / 存储 / 读取时机）

| 记忆类型                  | 来源                     | 一句话定义                       | 存储载体                     | 读取时机         |
| :------------------------ | :----------------------- | :------------------------------- | :--------------------------- | :--------------- |
| **工作记忆** Working      | 认知心理学（Baddeley）   | 当前会话原始消息，模型推理工作台 | `checkpointer(thread_id)`    | 每轮全量         |
| **情景记忆** Episodic     | 认知心理学（Tulving）    | 发生过的事件（带时间戳）         | `episodic_events` 按月分区   | 时间窗/语义查询  |
| **语义记忆** Semantic     | 认知心理学（Tulving）    | 跨事件沉淀的稳定事实             | `memory_entries` + pgvector  | 任务相关检索     |
| **程序性记忆** Procedural | 认知科学三类记忆         | 怎么做事的规则/规范              | `memory_entries` + AGENTS.md | 任务启动注入     |
| **摘要记忆** Summary      | 工程实践（auto-compact） | 对话的压缩产物                   | `session_summaries` 三级树   | 跨会话/恢复      |
| **用户偏好** Preference   | 语义记忆特化             | 用户喜欢/不喜欢什么              | `memory_entries`(preference) | 每次请求注入     |
| **核心画像** L3           | 用户建模 + 沉淀金字塔    | “你是谁”的一句话                 | `memory.portraits`           | 每次请求注入     |
| **目标记忆** Goal         | 工程实践（DSH goal）     | 正在推进的任务                   | `memory_entries`(goal)       | 有 active 目标时 |

### 概念辨析

**一句话区分（讲稿金句）**：

- 短期 = 手里正在做的事
- 情景 = 昨天发生过的事
- 长期/语义 = 沉淀下来的事实
- 程序 = 做事的方法
- 偏好 = 人的倾向
- 摘要 = 压缩后的索引

**易混淆三连**：

- **工作记忆 ≠ 摘要**：工作记忆是原文（一字不改），摘要是有损压缩；能用原文就不用摘要。
- **情景 ≠ 语义**：情景是事件（有主角有时间线），语义是事实（抽离时间）。情景是语义的原料。
- **偏好 ≠ 程序**：偏好是“人的倾向”，程序是“做事的方法”；偏好有确认回路，程序没有。

---

## 03 记忆形成链路：从一条消息到一条可用记忆 {: #03-记忆形成链路从一条消息到一条可用记忆 }

写路径的核心：用户消息如何一步步变成可检索、可审计的长期记忆。每个节点标出触发、LLM 档位、产物、落库位置。细节（完整提示词/模型参数/SQL）见 10 号文档。

### 图 3-1 · 记忆形成链路流程图（N7 → N12）

```mermaid

flowchart TB
    N7["N7 · L0 落盘（无 LLM）"] --> N8["N8 · L0→L1 摘要 + 事件（小模型）"]
    N8 --> N9["N9 · L1→L2 事实提取（中模型）"]
    N9 --> N10["N10 · 治理判定（规则优先 + LLM 兜底）"]
    N10 --> N11["N11 · 写库 + 审计（无 LLM）"]
    N11 --> N12["N12 · L2→L3 画像聚合（中模型 · 每日）"]

```

#### N7 · L0 落盘 `无 LLM`

| 维度     | 说明                                                         |
| :------- | :----------------------------------------------------------- |
| **触发** | 实时（消息产生即写）/ 会话关闭兜底                           |
| **输入** | `{tenant, user, thread_id, role, content, ts, token_count}`  |
| **机制** | 单条/批量 INSERT → `memory.messages`（append-only，永不改写） |
| **输出** | 写入确认（id 自增）                                          |

#### N8 · L0→L1 摘要 + 事件 `小模型`

| 维度     | 说明                                                         |
| :------- | :----------------------------------------------------------- |
| **触发** | 会话关闭（异步队列）/ 上下文压缩时兜底 / 每日补跑            |
| **输入** | 本会话全部消息 + seq 区间（≤30k token，超出分段）            |
| **机制** | 一次 LLM 调用产出 JSON：`{summary, events[]}`；temperature=0.2；强制 JSON |
| **输出** | 会话摘要（1 条）+ 关键事件（N 条，带 source_l0 溯源区间）    |
| **落库** | `summary.session_summaries` + `episodic.episodic_events`（按月分区） |

#### N9 · L1→L2 事实提取 `中模型`

| 维度     | 说明                                                         |
| :------- | :----------------------------------------------------------- |
| **触发** | 每日批量（L1 累积后处理）                                    |
| **输入** | 摘要 + 事件清单（source_l1_ids 幂等键）                      |
| **机制** | LLM 提取可复用知识：`{entries: [{kind, content, importance, confidence}]}`；PII 扫描 |
| **输出** | 候选条目（**暂不落库**——先过治理质检）                       |

#### N10 · 治理判定 `规则优先 + LLM 兜底`

| 维度     | 说明                                                         |
| :------- | :----------------------------------------------------------- |
| **触发** | 每条候选写库前（agent 主动写也走此节点）                     |
| **输入** | 候选条目 + 同 scope 向量近邻（cosine > 0.9）                 |
| **机制** | ① 规则：相似度阈值（0.97→NOOP / 0.85~0.97→UPDATE）省 80% LLM<br/>② LLM 判定模糊边界：`{decision: ADD\|UPDATE\|DELETE\|NOOP, old_id}` |
| **输出** | 判定计划（decision + old_id + rule_or_llm 审计标记）         |

#### N11 · 写库 + 审计 `无 LLM`

| 维度     | 说明                                                         |
| :------- | :----------------------------------------------------------- |
| **触发** | N10 判定后立即（同事务）                                     |
| **机制** | ADD→INSERT；UPDATE→旧条目 valid_to=now + 插新（保留历史）；DELETE→软删除；NOOP→不写。乐观锁 version + 审计 append-only |
| **落库** | `memory.memory_entries`（version/valid_from/valid_to/status/actor/embedding）+ `audit.memory_audit` |

#### N12 · L2→L3 画像聚合 `中模型 · 每日`

| 维度     | 说明                                                         |
| :------- | :----------------------------------------------------------- |
| **触发** | 每日定时 / 反馈修正后立即                                    |
| **机制** | 选取近 90 天 importance≥3 条目（importance × 时效因子加权）→ LLM 聚合为 ≤200 字画像 + source_ids 溯源链 |
| **落库** | `memory.portraits`（version+1，旧画像保留可时间旅行）        |

> **关键设计**：① 提取与写库之间隔着治理质检（防脏数据入库）；② 规则判定省 80% LLM 成本；③ 全程幂等 + 审计——L0 永不改写，上层只追加 + 软删除。

### 全链路字段流转

```text

用户消息
→ N7:  {tenant, user, thread, role, content, ts, tokens}
→ N8:  {summary, events[{event_type, title, content, source_seqs}]}
→ N9:  {entries[{kind, content, importance, confidence}]}
→ N10: {decision, old_id, rule_or_llm}
→ N11: memory_entries 行（version/valid/status/actor）
→ N12: portraits 行（content + source_l2[]）

```

### 降级纪律（每个 LLM 节点的备胎）

| 节点     | 主路径失败 → 降级                           |
| :------- | :------------------------------------------ |
| N8 摘要  | 重试 → 摘要=截断前 100 字，事件=空 → 审计   |
| N9 提取  | 重试 → 跳过本批（下次定时重跑）→ 审计       |
| N10 治理 | 规则判定 → LLM 失败则 ADD（不丢信息）→ 审计 |
| N12 画像 | 重试 → 保留旧画像 → 审计                    |

> **降级优先级**：保摘要 > 保事件 > 保事实 > 报错（优先保高价值产物）

---

## 04 一次请求的完整时序：读 / 写 / 反馈三条路径 {: #04-一次请求的完整时序读--写--反馈三条路径 }

时序图展示三条路径如何交织：读路径（同步，用户等待）→ 写路径（异步，后台沉淀）→ 反馈路径（用户纠正修正记忆）。

### 图 4-1 · 多智能体记忆时序图（Sequence Diagram）

```mermaid

sequenceDiagram
    autonumber
    participant User as 用户 User
    participant Sup as Supervisor
    participant Wk as Worker
    participant Mem as 记忆服务
    participant LLM as LLM
    participant PG as PostgreSQL
    Note over User,PG: ── 路径① 读路径（同步 · 用户等待） ──
    User->>Sup: ① 消息 + thread_id
    Sup->>Mem: ② session_bootstrap(uid, thread)
    Note over Mem: 常驻层取数：画像+偏好+目标
    Mem->>LLM: ③ 双路召回+精排(可选)
    Note over LLM: 向量 ∥ BM25 → RRF
    Mem->>PG: ④ SQL 检索（向量+关键词）
    Note over PG: top-8 返回
    Mem-->>Sup: ⑤ 记忆上下文块（≤25% 窗口，带来源）
    Sup->>Wk: ⑥ 路由 + memory_hint
    Wk->>LLM: ⑦ prompt = 系统指令+历史+记忆块+消息
    Note over LLM: LLM 推理/工具调用
    LLM-->>Wk: ⑧ 回答
    Wk-->>Sup: ⑨ 结论回传
    Sup-->>User: ⑩ 应答用户
    Note over User,PG: ── 路径② 写路径（异步 · 后台沉淀） ──
    Wk->>Mem: ⑪ 会话关闭事件（异步队列）
    Mem->>PG: ⑫ L0 落盘 memory.messages
    Mem->>LLM: ⑬ L1 摘要+事件（小模型）
    LLM-->>Mem: ⑭ {summary, events[]}
    Note over Mem: ⑮ L2 提取（中模型）+ 治理判定 + 写库审计
    Mem->>PG: ⑯ memory_entries + memory_audit
    Note over Mem: ⑰ L3 画像聚合（每日）
    Mem->>PG: ⑱ memory.portraits（version+1）
    Note over User,PG: ── 路径③ 反馈路径（用户纠正 → 记忆修正） ──
    User->>Sup: ⑲ "不对，我用的 Go"

```

> 读路径同步（①-⑩，P95 ≤300ms）；写路径异步（⑪-⑱，不阻塞对话）；反馈路径（⑲）触发修正 → 画像重聚合 → 下一轮读到修正后的记忆。

---

## 05 检索管线：双路召回 → RRF → 精排 → 注入 {: #05-检索管线双路召回--rrf--精排--注入 }

检索是系统的“心脏”：几十万条记忆里找出最相关的几条。核心是“召回与排序分离”——先快后精、层层降级。

### 图 5-1 · 检索管线流程图（含性能预算与降级路径）

```mermaid

flowchart TB
    S0["Step 0 · 查询构造<br/>用户问题 → LLM 改写为检索式（Query Rewriting，可降级用原话）"]
    subgraph S1["Step 1 · 双路召回（并行）"]
        R1["路 A 向量召回<br/>pgvector HNSW · cosine<br/>top-100 · 预算 30ms"]
        R2["路 B 关键词召回<br/>BM25 · GIN tsvector<br/>top-50 · 预算 20ms"]
    end
    S2["Step 2 · RRF 融合 + 规则过滤<br/>score(d) = Σ 1/(60 + rank_i(d))（不比较分数·只比较排名，k=60）<br/>过滤 active + 加权 0.6·RRF + 0.4·importance/10 → top-30"]
    S3["Step 3 · LLM 精排（可选 · 仅复杂查询）<br/>打分 0-10，保留 ≥7 分 → top-8 · 预算 200ms<br/>超时/失败 → 降级直接用 RRF 分数（标记：rerank_fallback）"]
    S4["Step 4 · 组装注入块（预算控制）<br/>[画像]+[偏好]+[记忆:kind] 带来源标注 → 注入 ≤25% 窗口 / ≤4KB / ≤8 条<br/>超限从低优先级截断（画像/偏好永不裁剪）"]
    S0 --> S1
    S1 --> S2
    S2 --> S3
    S3 --> S4

```

**三级降级链（保证对话永不阻塞）**：

1. 精排超时 → 用 RRF 分数
2. 向量索引不可用 → 只用关键词
3. 双路都失败 → 空记忆 + 审计（绝不注入错误记忆）

> **检索性能预算**：默认路径（无精排）P95 ≤100ms；含精排 ≤300ms。缓存：同 `(user, query_hash)` 5 分钟。

### 关键设计说明

- **为什么双路召回？**

  单一检索方式都有盲区：向量抓“意思相近但字面不同”，BM25 抓“精确术语/编号/人名”。互补才不漏。
  > **中文工程坑**：PostgreSQL 的 `simple` 分词对中文效果差，生产必须用 `pg_jieba` / `zhparser`，否则关键词召回基本失效。

- **为什么 RRF 不比较分数？**

  向量相似度（0~1）和 BM25 分数（0~几十）量纲完全不同，直接加权没意义。RRF 只比较“排名”——一个文档在多少路检索里排名靠前，融合分就高。简单、无需调权重、对分数尺度不敏感。

---

## 06 多智能体协作拓扑：共享记忆 + 隔离边界 {: #06-多智能体协作拓扑共享记忆--隔离边界 }

所有智能体共享同一个 checkpointer（工作记忆）+ 同一个 store（长期记忆），隔离靠 namespace——“存储共享、语义隔离”。记忆随 handoff 在 agent 间流转。

### 图 6-1 · Supervisor + Workers 记忆拓扑图

```mermaid

flowchart TB
    SUP["Supervisor（主管）<br/>路由 · 汇总 · 全局记忆<br/>读写: core / goals / shared · 审查写 shared"]
    W1["Research Worker<br/>ns=(t, u, 'research')<br/>私有读写 · 只读 shared<br/>结论写 shared（经审查）"]
    W2["Coding Worker<br/>ns=(t, u, 'coding')<br/>私有读写 · 只读 shared<br/>规范写私有 procedural"]
    W3["Reviewer Worker<br/>ns=(t, u, 'review')<br/>只读 coding + shared<br/>审查意见写私有"]
    SHARED["团队共享记忆区 ns=(t, u, 'shared')<br/>团队事实 · 任务结论 · 跨 worker 知识<br/>全团队可读 · 写需 Supervisor 审查（worker 写入带 pending 标记，确认后转正）"]
    BASE["共享记忆底座（所有 agent 共享同一实例）<br/>Checkpointer（thread_id = 会话，工作记忆随路由流转）<br/>Store（namespace 隔离，长期记忆全局一致）"]
    SUP --> W1 & W2 & W3
    W1 & W2 & W3 --> SHARED
    SHARED --> BASE

```

> **handoff 流转**：worker 交接时只带“引用”（`@memory:key`）而非全文——需要时再取，避免上下文拷贝、来源可追溯。

### 协作与隔离细节

**共享 vs 私有**：

| 区       | 读写             | 用途               |
| :------- | :--------------- | :----------------- |
| `shared` | 全体读，写需审查 | 团队事实、任务结论 |
| `<role>` | 本角色私有       | 各 worker 工作沉淀 |
| `core`   | Supervisor 读写  | 画像/人格常驻      |
| `goals`  | Supervisor 读写  | 进行中的目标       |

**三种多智能体拓扑**：

- **Supervisor**（主管-工人）：复杂任务分解，worker 私有 + shared 汇总
- **Swarm**（平级交接）：handoff 工具交接控制权，共享线程
- **Hierarchical**（层级）：顶层 supervisor 全局 ns，子 supervisor 子树 ns

**Handoff 记忆流转**：

- 工作记忆：共享 `thread_id` → 对话历史自然延续
- 长期记忆：只传引用（`@memory:task-42-conclusion`）
- `memory_hint`：交接时带“已读 X 请勿重查”，省一次检索

---

## 07 四级权限隔离：team / user / agent / session {: #07-四级权限隔离team--user--agent--session }

权限边界 = namespace 前缀长度：前缀越短，可见范围越大。权限在代码层实现（工具绑定 + `check_access` 校验），绝不在提示词层。

### 图 7-1 · 四级权限隔离图（前缀编码法）

| 层级                    | Namespace 前缀                      | 读写权限                                           | 典型内容                               |
| :---------------------- | :---------------------------------- | :------------------------------------------------- | :------------------------------------- |
| **L1 · team 团队级**    | `(team, ...)`                       | 团队所有 agent + 用户可读 · 管理员/Supervisor 可写 | 团队规范、共享知识库、AGENTS.md 团队层 |
| **L2 · user 用户级**    | `(team, user, ...)`                 | 该用户所有 agent 可读 · 用户/Supervisor 可写       | 用户画像（L3）、偏好、跨会话事实       |
| **L3 · agent 智能体级** | `(team, user, agent, ...)`          | 仅该 agent 可读写                                  | agent 私有领域知识、工作状态           |
| **L4 · session 会话级** | `(team, user, agent, session, ...)` | 仅该会话可读写                                     | 会话临时状态、未沉淀的中间产物         |

- **安全要点**：“升权” = 缩短前缀（如 L3 → L2 表示从 agent 私有提升为用户级），必须经治理判定 + Supervisor 审查。
- **实现机制**：① 工具构建时注入 namespace（每个 agent 只绑自己的前缀）；② 检索入口 `check_access` 白名单校验；③ 越权防护在代码层——LLM 无法通过 prompt 越权；④ worker 读用户画像由 Supervisor 转述。

> ⚠️ **最容易踩的安全坑**：`agent:<self>` 必须结合 `bound_agent` 精确比对，不能用 `startswith("agent:")` 放行所有 agent——否则任意 worker 都能读到其他 worker 的私有记忆，四级隔离形同虚设。

---

## 08 数据模型：7 张表的职责与关系 {: #08-数据模型7-张表的职责与关系 }

单 Postgres 多 schema：工作记忆（checkpointer）、长期记忆、事件、摘要、会话、审计、画像各司其职。ER 图展示表间引用关系。

### 图 8-1 · 数据模型 ER 图（实体关系）

```mermaid

erDiagram
    MESSAGES
        bigint id PK "L0 append-only 永不改写"
        string tenant
        string user
        string thread
        string role
        jsonb content
        timestamp ts
        int token_count

    SESSION_SUMMARIES
        bigint id PK "L1 三级摘要树"
        string scope
        string scope_key "thread/week/user"
        text content
        int token_count
        string message_range
        string status
        bigint parent_id FK

    EPISODIC_EVENTS
        bigint id PK "L1 按月分区 · append-only"
        string thread
        string event_type
        string title
        text content
        jsonb payload
        vector embedding
        timestamp valid_from
        timestamp valid_to
        string source_l0

    MEMORY_ENTRIES
        bigint id PK "L2 主表 · HNSW+GIN+幂等唯一键"
        string tenant
        string user
        string agent_scope
        string entry_type "semantic/preference/procedural/goal/core"
        text content
        vector embedding "1536维"
        int importance
        float confidence
        timestamp valid_from
        timestamp valid_to
        int version
        string status
        string actor
        string source_thread
        string content_sha256

    PORTRAITS
        bigint id PK "L3 每次请求必注入 ≤2KB"
        string scope "user/team/agent"
        text content
        array source_l2 "溯源链"
        int version
        timestamp updated_at

    SESSION_THREADS
        string thread_id PK "跨会话归组"
        string project_id
        string title
        string status
        string parent_thread

    MEMORY_AUDIT
        bigint seq PK "append-only · 365天→归档S3"
        string op "create/update/archive/redact"
        string decision "ADD/UPDATE/DELETE/NOOP"
        bigint entry_id FK
        int version_before
        int version_after
        string actor
        string thread
        timestamp ts
        jsonb detail

    MESSAGES ||--o{ SESSION_SUMMARIES : "source_l0"
    MESSAGES ||--o{ EPISODIC_EVENTS : "source_l0"
    MEMORY_ENTRIES ||--o{ PORTRAITS : "source_l2"
    MEMORY_ENTRIES ||--o{ MEMORY_AUDIT : "审计每步写操作"

```

> 完整 DDL（含分区、索引、触发器）见 08 号文档 §3。所有表带 `created_at`/`updated_at`；软删除用 `deleted_at`/`status`；时间统一 UTC。

---

## 09 治理状态机 + 反馈闭环：记忆如何“自我修正” {: #09-治理状态机--反馈闭环记忆如何自我修正 }

记忆不是“写一次用永久”——写入前有治理判定（防膨胀防陈旧），写入后有反馈闭环（用户纠正 → 修正 → 收敛）。

### 图 9-1 · 记忆治理状态机（ADD / UPDATE / DELETE / NOOP）

```mermaid

flowchart LR
    NEW(["新事实<br/>候选条目"]) --> CMP["与现有记忆比对<br/>规则：cosine 阈值<br/>0.97→重复 · 0.85~0.97→更新<br/>模糊→LLM 判定"]
    CMP -->|"全新"| ADD["ADD 新增<br/>INSERT version=1"]
    CMP -->|"同主题更新"| UPD["UPDATE 更新<br/>旧条目作废 + 插新"]
    CMP -->|"被推翻"| DEL["DELETE 作废<br/>valid_to=now 保留历史"]
    CMP -->|"重复"| NOOP["NOOP 去重<br/>什么都不做，返回'已存在'"]

```

- **成本优化**：规则判定（毫秒级·零成本）处理 ~80%；LLM 只判模糊边界（20%）→ 省 80% LLM 费用 · 所有判定写审计。
- **关键机制**：UPDATE/DELETE 都是“写新 + 旧条目作废”（软删除 + 双时间轴），历史永远可查——这是可审计记忆的前提。

### 图 9-2 · 反馈闭环（记忆持续收敛）

```mermaid

flowchart LR
    FB["反馈信号<br/>纠正 / 点赞 / 任务结果<br/>如：'不对，我用的 Go'"] --> S1["① 语义定位<br/>双路召回相关记忆<br/>top-3 候选"]
    S1 --> S2["② 治理判定<br/>UPDATE / DELETE / NOOP<br/>复用 N10 协议"]
    S2 --> S3["③ 修正写库<br/>版本+1 · 审计<br/>画像联动重聚合"]
    S3 -.->|"④ 下一轮请求自动读到修正后的记忆 —— 记忆持续收敛"| FB

```

> **三类反馈**：显式纠正（“不对”）→ 治理修正；显式强化（“谢谢”）→ `importance+1`；隐式信号（任务失败/重复提问）→ 规则微调/importance 提升。

---

## 10 网络部署拓扑：从单机到生产集群 {: #10-网络部署拓扑从单机到生产集群 }

单机起步（≤10k 用户），水平扩展到生产集群（≥100k 用户）：无状态服务横向扩、读写分离、后台 worker 独立池、冷热分层存储。

### 图 10-1 · 生产网络部署拓扑图

```mermaid

flowchart TB
    CLI["客户端 Clients<br/>Web / CLI / API 调用方"] --> APP["LangGraph 应用层<br/>Supervisor + Workers（可多副本）<br/>checkpointer + store 注入"]
    APP --> SVC["Memory Service ×N（无状态）<br/>write / search / recall / summarize API<br/>负载均衡 · 水平扩展"]
    APP -->|"异步队列"| WORKER["后台 Worker 池（独立扩缩）<br/>extractor · summarizer · consolidator<br/>exporter · retention（异步沉淀）"]
    SVC <-->|"缓存读写"| REDIS["Redis（可选）<br/>检索结果缓存（5 分钟）<br/>画像/偏好常驻缓存（30 分钟）"]
    WORKER -->|"写（主）"| PG_M["PostgreSQL 16 + pgvector（主库）<br/>memory · episodic · summary · session · audit · portraits · checkpointer<br/>HNSW 向量索引 + GIN 关键词索引 + 按月分区"]
    REDIS -->|"读（从）"| PG_S["PostgreSQL 从库<br/>只读 · 检索走从库<br/>读分离降低主库压力"]
    PG_M -->|"主从复制"| PG_S
    PG_S -.->|"每周归档"| S3["对象存储 S3<br/>episodic >24 个月归档<br/>审计 >365 天归档"]
    WORKER -.->|"exporter 双向同步"| FS["文件系统（AGENTS.md）<br/>程序记忆文件层"]

```

- **扩展路径**：

  - 单机（1 PG + 1 Service + 1 Worker）→ 生产（主从 + Service×N + Worker 池 + Redis + S3 归档）
  - 超出单 PG 规模 → `episodic` 独立实例 / 引入列存（可选演进，非默认）

- **关键**：记忆服务与后台 worker 完全无状态（只持有连接池）——水平扩展无需迁移任何数据；冷热分层控制存储成本。

### 实施规划与清单

**M1–M6 实施里程碑**：

- **M1**：短期 + 长期 + 检索管线（1 周）
- **M2**：情景记忆 + extractor + 摘要（1 周）
- **M3**：偏好确认 + 跨会话（3~5 天）
- **M4**：程序记忆 + 文件同步（3~5 天）
- **M5**：consolidator + 审计 + 指标（3~5 天）
- **M6**：多智能体权限 + 水平扩展（按需）

**可替换性（不绑死组件）**：

| 组件         | 默认           | 可替换          |
| :----------- | :------------- | :-------------- |
| 向量检索     | pgvector       | Qdrant / Milvus |
| 关键词       | pg tsvector    | Elasticsearch   |
| 提取/整理    | langmem + 自研 | Mem0 / Zep      |
| checkpointer | PostgresSaver  | SqliteSaver     |

**部署清单速查**：

- PostgreSQL 16 + pgvector 0.7
- `pg_partman` 按月分区
- 嵌入模型与向量维度一致（1536）
- 检索预算与降级开关（配置化）
- 审计保留策略（365 天 → S3）
- 租户 RLS + PII 加密
- 压测：检索 P95；10k 并发写

---

## 11 设计要点：10 条金句 + 验收标准 {: #11-设计要点10-条金句--验收标准 }

### 设计金句

1. 记忆不是存储，是**治理**——记什么、怎么更新、何时遗忘。
2. 短期记忆管**对话**，长期记忆管**关系**。
3. L0 永不改写——**原文是底牌**，上层全是它的派生。
4. 画像必须能溯源——**可信的画像**与瞎编的画像只差一条溯源链。
5. 规则优先、LLM 兜底——**省 80% 成本**的工程答案。
6. 召回与排序分离——**先快后精**，层层降级。
7. 权限在代码层，**不在提示词层**。
8. 反馈让记忆**持续收敛**，错误会被修正而非累积。
9. 遗忘是功能不是 bug——**遗忘让重要的更容易被找到**。
10. 多智能体的记忆 = **共享的存储 + 明确的隔离边界**。

### 验收标准（可测）

1. **跨会话**：A 会话写事实 → B 会话 300ms 内可检索并正确引用
2. **摘要正确**：100 条消息 → 注入 ≤3 条摘要 + 事实不丢失
3. **治理生效**：重复→NOOP；变更→UPDATE；推翻→archived 可时间旅行
4. **检索质量**：相关记忆命中率 ≥80%；注入 ≤25% 窗口
5. **性能**：检索 P95 ≤300ms（含精排）/ ≤100ms（默认）
6. **一致性**：并发同键写无重复行；版本冲突 409
7. **审计完整**：每次写/删有 actor、版本、原因
8. **合规**：redact 后不可检索、审计可查；PII 加密
9. **隔离**：用户 A 的 agent 读不到用户 B 任何记忆
10. **降级**：停 LLM 精排仍工作；停向量仍有关键词路径

### 完整文档体系

| 文档                            | 定位                                         | 适合谁读           |
| :------------------------------ | :------------------------------------------- | :----------------- |
| `07-多智能体记忆机制设计.md`    | 12 种设计思想溯源（讲“为什么”）              | 设计评审、架构决策 |
| `08-工业级多智能体记忆机制.md`  | 工程规范：DDL + API + 检索管线 + 权限 + 反馈 | 工程实施           |
| `09-名词与流程详解.md`          | 名词来源/用法 + 13 条流程 + 十大误解         | 讲解教学、新手入门 |
| `10-记忆形成链路-节点级细化.md` | 节点级实现：完整提示词/模型参数/落库 SQL     | 编码实现           |
| 本课件（HTML / Markdown）       | 图解：架构/链路/时序/拓扑/状态机             | 汇报讲解、可视化   |