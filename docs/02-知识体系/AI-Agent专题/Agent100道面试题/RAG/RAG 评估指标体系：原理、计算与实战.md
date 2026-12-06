# RAG 评估指标体系：原理、计算与实战

难度：高级 标签：RAG、评估指标、Retrieval、Generation、RAGAS

## 简短回答

RAG 系统的评估需要从检索质量和生成质量两个维度同时度量。检索侧使用 Precision@K、Recall@K、MRR、MAP、NDCG 等经典信息检索指标衡量"找得准不准"；生成侧使用 Faithfulness（忠实度）和 Answer Relevancy（答案相关性）衡量"答得好不好"。RAGAS 框架将这些指标整合为一条自动化评估流水线，可在离线和 CI/CD 场景中持续监控 RAG 系统的端到端质量。

## 详细解析

### 一、RAG 评估的整体框架

一个完整的 RAG 系统可以拆解为两个阶段，评估也相应分为两个维度：
![这张图展示了RAG系统的核心工作流程与对应评估维度，完整呈现了从用户查询到生成答案的全链路逻辑。用户的Query输入至Retriever模块，Retriever会输出对应的Contexts，该阶段会开展检索质量评估，对应指标为Precision、Recall、MRR、NDCG。Contexts会输入至Generator模块，最终由Generator生成Answer；Generator阶段则开展生成质量评估，对应指标为Faithfulness、Relevancy，清晰对应了文档中提及的RAG系统两个阶段的评估维度划分。](images/VB3kbu0P2obysCxEcLTckd46nFf.webp)
*RAG 评估按流水线拆两半：Retriever 侧量找得准不准，Generator 侧量答得好不好，检索质量是生成质量的上界。
<sheet sheet-id="IaRKzv" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>
**关键认知：**检索质量是生成质量的上界——如果检索阶段丢失了关键信息，生成阶段不可能凭空补回来。因此实践中应先优化检索，再调优生成。

### 二、检索质量指标

#### 2.1 Precision@K 与 Recall@K

Precision@K（精确率@K）

- 定义：在检索返回的前 K 个文档中，相关文档所占的比例。
- 公式：

![图片展示了Precision@K的计算公式，即Precision@K = |前K个文档∩相关文档| / K。公式中，分子是前K个文档与相关文档的交集数量，分母是K，表示在检索质量指标中，Precision@K用于衡量在前K个检索结果中，相关文档所占的比例，是评估检索系统性能的重要指标。](images/DOg7b0Nszo5xSGxodrvcgvxcnAf.webp)
Recall@K（召回率@K）

- 定义：在所有相关文档中，被检索返回的前 K 个文档覆盖了多少比例。
- 公式：

![这张图片展示了RAG评估指标中Recall@K的计算公式，该公式出现在检索质量指标Precision@K与Recall@K的相关内容里，用于评估检索的查全率。公式的分子部分为前K个返回结果中文档与相关文档的交集，分母为数据集中全部的相关文档总数，结合上下文的手算示例，可依托该公式完成Recall@K的数值计算。](images/LO7gbzCvToE216xhiXocU2HnnGe.webp)
手算示例：
假设对于一个 query，共有 4 篇相关文档（ground truth），检索器返回了 Top-5 结果：

<sheet sheet-id="GuzvOM" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

```Plain Text

Precision@5 = 3 / 5 = 0.6
Recall@5    = 3 / 4 = 0.75

```

Python 验证代码：

```Python

def precision_at_k(retrieved: list[bool], k: int) -> float:
    """retrieved: 按排名顺序的相关性列表，True 表示相关"""
    return sum(retrieved[:k]) / k
def recall_at_k(retrieved: list[bool], k: int, total_relevant: int) -> float:
    return sum(retrieved[:k]) / total_relevant

# 示例数据

retrieved = [True, False, True, True, False]
total_relevant = 4
print(f"Precision@5 = {precision_at_k(retrieved, 5)}")   # 0.6
print(f"Recall@5    = {recall_at_k(retrieved, 5, total_relevant)}")  # 0.75

```

#### 2.2 Context Precision 与 Context Recall

这两个指标是 RAGAS 框架对传统 Precision/Recall 的 RAG 场景适配版本，核心区别在于用 LLM 判断相关性而非人工标注。
Context Precision

