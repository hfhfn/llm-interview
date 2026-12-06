<title>02-项目二-NL2SQL数据问答</title>

# NL2SQL 数据问答：把"华北销售总额"变成一条能跑的 SQL

> 电商问数项目的完整拆解：元数据知识库怎么建、字段/指标/字段值三路召回怎么设计、召回结果怎么合并、SQL 怎么校验纠错。核心不是"让大模型写 SQL"，而是把不确定的自然语言收敛成一个确定的查询计划。｜建议 40 分钟｜前置：会写 SQL、了解向量检索与 LangGraph 基本概念

## 一、为什么 NL2SQL 比 RAG 难一个量级

做过 RAG 再去做 NL2SQL，第一反应通常是"不就是把 schema 塞进 Prompt 让模型写 SQL 吗"。真做起来会发现，NL2SQL 有四个 RAG 没有的断层，每一个都能让准确率掉到不可用地步。

**断层一：知识不在文档里，在结构里。**

RAG 检索的是一段段文字，检索错了大不了答得笼统。NL2SQL 检索错一个字段，SQL 语法完全合法、执行也不报错，但结果是错的——这类错误最难发现，因为系统"看起来在工作"。

**断层二：自然语言到字段是多对多的。**

"销售额"可能对应 `order_amount`（下单金额）、`pay_amount`（支付金额）、`refund_amount` 的反面。用户说的"销售额"到底是哪个口径？这需要一张**指标字典**，而不是靠模型猜。

**断层三：值域必须精确匹配。**

用户说"华北"，库里存的是"华北"还是"华北地区"还是"华北大区"？差一个字，`WHERE region_name = '华北地区'` 就返回空集。RAG 里这种偏差只影响相关性排序，NL2SQL 里直接导致答案为 0。

**断层四：错误会级联且不可逆。**

字段选错 → 表连错 → JOIN 条件错 → 聚合口径错 → 结果错。四层错误叠加，而且每一层单独看都"合理"。所以 NL2SQL 必须有**可验证的中间产物**，不能一步到位生成 SQL。

这四条决定了架构：**不能把整个 schema 塞给模型，必须先做"检索 + 收敛"，把 schema 缩小到 2-3 张表、5-8 个字段，再生成 SQL。**
我用的整体链路：

```Plaintext

用户问题
  → 关键词扩展（LLM 抽出：指标词、字段词、取值词）
  → 三路召回（字段向量 / 指标向量 / 字段值全文）
  → 召回合并（去重、补依赖、补主外键、按表分组）
  → 信息过滤（LLM 只做"选择题"，把表字段裁到最小）
  → 上下文补全（今天日期、季度、数据库方言与版本）
  → SQL 生成
  → EXPLAIN 校验 → 失败则纠错 → 再校验 → 执行
  → 结果返回

```

这条链上有两个设计原则值得先说，因为它们决定了后面所有细节：

1. **每一段都只做一件事，且输出结构固定。** 关键词扩展只输出词表，召回只输出候选对象，过滤只输出"保留哪些"，生成只看裁剪后的上下文。任何一段想"顺手把下一段也做了"，都会让调试变成玄学。
2. **能用代码算的，绝不让模型算。** 今天是几号、这个季度是 Q 几、哪些是主外键——这些都有确定答案，让模型算就是给自己埋 bug。后面会看到一个真实的翻车案例。

## 二、数仓底座：先把"问什么"变成"查哪里"

### 2.1 业务库不是数仓

新手最容易犯的错是直接拿业务库（OLTP）做问数。业务库的特点是：表多、字段多、命名面向功能（`t_order_ext_03`）、存在大量中间态（未支付、已取消、退款中）。直接问数会遇到三个问题：

| 维度 | 业务库（OLTP） | 数仓（OLAP） |
|-|-|-|
| 建模方式 | 三范式，减少冗余 | 维度建模，面向分析 |
| 数据粒度 | 当前状态 | 事实表按事件累积 |
| 命名 | 面向功能，历史包袱重 | 面向业务，有清晰语义 |
| 查询特征 | 点查、事务 | 大范围聚合、多表关联 |
| 问数适配度 | 差（要写复杂 JOIN 和状态过滤） | 好（星型模型，两三层 JOIN） |

所以第一步是建一个轻量数仓。我用的是星型模型：

```Plaintext

fact_order（事实表，一行一个订单明细）
  ├── order_id, order_date, region_id, customer_id, product_id
  ├── order_amount（下单金额）, order_quantity（数量）
  └── 度量：可加总的数值
dim_region（地区维）
  ├── region_id, region_name（华北/华东/华南...）, province
dim_customer（客户维）
  ├── customer_id, customer_name, member_level（普通/白银/黄金/钻石）
dim_product（商品维）
  ├── product_id, product_name, category（数码/家电/服饰...）
dim_date（日期维）
  ├── date_id, year, month, day, quarter, weekday

```

星型模型对 NL2SQL 有三个直接好处：

1. **JOIN 路径确定**：事实表连任意维度表都是一层，不会出现"要连三张中间表才能到地区"的情况。路径越短，模型出错的概率越低。
2. **字段语义清晰**：`dim_region.region_name` 一眼知道是地区名，`fact_order.order_amount` 一眼知道是金额。而业务库里的 `ext_col_12` 谁都看不懂。
3. **口径可解释**：指标定义挂在字段上（GMV = SUM(order_amount)），用户问"GMV"和问"成交总额"走同一条路径。

