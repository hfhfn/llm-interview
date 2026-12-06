<title>SmartVoyage 智慧旅游项目 · FDE 落地补齐</title>

# 第一部分｜需求说明书（补环节① 业务发现）

## 1.1 项目定位

SmartVoyage 是面向 **C 端自由行用户** 的智能旅行助手。通过 A2A + MCP 多 Agent 协作，聚合天气、火车票、航班、租车、保险、旅游团、本地生活、攻略等分散信息，帮用户"一次问清、一次规划"。
**商业定位**：C 端免费使用，B 端（保险/租车/旅游公司）按成交抽佣。

## 1.2 目标用户

| **维度** | **本期范围** |
|-|-|
| 目标用户 | C 端自由行用户（个人 / 小家庭出行） |
| 使用场景 | 出发前查天气/票务，规划中做依赖决策（天气好→推荐景点） |
| 明确不覆盖 | 企业差旅、旅行社内部 B 端员工、供应商后台 |

## 1.3 现状基线（痛点）

| **痛点** | **现状（人工 / 传统）** | **可量化描述** |
|-|-|-|
| 信息分散 | 需打开 6+ 个 App 交叉查询 | 单次出行规划平均切换 5 个平台 |
| 依赖推理 | 天气→景点等条件决策靠人工判断 | 无自动化 |
| 汇总耗时 | 手动整理行程 | 单次规划 ≥ 20 分钟 |

基线用途：上线后用同一口径回测，证明"耗时从 20min 降到 X"。

## 1.4 本期范围（做什么）

1. 单意图查询：天气 / 火车票 / 航班 / 租车门店 / 保险 / 旅游团 / 本地生活 / 攻略
2. 独立多意图并行查询
3. **依赖多意图**的规划与顺序执行（如"天气好就推荐景点"）
4. 记忆能力：用户偏好、短期/长期记忆、多轮对话

## 1.5 本期明确不做（划边界）

- ❌ 不接入**支付**（下单页仅前端模拟，不产生真实订单）
- ❌ 不做**退款 / 改签 / 退票**等高风险写操作（写操作统一转人工或占位）
- ❌ 不做人工客服转接系统
- ❌ 不训练 / 不微调大模型（使用现成 qwen flash / premium）
- ❌ 不做企业私有知识库之外的大规模 RAG（攻略先用联网搜索，RAG 见第三部分，作为后续增强）

## 1.6 量化验收标准（KPI）

| **指标** | **验收阈值** | **口径说明** |
|-|-|-|
| 意图识别正确率 | ≥ 85% | GoldenSet 评测（见第四部分） |
| 结果关键事实正确率 | ≥ 85% | 答案是否包含期望关键信息 |
| 端到端响应延迟 | 单意图 ≤ 2s，复杂多意图 ≤ 5s | P95 口径更严谨，可用均值起步 |
| 单次请求 token 成本 | 有量化记录并说明 | 区分 flash / premium 分别统计 |
| 服务可用性 | 核心查询接口可用率 ≥ 99% | 见第五部分监控 |

## 1.7 风险与假设

- **假设**：12306 / 高德 / 和风 / 飞常准 / 博查等第三方 API 稳定可用，需关注限流与超时兜底。
- **风险 1**：依赖多意图的规划质量不稳定 → 用 GoldenSet 回归控制。
- **风险 2**：第三方接口计费/配额超限 → 加限流 + 降级（见第五部分容错降级）。

---

# 第二部分｜方案设计补强（补环节②）

项目技术方案已很完整（A2A/MCP 多 Agent、双模型分级、意图→路由→Planner→ReAct），此处只补两处缺口：**模型/代码/人的分工** 与 **异常处理策略**。

## 2.1 模型负责"想"、代码负责"算"、人负责"担风险"

当前项目把"模型负责想"做到了，但缺"人"这一环。补充分工表：