- 定义：检索到的上下文中，每个相关上下文的排名加权精确率。排名越靠前的位置出现相关上下文，得分越高。

  - 公式：
![图片展示了Context Precision的计算公式。公式为：Context Precision = Σ（k=1到K）（Precision@k × 1\[d_k 相关\]）/ |相关上下文| 。其中，Precision@k表示第k个检索上下文的相关性，1\[d_k 相关\]是指示函数，当第k个文档相关时为1，否则为0。该公式用于计算检索上下文的相关性，是检索质量指标Context Precision的计算公式，与上下文对Context Precision的定义和计算进行说明的内容相关。](images/I4yQbafSmoabaaxz07Jcyrnqn8g.png)
其中 1[dk 相关] 是指示函数，当第 k 个文档相关时为 1，否则为 0。
Context Recall

- 定义：ground truth 答案中的每个关键陈述（claim）是否都能在检索到的上下文中找到支撑。
- 公式：

![图片展示了Context Recall的计算公式，即Context Recall等于被上下文支撑的claims数量除以ground truth中的全部claims数量。上下文指出Context Recall定义为ground truth答案中的每个关键陈述是否都能在检索到的上下文中找到支撑，此公式是对该定义的数学表达，是评估检索质量指标Context Recall的计算方法。](images/LqA0bKkWoozM1PxdLDXcCTu9n5g.webp)
手算示例：
假设检索返回 4 个上下文，相关性判断为 `[1, 0, 1, 0]`（1=相关，0=不相关）：

```SQL

Precision@1 = 1/1 = 1.0    → d₁ 相关，计入：1.0 × 1 = 1.0
Precision@2 = 1/2 = 0.5    → d₂ 不相关，计入：0.5 × 0 = 0
Precision@3 = 2/3 ≈ 0.667  → d₃ 相关，计入：0.667 × 1 = 0.667
Precision@4 = 2/4 = 0.5    → d₄ 不相关，计入：0.5 × 0 = 0
Context Precision = (1.0 + 0 + 0.667 + 0) / 2 = 0.833

```

假设 ground truth 包含 5 个关键陈述，其中 4 个能在检索上下文中找到支撑：

```Plain Text

Context Recall = 4 / 5 = 0.8

```

Python 验证代码：

```Python

def context_precision(relevance: list[int]) -> float:
    """relevance: 按排名顺序的相关性列表，1=相关，0=不相关"""
    num_relevant = sum(relevance)
    if num_relevant == 0:
        return 0.0
    score = 0.0
    cumulative_relevant = 0
    for k, rel in enumerate(relevance, 1):
        cumulative_relevant += rel
        precision_at_k = cumulative_relevant / k
        score += precision_at_k * rel
    return score / num_relevant
def context_recall(claims_supported: int, total_claims: int) -> float:
    return claims_supported / total_claims

# 示例数据

relevance = [1, 0, 1, 0]
print(f"Context Precision = {context_precision(relevance):.3f}")  # 0.833
print(f"Context Recall    = {context_recall(4, 5)}")  # 0.8

```

#### 2.3 MRR（Mean Reciprocal Rank）

- 定义：对于一组 query，每个 query 取第一个相关文档的排名倒数，再求平均。反映"用户最快多久能找到想要的结果"。
- 公式：

![图片展示了MRR（Mean Reciprocal Rank）的计算公式。公式为MRR等于Q的绝对值分之一，再乘以从1到Q的求和，求和项为1除以ranki。其中，ranki是第i个query的第一个相关文档的排名位置，Q是query的数量。该公式与文档中对MRR的计算原理介绍相呼应，直观呈现了MRR的计算方法。](images/K4kIbzP4voUdytxVwMpczlfxnWG.webp)
其中 ranki 是第 i 个 query 的第一个相关文档的排名位置。

**手算示例：**

3 个 query 的检索结果（✅ 表示第一个相关文档）：
<sheet sheet-id="35Ri33" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

```Plain Text

MRR = (0.500 + 1.000 + 0.250) / 3 = 0.583

```

Python 验证代码：