### 2.2 维度建模的四种方式，为什么选星型

| 方式 | 特点 | 对 NL2SQL 的影响 |
|-|-|-|
| 三范式 | 无冗余，JOIN 多 | JOIN 路径长，模型容易连错 |
| 星型 | 一张事实 + 多张维表，一层 JOIN | 路径最短，最推荐 |
| 雪花 | 维表再规范化，层级多 | 多一层 JOIN，收益不明显 |
| 宽表 | 全部打平，零 JOIN | 字段爆炸（几百列），检索和 Prompt 都装不下 |

宽表看起来最省事（不用 JOIN），但它把"选表"问题变成了"选字段"问题：一张 300 列的表，光靠向量召回 8 个字段根本不够，而全塞进 Prompt 又超预算。星型是"表少、字段适中、JOIN 简单"的甜点。

### 2.3 一个具体的 schema 片段

`meta_config.yaml` 里表定义大致长这样（节选）：

```YAML

tables:
  - name: fact_order
    description: 订单事实表，一行代表一个订单
    columns:
      - name: order_id
        description: 订单唯一编号
        type: varchar
        is_primary: true
      - name: order_amount
        description: 订单下单金额，单位元
        type: decimal
        alias: [销售额, 成交金额, 订单金额
      - name: region_id
        description: 地区ID，关联 dim_region
        type: int
        is_foreign: true
  - name: dim_region
    description: 地区维度表
    columns:
      - name: region_id
        description: 地区唯一编号
        type: int
        is_primary: true
      - name: region_name
        description: 地区名称，如华北、华东
        type: varchar
        alias: [大区, 区域
        sync_values: true     # 标记：需要同步真实取值

```

两个字段特别关键：`alias`（别名）和 `sync_values`（是否同步真实值）。

`alias` 解决"用户不说字段名"的问题——用户永远说"销售额"，不会说 `order_amount`。把常见说法写进别名，向量召回才能命中。

`sync_values` 解决"哪些字段值得建值索引"的问题。**不是所有字段都要同步**：`order_amount` 有几万种取值，同步进 ES 是纯粹的浪费；而 `region_name`、`member_level`、`category` 这种枚举型字段，值域小、用户会直接说出来，必须同步。这个判断是整个元数据知识库设计里最容易被忽略的一点。

## 三、元数据知识库：三种存储各管一件事

![](images/Repfbe3pwoZkGfxoTeLcyQeQnyb.webp)
*向量检索擅长"像"不擅长"等于"，所以"华北 vs 华北地区"这类错值域只能靠 ES 的全文索引兜住；MySQL 管关系是因为 JOIN 和指标依赖查询向量库做不了。三者少建任何一种，NL2SQL 都会以一种不报错的方式出错——这正是它比 RAG 难一个量级的原因。

### 3.1 为什么需要三种存储

初学者常问"为什么不能只用向量库"。因为三类查询的语义完全不同：

| 存储 | 存什么 | 回答什么问题 | 为什么不能用别的替代 |
|-|-|-|-|
| Meta MySQL | 表/字段/指标的**权威定义**、依赖关系 | "这个字段属于哪张表""GMV 依赖哪些字段" | 关系查询（JOIN、事务）向量库做不了 |
| Qdrant | 字段/指标的**语义向量** | "销售额像哪个字段""成交总额像哪个指标" | MySQL 做不了模糊语义匹配 |
| Elasticsearch | 字段的**真实取值** | "华北是不是 region_name 里的值" | 向量匹配擅长"像"，不擅长"精确等于" |

一句话记忆：**MySQL 管关系，Qdrant 管意思，ES 管字面。**

### 3.2 字段向量索引：一个字段拆成多个 point

这是项目里最巧妙的一个设计。建索引时，不是"一个字段一个向量"，而是**一个字段生成多个 point**：

```Python

points: list[dict] =
for column_info in column_infos:
    # 入口1：字段名本身，例如 order_amount
    points.append({
        "id": uuid.uuid4(),
        "embedding_text": column_info.name,
        "payload": asdict(column_info),
    })
    # 入口2：字段描述，更接近用户说法，例如"订单下单金额"
    points.append({
        "id": uuid.uuid4(),
        "embedding_text": column_info.description,
        "payload": asdict(column_info),
    })
    # 入口3：别名，例如"销售额""成交金额"
    for alias in column_info.alias:
        points.append({
            "id": uuid.uuid4(),
            "embedding_text": alias,
            "payload": asdict(column_info),
        })

```

三个设计点，每个都有原因：

**（1）为什么一个字段要拆成多个 point？**

因为字段名和用户语言之间隔着一次"翻译"。`order_amount` 这个词本身对 Embedding 模型来说是弱信号（下划线、英文缩写），而"销售额"是强信号。分开建向量，等于给同一个字段开了多个语义入口，召回率显著提升。如果把它们拼成一个字符串（`order_amount 订单下单金额 销售额`），向量会被平均掉，反而哪个入口都不够尖锐。

**（2）为什么 point id 用 uuid 而不是字段 id？**

因为一个字段有多个 point，如果用 `column_info.id` 当 point id，后面的 point 会**覆盖**前面的，最后每个字段只剩一条向量。这个 bug 很隐蔽：写入不报错，检索也能用，只是召回率莫名其妙地低。