| **任务类型** | **交给谁** | **SmartVoyage 具体场景** |
|-|-|-|
| 语义理解 / 意图识别 / 结果整合 | 大模型 | 意图识别、Planner 规划、景点生成、结果总结 |
| 意图路由 / 参数校验 / 幂等 | 硬代码 | `_should_skip_planning` 启发式路由、下单参数校验 |
| 高风险写操作（下单/支付/退款） | 人工审核 | 保险购买、旅游团报名 → 本期不接支付，写操作留人工/占位 |

## 2.2 异常处理策略（显式写进技术方案）

| **异常场景** | **策略** |
|-|-|
| 意图识别失败 / 无意图 | 返回"没理解，请换个说法"，不硬答 |
| 子代理超时 / 返回失败 | 返回"查询暂时不可用"，不伪造数据 |
| 第三方 API 限流 | 降级为缓存结果或明确提示 |
| 依赖规划执行到一半失败 | 返回已完成的部分 + 说明未完成项 |

---

# 第三部分｜RAG 知识库方案（补环节③ 信息接入，可选增强）

现状：旅游攻略走博查联网搜索。补一条"私有攻略 / 目的地政策 / FAQ 知识库 RAG"线，覆盖联网搜索拿不到的**稳定、可控、可溯源**知识。

## 3.1 与联网搜索的分工

|  | **联网搜索（现状）** | **RAG 知识库（新增）** |
|-|-|-|
| 数据源 | 博查实时网页 | 自有攻略文档 / 政策 / FAQ |
| 适用 | 时效性、开放性内容 | 稳定、可控、需引用来源的知识 |
| 优势 | 实时 | 可控、可溯源、可评测（能建 GoldenSet） |
| 劣势 | 结果不可控、难评测 | 需维护与版本管理 |

## 3.2 核心流程

```plain

文档治理 → 分块 → 向量化入库 → 检索（召回） → 重排 → 生成（带引用）

```

```python

# rag_service.py —— 私有知识库检索增强

def build_knowledge_base(doc_dir):
    """① 文档治理 + 分块 + 向量化（一次性 / 定期触发）"""
    kb =
    for doc in list_docs(doc_dir):
        cleaned = clean(doc)                    # 去重、去乱码、标版本号
        for chunk in split_chunks(cleaned, chunk_size=500, overlap=50):
            vec = embed(chunk)                  # 向量化
            kb.append({
                "text": chunk,
                "vec": vec,
                "source": doc.title,
                "version": doc.version,          # 版本管理关键字段
            })
    save_to_vector_db(kb)
    return kb
def rag_query(query, top_k=4):
    """② 检索 + 重排 + 生成（带引用）"""
    q_vec = embed(query)
    hits = vector_search(q_vec, top_k=10)          # 粗召回
    reranked = rerank(query, hits, top_k=top_k)    # 精排
    prompt = build_prompt(query, reranked)          # 注入上下文，要求引用来源
    answer = llm(prompt)
    return answer, [h["source"] for h in reranked]  # 答案 + 引用来源

```

## 3.3 文档治理清单（先治理，再检索）

铁律：顺序不能颠倒，**先清洗文档，再做检索**。资料版本乱、内容过时，检索算法再强输出也是错的。

| **治理项** | **做法** |
|-|-|
| 去重 | 相同内容只保留最新版 |
| 去格式 | 剥离 HTML / 表格乱码，保留纯文本 |
| 标版本 | 每条 chunk 带 version 与生效日期 |
| 过期下线 | 过期文档不参与检索 |

## 3.4 RAG 的评测

复用第四部分的 GoldenSet 思路，单独建一份"攻略问答评测集"，测：

- 答案是否引用正确来源
- 是否答非所问 / 编造（幻觉）

---

# 第四部分｜PoC 验证方案（补环节④，最关键）

目标：不是"演示给领导看"，而是"给自己拿客观证据，判断要不要继续投入"。
PoC ≠ Demo：Demo 重表演，PoC 重证据。

## 4.1 GoldenSet 黄金评测集

评测集 = 人工确认的 `输入 + 期望结果`，是判断对错的唯一客观标尺。覆盖 5 类：