```Python

def reciprocal_rank(retrieved: list[bool]) -> float:
    """返回第一个相关文档的排名倒数"""
    for i, is_relevant in enumerate(retrieved, 1):
        if is_relevant:
            return 1.0 / i
    return 0.0
def mrr(queries: list[list[bool]]) -> float:
    return sum(reciprocal_rank(q) for q in queries) / len(queries)

# 示例数据

queries =
    [False, True, False, False, False],   # Q1: 第一个相关在位置 2
    [True, False, False, False, False],    # Q2: 第一个相关在位置
    [False, False, False, True, False],    # Q3: 第一个相关在位置 4
]
print(f"MRR = {mrr(queries):.3f}")  # 0.583

```

#### 2.4 MAP（Mean Average Precision）

- 定义：对每个 query 计算 Average Precision（AP），再对所有 query 取平均。AP 考虑了每个相关文档出现位置的精确率，比 Precision@K 更全面地衡量排序质量。
- 公式：

![这张图展示了RAG评估指标中MAP（Mean Average Precision）的相关核心公式。上方的公式是平均精度AP的计算公式，它表示将所有检索结果中，每个排名k处的精确率Precision@k乘以该排名结果的相关性指示项（当结果相关时取值为1，不相关时为0），再对所有检索结果求和后，除以相关文档的总数。下方的是MAP的计算公式，它表示将每个查询的AP值求和后，除以查询的总数量，该公式用于综合衡量多个查询下检索任务的整体性能。](images/CA0AbTfCUoPNzexFEoDcqD3pn36.webp)
**手算示例：**

Query 的检索结果（Top-6），共 3 个相关文档：
<sheet sheet-id="1bdvC1" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

```Plain Text

AP = (1.000 + 0.667 + 0.500) / 3 = 0.722

```

如果有 2 个 query，AP 分别为 0.722 和 0.500：

```Plain Text

MAP = (0.722 + 0.500) / 2 = 0.611

```

Python 验证代码：

```Python

def average_precision(retrieved: list[bool]) -> float:
    num_relevant = sum(retrieved)
    if num_relevant == 0:
        return 0.0
    score = 0.0
    cumulative_relevant = 0
    for k, is_relevant in enumerate(retrieved, 1):
        if is_relevant:
            cumulative_relevant +=
            score += cumulative_relevant / k
    return score / num_relevant
def mean_average_precision(queries: list[list[bool]]) -> float:
    return sum(average_precision(q) for q in queries) / len(queries)

# 示例数据

q1 = [True, False, True, False, False, True]   # AP = 0.722
q2 = [False, True, False, True, False, False]   # AP = 0.500
print(f"AP(Q1) = {average_precision(q1):.3f}")  # 0.722
print(f"AP(Q2) = {average_precision(q2):.3f}")  # 0.500
print(f"MAP    = {mean_average_precision([q1, q2]):.3f}")  # 0.611

```

#### 2.5 NDCG（Normalized Discounted Cumulative Gain）

- 定义：在二元相关性（相关/不相关）之上，NDCG 支持多级相关性评分（如 0/1/2/3），并通过对数折扣惩罚排名靠后的结果。它衡量的是"排序结果与理想排序的接近程度"。
- 公式：

![图片展示了NDCG（Normalized Discounted Cumulative Gain）的计算公式。公式为DCG@K = ∑（从k=1到K）[2^rel_k - 1\] / log₂(k + 1)，其中rel_k为第k个检索结果的相关性评分。NDCG@K = DCG@K / IDCG@K，IDCG是将所有文档按相关性降序排列后的理想DCG值。该公式用于评估检索质量，是RAG评估指标体系中检索质量指标的一部分，与上下文对NDCG的介绍紧密相关。](images/VbYYbL2T9okF2ixkoQmcAm2AnJ1.png)
其中 IDCG 是将所有文档按相关性降序排列后的理想 DCG 值。
手算示例：
检索返回 Top-5，相关性评分（0\~3）：
<sheet sheet-id="eMBWLd" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

```Plain Text

DCG@5 = 7.000 + 0.000 + 1.500 + 0.431 + 1.161 = 10.092

```

理想排序（降序）：`[3, 2, 2, 1, 0]`
<sheet sheet-id="hR3ijY" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

```Plain Text

IDCG@5 = 7.000 + 1.893 + 1.500 + 0.431 + 0.000 = 10.824
NDCG@5 = 10.092 / 10.824 = 0.932

```