**（3）为什么 payload 存整个 `ColumnInfo`？**

检索命中后需要立刻拿到字段的全部上下文（属于哪张表、类型、是否主键、别名）。如果只存 `column_id` 再回 MySQL 查，一次召回 20 个候选就要 20 次查询（或一次 IN 查询），延迟和代码复杂度都上去了。用**空间换延迟**：payload 冗余存一份，检索即用。

代价是数据一致性：字段描述改了，payload 里的旧值不会自动更新，必须重建索引。所以我把"改 schema 必须重建索引"写进了发布清单。

### 3.3 字段值全文索引：只同步该同步的

```Python

# 只对标记了 sync_values 的字段同步真实取值

need_sync = {c.id: c for c in column_infos if c.sync_values}
for column in need_sync.values():
    values = await dw_repository.get_distinct_values(column)  # SELECT DISTINCT
    for v in values:
        # 唯一 ID = 字段 id + 字段值，天然幂等
        doc_id = f"{column.id}:{v}"
        docs.append({
            "_id": doc_id,
            "column_id": column.id,
            "column_name": column.name,
            "value": v,
            "table_name": column.table_name,
        })

```

两个细节：

- **`SELECT DISTINCT` 要小心性能**。在大表上跑 `DISTINCT` 可能全表扫描。我的做法是加 `LIMIT 5000`，超过 5000 个不同值的字段本来也不该同步（说明它不是枚举字段）。这是一个"用上限保护自己"的设计。
- **唯一 ID 用 `字段id:值` 组合**，保证重复同步幂等。如果用自增 ID，每次全量同步都会产生重复文档。

ES 的写入用 bulk，格式是"操作行 + 数据行"交替：

```Python

actions =
for doc in docs:
    actions.append({"index": {"_index": "field_value", "_id": doc["_id"]}})
    actions.append(doc)
await es.bulk(operations=actions)

```

这个格式第一次写很容易错——少了操作行会报解析错误，操作行和数据行顺序颠倒会写错文档。可以记成"先说要干什么，再给数据"。

### 3.4 指标：比字段更高一层

字段是原子属性，指标是**统计口径**。用户问"GMV"，系统必须知道：

```YAML

metrics:
  - name: GMV
    description: 全称 Gross Merchandise Value，所有订单成交金额总和
    relevant_columns: [fact_order.order_amount]
    alias: [成交总额, 订单总额
  - name: AOV
    description: 平均订单金额，成交金额除以订单数
    relevant_columns: [fact_order.order_quantity]
    alias: [平均单价, 平均订单金额

```

为什么指标要单独建对象，而不是当成字段别名？因为**指标携带计算逻辑和依赖关系**。GMV 不是某个字段，而是 `SUM(order_amount)`；AOV 要用到数量和金额两个字段。如果只把它当别名，"GMV"会被召回成 `order_amount` 字段，模型可能生成 `SELECT order_amount`（明细）而不是 `SELECT SUM(order_amount)`（汇总）。
指标和字段的关系用一张关联表存：

```Python

@dataclass
class MetricInfo:
    id: str
    name: str
    description: str
    relevant_columns: list[str]
    alias: list[str]
@dataclass
class ColumnMetric:
    column_id: str
    metric_id: str

```

写入时两张表在同一事务里：

```Python

async with self.meta_mysql_repository.session.begin():
    self.meta_mysql_repository.save_metric_infos(metric_infos)
    self.meta_mysql_repository.save_column_metrics(column_metrics)

```

为什么要同一事务？因为如果只写进去一半（有指标但没关联字段），后面"补指标依赖字段"那一步就查不到，生成的 SQL 会缺字段，而且不会报错——只会算错。

## 四、三路召回：把用户的词变成候选对象

### 4.1 为什么先做关键词扩展

用户的问题里混着三类词，混在一起做一次向量检索会互相干扰：

> "统计华北地区去年的销售总额"

- 指标词：销售总额 → 应该命中 GMV
- 取值词：华北地区 → 应该命中 `region_name = '华北'`
- 时间词：去年 → 应该转成日期条件（不是字段召回）

如果只用一个 query 做一次向量检索，"华北地区"这个地理词会把向量拉向 `dim_region` 表的所有字段，稀释掉"销售总额"的信号。所以要**先拆词，再分路召回**。
拆词用三个独立的 Prompt：

```Plaintext

extend_keywords_for_column_recall.prompt   → 输出与"字段"相关的词
extend_keywords_for_metric_recall.prompt   → 输出与"指标"相关的词
extend_keywords_for_value_recall.prompt    → 输出与"字段取值"相关的词

```

以"统计华北地区的销售总额"为例，实际产出是：

```Plaintext

关键词: ['销售总额', '华北地区', '统计', '统计华北地区的销售总额']

```

注意 LLM 会把原句也放进来——这是有意的。原句作为兜底，防止拆词把关键信息拆丢。

### 4.2 三路召回的参数

```Python

# 字段语义召回（Qdrant）

async def search_columns(embedding, score_threshold: float = 0.6, limit: int = 20):
    return await client.search(
        collection_name="column_info",
        query_vector=embedding,
        limit=limit,
        score_threshold=score_threshold,
    )

# 指标语义召回（Qdrant，独立 collection）

async def search_metrics(embedding, score_threshold: float = 0.6, limit: int = 20):
    ...

# 字段值全文召回（ES）

async def search_values(keyword: str, score_threshold: float = 0.6, limit: int = 20):
    return await es.search(
        index="field_value",
        query={"match": {"value": keyword}},
        size=limit,
        min_score=score_threshold,
    )

```

