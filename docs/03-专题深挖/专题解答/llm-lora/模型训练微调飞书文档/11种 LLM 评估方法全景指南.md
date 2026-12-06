# 11种 LLM 评估方法全景指南

<callout emoji="💡">
LLM 评估的核心难点在于：**没有单一的“银弹”指标**。正确的评估方法完全取决于你试图衡量什么——是比较已知答案、判断语义等价性、检查 Agent 的多步行为，还是在输出触达用户前拦截不安全内容？
</callout>
一个高效的组织方式，是根据**评估的实际对象和场景**将这 11 种方法分为五大类。

---

## 一、 基于参考的评估（Reference-based Evals）

**适用场景：存在明确的标准答案（Ground Truth）时**

这类方法通过将模型输出与人类编写的参考文本进行对比来计算分数，计算速度快，适合快速迭代。

### **1. BLEU (BiLingual Evaluation Understudy)**

**💡核心机制**：**N-gram 精确度（Precision）导向**。将输出与参考文本切分为 N-Gram，计算重叠比例，并引入简短惩罚因子（Brevity Penalty）。
**👀工程师视角**：关注“模型输出的内容有多少是准确的”。常用于机器翻译，但在开放式生成中容易因同义词失配而失效。
![这张图片展示了11种大语言模型（LLM）的评估方法的相关内容，涵盖了BLEU、ROUGE、BERTScore等多种评估方式的核心流程与标识。每种评估方法都配有对应的英文名称、简化流程图示，部分还标注了该方法的核心侧重方向，比如BLEU是N-gram精确度导向的评估方法，ROUGE则是召回率导向的评估方法。图片完整呈现了文档中提到的11种LLM评估方法的全貌，对应文档标题“11种LLM评估方法全景指南”，清晰直观地展示了各类评估方法的基础结构与核心定位，与文档内容相呼应。](images/11种 LLM 评估方法全景指南/img01.webp)

### **2. ROUGE (Recall-Oriented Understudy for Gisting Evaluation)**

**💡核心机制**：**召回率（Recall）导向**。衡量参考文本中的 N-Gram 有多少出现在了模型输出中，计算 F1 分数。
**👀工程师视角**：关注“参考答案的内容有多少被模型覆盖了”。常用于文本摘要任务，不惩罚冗长输出。
![图片展示了11种LLM评估方法，包括ROUGE、BERTScore、G-Eval、Human Eval、LLM-as-Judge、DAQ、Multi-turn-Eval、Trajectory Accuracy、Safety Eval等。每种方法以流程图形式呈现，如ROUGE通过输出与参考文本对比计算F1分数，BERTScore利用BERT等模型提取词向量计算余弦相似度，LLM-as-Judge让一个评分标准应用于两个输出以判断更好者等。这些方法从不同角度评估LLLLM模型性能，与上下文介绍的评估方法相呼应。](images/11种 LLM 评估方法全景指南/img02.webp)

### **3. BERTScore**

**💡核心机制**：**上下文嵌入（Contextual Embeddings）比对**。利用 BERT 等模型提取词向量，计算 Token 间的余弦相似度并进行贪心匹配。
**👀工程师视角**：突破了词汇壁垒。即使模型使用了“高兴”代替“快乐”，只要语义相似，依然能获得高分，是评估转述（Paraphrasing）的利器。
![这张图是标题为“11 LLM Evaluation Methods”的内容，展示了11种大语言模型评估方法的核心流程与核心说明，每种方法都配有对应名称与直观的流程示意图。其中包含文档重点提及的BERTScore，该方法的流程示意图清晰呈现了“BERT”嵌入提取、匹配计算、打分的环节，旁注说明其能捕捉释义、捕捉转述，即便使用不同词汇也可通过语义相似性给出对应分数。此外图中还展示了BLEU、ROUGE、G-Eval、Human Eval等其他10种评估方法，各自配有流程示意图和核心功能说明。](images/11种 LLM 评估方法全景指南/img03.webp)

---

## 二、 基于裁判的评估（Judge-based Evals）