| **类别** | **示例输入** | **期望意图** | **期望调用代理/工具** | **是否需规划** | **期望答案包含** |
|-|-|-|-|-|-|
| 单意图 | 北京今天天气怎么样 | weather | weather_agent | 否 | 北京 |
| 独立多意图 | 查成都天气和火车票 | weather, train | weather_agent, ticket_agent | 否 | — |
| 依赖多意图 | 五一去成都，天气好就推荐景点 | weather, attraction | weather_agent → LLM 生成景点 | 是 | — |
| 条件分支 | 天气好去成都，否则去昆明 | weather + 条件分支 | weather_agent | 是 | — |
| 未知/兜底 | 帮我写一首诗 | unknown | 无 | 否 | 暂不支持 |

GoldenSet 数据格式（JSON）：

```json

[

    "query": "北京今天天气怎么样",
    "expected_intents": ["weather"],
    "expected_agents": ["weather_agent"],
    "need_planning": false,
    "must_contain": ["北京"]

    "query": "五一去成都，天气好就推荐景点",
    "expected_intents": ["weather", "attraction"],
    "expected_agents": ["weather_agent"],
    "need_planning": true,
    "must_contain":

]

```

## 4.2 三大评测指标

| **维度** | **定义** | **采集方式** |
|-|-|-|
| 准确率 | 意图识别 + 工具调用 + 关键事实 是否命中 | 比对 GoldenSet |
| 成本 | 单次请求 token 消耗（flash / premium 分开统计） | LLM 返回 usage |
| 延迟 | 端到端响应耗时 | 计时 |

## 4.3 评测执行（伪代码）

先给 `chat` 增加 `trace` 模式，返回内部链路用于评测：

```python

# chat_service.py 内新增：trace 模式

def chat(self, query, trace=False):
    # ... 原有流程 ...
    if trace:
        return reply,
            "intents": intents,                 # 识别到的意图
            "called_agents": called_agents,     # 实际调用的子代理
            "need_planning": need_planning,     # 是否走了规划通道
            "total_tokens": total_tokens,       # token 用量

    return reply

```

评测主流程：

```python

# eval_poc.py —— 跑 GoldenSet，输出评测报告

import time
def run_poc_eval(golden_set, chat_service):
    report =
    for case in golden_set:
        t0 = time.time()
        reply, trace = chat_service.chat(case["query"], trace=True)
        latency = time.time() - t0
        report.append({
            "query": case["query"],
            "intent_ok": trace["intents"] == case["expected_intents"],
            "agent_ok": set(trace["called_agents"]) == set(case["expected_agents"]),
            "planning_ok": trace["need_planning"] == case["need_planning"],
            "fact_ok": all(k in reply for k in case["must_contain"]),
            "latency": round(latency, 2),
            "tokens": trace["total_tokens"],
        })
    n = len(report)
    metrics =
        "intent_acc": sum(r["intent_ok"] for r in report) / n,
        "agent_acc": sum(r["agent_ok"] for r in report) / n,
        "fact_acc": sum(r["fact_ok"] for r in report) / n,
        "avg_latency": sum(r["latency"] for r in report) / n,
        "avg_tokens": sum(r["tokens"] for r in report) / n,

    return report, metrics

```

## 4.4 验收阈值与四选一结论

```plain

通过条件：
  intent_acc >= 0.85
  agent_acc  >= 0.85
  fact_acc   >= 0.85
  avg_latency <= 5s
结论（必须四选一，不能模棱两可）：
  [ ] 继续推进   —— 全部达标，进入生产化交付
  [ ] 缩小范围   —— 部分意图不达标，先砍掉问题场景
  [ ] 调整方案   —— 换技术路线（改 Prompt / 改路由规则 / 加规则兜底）
  [ ] 终止项目   —— 核心指标长期无法达标

```

## 4.5 评测报告模板