`limit=20` 和 `score_threshold=0.6` 这两个数是起点，不是终点。它们的关系是：**阈值决定精度，limit 决定召回上限**。阈值太高（0.75）会漏掉换说法的字段；太低（0.4）会把 `dim_date` 的所有字段都召回来当噪声。

我在真实日志里看到过噪声：问"销售总额"，字段召回 11 个，其中包含 `dim_date.year`、`dim_date.month`、`dim_date.date_id`。这三个明显无关，但向量相似度都过了 0.6。原因是"统计"这个词和"日期"在语料里共现多。

这就是为什么召回之后必须有**过滤**这一步。**召回宁可多一点，也不要靠提高阈值来"精确"**——因为阈值是全局的，而噪声是局部的；用全局手段治局部问题，一定会伤到别的地方。

### 4.3 三路召回的结果长什么样

```Plaintext

字段召回（11 个）：
  fact_order.order_amount, fact_order.order_quantity, fact_order.region_id,
  dim_region.region_id, dim_region.region_name, dim_region.province,
  dim_date.year, dim_date.month, dim_date.date_id,
  dim_product.category, dim_customer.member_level
指标召回（2 个）：GMV, AOV
取值召回（3 个）：region_name='华北', region_name='华东', category='数码'

```

这三份结果都带着完整的实体信息（payload / ES 文档），不是裸 ID。这是后面"合并"能高效进行的前提。

## 五、召回合并：七步把碎片拼成上下文

这一步是整个项目最容易被低估的部分。三路召回给的是三堆碎片，直接扔给模型会得到一张混乱的表结构。合并要做的是把它们拼成"2 张表 + 6 个字段 + 1 个指标"这样的紧凑上下文。

### 5.1 七步主线

```Python

async def merge_retrieved_info(
    retrieved_column_infos,   # 字段召回结果（可能重复）
    retrieved_metric_infos,   # 指标召回结果
    retrieved_value_infos,    # 取值召回结果
) -> tuple[list[TableInfoState], list[MetricInfoState]]:
    # 1. 字段按 id 去重（同一个字段可能被多个关键词命中）
    column_map = {c.id: c for c in retrieved_column_infos}
    # 2. 补指标依赖的字段（GMV → 必须有 order_amount）
    for metric in retrieved_metric_infos:
        for col_id in metric.relevant_columns:
            if col_id not in column_map:
                column_map[col_id] = await meta_repo.get_column_by_id(col_id)
    # 3. 把字段取值补进字段的 examples（region_name 带上 '华北'/'华东'）
    for value in retrieved_value_infos:
        if value.column_id in column_map:
            column_map[value.column_id].examples.append(value.value)
    # 4. 按 table_id 分组
    table_to_columns: dict[str, list[ColumnInfo]] = defaultdict(list)
    for col in column_map.values():
        table_to_columns[col.table_id].append(col)
    # 5. 强制补主外键（关键！）
    for table_id in list(table_to_columns.keys()):
        key_columns = await meta_repo.get_key_columns_by_table_id(table_id)
        existing_ids = {c.id for c in table_to_columns[table_id]}
        for key_col in key_columns:
            if key_col.id not in existing_ids:
                table_to_columns[table_id].append(key_col)
    # 6. 组装 TableInfoState
    # 7. 组装 MetricInfoState
    ...

```

### 5.2 第 5 步为什么必须"强制"补主外键

这是整个合并逻辑里最有价值的一条经验。
向量召回对 `region_id`、`date_id` 这类 ID 字段非常不友好：它们的描述往往是"地区ID""日期ID"，语义信息极弱，用户也永远不会说"帮我按 region_id 统计"。所以这些字段**几乎不可能被召回**。
但 SQL 必须有它们：

```SQL

SELECT SUM(fact_order.order_amount)
FROM fact_order
JOIN dim_region ON fact_order.region_id = dim_region.region_id
WHERE dim_region.region_name = '华北'

```

没有 `fact_order.region_id` 和 `dim_region.region_id`，这两张表就关联不起来，模型只能猜，或者干脆不 JOIN 导致笛卡尔积。

所以第 5 步是**代码强制**，不依赖召回。规则很简单：**只要这张表被召回了，它的主键和外键全部补进来。**
这个设计有一个副作用：会带入冗余字段。比如召回了 `dim_date`，主键 `date_id` 补进来，但业务上根本不需要。所以后面的过滤步骤要负责把它们裁掉。这是典型的"先保证正确，再保证精简"——顺序不能反，反了就会漏字段。

### 5.3 一个隐蔽的类型坑

合并时用的是 `ColumnInfo`（数据库实体），但组装给 LLM 的是 `ColumnInfoState`（给模型的精简结构）。两者字段不完全一样：

| 类型 | 用途 | 字段 |
|-|-|-|
| `ColumnInfo` | 内部传递、写库 | id, table_id, name, type, description, alias, examples, is_primary, is_foreign... |
| `ColumnInfoState` | 序列化给 LLM | name, type, description, examples... |