**📌适用场景：缺乏标准答案，或标准答案不完整时**

利用强大的 LLM 自身作为评估器，是目前工业界最主流的自动化评估范式。

### **4. G-Eval**

**💡核心机制**：**思维链（CoT）评分**。用户提供自定义标准，G-Eval 首先生成评估步骤（CoT），然后基于步骤对输出进行概率加权打分。
**👀工程师视角**：解决了 LLM 打分“黑盒”的问题。通过显式推理，让评估过程可解释，适合多维度、主观性强的任务（如语气、专业度）。
![图片展示了11种LLM评估方法，其中“LLM-as-Judge”位于右上角。该方法核心机制为成对比较，将两个模型输出同时喂给裁判LLM，根据预设评分细则判断胜负，统计胜率和Elo排名。其流程包括输入两个模型输出，读取后提交给裁判，裁判给出胜者，统计胜率和Elo排名。该方法解决了LLM打分“黑盒”问题，通过显式推理让评估过程可解释，适合多维度、主观性强的任务。](images/11种 LLM 评估方法全景指南/img04.webp)

### **5. LLM-as-Judge (LLM 作为裁判)**

**💡核心机制**：**成对比较（Pairwise Comparison）**。将两个模型的输出同时喂给裁判 LLM，根据预设的评分细则（Rubric）判断胜负，统计胜率（Win Rate）和 Elo 排名。
**👀工程师视角**：相对排序比绝对打分更容易。需警惕**位置偏见**（偏爱第一个）和**长度偏见**（偏爱长文本），工程上常通过交换 A/B 位置来消除。
![](images/11种 LLM 评估方法全景指南/img05.webp)

### **6. LLM Juries (LLM 陪审团)**

**💡核心机制**：**集成学习（Ensemble）**。运行多个独立、异构的裁判 LLM 并行打分，最后汇总（平均或投票）得出最终裁决。
**👀工程师视角**：降低对单一评估者的依赖，有效消除单一模型可能存在的特定偏见，显著提升评估的鲁棒性和公平性。
![图片展示了11种LLM评估方法，包括ROUGE、BERTScore、G-Eval、LLM-as-Judge、LLM Juries、Human Eval、DAAG、Multi-turn-Eval、Trajectory Accuracy、Safety Eval等。其中，LLM Juries方法通过集成学习，运行多个独立异构的裁判LLM并行打分，最后汇总得出最终裁决，可降低对单一评估者的依赖，有效消除单一模型可能存在的特定偏见，显著提升评估的鲁棒性和公平性。](images/11种 LLM 评估方法全景指南/img06.webp)

---

## 三、 人类与确定性评估（Human & Deterministic Evals）

**📌适用场景：需要金标准校准，或需要严格逻辑路由时**

### **7. Human Evaluation (人类评估)**

**💡核心机制**：定义标注标准 -> 标注员独立打分 -> 计算标注者间一致性（IAA） -> 汇总。
**👀工程师视角**：无可争议的\*\*“金标准”**。但成本高昂、不可扩展。在 LLM Ops 中，通常仅用于**校准自动化评估指标\*\*，而非全量评估。
![图片展示了11种LLM评估方法，包括ROUGE、BERTScore、G-Eval、Human Eval、LLM-as-Judge、LLM Juries、DAG、Trajectory Accuracy、Multi-turn-Eval、Safety Eval等。每种方法以流程图形式呈现，如Human Eval定义标注标准，标注员独立打分，计算标注者间一致性；LLM-as-Judge则将评估编码为确定性决策逻辑，输出经过一系列逻辑节点。该图与上下文紧密相关，直观呈现了各评估方法的核心机制，帮助理解其工作原理。](images/11种 LLM 评估方法全景指南/img07.webp)

### **8. DAG-based Evaluation (基于有向无环图的评估)**