Python 验证代码：

```Python

import math
def dcg_at_k(relevances: list[int], k: int) -> float:
    return sum(
        (2 ** rel - 1) / math.log2(i + 2)  # i+2 因为 enumerate 从 0 开始
        for i, rel in enumerate(relevances[:k])
    )
def ndcg_at_k(relevances: list[int], k: int) -> float:
    dcg = dcg_at_k(relevances, k)
    ideal = sorted(relevances, reverse=True)
    idcg = dcg_at_k(ideal, k)
    return dcg / idcg if idcg > 0 else 0.0

# 示例数据

relevances = [3, 0, 2, 1, 2]
print(f"DCG@5  = {dcg_at_k(relevances, 5):.3f}")   # 10.092
print(f"NDCG@5 = {ndcg_at_k(relevances, 5):.3f}")  # 0.932

```

#### 检索指标诊断价值对比表

<sheet sheet-id="dkF0AQ" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

#### 适用场景速查表

<sheet sheet-id="7LenUW" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

### 三、生成质量指标

#### 3.1 Faithfulness（忠实度）

- 定义：生成的答案中，有多少比例的陈述（claim）可以从检索到的上下文中找到依据。衡量"幻觉"程度。
- 公式：

![图片展示了生成质量指标中Faithfulness（忠实度）的计算公式。公式为Faithfulness等于被上下文支撑的claims数量除以答案中全部claims数量。该公式是评估生成答案忠实度的数学表达，上下文提到评估流程中Step 3是计算被支撑的claims占总claims的比例，此公式即用于此计算，是Faithfulness评估的核心数学依据。](images/XpbHbIl9xoxJF2xaSiuciRr5nzc.webp)
评估流程（LLM-as-Judge）：
Step 1: 用 LLM 将生成答案拆解为独立的事实性陈述（claims）
Step 2: 逐条判断每个 claim 是否能在检索上下文中找到支撑
Step 3: 计算被支撑的 claims 占总 claims 的比例
手算示例：

```Plain Text

检索上下文：
"Python 是 Guido van Rossum 在 1991 年发布的编程语言。
 Python 3.0 于 2008 年发布。"
生成答案：
"Python 由 Guido van Rossum 创建，于 1991 年首次发布，
 是目前最流行的编程语言之一。"
Claim 拆解：

1. "Python 由 Guido van Rossum 创建"     → ✅ 上下文支撑
2. "Python 于 1991 年首次发布"            → ✅ 上下文支撑
3. "Python 是目前最流行的编程语言之一"    → ❌ 上下文无此信息

Faithfulness = 2 / 3 = 0.667

```

Python 验证代码：

```Python

def faithfulness(claims_supported: int, total_claims: int) -> float:
    """手动计算忠实度（实际场景中 claim 拆解和判断由 LLM 完成）"""
    if total_claims == 0:
        return 1.0  # 无 claim 视为完全忠实
    return claims_supported / total_claims
print(f"Faithfulness = {faithfulness(2, 3):.3f}")  # 0.667

```

#### 3.2 Answer Relevancy（答案相关性）

- 定义：生成的答案与原始问题的语义相关程度。通过反向生成问题来衡量——如果从答案中能还原出与原始问题语义一致的问题，说明答案是切题的。
- 公式：

![图片展示了Answer Relevancy（答案相关性）的计算公式。公式为：Answer Relevancy = 1/N ∑(i=1到N) cos(eqi, eqorig)，其中N是答案中问题的数量，cos表示余弦相似度，eqi是从答案反向生成的第i个问题的embedding向量，eqorig是原始问题的embedding向量。该公式用于衡量生成的答案与原始问题的语义相关程度，是评估生成质量指标中答案相关性的重要计算方法。](images/EjXYbtpgroGB6RxxdthcX9vZnqg.webp)
其中 qi 是从答案反向生成的第 i 个问题，$q_{\text{orig}}$ 是原始问题，$\mathbf{e}$ 表示 embedding 向量。
评估流程：

```Plain Text

Step 1: 用 LLM 基于生成答案反向生成 N 个问题
Step 2: 将反向生成的问题和原始问题分别做 embedding
Step 3: 计算每个反向问题与原始问题的余弦相似度
Step 4: 取平均值作为最终得分

```

手算示例：