```plain

# SmartVoyage PoC 验证报告

- 评测集规模：N 条（覆盖单意图/独立多意图/依赖多意图/条件分支/未知兜底）
- 评测日期：____
- 模型版本：qwen-flash / qwen-plus

## 指标结果

| 指标 | 结果 | 阈值 | 是否达标 |
| --- | --- | --- | --- |
| 意图识别准确率 | __% | 85% | ☐ |
| 代理调用准确率 | __% | 85% | ☐ |
| 关键事实准确率 | __% | 85% | ☐ |
| 平均延迟 | __s | ≤5s | ☐ |
| 平均 token | __ | — | — |

## 失败案例分析

（逐条：哪个用例失败、失败在哪一环、根因是什么）

## 结论（四选一）

[ ] 继续推进 / [ ] 缩小范围 / [ ] 调整方案 / [ ] 终止项目

```

关键：评测不通过时**先定位根因**（意图识别错？子代理调错？结果整合错？），不要上来就改 Prompt。

---

# 第五部分｜生产化交付清单（补环节⑤）

" 5 件必做"：权限隔离、监控告警、容错降级、幂等性、版本回滚。

## 5.1 权限隔离（安全下沉服务端，不信任前端）

现状问题：密码明文存储、UUID Token 直接入库（项目文档已自认"教学简化"）。

```python

# auth.py —— 用 bcrypt + JWT 替换明文密码 + 裸 UUID Token

import bcrypt, jwt, time
SECRET = config.jwt_secret  # 存环境变量，不进代码库
def hash_password(pwd: str) -> str:
    return bcrypt.hashpw(pwd.encode(), bcrypt.gensalt()).decode()
def verify_password(pwd: str, hashed: str) -> bool:
    return bcrypt.checkpw(pwd.encode(), hashed.encode())
def create_token(user_id: int) -> str:
    return jwt.encode(
        {"uid": user_id, "exp": time.time() + 7 * 86400},
        SECRET, algorithm="HS256",
    )
def verify_token(token: str) -> dict:
    return jwt.decode(token, SECRET, algorithms=["HS256"])  # 失败抛异常 → 401

```

配套：Token 存 HttpOnly Cookie（防 XSS），服务端鉴权永远以 token 里的 uid 为准，**不信任前端传来的 user_id / 参数**。

## 5.2 监控告警（重点 AI 特有指标）

```python

# observability.py —— 埋点 + 指标 + 告警

METRICS =
    "intent_unknown_rate": 0,      # 意图识别失败/未知占比
    "retrieval_empty_rate": 0,     # 检索无结果率（RAG 场景）
    "agent_error_rate": 0,         # 子代理调用失败率
    "avg_latency": 0,
    "avg_tokens": 0,
}
def record_request(trace):
    METRICS["intent_unknown_rate"] = running_rate(trace["is_unknown"])
    METRICS["agent_error_rate"] = running_rate(trace["agent_error"])
    if METRICS["agent_error_rate"] > 0.05:      # 超阈值告警
        alert("agent_error_rate 过高，请检查子代理服务")

```

常规接口指标（QPS/错误率/P99）之外，AI 系统要额外盯这些"业务特有"指标，它们才是健康度的真实信号。

## 5.3 容错降级（不确定就直说，严禁编造）

```python

# chat_service.py 内新增兜底策略

def chat(self, query):
    try:
        intents = self.intent_agent(query)
    except Exception:
        return "抱歉，我暂时没理解您的意思，请换个说法。"   # 降级，不编造
    if not intents:
        return "抱歉，这个问题我暂时无法处理。"              # 明确拒绝，而非硬答
    result = self.call_agent(intents, timeout=5)
    if result is None:
        return "查询暂时不可用，请稍后再试。"                 # 失败明确告知
    return self.summarize(result)

```

## 5.4 幂等性（防重复下单/重复操作）

```python

# order 提交加幂等键

def submit_order(user_id, order_payload):
    key = order_payload["idempotency_key"]   # 前端生成一次，重试复用同一 key
    if order_exists(key):                     # 已处理过
        return get_existing_order(key)        # 直接返回，不重复建单
    return create_order(user_id, order_payload, key)

```