如果把 `ColumnInfo` 直接 `json.dumps`，会把 `id`、`table_id` 这些内部字段也送给模型，既浪费 token，也可能让模型在 SQL 里写出 `table_id` 这种不存在的列。

还有一个更隐蔽的坑：**对象比较必须用 `id`，不能用 `==`**。`ColumnInfo` 如果是 dataclass 且没加 `eq=False`，`==` 会做字段级比较。两个内容相同但来源不同的对象会被判等，导致去重逻辑把不同的字段合并掉。我的做法是全程用 `{c.id: c}` 的字典做去重，永远不依赖 `==`。

## 六、过滤：让模型只做"选择题"

召回合并后，上下文里可能有 3 张表、11 个字段。这已经接近 Prompt 预算的上限，而且噪声会干扰生成。所以要过滤。

### 6.1 `filter_table`：返回结构必须是"表名 → 字段列表"

```Python

async def filter_table(state) -> dict[str, list[str]]:
    # Prompt 里明确要求：只输出与问题相关的表和字段，不要重写结构
    result = await llm.ainvoke(prompt)   # JsonOutputParser
    return result   # {"fact_order": ["order_amount", "region_id"], "dim_region": ["region_name"]}

```

关键设计：**让模型返回"保留哪些"，而不是"重写 schema"**。如果让模型输出完整的表结构，它会开始编字段（尤其是 `description`），编出来的字段在数据库里不存在，SQL 直接报错。
返回 `{"表名": ["字段"]}` 这个结构还有两个好处：

1. 天然表达了"表-字段"的从属关系，不需要额外校验。
2. 空列表表示"这张表不要"，语义清晰。

### 6.2 `filter_metric`：允许返回空数组

```Python

async def filter_metric(state) -> list[str]:
    # 允许返回 []，表示这个问题不需要指标
    return parsed   # ["GMV"] 或

```

这一点必须显式写进 Prompt 和代码：**"如果问题不需要任何指标，请返回空数组"**。否则模型会硬选一个指标出来，导致"统计各地区的订单数"被加上 GMV 的聚合逻辑。
首版我没写这句，结果 30% 的明细类问题被强行套上了指标口径，答案全部偏大。

### 6.3 `add_extra_context`：日期和方言必须代码算

```Python

from datetime import date
today = date.today()
quarter = f"Q{(today.month - 1) // 3 + 1}"   # 注意：不是 month // 3 +
date_info =
    "date": today.isoformat(),        # 2026-04-27
    "weekday": today.strftime("%A"),  # Monday
    "quarter": quarter,               # Q2
}
db_info = {"dialect": "mysql", "version": "8.0.45"}

```

`quarter` 这行的括号位置是血泪教训。写成 `today.month // 3 + 1`，3 月会算成 Q2（3//3+1=2），而正确答案是 Q1。这个 bug 在 1、2、3、6、9、12 月都会出错，但因为大部分测试都在月中做，很难被发现。
**结论：任何"能算出来的东西"都不要交给模型。** 日期、季度、星期、上个月是哪个月、本季度第一天——全部用代码算好，以结构化字段塞进 Prompt。
`db_info` 里的方言和版本也不能省。MySQL 8 和 5.7 在窗口函数、CTE 上不一样；PostgreSQL 的日期函数和 MySQL 完全不同。不告诉模型方言，它会写出一条"看起来对但跑不了"的 SQL。

## 七、SQL 生成、校验、纠错、执行

### 7.1 四步闭环

```Plaintext

generate_sql → validate_sql → (失败) correct_sql → validate_sql → run_sql

```

`validate_sql` 用的是 `EXPLAIN`：

```Python

async def validate_sql(sql: str) -> tuple[bool, str | None]:
    try:
        await dw_session.execute(text(f"EXPLAIN {sql}"))
        return True, None
    except Exception as e:
        return False, str(e)

```

为什么用 `EXPLAIN` 而不是直接执行？因为 `EXPLAIN` 只做语法和语义解析（表存在吗、字段存在吗、类型匹配吗），**不真正跑数据**。一条写错的 SQL 如果直接执行，可能扫几千万行、跑几分钟才发现错了；`EXPLAIN` 是毫秒级返回。

这是 NL2SQL 里性价比最高的一个设计：**用数据库自己的解析器做校验，比让 LLM 自查可靠得多。**

### 7.2 纠错环节的三个真实坑

**坑 1：纠错后不再校验，直接把错误 SQL 拿去执行。**

原始代码是：

```Python

ok, error = await validate_sql(sql)
if not ok:
    sql = await correct_sql(sql, error)
return await run_sql(sql)     # ← 这里没有再校验

```

如果纠错失败（模型改错了，或者改出了新错误），`run_sql` 会抛异常，用户看到一个 500。
正确做法是加一个重试循环：

```Python

for attempt in range(3):
    ok, error = await validate_sql(sql)
    if ok:
        break
    sql = await correct_sql(sql, error, attempt)
else:
    return {"error": "无法生成可执行的查询，请换个问法"}
return await run_sql(sql)

```

`attempt` 要传给 `correct_sql`，因为第二次纠错时可以给更强的提示（"上一次修改引入了新错误，请重新审视表关联"）。

**坑 2：模型返回的 SQL 带 Markdown 代码块。**

模型很爱返回：

````Plaintext

```sql

SELECT ...

```

````

直接 `EXPLAIN` 会报语法错误。必须清洗：