```SQL

原始问题："什么是 RAG？"
生成答案："RAG 是检索增强生成，通过检索外部知识来增强 LLM 的回答质量。"
反向生成的 3 个问题：
  Q1: "RAG 是什么技术？"         → cos(e_Q1, e_orig) = 0.95
  Q2: "如何通过检索增强 LLM？"    → cos(e_Q2, e_orig) = 0.82
  Q3: "什么是检索增强生成？"       → cos(e_Q3, e_orig) = 0.97
Answer Relevancy = (0.95 + 0.82 + 0.97) / 3 = 0.913

```

Python 验证代码：

```Python

import numpy as np
def answer_relevancy(similarities: list[float]) -> float:
    """给定反向问题与原始问题的余弦相似度列表，计算答案相关性"""
    return np.mean(similarities)

# 示例数据

similarities = [0.95, 0.82, 0.97]
print(f"Answer Relevancy = {answer_relevancy(similarities):.3f}")  # 0.913

```

### 四、RAGAS 评估框架介绍与代码示例

[RAGAS](https://github.com/explodinggradients/ragas)（Retrieval-Augmented Generation Assessment）是目前最流行的 RAG 评估框架，集成了上述核心指标，并使用 LLM-as-Judge 实现自动化评估。

#### RAGAS 核心指标一览

<sheet sheet-id="EMPw7y" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

#### 完整代码示例

```Python

from datasets import Dataset
from ragas import evaluate
from ragas.metrics import (
    context_precision,
    context_recall,
    faithfulness,
    answer_relevancy,
)

# 准备评估数据集

eval_data =
    "question":
        "什么是 RAG？",
        "向量数据库有哪些选择？",

    "answer":
        "RAG 是检索增强生成技术，通过在生成前检索相关文档来提升 LLM 回答的准确性和时效性。",
        "常见的向量数据库包括 Pinecone、Milvus、Weaviate、Qdrant 和 Chroma。",

    "contexts":

            "RAG（Retrieval-Augmented Generation）是一种将检索模块与生成模型结合的技术。",
            "RAG 通过在推理时检索外部知识库来增强 LLM 的回答能力。",

            "主流向量数据库包括 Pinecone、Milvus、Weaviate 等。",
            "Chroma 和 Qdrant 是轻量级的开源向量数据库。",

    "ground_truth":
        "RAG 是检索增强生成，结合检索和生成两个阶段，先从知识库检索相关文档，再基于检索结果生成答案。",
        "常见向量数据库有 Pinecone、Milvus、Weaviate、Qdrant、Chroma、pgvector 等。",

}
dataset = Dataset.from_dict(eval_data)

# 执行评估

results = evaluate(
    dataset,
    metrics=[
        context_precision,
        context_recall,
        faithfulness,
        answer_relevancy,

)

# 输出结果

print(results)

# 输出示例：

# {'context_precision': 0.92, 'context_recall': 0.85,

#  'faithfulness': 0.90, 'answer_relevancy': 0.88}

# 转为 DataFrame 查看每条数据的详细得分

df = results.to_pandas()
print(df)

```

#### 自定义评估指标

RAGAS 也支持自定义指标，适用于特定业务场景：

```Python

from ragas.metrics.base import MetricWithLLM
from dataclasses import dataclass
@dataclass
class DomainAccuracy(MetricWithLLM):
    name: str = "domain_accuracy"
    def _score(self, row: dict) -> float:
        """自定义打分逻辑：检查答案是否包含领域关键术语"""
        answer = row["answer"]
        domain_terms = ["检索", "向量", "embedding", "chunk"]
        matches = sum(1 for term in domain_terms if term in answer)
        return matches / len(domain_terms)

```

### 五、评估最佳实践和流水线设计

#### 评估流水线架构

![图片展示了RAGAS评估的闭环流程。左侧为评估数据集，包含Q/A/Context，经RAG Pipeline推理后，进入RAGAS评估自动打分，结果通过仪表盘可视化呈现。最后，结果反馈回评估数据集，形成反馈优化循环。该图与上下文紧密相关，直观呈现了文档中提到的RAGAS把评估做成闭环的数据集→推理→自动打分→仪表盘，结果反馈回数据集持续优化的架构。](images/Udzpbgyf8otGb2xBBupcR7swnNc.webp)
*RAGAS 把评估做成闭环：数据集 → 推理 → 自动打分 → 仪表盘，结果反馈回数据集持续优化。

#### 最佳实践

1. 构建高质量评估数据集

```Python

# 评估数据集结构（黄金标准）

eval_sample =
    "question": "...",          # 真实用户问题或合成问题
    "ground_truth": "...",      # 人工标注的标准答案
    "ground_truth_contexts": [] # 人工标注的相关文档
}

```

- 数据集规模建议：至少 50\~100 条，覆盖高频 query 类型
- 包含简单 / 中等 / 困难三个梯度的问题
- 包含边界用例：多跳推理、否定性问题、模糊查询
1. 建立评估基线与持续监控

```Python

# CI/CD 中集成评估

import json
THRESHOLDS =
    "context_precision": 0.80,
    "context_recall": 0.75,
    "faithfulness": 0.85,
    "answer_relevancy": 0.80,
}
def check_quality_gate(results: dict) -> bool:
    """质量门禁：所有指标必须超过阈值"""
    for metric, threshold in THRESHOLDS.items():
        score = results[metric]
        if score < threshold:
            print(f"❌ {metric}: {score:.3f} < {threshold}")
            return False
        print(f"✅ {metric}: {score:.3f} >= {threshold}")
    return True

# 在 CI 流水线中调用

results = {"context_precision": 0.92, "context_recall": 0.85,
           "faithfulness": 0.90, "answer_relevancy": 0.88}
if not check_quality_gate(results):
    raise SystemExit("Quality gate failed!")

```

1. 指标异常的诊断思路

<sheet sheet-id="XpJsAC" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

1. A/B 评估对比模板

```Python

def ab_evaluate(pipeline_a, pipeline_b, eval_dataset):
    """对比两个 RAG pipeline 的评估结果"""
    results_a = evaluate(pipeline_a(eval_dataset))
    results_b = evaluate(pipeline_b(eval_dataset))
    print("=" * 50)
    print(f"{'指标':<25} {'Pipeline A':>10} {'Pipeline B':>10} {'Δ':>8}")
    print("=" * 50)
    for metric in THRESHOLDS:
        a = results_a[metric]
        b = results_b[metric]
        delta = b - a
        arrow = "↑" if delta > 0 else "↓" if delta < 0 else "="
        print(f"{metric:<25} {a:>10.3f} {b:>10.3f} {delta:>+7.3f}{arrow}")

```

## 常见误区 / 面试追问

### 常见误区

<sheet sheet-id="fDf5Ib" token="XWKhsqKAKhUubUtWPDfcXWJFngg"></sheet>

### 面试追问

Q1：MRR、MAP、NDCG 三者如何选择？

- MRR：只关心第一个相关结果，适合"只需一个答案"的场景（如问答）
- MAP：关心所有相关结果的排名分布，适合"需要多个相关文档"的场景（如多文档摘要）
- NDCG：在 MAP 基础上支持多级相关性，适合"文档重要程度有差异"的场景（如搜索排序）

Q2：RAGAS 使用 LLM-as-Judge 有什么局限？

- LLM 本身可能存在偏见（如偏好更长的答案）
- 不同 LLM 的评估结果可能不一致，需固定评估模型版本
- Claim 拆解的粒度影响 Faithfulness 得分的稳定性
- 对于需要领域专业知识的场景，通用 LLM 的判断可能不准确

Q3：如何构建 RAG 评估数据集？

- 人工标注：质量最高，但成本高。适合核心场景
- LLM 合成：用 LLM 基于文档自动生成 QA 对，再人工校验
- 线上日志挖掘：从真实用户 query 中采样，标注相关文档和参考答案
- 对抗样本：故意构造 LLM 容易出错的问题（多跳推理、否定性问题、需要计算的问题）

Q4：检索质量和生成质量之间的关系是什么？

- 检索质量是生成质量的上界：`生成质量 ≤ f(检索质量)`
- 当 Recall 低时，优化生成端收益有限——信息都没检索到，LLM 再强也无法凭空生成
- 当 Faithfulness 低时，可能是检索 Precision 低（噪声文档干扰）或 LLM 自身幻觉
- 建议从左到右排查：先确保检索质量达标，再优化生成质量