## 5.5 版本回滚（代码 / Prompt / 知识库）

| **对象** | **版本化方案** | **回滚方式** |
|-|-|-|
| 代码 | Git tag + Docker 镜像版本（如 `smartvoyage:v8.2`） | 切回旧镜像 tag |
| Prompt | `main_prompts.py` 模板加版本号并存库/文件 | 一键切回上一版模板 |
| 知识库 | 向量库按 version 建索引 | 故障时切回旧索引 |

## 5.6 部署与密钥管理（补齐项）

- 密钥（qwen API Key、高德 Key、和风 Key、JWT secret、MySQL 密码）一律走环境变量，**不进代码库**。
- 环境分离：dev / test / pre_prod / prod（项目 config.py 已预留，落地时真正区分配置）。

---

# 第六部分｜运营迭代方案（补环节⑥）

上线不是终点，是优化起点。

## 6.1 迭代闭环流程

```plain

收集失败案例 → 定位根因 → 针对性优化 → 回归评测 → 小范围灰度发布

```

## 6.2 失败案例采集（一张表）

| **字段** | **说明** |
|-|-|
| 用户输入 | 原文 |
| 系统输出 | 原文 |
| 期望输出 | 人工标注的正确答案 |
| 失败类型 | 意图错 / 调错代理 / 检索错 / 结果整合错 / 工具参数错 |
| 发生时间 | 便于统计趋势 |

## 6.3 根因 → 优化方向对照（直接套讲义）

| **线上现象** | **根因** | **优化方向** |
|-|-|-|
| AI 找不到资料 | 文档缺失 / 检索差 | 补文档、调检索策略 |
| 检索返回过期文档 | 知识库版本乱 | 完善版本管理 |
| 资料对但输出错 | Prompt 问题 | 调 Prompt、扩充评测集 |
| 调用工具参数错 | 工具描述不清 | 优化工具描述、加参数校验 |

## 6.4 回归 + 灰度（伪代码）

```python

def iterate(failure_cases):
    root_cause = classify(failure_cases)          # 归因
    apply_fix(root_cause)                          # 针对性改（文档/Prompt/工具描述）
    new_report = run_poc_eval(GOLDEN_SET, chat_service)  # 回归：老用例不能变差
    if regression_ok(new_report):                  # 老指标不下降
        canary_release(ratio=0.1)                  # 10% 流量灰度，观察后全量

```

铁律：**不要一看到答错就改 Prompt**。先判断是"意图识别错"还是"检索/调用错"，定位根因再动手——改好一个 bug，别引入新 bug。

---

# 附录｜六步闭环总览（现状 vs 补齐项）

| FDE 环节 | 现状 | 补齐动作 | 对应本文 |
|-|-|-|-|
| ① 业务发现 | 有商业模式，无需求说明书/KPI | 补需求说明书 | 第一部分 |
| ② 方案设计 | 技术方案完整，缺人工兜底+异常策略 | 补分工表+异常处理 | 第二部分 |
| ③ 数据/系统接入 | Agent 工具强，缺 RAG | 补 RAG 方案 | 第三部分 |
| ④ PoC 验证 | 完全缺失 | 补 GoldenSet + 三指标 + 报告 | 第四部分 |
| ⑤ 生产化交付 | 只做一半（安全/监控/幂等/回滚缺） | 补 5 件必做 | 第五部分 |
| ⑥ 运营迭代 | 完全缺失 | 补失败案例→根因→回归→灰度 | 第六部分 |

## 落地优先级建议

1. **先补第四部分（PoC 验证）**：成本最低、最能体现 FDE 分水岭，一份 GoldenSet + 一段评测脚本即可起步。
2. **再补第一部分（需求说明书）**：一页纸，把 KPI 和"不做边界"定死。
3. **然后补第五部分（生产化）**：先做 bcrypt + 幂等 + 日志告警三个最小项。
4. **有余力补第三部分（RAG）和第六部分（运营迭代）**：RAG 是能力增强，运营迭代是上线后的事。