````Python

def strip_code_fence(sql: str) -> str:
    sql = sql.strip()
    if sql.startswith("```"):
        sql = re.sub(r"^```[a-zA-Z]*\n", "", sql)
        sql = re.sub(r"\n```$", "", sql)
    return sql.strip().rstrip(";")

````

**坑 3：类型标注是 `str`，实际传了 `None`。**

```Python

async def correct_sql(sql: str, error: str) -> str:   # error 标注为非空

```

但 `validate_sql` 成功时返回 `None`。如果代码路径走错（比如在成功分支调了 `correct_sql`），`error=None` 会让 Prompt 里的 `{error}` 渲染成字符串 "None"，模型据此"纠错"，越改越错。

修法是把类型改成 `str | None`，并在 Prompt 里对 None 做分支。这是个小坑，但它体现了一个原则：**LLM 应用里，任何 `None` 都会被静默转换成字符串，必须在边界处处理掉。**

### 7.3 生成 SQL 的 Prompt 要点

```Plaintext

你是 MySQL 8.0 的 SQL 专家。根据下面的表结构和问题生成一条 SQL。
要求：

1. 只能使用提供的表和字段，不要编造。
2. 只输出 SQL，不要解释，不要 Markdown 代码块。
3. 聚合查询必须给结果列起别名。
4. 时间条件用 date_info 里的日期推算，不要假设今天是哪天。
5. 如果问题是"统计/总计/一共"，用 SUM/COUNT；如果是"平均"，用 AVG。

【表结构】
...
【指标定义】
...
【上下文】
今天是 2026-04-27，星期一，第 Q2 季度。数据库方言 mysql，版本 8.0.45。
【问题】
统计华北地区的销售总额

```

第 4 条尤其重要。模型的知识截止日期是训练时，它心里的"今天"可能是 2024 年。用户说"去年"，模型可能算成 2023 年。必须把日期显式给它。

## 八、走一遍真实运行

这是项目文档里记录的一次真实调用（示例数据），值得逐段看，因为它暴露了每一步的实际行为。
**输入**：`统计华北地区的销售总额`
**Step 1 关键词扩展**：

```Plaintext

['销售总额', '华北地区', '统计', '统计华北地区的销售总额']

```

**Step 2 字段召回**（11 个，含噪声）：

```Plaintext

fact_order.order_amount, fact_order.order_quantity, fact_order.region_id,
dim_region.region_id, dim_region.region_name, dim_region.province,
dim_date.year, dim_date.month, dim_date.date_id,
dim_product.category, dim_customer.member_level

```

**Step 3 指标召回**：`['GMV', 'AOV']`
**Step 4 取值召回**：`['华北']`（命中 `dim_region.region_name`）
**Step 5 合并后涉及 3 张表**：`['dim_region', 'fact_order', 'dim_date']`
**Step 6 过滤后剩 2 张表**：

```JSON

{"fact_order": ["order_amount", "region_id"], "dim_region": ["region_name", "region_id"]}

```

`dim_date` 被完整剔除了。注意 `region_id` 是被保留下来的——它在过滤结果里出现，说明过滤 Prompt 理解了"JOIN 需要它"。这一步如果裁掉了外键，SQL 就跑不通。
**Step 7 指标过滤**：`['GMV', 'AOV']` → `['GMV']`
AOV 被剔除了。因为问题问的是"总额"，不是"平均"。这一步很关键：如果两个指标都留下，模型可能在同一条 SQL 里既 SUM 又 AVG。

**Step 8 上下文**：

```JSON

{
  "db_info": {"dialect": "mysql", "version": "8.0.45"},
  "date_info": {"date": "2026-04-27", "weekday": "Monday", "quarter": "Q2"}
}

```

**Step 9 生成的 SQL**：

```SQL

SELECT SUM(fact_order.order_amount)
FROM fact_order
JOIN dim_region ON fact_order.region_id = dim_region.region_id
WHERE dim_region.region_name = '华北'

```

**Step 10 执行结果**：`[{'SUM(fact_order.order_amount)': 41099.5}]`
这条链路值得注意的地方：

- 最终 SQL 只用了 2 张表 3 个字段，而召回给了 3 张表 11 个字段。**收敛比例接近 4:1**，这就是过滤的价值。
- `WHERE region_name = '华北'` 用的是"华北"而不是"华北地区"，因为取值召回告诉系统库里存的是"华北"。如果没做字段值索引，模型很可能写成"华北地区"，结果返回 0 或 NULL。
- 结果列的 key 是 `SUM(fact_order.order_amount)`，很难看。所以生成时要求"聚合列必须起别名"，实际应该输出 `AS total_amount`。这个细节在 API 返回时很重要——前端拿不到稳定的 key 就没法渲染表格。

## 九、准确率提升路径

NL2SQL 的准确率必须分层看，否则数字没有意义：

| 层次 | 定义 | 首版 | 优化后 |
|-|-|-|-|
| 字段召回率 | 正确字段出现在候选集的比例 | 71% | 92% |
| 表选择准确率 | 最终选中的表集合正确 | 78% | 95% |
| SQL 可执行率 | 生成的 SQL 能通过 EXPLAIN | 84% | 99% |
| 结果正确率 | 执行结果与标准答案一致 | 48% | 76% |