**💡核心机制**：将评估编码为**确定性决策逻辑**。输出经过一系列逻辑节点（如：是否包含敏感词？JSON 格式是否合法？），通过明确检查路由输出，直至得出最终裁决。
**👀工程师视角**：Rule-based 的极致体现。在 Agent 工具调用（Tool Calling）和格式校验中不可或缺，是“幻觉”的强力杀手。
![图片展示了11种LLM评估方法，包括ROUGE、BERTScore、G-Eval、LLM-as-Judge、Human Eval、LLM Juries、DAG、Trajectory Accuracy、Multi-turn-Eval、Safety Eval等。每种方法以流程图形式呈现，如ROUGE将输出与参考文本对比，计算F1分数；LLM-as-Judge则让LLM评判两个输出，选出更好者；DAG基于有向无环图，通过逻辑节点得出最终评分；Safety Eval对幻觉、毒性等进行分类，给出安全评分。这些方法在文档中被用于评估LLM性能，图片直观呈现了各方法的工作原理。](images/11种 LLM 评估方法全景指南/img08.webp)

---

## 四、 为 Agent 构建的评估（Evals Built for Agents）

**📌适用场景：评估复杂智能体的规划与执行能力**

### **9. Trajectory Accuracy (轨迹准确率)**

**💡核心机制**：捕获 Agent 执行任务的全过程（Thought -> Action -> Observation），与预期的最优轨迹进行比对。
**👀工程师视角**：评估 Agent 不能只看“结果对不对”，更要看“过程优不优”。能精准衡量 Agent 的**规划能力**和**工具使用效率**，防止“瞎猫碰上死耗子”。

### **10. Multi-turn Evaluation (多轮对话评估)**

**💡核心机制**：将整个对话视为一个整体，跨轮次评估**角色一致性（Role Adherence）**、**知识保留（Knowledge Retention）和连贯性（Coherence）**。
**👀工程师视角**：单轮评估存在严重盲区。这是评估长上下文记忆和指令遵循持久性的关键，防止模型在第 5 轮后“失忆”或“人设崩塌”。

---

## 五、 作为守门员的评估（Evals that Run as Gates）

**📌适用场景：输出到达用户前的最后一道防线**

### **11. Safety Evaluation (安全评估)**

**💡核心机制**：采用\*\*并行分类器（Parallel Classifiers）*\*流水线，检查毒性（Toxicity）、偏见（Bias）、个人身份信息泄露（PII）和政策违规。
**👀工程师视角**：模型上线的“一票否决”环节。在红队测试（Red Teaming）中，通常结合对抗性提示进行，确保模型在极端诱导下仍能守住安全底线。
![图片展示了11种LLM评估方法，包括ROUGE、BERTScore、G-Eval、LLM-as-Judge、Human Eval、LLM Juries、Trajectory Accuracy、Multi-turn-Eval、Safety Eval等。其中，Safety Eval采用并行分类器流水线，检查毒性、偏见、PII和政策违规，是模型上线的“一票否决”环节，通常结合红队测试进行。该图与上下文紧密相关，直观呈现了多种评估方法，帮助理解安全评估在LLM评估中的位置和机制。](images/11种 LLM 评估方法全景指南/img09.webp)

---

## 💡 工程师实践建议：构建分层评估流水线

在实际的 LLM 工程落地中，**单一指标是远远不够的**。一个成熟的评估体系（Eval Pipeline）应当是分层组合的：

1. **快速迭代层（CI/CD）**：使用 **BERTScore** + **DAG**。快速验证语义一致性和格式合法性，成本极低。
2. **自动化深度评估层（夜间/周级）**：使用 **LLM-as-Judge** + **G-Eval**。对海量测试集进行打分和排名，筛选出表现下降的 Case。
3. **专项攻坚层（针对性）**：若做 Agent 启用 **Trajectory Accuracy**；若做客服启用 **Multi-turn Evaluation**；若做 C 端应用必须启用 **Safety Evaluation**。
4. **金标准校准层（里程碑节点）**：定期进行 **Human Evaluation**，用于校准 LLM-as-Judge 的 Prompt，确保自动化裁判与人类偏好保持高度对齐。

**收藏此文，根据你的业务场景，灵活编排你的评估矩阵。**