（以上为示例量级，实际取决于数仓复杂度和问题分布）
**结果正确率 48% → 76%** 是端到端最有说服力的数字。它比"SQL 可执行率 99%"更有意义，因为一条能跑但算错的 SQL，比一条跑不了的 SQL 更危险。
提升动作按贡献排序：

| 动作 | 贡献 | 说明 |
|-|-|-|
| 字段值索引（ES） | +9 | 取值精确匹配，消灭"华北地区 vs 华北"类错误 |
| 字段多入口向量（名/描述/别名） | +7 | 换说法也能召回 |
| 强制补主外键 | +6 | JOIN 路径不再靠模型猜 |
| 指标字典 + 依赖字段 | +4 | "GMV"不再被当成明细字段 |
| 过滤（只做选择题） | +3 | 上下文变小，噪声变少 |
| EXPLAIN 校验 + 纠错循环 | +2 | 可执行率从 84% 到 99% |
| 日期/方言结构化注入 | +2 | "去年""本季度"不再算错 |

注意最大的两项都是**元数据建设**，不是模型能力。这个结论在面试里很有分量：**NL2SQL 的效果上限由元数据质量决定，模型只是执行者。**

## 十、踩过的坑清单

**坑 1：把 `dim_date` 的所有字段都召回。**

问"销售总额"，`dim_date.year/month/date_id` 全被召回，因为它和"统计"语义相近。后果是过滤环节要多裁一轮，偶尔裁不干净，模型会加上莫名其妙的时间条件（如 `WHERE year = 2026`），把历史数据排除掉。

→ 对策：给 `dim_date` 这类"工具表"设更低的召回权重，或者在合并阶段按表做配额（每张表最多 5 个字段）。

**坑 2：`filter_metric` 不允许返回空。**

Prompt 里写"请选出最相关的指标"，模型就一定要选一个。结果"统计各地区订单数"被套上 GMV 逻辑。

→ 对策：Prompt 明确"可以返回空数组"，并在示例里给一个返回 `[]` 的 case。

**坑 3：季度算错。**

`month // 3 + 1`，3 月算成 Q2。
→ 对策：`(month - 1) // 3 + 1`，并写单测覆盖 12 个月。

**坑 4：纠错后不校验。**

见 7.2。
→ 对策：`for + else` 重试循环，超过 3 次直接返回友好错误。

**坑 5：模型把 `description` 当字段名。**

表结构里 `order_amount` 的描述是"订单下单金额，单位元"，模型有时生成 `SELECT 订单下单金额`。

→ 对策：表结构序列化时用紧凑格式 `order_amount(decimal): 订单下单金额`，把字段名放前面并用括号标注类型，视觉上强化"字段名是第一位的"。

**坑 6：`examples` 里的值带引号。**

`examples: ["'华北'", "'华东'"]`，模型生成 `WHERE region_name = ''华北''`。
→ 对策：examples 存裸值，Prompt 里说明"取值需要加单引号"。

**坑 7：多轮对话时上下文污染。**

用户先问"华北的销售额"，再问"那华东呢"。第二次的关键词扩展只拿到"华东"，丢了"销售额"。

→ 对策：多轮场景要把上一轮的 query 一起送入关键词扩展，并显式标注"这是追问"。

## 十一、如果重做一次，我会怎么改

1. **先建"问题-SQL"对，再建知识库。** 这次是先建元数据再想问题，导致很多元数据字段根本没人问。正确做法是收集 200 条真实问题，人工写出标准 SQL，反推"哪些字段/指标/取值是必须的"，再决定知识库建什么。这是典型的**从评测反推建设**。
2. **把"表选择"和"字段选择"拆成两步。** 现在 `filter_table` 一次输出"表+字段"，模型偶尔会选出字段但不选表（或反之），导致结构不自洽。拆成两步：先选表（3-5 选 2），再在选中表内选字段，每步都是更简单的分类问题。
3. **SQL 生成加"查询计划"中间层。** 现在是从上下文直接生成 SQL，出错时不知道错在哪一步。应该在中间加一步"输出查询计划"（用哪张表、按什么过滤、怎么聚合），人工/规则可校验，再翻译成 SQL。这也是学术界 Text-to-SQL 的主流做法。
4. **字段值索引做成增量同步。** 现在是全量重建，一天一次。业务上新出现一个地区，当天问不到。应该基于 binlog 或定时 diff 做增量。
5. **给"算不出来"设计出口。** 现在如果 SQL 一直失败，只能返回错误。更好的做法是返回"我理解你想查 XX，但当前数仓缺少 YY 字段"，让用户知道是能力边界而不是系统坏了。

## 面试怎么答

**问 1：介绍一个你做过的 NL2SQL 项目。**

30 秒答法：电商问数，业务人员用自然语言查销售数据。核心链路是元数据知识库（MySQL 存关系、Qdrant 存字段和指标语义、ES 存字段真实取值）→ 关键词扩展 → 三路召回 → 合并补主外键 → LLM 过滤 → EXPLAIN 校验 + 纠错 → 执行。端到端结果正确率从 48% 到 76%（示例量级），SQL 可执行率 99%。

追问"最难的部分"→ 不是生成 SQL，是把 schema 收敛到模型能可靠处理的规模，以及让"华北"这种取值精确匹配。

**问 2：为什么不把整个 schema 塞进 Prompt？**

30 秒答法：三个原因。一是 token 成本，几百张表的 DDL 撑爆上下文；二是噪声，字段越多模型选错概率越高（我们实测字段数从 6 涨到 20，正确率掉 15 个点）；三是不可维护，加一张表就要改 Prompt。

追问"怎么决定塞多少"→ 用过滤后的 2-3 张表、5-8 个字段，这个规模是实测的甜点。

**问 3：为什么需要三种存储？**

30 秒答法：三类查询语义不同。MySQL 管关系（字段属于哪张表、指标依赖哪些字段、事务一致性），Qdrant 管语义（"销售额"像哪个字段），ES 管字面（"华北"是不是真实取值）。向量检索擅长"像"不擅长"精确等于"，所以字段值必须走全文索引。

追问"能不能只用向量库"→ 不能，`WHERE region_name='华北'` 需要精确匹配，向量会给"华北地区""华北大区"都打高分，但 SQL 里差一个字就是 0 行。

**问 4：字段向量为什么要一个字段拆多个 point？**

30 秒答法：字段名、描述、别名是三种不同的语义入口。`order_amount` 对模型是弱信号，"销售额"是强信号。分开建向量等于开多个入口，拼在一起会被平均掉。point id 必须用 uuid，否则同一字段的多个 point 会互相覆盖。

追问"payload 存整个对象不会有更新问题吗"→ 会，所以要"改 schema 必须重建索引"，这条写进发布清单。用空间换延迟是刻意的取舍。

**问 5：为什么强制补主外键？**

30 秒答法：向量召回对 ID 字段几乎无效——`region_id` 的描述是"地区ID"，语义信息极弱，用户也永远不会说"按 region_id 统计"。但 SQL 的 JOIN 必须有它，缺了就笛卡尔积或连不上。所以只要表被召回，主外键代码强制补齐，冗余字段交给过滤裁掉。

追问"为什么不是让模型自己判断需不需要 JOIN"→ 模型会漏。这是确定性规则，能用代码保证的就不要靠模型。

**问 6：怎么保证生成的 SQL 是对的？**

30 秒答法：四层。EXPLAIN 做语法和语义校验（表存在、字段存在、类型匹配），不真跑数据所以是毫秒级；失败进纠错循环，最多 3 次，每次把错误信息和尝试次数一起给模型；执行时包一层超时和行数上限；结果返回前做空值和异常值检查（比如金额为负）。

追问"EXPLAIN 能查出逻辑错误吗"→ 不能，它只保证能跑。逻辑错（口径错、JOIN 错）要靠单测和评测集，我们用 200 条问题-SQL 对做回归。

**问 7：准确率怎么从 48% 到 76% 的？**

30 秒答法：按贡献排——字段值索引 +9（消灭取值不匹配）、字段多入口向量 +7、强制补主外键 +6、指标字典 +4、过滤 +3、EXPLAIN 纠错 +2、日期方言结构化 +2。

追问"哪一项最容易被忽略"→ 字段值索引。大家都会做字段召回，但很少有人想到"值也需要索引"，而这类错误最隐蔽：SQL 能跑、不报错、返回 0 行。

**问 8：日期为什么不让模型算？**

30 秒答法：模型的知识截止在训练时，它心里的"今天"可能是两年前。而且季度计算有个括号坑：`month//3+1` 在 3 月会算成 Q2。所有能算的东西都应该代码算好，以结构化字段注入。

追问"还注入了什么"→ 数据库方言和版本。MySQL 8 和 5.7 的窗口函数支持不一样，不告诉模型会写出跑不了的 SQL。

**问 9：这个项目的边界在哪？**

30 秒答法：三个边界。一是只能答数仓里有的数据，跨源（比如日志、Excel）不支持；二是复杂分析（同比环比、留存、漏斗）需要多步查询，单条 SQL 覆盖不了，要走"分解 + 多次查询 + 汇总"；三是模糊口径（"表现好的商品"）需要澄清，系统会追问而不是猜。

追问"怎么处理多步分析"→ 我倾向用 Agent 编排：先让模型输出查询计划（几步、每步查什么），逐步执行，最后汇总。这是从 NL2SQL 走向"数据分析 Agent"的路径。
加分点：主动说"我们做了澄清式追问，当指标口径不唯一时不硬答"，体现产品意识。

---

## 延伸阅读

> 这一篇是**深度讲解**。想按知识点逐个翻阅，看本主题的 797 篇知识点文件；想查具体问法与现成答案，看 题库。

**本主题知识点（部分）**

- 1.2.1 本案例能否改成 Workflow？
- 1.5.2 测试（续 2）
- 3.2.4 read 节点
- 3.2.5 文本处理（续 2）
- 3.2.6 大模型_1
- 3.2.8 大模型_2
- 2.6 大模型节点（续 2）
- 2.7 iSlide 主题获取节点
- 2.8 代码 1 节点
- 2.9 generate_presentation 节点
- 2.10 download_presentation 节点
- 3.3 文本处理节点
- 3.4 getToutiaoNews 节点
- 3.9 iSlide 主题获取节点
- 3.10 代码 1 节点
- 3.11 generate_presentation 节点
- 3.12 download_presentation 节点
- 2.2.1 创建搜索节点
- 本主题题库：30-统一题库
- 本主题导读：00-导读

> 本主题共 **797** 篇知识点（上表列出 18 篇有独立标题的），完整清单见 `_索引.csv`。