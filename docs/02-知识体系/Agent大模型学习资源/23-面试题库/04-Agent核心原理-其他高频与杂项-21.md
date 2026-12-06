<title>04-Agent核心原理-其他高频与杂项-21</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **42 题**｜多来源命中 0 题｜有成型答案 42 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 编排策略：什么时候并行、什么时候串行

> 被问 **1** 次｜来源：zero2Agent｜答案 1087 字

```Plaintext

flowchart TB
    START[20 道 Q&A] --> STRATEGY{编排策略
    STRATEGY -->|"题间串行 + 维度并行"| S1[推荐方案
    STRATEGY -->|"全并行"| S2[激进方案
    STRATEGY -->|"全串行"| S3[保守方案
    subgraph "推荐方案"
        Q1[Q1] --> P1[content ∥ expression ∥ speech]
        P1 --> Q2[Q2]
        Q2 --> P2[content ∥ expression ∥ speech]
        P2 --> QN[...]
    end
    subgraph "激进方案"
        A1[Q1: content] & A2[Q1: expression] & A3[Q2: content] & A4[Q2: expression]
    end
    subgraph "保守方案"
        B1[Q1: content] --> B2[Q1: expression] --> B3[Q1: speech] --> B4[Q2: content]
    end

```

**推荐方案：题间串行 + 维度并行**

理由：

- 题间串行：诊断结果可以即时反馈给用户，用户知道进度
- 维度并行：3 个子 Agent 没有依赖关系，并行不影响质量
- 并发度 = 3，不会打满 API 限流（大多数 LLM API 允许 10+ 并发）

```TypeScript

// 推荐的编排模式
async function diagnoseAll(pairs: QaPair[], orchestrator: Orchestrator): Promise<void>
  for (const pair of pairs)
    // 题间串行——每题完成后用户可以看到结果
    const diagnosis = await orchestrator.diagnoseQuestion({
      question: pair.question,
      userAnswer: pair.answer,
    });
    // 即时输出
    printQuestionDiagnosis(pair.index, diagnosis);
    // 更新进度
    session.updateProgress(pair.index, pairs.length);

}

```

**什么时候用全并行（激进方案）：**

- 用户不需要即时反馈，只要最终报告
- API 限流余量充足
- 需要最快速度（比如 CI 中自动诊断）

```TypeScript

// 激进方案：批量并行
const allDiagnoses = await orchestrator.diagnoseBatch(pairs, (done, total) =>
  console.log(`Progress: ${done}/${total}`);
});

```

> 出处：`zero2Agent/final-project/09-sub-agent/index.md`

## 2. 到底有哪些公司能造DRAM

> 被问 **1** 次｜来源：llm-master｜答案 1083 字

![图片以卡通形式呈现，主题为“不只三家，但四家最关键”。画面中有四个卡通人物，分别代表三星、海力士、美光、长鑫，站在起跑线上。左侧有两名男孩，一个手持“芯片名单”显示“三星、海力士、美光、长鑫”，另一个指向“还有长鑫，完整名单看清单”。右侧有南亚、华邦电等其他公司卡通人物。背景为赛道和看台，看台上写着“专注·专业·可靠”“专业赛道”等字样。图片与文档中纠正“不是只有三星、SK海力士和长鑫能造DRAM，美光才是长期的全球前三之一，长鑫目前是第四”的说法相呼应。](images/EAl3bDC9nogkGyxpvjNcY0aOnnc.webp)
这里必须纠正题目里的一个说法。

**不是只有三星、SK海力士和长鑫能造DRAM。美光才是长期的全球前三之一，长鑫目前是第四。**

根据[长鑫招股书](https://static.sse.com.cn/stock/disclosure/announcement/c/202605/002170_20260527_23QQ.pdf)引用的Omdia数据，2025年全球DRAM销售额份额大致为：SK海力士34.48%、三星33.96%、美光23.41%。前三家合计超过90%。
长鑫在2025年第四季度按销售额计算达到7.67%，位居全球第四、中国第一。
市场里还有其他玩家，只是“能造”和“在先进主流产品上大规模量产”不是同一个概念。

| 厂商 | 大致位置 | 主要特点 |
|-|-|-|
| 三星电子 | 全球第一梯队 | DRAM产品完整，覆盖DDR、LPDDR、GDDR和HBM |
| SK海力士 | 全球第一梯队 | DRAM全产品线，HBM竞争力很强 |
| 美光科技 | 全球第一梯队 | 美国主要DRAM原厂，覆盖通用DRAM和HBM |
| 长鑫科技 | 全球第四、中国第一 | 已覆盖DDR4、DDR5、LPDDR4X、LPDDR5/5X，快速扩产 |
| 南亚科技 | 较小份额DRAM IDM | 自研DRAM，产品覆盖DDR5、LPDDR5等 |
| 华邦电 | 利基型DRAM | 侧重中低密度、工业、汽车和消费类Specialty DRAM |
| 力积电、福建晋华等 | 更小规模或特定市场 | 成熟制程、代工或利基产品，公开口径和量产规模各不相同 |

[南亚科技官网](https://www.nanya.com/en/About/2/Our Company)明确列有自研DRAM和10nm级工艺；[华邦电官网](https://www.winbond.com/hq/product/customized-memory-solution/ddr-sdr/?__locale=en)也列出了Mobile RAM和Specialty DRAM产品。
所以更准确的说法是：

**全球能造DRAM的公司不止四家，但能在主流高密度DRAM上持续大规模量产、不断追赶先进工艺的，已经高度集中到三星、SK海力士、美光和长鑫四家。**

HBM还要再加一道门槛。它不只是把普通DRAM改个名字，而是要筛选高质量DRAM裸片，再做TSV、堆叠、先进封装和热管理。能做DDR5，不等于已经具备同等级的HBM量产能力。

> 出处：`llm-master/docs/llm/news/cxmt-ipo-dram-barriers.md`

## 3. 1. 直觉式理解

> 被问 **1** 次｜来源：LLMForEverybody｜答案 1074 字

假设我们有一份语料，其中包含以下单词：

```Plaintext

faster</ w>: 8, higher</ w>:6, stronger</ w>:7

```

其中，数字表示单词出现的次数。

> 注： `</ w>` 表示单词的结束，使用 "w" 是因为它是 "word" 的首字母，这是一种常见的命名约定。然而，具体的标记token可能会根据不同的实现或者不同的分词方法有所不同。

**首先**，我们将其中的每个字符作为一个 token，得到的 token 如下：

```Plaintext

f a s t e r</ w>: 8, h i g h e r</ w>: 6, s t r o n g e r</ w>: 7

```

对应的字典如下：

```Plaintext

'a', 'e', 'f', 'g', 'h', 'i', 'n', 'o', 'r', 's', 't', 'r</ w>'

```

> 注意：从第二步开始和BPE有所不同了

**第二步**，统计两个token之间的**score**，得到如下结果：
score=(freq_of_pair)/(freq_of_first_element×freq_of_second_element)
你可能或看到带log的公式，这是为了把除法转换成减法，方便计算。

```Plaintext

'fa':1/8,'as':1/15,'st':1/15,'te':8/(21*15),'er</ w>':1/21,'hi':1/6,'ig':1/13,'gh':1/13,'he':1/21,'tr':1/15,'ro':1/7,'on':1/7,'ng':1/13,'ge':7/(13*21)

```

此时，我们将得分最高(1/6)的字符对'h'和'i'合并'hi'，token变为：

```Plaintext

f a s t e r</ w>: 8, hi g h e r</ w>: 6, s t r o n g e r</ w>: 7

```

对应的字典变化为：

```Plaintext

'a', 'f', 'g', 'e','r','n', 'o', 's','r', 't', 'hi'

```

**重复上述步骤**，直到达到预设的token数量或者达到预设的迭代次数（或其他条件）；
![图片展示了wordpiece算法中直觉式理解的步骤。首先将每个字符作为一个token，如“h”“i”“l”等。接着统计两个token之间的score，公式为score=(freq_of_pair)/(freq_of_first_element×freq_of_second_element)，并可带log转换。当得分最高时，如“hi”得1/6，将其合并为“hi”，token数量减少。重复此步骤，直到达到预设token数量或迭代次数等条件。该图片与上下文紧密相关，直观呈现了wordpiece算法的直觉式理解过程。](images/A9LybdUi3o0CRuxrQW2curJUngh.webp)
这就是wordpiece算法的超参数，可以根据实际情况调整。

> 注意：huggingface的berttokenize使用的是wordpiece的分词算法,但是和上面描述不同的地方在于,其中额外使用"##"用于表示某个subword 不是一个单词的开头

搞清楚了wordpiece，后续我们再来看unigram和sentencepiece。

> 出处：`LLMForEverybody/01-第一章-预训练/全网最全的大模型分词器（Tokenizer）总结.md`

## 4. 可能出现报错，报错如下

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 1072 字

![这张图片显示在文档的报错及解决相关内容之后、管理员初始化账户设置相关内容之前，内容为带有灰色感叹号的提示信息，明确告知无法导入该图片，提醒需从原文档中保存原图后重新上传。该图片位置的上下文是报错处理后进行管理员账户设置的相关操作环节，此提示表明对应环节原本应插入的相关操作步骤示意图片未能正常加载。](images/WIiVbwX11ocKInxuKVVcXhASn0H.webp)
于是根据报错信息检查

```Bash

sudo vi /etc/apparmor.d/tunables/home.d/ubuntu

```

删除掉报错信息中第七行的多余字符即可
![这张图片显示的是无法导入文档内对应图片的提示信息，内容为“无法导入该图片，请从原文档中保存原图后重新上传”，该图片位于文档中报错处理相关内容与管理员账户访问设置内容之间，对应文档内报错处理步骤中提示删除报错信息第七行多余字符环节的配图，但因无法成功导入，呈现为该提示内容。](images/MUN7b5CHDoT7ZFx71C4cQWG9n6b.webp)
重新运行，成功
![图片展示的是一个提示信息，内容为“无法导入该图片，请从原文档中保存原图后重新上传。”该图片位于文档中“2.4.4访问”部分内容之后，可能是用于展示成功访问管理员初始化页面的界面，但由于无法导入原图，导致此处显示了此提示信息。](images/Vk95bPfUdoldsPxIITCcQrbQnFg.webp)
**2.4.4 访问**

你可以前往管理员初始化页面设置管理员账户：

```Bash

# 服务器环境

http://your_server_ip/install   #your_server_ip即为配置的腾讯云服务器地址

```

![这张图片是用于配合“你可以前往管理员初始化页面设置管理员账户”这段内容的辅助示意图，图片显示的是“无法导入该图片，请从原文档中保存原图后重新上传”的提示信息，对应文档中该图片原本应展示的管理员账户设置相关操作界面。](images/D2bqbvaapoLIM2xkaw2cKCUVnWg.webp)
如图所示为成功访问，进行注册登录即可
![图片展示的是一个提示信息，内容为“无法导入该图片，请从原文档中保存原图后重新上传。”该图片位于文档中“2.4.4访问”部分内容之后，可能是管理员初始化页面设置管理员账户成功后的页面示例，但由于图片无法导入，导致无法展示成功访问后的具体页面内容。](images/ChNjbr5d0ofkGexlyhacXeknnFh.webp)
**注意：如果一直无法加载进去，则需要重启 Docker 再次尝试**
**2.4.5 设置快照**

为避免案例中的竞价实例被释放，可以在控制台中的快照中设置快照策略，即使被释放了也能保存快照，从而快速恢复
![这张图片显示的内容为“无法导入该图片，请从原文档中保存原图后重新上传”，该图片位于文档中“2.4.5设置快照”相关内容的对应位置，结合上下文可知，原本该图片应是用于展示设置定期快照策略相关的操作或结果，但因无法导入无法正常查看，上下文原本计划通过这张图辅助说明设置快照策略后定期快照策略会设置成功的相关内容。](images/KooXbc3eto5j9uxLYrocgyLpn1c.webp)
![该图片位于文档“2.4.5设置快照”相关内容处，其内容为系统提示无法导入该图片，提示需从原文档中保存该图片的原图后重新上传。文档此处是说明为避免案例中的竞价实例被释放，可在控制台的快照中设置快照策略，而该图片原应为设置快照策略的相关操作或结果图，目前因无法导入暂无法查看实际内容。](images/ICpQb1cR9oKSZhxFfN0cq4Q7n2d.webp)
![图片展示的是一个提示信息，内容为“无法导入该图片，请从原文档中保存原图后重新上传。”该图片位于文档中“2.4.5设置快照”部分内容之后，可能是原图片因某些原因无法正常导入，提示用户从原文档中保存原图后重新上传，以确保后续操作的顺利进行。](images/XVPPbDvgPoxmo3xxn8nc9R92nCd.webp)
再次进入定期快照策略，可发现已设置成功。

**2.5 配置在线大模型**

如果想调用线上的 LLM，则可以用 Dify 选择线上的模型运营商。比如说可以在模型运营商中选择 DeepSeek。
![该图片位于一篇关于Agent核心原理的技术文档中，文档此处内容为可能出现的报错说明，同时上下文提到了DeepSeek官网API Key配置、自行部署Xinference私有大模型以及模型部署需租赁AutoDL的GPU服务器。但图片未能正常导入，显示提示信息，告知需从原文档保存原图后重新上传。](images/QYHVbA4rDoGjHvxjz5Fc90SznXd.webp)
DeepSeek 官网地址：https://www.deepseek.com/ ，在官网获取自己的 API Key 即可配置后使用
![该图片显示的是一张无法正常导入的提示内容，核心信息为提醒需从原文档中保存原图后重新上传，这张图片对应文档中关于Agent核心原理相关内容的位置，该上下文提及了DeepSeek官网API Key的获取配置、私域大模型部署的相关说明，还涉及AutoDL租赁GPU服务器进行模型部署的内容。](images/PmTub9an9oY8b0xnnS0cajBenWg.webp)
在这里可以使用平台提供的在线大模型服务（运营商），但是考虑到可能存在的数据安全问题，所以我们自己部署 Xinference，进而部署私有的大模型。
![该图片处于Agent核心原理相关文档的对应位置，原本应呈现和DeepSeek API Key配置、Xinference私有大模型部署或AutoDL租赁GPU服务器相关的内容，但因无法正常导入，仅显示提示文字，内容为“无法导入该图片，请从原文档中保存原图后重新上传”，这一提示表明此处的图片资源未成功加载，需重新获取原文件里的对应图片。](images/RXDPb0EptoK1kKxbmIbcu24JnJc.webp)
![该图片为无法导入的提示内容，提示文字为“无法导入该图片，请从原文档中保存原图后重新上传”，配有灰色感叹号标识。这张图片对应的位置是Agent核心原理题库中，介绍自定义部署私有大模型内容的相关段落处，用于呈现导入图片失败的提示信息，对应场景为文档编辑或内容呈现时的异常提示，相关上下文围绕大模型部署的平台选择，提及了DeepSeek官网API Key配置、私有大模型部署的相关说明。](images/WMoUbtWbPoGde0xlAGmcLrcHnlh.webp)

---

##### 3、模型部署

**3.1 租赁 GPU 服务器：AutoDL**

> 出处：`ai-agents-from-zero/7-企业级大模型部署.md`

## 5. Agent 的使用场景

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 1058 字

这一点结合官方关于 **workflow vs agent** 的区分来理解最清楚。这里的 **workflow**，中文通常可以理解成：**工作流 / 固定流程**。指的是一条**步骤基本提前确定、执行顺序相对稳定**的处理路线，例如先做 A，再做 B，再做 C，中间不太需要模型临场决定“下一步该怎么走”。

先把它和 Agent 粗略区分开会更清楚：**workflow** 的流程基本写死，重点是“按既定步骤执行”；**agent** 的流程不完全固定，重点是“根据上下文动态决策”。**如果流程路径是固定的，优先考虑工作流 / 链，而不是 Agent。**
比如：

- 固定先做文本切分，再做向量化，再写入向量库
- 固定先分类，再摘要，再存库
- 固定按 A → B → C 的顺序执行

这类场景更像 第 15 章 LCEL 与链式调用 或后续 LangGraph 的**工作流**问题。

**如果下一步怎么做不固定，需要模型根据中间结果动态决定，就更适合 Agent。**

比如：

- 用户问题不确定，需要模型决定先查库还是先调 API
- 工具很多，模型要自己选哪个
- 可能要调一次工具，也可能要调很多次
- 工具返回后还要继续推理

所以更贴近实际项目的判断标准可以写成：

| 场景 | 更适合什么 |
|-|-|
| 路径固定、步骤明确、顺序可提前写死 | 链 / 工作流 |
| 路径不固定、工具选择依赖上下文、中间结果会影响后续决策 | Agent |

这也是为什么今天很多企业项目其实是：**Workflow 负责固定骨架，Agent 负责不确定节点的决策。**
从 2025-2026 年的真实项目看，Agent 的典型场景也在从“会调几个工具”扩展到更完整的任务闭环。比如：

- **浏览器自动化 / Computer Use Agent**：根据目标理解页面、点击按钮、填写表单、滚动页面，并通过截图或页面状态校验结果。
- **长任务研究代理**：围绕复杂问题拆分子任务，多轮搜索、交叉验证资料，最后生成带来源的结构化报告。
- **代码库维护代理**：读取代码库、定位相关文件、制定修改计划、编辑代码、运行测试，并根据失败结果继续修复。
- **文件 / 数据分析代理**：读取表格、PDF、日志或业务数据，调用代码执行、SQL、统计或可视化工具，输出分析结论和图表。

这些例子仍然符合上面的判断标准：如果流程完全固定，用链或工作流更稳；如果每一步都要根据中间结果继续判断，才更适合交给 Agent。

---

> 出处：`ai-agents-from-zero/21-Agent智能体.md`

## 6. 面试场景交付

> 被问 **1** 次｜来源：zero2Agent｜答案 1054 字

- 面试场景下的 AI Coding 怎么拿高分
- 限时压力下的需求拆解、方案决策和验收策略

**03 — 日常稳定提效：**

- 日常开发中如何让 Agent 真正提效而不是添乱
- 不同工具的适用场景和切换策略
- Context / Harness / Loop Engineering 的落地实践

**04 — Auto Harness 迭代：**

- 区分运行时适配、Harness Engineering 与真正的 Auto Harness
- 从重复失败中生成可证伪的最小 Harness Diff
- 比较新旧版本，并逐步开放 Prompt、Skill、工具和控制流的迭代

**05 — Eval 驱动迭代：**

- 用可测量的评估信号替代“感觉更好了”
- Promptfoo / Braintrust / LangSmith 各自解决什么问题和代价
- Prompt 回归测试接入 CI/CD 的最小路径
- 何时不该依赖 Eval 自动化

**06 — RSI 与运筹优化：**

- 通过 LLM4MIP 区分解改进、策略改进与 Agent 自我改进
- 用结构分析、有限预算实验与原模型验证推进求解
- 把经验变成可版本化的规则，并在独立实例上检查泛化

**07 — 云端 Bot 持续交付：**

- 理解 Grok Bot、Muse、dot、豆包工作、扣子与 Manus 的运行条件
- 区分云端任务、持久电脑和本地电脑
- 跑通周期简报，验证接续、去重、异常恢复和停止行为

##### 建议阅读顺序

1. 从 0 开始 Vibe Coding：用 AI Agent 发布个人主页
2. AI Coding 面试：解题流程与交付策略
3. 日常开发中的 Agent 工作流：从 Context 到 Loop 的实战方法论
4. Auto Harness 实战：从失败轨迹迭代 Agent 运行骨架
5. Eval-Driven Agent Practice：用评估驱动 Agent 工作流迭代
6. RSI 实战：从 LLM4MIP 看求解策略如何逐步改进
7. Bot 类 Agent 实战：从 Grok Bot、Muse、Dot 到豆包工作

> 出处：`zero2Agent/learn-agent-practice/index.md`

## 7. 为什么光有投票不够

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 1047 字

**A：**因为 LLM Agent 的「独立意见」往往 **不独立**（相似训练分布、相似 system 提示），且缺少 **真实世界证据** 时，投票可能强化错误。更稳妥的是 **证据门槛 + 优先级规则 + 人类在环**。
**追问应对：**若问「Red Team 怎么用？」——答：专门 Agent 负责挑错、攻击假设、构造反例，输出 **必须回应的质疑清单**。

---

**5.4 代码示例（Python）**

下面演示 **加权投票** 与 **优先级规则** 的极简合并。

```Python

from enum import IntEnum
from typing import List, Dict
class Severity(IntEnum):
    LOW =
    MEDIUM = 2
    HIGH =
    CRITICAL = 4
def weighted_vote(opinions: List[Dict]) -> str:
    # opinions: [{"choice": "block", "weight": 2.0}, ...]
    score: Dict[str, float] =
    for o in opinions:
        score[o["choice"]] = score.get(o["choice"], 0.0) + o["weight"]
    return max(score, key=score.get)
def priority_arbitration(findings: List[Severity]) -> str:
    if any(f >= Severity.CRITICAL for f in findings):
        return "block_release"
    if any(f >= Severity.HIGH for f in findings):
        return "require_fix"
    return "accept"

```

---

##### 6. 状态管理与同步

**6.1 概念解释**
**状态**包括任务进度、共享事实、用户约束、工具中间结果等。**同步**指多 Agent 并发读写时保持一致性与可恢复性。
**6.2 原理详解**

- **全局状态共享**：单一 **Source of Truth**（如数据库行 + 版本号），各 Agent 只通过 API 更新，避免各自复制矛盾副本。
- **状态机管理**：任务阶段用 **显式状态**（`PLANNING → CODING → REVIEW → DONE`），非法迁移拒绝执行，利于 **断点续跑**。
- **事件驱动**：状态变更以 **事件** 发布（可与 Pub-Sub/队列结合），Agent **订阅**自己关心的事件，而非轮询黑板。

**6.3 面试问题 Q9**

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/06-多智能体.md`

## 8. 选取一个真实问题单，完整描述从Agent接收输入，走完全流程，到产出最终结果的整条链路

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1045 字

**回答：**

选择一个真实问题单，沿同一个 run_id 讲完输入、决策、工具调用、状态变化与输出，避免只展示架构图。下面是退款接口测试的假设例子，用于说明讲述方式，不代表个人已完成项目。

```Plaintext

问题单与需求版本 → 身份/权限/参数校验 → 锁定环境与资源
    → 检索需求、接口契约、历史用例 → 生成可校验的测试计划
    → 校验预期与执行风险 → 必要时人工确认
    → 测试环境执行 → 收集断言、日志与失败证据
    → 汇总报告 → 人工复核/归档 → 经审核回流

```

例如需求新增退款金额上限，系统先明确订单状态、金额单位、版本和环境，再生成上限附近、重复请求、无权限和超时等用例。预期结果取自已确认的业务规则；当前程序返回什么，不能直接作为正确答案。

每个工具调用记录工具及版本、经过校验的参数、开始结束时间、结果状态与证据位置。读取失败时补取或停止；写操作超时则先查询是否已生效，再决定是否重试。报告要区分“计划覆盖”“实际执行”“通过”“失败”“未执行”，不能把生成了用例算成测试成功。

最后讲一条真实异常分支，例如环境不可用如何转入 BLOCKED、恢复后从哪个节点继续，以及哪些副作用通过幂等键避免重复。
**把链路讲到状态和证据。** 假设同一退款测试任务包含“读取订单—生成计划—执行测试—核验结果”四类步骤，报告中的每一个结论都应能回到某次工具执行及对应断言。可以为步骤记录 `run_id、step_id、attempt、input_hash、tool_version、external_operation_id、status、evidence_ref`。其中 attempt 表示同一步的执行尝试，不能用新的 attempt 编号绕过业务幂等。
![这张提示图表明当前无法导入对应图片，需要从原文档中保存该图片的原图后重新上传。该图片原本应配套说明文档内关于退款测试任务的相关内容，该文档聚焦Agent核心原理的题库内容，其中提及退款测试任务包含读取订单、生成计划、执行测试、核验结果四类步骤，还提到步骤记录需包含run_id、step_id等相关字段。](images/Ww1EboS0voKEW8xgm7CcIB2vnxc.webp)
图 1：示意测试 Agent 的执行与验收关系。需求与技术方案约束测试预期，工具返回和外部核验支撑执行结果；图中流程是参考设计，不代表某位候选人的已实现系统。

如果工具调用超时而外部动作可能已经生效，应进入“结果待核对”状态。先根据外部操作 ID 或业务键查询效果，确认成功后补记状态，确认没有执行才考虑安全重试；暂时无法确认时继续阻塞或人工接管。把超时直接标成业务失败再重做，可能造成重复动作。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/美团高频面试题.md`

## 9. Agent 全链路训练如何拼起来

> 被问 **1** 次｜来源：AgentGuide｜答案 1044 字

**入口：先做对话路由** —— 先判断是否需要工具调用：不需要 → 直接回答（DPO / SFT）；需要 → 进入 Agent 流程。
**Agent 流程内部的核心能力：**

| 能力模块 | 本质问题 | 常见训练信号 |
|-|-|-|
| **Planning** | 子目标怎么拆、执行顺序怎么排 | plan 完成率、子任务成功率、回溯代价 |
| **Tool Use** | 何时调工具、调哪个工具、参数怎么填、结果怎么消费 | 调用成功率、工具选择准确率、结果利用率 |
| **Efficiency** | 在任务完成前提下，如何减少无效步骤 | OTC-GRPO、步骤数惩罚、冗余调用惩罚 |
| **Memory** | 何时写入、写什么、何时检索、如何压缩与遗忘 | 写入收益、召回命中率、后续任务增益 |
| **Outcome** | 最终任务有没有完成 | ORM / Verifier / 最终成功率 |

Agent 不是"会不会调用工具"这么简单；它本质上是一条从**规划 → 执行 → 记忆 → 结果**的长链决策过程。

**训练信号的五层组合方式：**

1. **稀疏结果奖励** —— 最终任务是否完成，是最稳定的总锚点。
2. **过程奖励** —— 包括 PRM、子任务奖励、工具调用奖励、Memory 奖励，用来缓解 credit assignment。
3. **偏好优化** —— 典型形式是 **Trajectory-level DPO**，用整条成功轨迹压过失败轨迹。
4. **协议与接口层** —— **MCP** 让工具接口标准化，从而降低新增工具的训练与数据构造成本。
5. **长期稳定性机制** —— Multi-Agent 用分层训练缓解非平稳；Continual RL 用 Skill / Memory 外部化缓解灾难性遗忘。

**工业化落地完整组合拳：**

- **SFT / DPO** —— 负责基础格式、语言能力和简单路由。
- **Outcome RL** —— 负责最终任务完成率。
- **PRM / 子任务奖励 / Monte Carlo credit assignment** —— 负责把稀疏结果奖励拆回中间步骤。
- **OTC-GRPO** —— 负责效率优化，减少冗余工具调用。
- **Trajectory-level DPO** —— 负责整条轨迹层面的偏好学习。
- **MCP** —— 负责统一工具接口，提升泛化与扩展性。
- **Memory RL** —— 负责长期个性化和跨任务收益。
- **分层多 Agent 训练** —— 负责系统级稳定性。
- **Modular Skill + External Memory + EWC** —— 负责 Continual RL 下的抗遗忘。

> 出处：`AgentGuide/docs/02-tech-stack/25-post-training-complete-guide.md`

## 10. 先理解什么是元数据知识库

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 1035 字

上一节已经从整体上看过：问数智能体真正依赖的，不是整个数据仓库本身，而是经过整理、可检索、可解释的数仓元数据。顺着这个思路往下看，元数据知识库其实就是整套系统的“语义底座”。
这里先区分两个很容易混淆的概念：

- **数据仓库**存的是订单、商品、地区、时间这类真实分析数据。
- **元数据知识库**存的是“有哪些表和字段、字段是什么意思、字段可能有哪些取值、指标怎么定义”这类关于数据的数据。

也就是说，数据仓库负责“提供可查询的数据”，元数据知识库负责“帮助智能体理解这些数据”。

还要再区分一层：**元数据库不等于元数据知识库，但它是元数据知识库的一部分。**
在当前项目里，元数据知识库并不是某一个单独的库，而是由下面三部分协作组成的：

- 元数据库：用 `MySQL` 保存最完整、最权威的结构化元数据。
- 向量索引：用 `Qdrant` 负责字段和指标的语义召回。
- 全文索引：用 `Elasticsearch` 负责字段取值的关键词匹配。

如果没有这层知识库，大模型虽然可能知道 SQL 语法，但它依然不知道：

- 当前数仓里到底有哪些表和字段
- 某个指标在这个项目里的业务定义是什么
- 用户问题里的自然语言表达，应该落到哪个字段、哪个字段值上

所以元数据知识库的作用，并不是直接替大模型生成 SQL，而是在生成 SQL 之前，先把“应该关注哪些表、哪些字段、哪些取值、哪些指标”准备好。没有这一步，后续 SQL 生成就很容易不稳定。

如果一定要用一个便于记忆的比喻，可以这样记：**数据仓库更像“数据仓库房”，元数据知识库更像“这间仓库的说明书、索引卡和检索系统”。**
如果你更习惯用“表格”来记忆，先看下面这个总表：

| 组件 | 主要存什么 | 解决什么问题 | 典型使用时机 |
|-|-|-|-|
| `MySQL` 元数据库 | 表信息、字段信息、指标信息、字段与指标关系 | 保存最完整、最权威的结构化元数据 | 召回完成后回表取完整信息 |
| `Qdrant` 向量索引 | 字段与指标的向量表示 | 解决“用户换个说法也能召回”的问题 | 字段召回、指标召回 |
| `Elasticsearch` 全文索引 | 字段的实际取值 | 解决“问题里的自然语言值如何映射到真实字段值”的问题 | 字段值检索 |

> 出处：`ai-agents-from-zero/实战项目-电商问数/2-项目整体架构与智能体流程.md`

## 11. FLUX.1 Krea如何破除“AI感”

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1025 字

Black Forest Labs和Krea AI在分析文生图大模型的“AI感”时引用了古德哈特定律：**“当一个衡量标准变成目标时，它就不再是一个好的衡量标准。”**
从GAN时代生成猫狗花卉的早期阶段至今，图像生成技术已经取得很大进步。当今模型不仅能生成结构准确的人脸、肢体与手掌，还能理解精确数量关系、渲染复杂字体排版，甚至完成“宇航员骑马”这类复杂场景。

然而，AIGC大模型生成的图像通常具有一种容易被识别的“味道”：过度模糊的背景、蜡质般的皮肤纹理、乏味单调的构图等，这些问题共同构成了所谓的“AI感”。
![这张图片展示了一个提示信息，内容为“无法导入该图片，请从原文档中保存原图后重新上传”，该提示配有一个灰色的警示感叹号图标，处于浅灰色的背景中，用于告知当前无法正常加载所需图片，需要从原文档获取并重新上传对应原图，这张图对应的位置是文档中关于FLUX.1 Krea破除“AI感”的内容段落之间，作为文档中提及的待使用图片的加载异常反馈。](images/CcWlbmWXGoXswsx2JHbcHgaPnnb.webp)
业界长期过度关注模型的“智能程度”，并通过基准测试衡量空间关系、属性绑定、物体计数、文字渲染等能力。研究界在推进生成模型发展方面取得了显著成果，但在追逐技术能力和基准优化的过程中，早期图像模型的原生质感、风格多样性和创作灵性反而容易被边缘化。

在预训练阶段，FID和CLIP Score等指标对于衡量模型总体性能很有用；预训练之后，DPG、GenEval、T2I-CompBench和GenAI-Bench等评估基准主要衡量提示词遵循、空间关系、属性绑定和物体计数。它们并不能完整描述图像的主观审美质量。

在美学评估方面，LAION-Aesthetics、PickScore、ImageReward和HPSv2等评分模型多数是基于CLIP的微调变体，处理分辨率通常较低、参数量也相对有限。随着图像生成大模型能力提升，这类旧有美学评分模型已经很难独立承担高质量审美评估。

例如，常被用于筛选训练图像的LAION-Aesthetics模型存在明显偏好：更容易选择女性形象、模糊背景、柔化纹理和高亮度图像。美学评分器与图像质量过滤器可以有效筛除劣质图像，但依赖它们筛选训练数据，也会给模型先验注入隐性的审美偏差。
![该图片为无法正常导入的提示内容，提示文字为“无法导入该图片，请从原文档中保存原图后重新上传”，附带一个灰色的感叹标识，整体背景为浅灰色。该图片对应文档中关于FLUX.1 Krea破除“AI感”相关内容的位置，原本应是与该技术相关的辅助示意类图片，但此时呈现的是图片导入失败的提示信息，无法提供对应技术内容的直观呈现。](images/GD5mbbMlzoyvTHx3b2dcawsDn1c.webp)
尽管基于视觉语言模型的新一代美学评分器正在出现，核心问题仍然是：**人类偏好与美学判断具有高度主观性，无法被简单压缩为一个数字。** 要在提升模型能力的同时避免滑向“AI感”，需要精细的数据策划，以及对模型输出进行充分校准与微调。

> 出处：`AIGC-Interview-Book/AIGC图像创作&AI绘画基础/02_Stable Diffusion&FLUX系列大模型基础.md`

## 12. EasyPhoto的训练流程

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1008 字

EasyPhoto训练阶段的目标，是把用户照片中真正稳定的身份特征提取出来，再训练成一个可复用的个人LoRA。这里最关键的不是“开始训练”这个动作，而是训练前后的一整套筛选和验证机制。
它的训练流程可以拆成五层：

1. **人脸检测与对齐。** 先定位人脸区域和关键点，再用仿射变换把眼睛、鼻子、嘴角等位置对齐到更标准的坐标系，减少旋转、裁剪和轻微姿态差异。
2. **身份特征提取与样本排序。** 用CurricularFace、ArcFace这类人脸识别模型提取身份Embedding，再结合人脸偏移角度、清晰度、质量评分筛出更像本人、更适合训练的照片。
3. **参考正脸选择。** 从用户照片中选择更接近正脸、质量更高、身份更稳定的样本，作为后续人脸融合、姿态对齐和模板重建的重要参考。
4. **人像分割与修复。** 通过显著性分割、人像Mask、人脸框裁剪等方式减少背景、服装、复杂噪声对训练的干扰；对低清、模糊、压缩严重的照片做人脸修复、超分和美肤。
5. **LoRA训练、验证与融合。** 在训练过程中保存多个checkpoint，用模板图验证人脸相似度和图像质量，再选择或融合更稳定的LoRA权重，而不是简单相信最后一步一定最好。

这套流程的核心判断是：**训练式人像一致性不是把所有用户照片都喂给LoRA，而是先把照片变成高质量、身份一致、背景干扰少的训练资产。** 否则LoRA学到的就不只是“这个人是谁”，还会包括模糊、噪点、错误角度、美颜痕迹和杂乱背景。
![图片展示的是文档中“EasyPhoto的训练流程”部分内容中的一处提示信息。画面背景为浅灰色，中间有一个黄色感叹号图标，旁边文字为“无法导入该图片，请从原文档中保存原图后重新上传。”该图片与上下文紧密相关，上下文在介绍EasyPhoto训练过程中保存多个checkpoint、用模板图验证人脸相似度和图像质量等内容，此提示信息可能是因图片未能正常导入而出现，提醒用户从原文档保存原图后重新上传。](images/TraGbbmRyofQ3nxDtaxc6bbJn2d.webp)
我们可以用下面这张表总结EasyPhoto训练阶段各模块的作用：

| 训练模块 | 核心输入 | 核心输出 | 解决的问题 |
|-|-|-|-|
| 人脸检测与对齐 | 用户原始照片 | 对齐后的人脸区域 | 消除旋转、裁剪和姿态差异 |
| 身份特征提取 | 对齐人脸 | 人脸Embedding/相似度 | 选择更像本人的训练样本 |
| 人像排序 | 相似度、角度、质量分 | Top-K训练样本和参考正脸 | 避免低质样本污染LoRA |
| 分割与修复 | 原图、人像Mask | 更干净的训练图 | 减少背景、低清和压缩噪声干扰 |
| LoRA训练与融合 | 清洗样本、Caption、验证图 | 稳定个人LoRA | 获得可复用身份权重并降低偶然性 |

> 出处：`AIGC-Interview-Book/AIGC图像创作&AI绘画基础/04_ControlNet以及AIGC主流可控生成技术基础.md`

## 13. 高性能Attention重构具体做了哪些工作

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 1003 字

**回答：**

回答应围绕一次真实优化讲清“原来慢在哪里、改了什么、为什么有效、如何验收”。可以先列出工作负载：GPU 型号，模型与 attention 类型，batch、query/KV 长度、head 数、head dimension、dtype，以及是否 causal、是否包含 KV cache。只说“用了 FlashAttention”不足以说明自己做了重构。
典型工作可以分为四层，按实际参与范围选择展开：

| 层次 | 可实施的改动 | 要证明的收益 |
|-|-|-|
| 计算与访存 | 分块计算、在线 softmax、融合缩放与 mask | 减少 HBM 往返和中间张量 |
| 并行与布局 | 选择 tile、warp 数和流水级数，优化 Q/K/V 布局 | 减少访存不合并、同步等待与资源浪费 |
| 形状与阶段 | 区分长序列 prefill、单 token decode、变长 batch | 避免一种 kernel 配置覆盖所有形状 |
| 框架接入 | 算子注册、dispatch、回退分支与回归测试 | 真实模型调用到新实现，且质量和兼容性不退化 |

例如朴素实现会把 $`QK^T`$ 和 softmax 结果存入全局显存，而分块融合实现只保留局部块和归一化统计，降低 IO。这个例子解释的是机制，不能当作自己已经完成的项目经历。

验证先与可信参考实现比较输出；训练算子还需比较梯度。覆盖非整块长度、不同 stride、padding、causal mask、GQA 和极端数值，再测冷启动与稳态、单算子与端到端。最终报告固定条件下的延迟分布、吞吐、峰值显存和误差，而非只报一个最好形状的加速比。
**把“重构”说具体，还应交代保留的语义。** dropout、causal 对齐、padding mask、非连续 stride、GQA 头映射和输出 dtype 都属于接口契约。例如 query 长度与 KV 长度不相等时，三角 mask 是左上对齐还是右下对齐，会直接改变可见 token；不同库默认约定可能不同，不能只在正方形 attention 上对齐一次输出就验收。
如果做训练路径，前向少存一个矩阵不等于反向免费。需要说明保存了哪些归一化统计、哪些量在 backward 重算，dropout 的随机数是否可复现，以及额外计算换来了多少激活显存节省。对于真实服务，要把新 kernel 的 shape 选择规则和回退条件写进集成测试。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/快手高频面试题.md`

## 14. Repository 和 Client 怎么组装

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 990 字

有了 Session，就可以创建 MySQL Repository：

```Python

async def get_meta_mysql_repository(
    session: Annotated[AsyncSession, Depends(get_meta_session)],
) -> MetaMySQLRepository:
    """基于请求级 Session 创建元数据仓储"""
    return MetaMySQLRepository(session)
async def get_dw_mysql_repository(
    session: Annotated[AsyncSession, Depends(get_dw_session)],
) -> DWMySQLRepository:
    """基于请求级 Session 创建数仓仓储"""
    return DWMySQLRepository(session)

```

Qdrant 和 ES Repository 使用的是应用启动阶段已经初始化好的客户端：

```Python

async def get_column_qdrant_repository() -> ColumnQdrantRepository:
    """创建字段向量检索仓储"""
    return ColumnQdrantRepository(qdrant_client_manager.client)
async def get_metric_qdrant_repository() -> MetricQdrantRepository:
    """创建指标向量检索仓储"""
    return MetricQdrantRepository(qdrant_client_manager.client)
async def get_value_es_repository() -> ValueESRepository:
    """创建字段取值全文检索仓储"""
    return ValueESRepository(es_client_manager.client)

```

Embedding 客户端也是同样的思路：

```Python

async def get_embedding_client() -> HuggingFaceEndpointEmbeddings:
    """获取应用启动阶段初始化好的 Embedding 客户端"""
    return embedding_client_manager.client

```

> 出处：`ai-agents-from-zero/实战项目-电商问数/16-查询接口实现与依赖组装.md`

## 15. 如何判断是哪一层在漂

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 973 字

先按时间画出身份相似度、结构误差或轨迹偏差，而不是只比较首尾帧。若误差随距参考帧的时间间隔持续增大，再做最小对照：递推模型可将历史生成帧替换为真实帧；分段模型可缩短分段并增加参考锚点；编辑任务可替换运动估计或关闭多次传播。哪项对照显著压低误差增长，主因通常就在哪条链路。

缓解漂移通常依赖周期性重锚定、跨段状态或记忆、重叠区域一致性，以及更可靠的对应关系。具体方案要看偏差来自生成历史、条件衰减还是传播误差，不能统一归因于“模型不稳定”。

> **面试速答**：漂移是随时间累积的持续偏离。递推生成常见误差回灌，整段生成可能受长程交互和条件保持不足影响，视频编辑还会累积对应与传播误差；定位时要看误差随时间的增长曲线，并逐条替换历史输入、参考锚点或运动传播链路。

参考资料：[Video Diffusion Models](https://arxiv.org/abs/2204.03458)、[Phenaki](https://arxiv.org/abs/2210.02399)、[TokenFlow](https://arxiv.org/abs/2307.10373)

## 4.1.6.4 面试问题：什么是 flicker？它与漂移有什么区别，如何定位来源？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

Flicker 指亮度、颜色、纹理、边缘或局部细节在相邻帧间快速、不合理地波动。判断时要先补偿正常运动：主体移动造成的像素变化属于有效动态，运动对齐后同一表面仍反复明暗或改变纹理，才更接近 flicker。

**它与漂移的差别在时间形态。**

漂移通常缓慢积累，并在后续帧保留偏差；flicker 往往在相邻帧间来回波动，不一定形成持续偏移。例如人物面部越来越不像属于身份漂移，肤色每帧忽明忽暗则更接近 flicker。两者可以同时出现，但排查方法不同。

**来源通常落在三段链路上：**

- **生成主干**：逐帧随机性过强或跨帧交互不足，使纹理和边缘各自采样。
- **对应与遮挡处理**：运动估计错误、遮挡掩码不准，会把对齐残差表现成局部闪烁或重影。
- **解码与后处理**：VAE 解码、超分、插帧、颜色处理或压缩设置不一致，可能引入新的高频波动。

> 出处：`AIGC-Interview-Book/AI视频基础（精华版）/01_AI视频基础概念.md`

## 16. 还有，大一暑假找实习有可能吗

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 970 字

答：你才大一，真的很佩服，我觉得早点进入实验室，有导师带特别好。好的，进入正题。我觉得，大一也刚刚开始学编程（如果是浙江的学生，学的稍微早一点），所以你说的coding能力不强是因为时间的问题。按优先级来说，深度学习>数据结构。深度学习，教程和实战你都有了，我觉得已经领先很多人了，接下来就是继续打基础做实验，如果有时间的话，竞赛也可以多多参与。大学期间，参加几个AI竞赛，拿个名次，这都是十分宝贵的经验，简历上也好看。至于数据结构与算法，我建议平时定个学习计划就行，比如一周刷10道 Leetcode题目（刷题，肯定也要看对应的知识点）。再聊一下实习，大一找实习，完全没问题，即使是AI方向。多投一点公司（大公司也问题），感受一下行业。另外，建议以Python或者C++为主，好好学习一下编程。（我默认以Python和C++是一定要会的，特别是后者，因为很多人只会Python了，这其实就没有优势了）。如果你当前的项目没有用到C++，我建议是你可以看一下Caffe的源码（跟DL强关联），然后教学视频找找侯捷的，书本的话《C++ Primer》就行了。加油！

**8.38 您好，我是武汉大学计算机专业的，今年大三，请问想找机器学习算法岗这一类的如果找到实习以后找工作会不会有一点优势？现在互联网公司秋招算法岗招本科生的多不多？不知道找到实习了可不可以弥补本科生相较于硕士的劣势，我不太考虑读研，感谢星主抽出时间回答！谢谢！**

答：实习对找工作来说，是很大的优势。我觉得大厂的实习，已经和学历不相上下了，因为这是直接体现你"专业性"的一个标识。算法岗，本科生应该会名额的，但还是比较少。为什么呢？我觉得是有些本科生不会接触这个太方向性的工作，说白了，有些学校（普通的学校吧）本科就不会涉及DL等方向，所以这使得本科同学会这相关专业的人就很少，以至于企业相对招的会比较少。因为我是读研再去找这相关岗位的，所以我没有那种本科找这类工作的体验。我的建议是，一定要去实习，而且是大公司（我觉得你的学历就蛮ok的），然后你在实习的时候，就可以了解公司对本科生招聘的情况（特别是你投递的这个方向）。虽然你不考虑考研，但我还是建议你读研。就武汉而言，小米、华为和斗鱼，应该算是不错的IT公司了，而且应该都能提供这些实习生岗位。（小米实习的性价比高一点）。加油！

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md`

## 17. 三种模式对比

> 被问 **1** 次｜来源：zero2Agent｜答案 959 字

|  | 首页模式（`--home`） | 标准话题（`?type=`） | Subject 话题（`creation/subject`） | 搜索模式（`--search`） |
|-|-|-|-|-|
| 数据源 | 牛客首页推荐流 | 牛客标准话题 API | 牛客专题无限滚动页 | 牛客搜索页 `/search/all?type=all&searchType=顶部导航栏&subType=818` |
| 筛选方式 | `--keyword` 按标题和摘要过滤 | 可叠加 `--keyword` 和日期区间 | 可叠加 `--keyword`；日期区间不适用 | `query` 在面经分类内检索；可用日期区间 |
| 翻页方式 | 每批多次连续下拉 | `home/tab/content?pageNo=N` | 初始可见页后每页触发一次加载，等待 URL/高度增长 | 客户端点击分页并确认页码与结果 URL |
| 适用场景 | 发现个性化推荐内容 | 按时间遍历面经 | 完整扫描指定专题 | 精准搜索公司、岗位或主题 |

三种模式都会按文章 URL 跨页去重；页码不存在、切换失败或某一页没有新增结果时会提前停止，避免重复抓取旧页。

搜索模式先收集每页 URL，再逐篇打开详情解析可验证的发布日期；“今天”“昨天”等相对时间仅在实时详情读取时按 Asia/Shanghai 转换为绝对日期，历史文件中的相对时间不会按重跑日期重新解释。日期区间外或无法验证发布日期的文章不会进入本轮索引、manifest 或合集。索引在详情过滤完成后生成，因此不会留下列表阶段的越界条目。

写盘前还会扫描整个 Skill 数据区内 `nowcoder-output*` 和 `nowcoder-agent-excellent-full` 的单篇 Markdown `**来源**` URL；URL 会先移除查询参数、锚点和末尾斜杠再比较。重跑命中同一来源时直接复用已有正文，也不在新目录生成单篇副本。标题相同但来源 URL 不同的帖子仍分别保留。

`creation/subject/<uuid>` 会进入专用滚动分页：`--pages 1` 只取初始可见结果，后续每页触发一次加载并等待 URL 数或页面高度增长；连续一页没有新增 URL 时停止。其他非标准话题 URL 仍回退为连续滚动。滚动模式无法可靠获得列表发布时间，传入的 `--since/--until` 会明确标记为未应用。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/SKILL.md`

## 18. DWMySQLRepository 如何获取数据库信息

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 950 字

项目对应文件路径：`shopkeeper-agent/app/repositories/mysql/dw/dw_mysql_repository.py`

```Python

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
class DWMySQLRepository:
    """负责查询数仓真实表结构和字段样例值"""
    def __init__(self, session: AsyncSession):
        self.session = session
    async def get_db_info(self):
        """读取当前数仓数据库的方言和版本，供 SQL 生成提示词使用"""
        sql = "select version()"
        result = await self.session.execute(text(sql))
        version = result.scalar()
        # dialect 来自 SQLAlchemy 当前绑定的数据库方言，例如 mysql
        dialect = self.session.bind.dialect.name
        return {"dialect": dialect, "version": version}

```

这里获取了两个信息。
第一，数据库版本：

```SQL

select version()

```

这条 SQL 在 MySQL 中会返回当前数据库版本。因为结果只有一行一列，所以代码里直接使用：

```Python

version = result.scalar()

```

`scalar()` 适合取单个值，比 `fetchall()[0][0]` 更直观。
第二，数据库方言：

```Python

dialect = self.session.bind.dialect.name

```

当前项目使用 SQLAlchemy 管理数据库连接，`dialect.name` 可以拿到当前连接对应的数据库类型，比如：

```Plaintext

mysql
postgresql

```

在真实企业项目里，数据仓库类型往往比较固定，比如长期使用 Hive、ClickHouse 或 Doris。这种情况下，方言和版本也可以直接写在配置里，不一定每次动态查询。本项目动态获取，是为了让教程代码更完整，也方便本地环境变化时自动更新。

---

> 出处：`ai-agents-from-zero/实战项目-电商问数/13-SQL生成前的信息过滤与补全.md`

## 19. OpenAI的理解

> 被问 **1** 次｜来源：LLMForEverybody｜答案 949 字

作为老大哥，在被Anthropic的MCP夺走Function Call的主导地位后，OpenAI想在Agent的行业标准上插上一脚，为此，他们在2025年4月发表了一篇名为《A practical guide to building agents》的文章。

但由于Anthropic珠玉在前，OpenAI的这篇文章一经问世便招到了攻讦，冲在最前的就是我们开发者耳熟能详的Harrison Chase，LangChain的创始人。他发表了《How to think about agent frameworks》来回怼了OpenAI.

> 作为吃瓜群众，我认为一个可能的原因是Anthropic在他们的博客里推荐了LangGraph，但OpenAI在文章里提到了声明式和非声明式图的区别(这一点是LangGraph和LangChain经常被攻击的点)，并暗指了LangGraph的缺点.

我们来看下Open AI的核心思想:
延续了Anthropic对Agentic system的定义，OpenAI也认为Agent会有workflow这种状态，不过他们把一种情况排除在外：

虽然集成了LLM，但是LLM没有用来控制workflow的应用，不属于与Agent。

> 原文是：Applications that integrate LLMs but don’t use them to control workflow execution—think simple chatbots, single-turn LLMs, or sentiment classifiers—are not agents.
> 我个人认为其实不用严格考虑应用属不属于Agent

OpenAI在他的文章里，给出了四个关键词：model，tool，instruction，orchestration，其中，orchestration也可以是tool的一部分.
同时，作为老大哥，OpenAI等大厂需要比其它小公司更关注安全方面的事情，为此他们单独开辟了一章来讲Guardrails
![这张图片显示无法正常导入，提示需要从原文档中保存原图后重新上传。该图片所处的上下文是关于OpenAI对Agent相关内容的讨论，涉及OpenAI提出的四个关键词、大厂需关注的安全相关Guardrails章节，以及OpenAI对Agent的理解更偏向Anthropic文章中的Agent而非Agentic Systems的内容，这个图片是该文档内容里的相关配图，但因无法导入未显示实际内容。](images/A9bWbgyPGoCXadxkwl6co6zInBe.webp)
如果你看这篇文章，你会发现其对Agent的理解更多的就是Anthropic文章中的Agent，而不是Agentic Systems.

> 出处：`LLMForEverybody/07-第七章-Agent/如何设计智能体架构：参考OpenAI还是Anthropic.md`

## 20. monitor 如何找到对应 WebSocket

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 939 字

项目对应文件路径：`deepsearch-agents/app/api/monitor.py`
`monitor._emit(...)` 会先组装统一消息：

```Python

payload =
    "type": "monitor_event",
    "event": event_type,
    "message": message,
    "data": data or
    "timestamp": datetime.datetime.now().isoformat(),
}

```

然后取当前任务的 `thread_id`：

```Python

thread_id = get_thread_context()

```

再通过 WebSocket 管理器发送：

```Python

manager_loop = self.websocket_manager.loop
if manager_loop and thread_id:
    self._send_to_websocket(payload, thread_id, manager_loop)

```

这里的关键是：`thread_id` 不是从每一个工具函数参数里传进来的，而是通过 `ContextVar` 读取。
上一章 `run_deep_agent()` 开始时会写入：

```Python

session_dir_token = set_session_context(session_dir_str)
session_id_token = set_thread_context(session_id)

```

于是深层工具或 `monitor` 可以这样拿上下文：

```Plaintext

run_deep_agent 设置 thread_id 和 session_dir
  -> 工具 / monitor 在深层调用中读取 ContextVar
  -> monitor 根据 thread_id 找 WebSocket
  -> ConnectionManager 推送给正确前端

```

这层关系弄清楚后，就不会误以为工具函数要自己保存 WebSocket。工具只需要调用 `monitor.report_tool(...)`，子智能体调用只需要走 `monitor.report_assistant(...)`，最终结果走 `monitor.report_task_result(...)`。

> 出处：`ai-agents-from-zero/实战项目-深度研搜/14-FastAPI接口与项目闭环.md`

## 21. 一线实践：生成器的典型场景

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 916 字

**1. 流式处理 LLM 返回**

```Python

import openai
client = openai.OpenAI()
def stream_chat(prompt: str):
    stream = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        stream=True,
    )
    for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta  # 边收边用，不等全部生成完
for token in stream_chat("介绍一下生成器"):
    print(token, end="", flush=True)

```

**2. 大文件 ETL / 预处理**

```Python

import json
def transform_logs(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            rec = json.loads(line)
            if rec.get("level") == "ERROR":
                yield {"ts": rec["ts"], "msg": rec["msg"][:200]}

```

**3. 管道式组合（惰性求值）**

```Python

def numbers(n):
    for i in range(n):
        yield i
def square(seq):
    for x in seq:
        yield x * x
def is_even(seq):
    for x in seq:
        if x % 2 == 0:
            yield x

# 全程不落地中间 list

result = list(is_even(square(numbers(100))))

```

生成器适合「流式、大体量、不需要反复访问」的数据；需要随机访问或多次遍历时，应转成 list。

## 3.Python中装饰器的相关知识

装饰器允许在不修改原函数代码的前提下，向函数添加额外功能。本质是一个接收函数、返回新函数的高阶函数。

> 出处：`AIGC-Interview-Book/编程基础：Python/Python进阶知识高频考点.md`

## 22. 「电商问数」主要做了什么

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 915 字

理解了数据仓库和维度建模之后，我们再来看「电商问数」的核心目标，就会更清楚。
很多同学第一次接触 `NL2SQL` 时，都会先想到一个最直接的做法：把用户的问题直接交给大模型，再配上一句提示词，比如“请帮我把这个问题转换成 SQL”，让模型自己生成查询语句。

这个思路听起来很自然，但在真实项目里通常是不够的。原因很简单：大模型本身并不知道你当前的数据仓库里到底有哪些表、每张表里有哪些字段、字段之间如何关联、哪些字段是维度、哪些字段是度量值。如果缺少这些上下文，它就很难稳定地生成正确 SQL。

那我们是不是可以把整个数据仓库的表结构、字段信息一次性全都塞进提示词里，再交给大模型呢？这看起来像是一个解决办法，但实际也存在明显问题：

- 数据仓库中的表通常很多，字段也很多，提示词很容易变得过长
- 大模型的上下文长度有限，表和字段太多时容易超出上限
- 即使没有超出上限，过多的无关信息也会干扰模型判断，并拖慢响应速度

所以，真正可行的思路并不是“把所有表都交给大模型”，而是先为**数据仓库**构建一套**元数据知识库**，再围绕用户问题召回最相关的表、字段、字段取值和指标说明，然后把这些上下文交给大模型生成 SQL。

如果你现在对“元数据知识库到底是什么、它和数据仓库是什么关系、系统具体是怎么召回的”还没有完全看懂，也没有关系。这里先抓住主线就够了：**数据仓库负责存放分析数据，元数据知识库负责帮助智能体理解这些数据，智能体再基于两者完成查数。**
更细的系统架构、同步过程、召回机制和执行流程，会在下一章 第 2 章 项目整体架构与智能体流程 里展开说明。
比如用户输入：

- 统计华北地区的销售总额
- 统计各地区销量排行前三的商品

系统最终要做到的，不是泛泛而谈地“解释问题”，而是真正生成可以执行的 SQL，并给出可靠结果。这就是“问数智能体”和普通聊天助手最大的区别。

也可以把它看作一种**先检索相关元数据，再生成 SQL** 的思路。后面讲系统架构时，我们再正式展开它和 `RAG` 思路之间的关系。也正因为如此，本项目后续的重点不只是“怎么调用大模型”，更重要的是“怎么把元数据组织好、检索好、利用好”。

> 出处：`ai-agents-from-zero/实战项目-电商问数/1-项目概述与数仓基础.md`

## 23. 联合索引 (tenantid, status, createdat) 在哪些情况下无法充分利用

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 911 字

**回答：**

这个索引按三列的字典序排列：先按租户，再按状态，最后按创建时间。要分别判断它能否缩小扫描区间、能否在索引层过滤、能否覆盖查询，以及能否提供所需顺序。“后面的列没用于区间定位”不等于“后面的列完全没用”。

| 查询形态 | 典型行为与边界 |
|-|-|
| `tenant_id = ? AND status = ? AND created_at >= ?` | 等值前缀后接时间范围，适合构造窄扫描区间 |
| `status = ? AND created_at >= ?` | 缺少租户前缀，通常无法直接定位连续小区间；部分符合条件的查询可能采用 skip scan，不能依赖它兜底 |
| `tenant_id = ? AND created_at >= ?` | 可按租户定位，但时间条件通常跨多个状态分组；可能扫描租户较大区间后过滤 |
| `tenant_id = ? AND status > ? AND created_at = ?` | `status` 的范围通常限制继续用时间列收窄连续区间；时间列仍可能用于索引条件下推 |
| `tenant_id = ? ORDER BY created_at` | 多个状态内分别有序，不保证租户下所有记录按时间全局有序，可能需要额外排序 |

`status IN (...)` 可以被优化为多个等值分支，不能简单归入“范围后面都失效”。多列范围端点的细节也应以执行计划为准。其他常见问题包括对索引列使用不匹配的函数表达式、某些隐式类型或字符集转换、低选择性导致大量回表、统计信息与真实分布偏差。

对于字符列，`LIKE 'abc%'` 有机会转为前缀范围，`LIKE '%abc'` 或 `'%abc%'` 通常无法用普通 B+Tree 定位起始范围，前者不能被泛称为“前缀匹配失效”。覆盖索引扫描仍可能发生。

用 `EXPLAIN` 或在可控环境使用会实际执行查询的 `EXPLAIN ANALYZE`，检查访问类型、使用的键部分、实际扫描和返回行数、`Using index condition`、回表及排序开销。根据租户规模、状态分布和查询负载决定是否增加 `(tenant_id, created_at)`，同时计算索引维护的写入成本。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/百度高频面试题.md`

## 24. 一线实践：什么时候必须分清

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 911 字

**1. 配置/超参对象被多个组件共享时**

```Python

base_cfg = {"lr": 1e-4, "layers": [12, 24, 36]}

# 错误：改 trainer 的 layers 会同时改掉 eval 的

trainer_cfg = base_cfg
eval_cfg = base_cfg

# 正确：需要独立可变副本时用深拷贝

import copy
trainer_cfg = copy.deepcopy(base_cfg)
eval_cfg = copy.deepcopy(base_cfg)
trainer_cfg["layers"].append(48)

# eval_cfg["layers"] 不受影响

```

**2. 缓存历史消息 / 对话上下文**

```Python

history = [{"role": "user", "content": "hi"}]
snapshot = history.copy()       # 浅拷贝：append 历史不影响 snapshot 长度

# 但若原地改 history[0]["content"]，snapshot 也会变

snapshot = copy.deepcopy(history)  # 彻底隔离

```

**3. Torch 张量与自定义对象**

```Python

import torch
a = torch.randn(3, 3)
b = a.clone()              # 推荐：张量自己的拷贝语义
c = copy.deepcopy(a)       # 也可用，但 clone/ detach 语义更清晰
d = a.detach().clone()     # 断梯度 + 拷贝

```

经验法则：默认优先浅拷贝；只有当子对象会被原地修改且不希望波及副本时，才用 deepcopy（深拷贝大对象成本高）。

## 5.Python的垃圾回收机制

在Python中，使用引用计数进行主路径回收；通过标记-清除解决容器对象的循环引用；再通过分代回收提高扫描效率。

> 出处：`AIGC-Interview-Book/编程基础：Python/Python进阶知识高频考点.md`

## 25. 如果两个 List 变成无法整体排序的无限序列，应该如何处理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 888 字

**回答：**

要先定义无限流的有序性、交集时间范围和结果语义。对尚未到来的元素无法宣告它永远不会出现，所以无限流没有普通有限数组那样的“全部处理完成”。

如果两条流天然全局有序，可以维护两个当前值做流式归并，在发现相同值时输出；读取要配合异步等待和背压。若某条流停滞，或者无限重复同一值而不前进，某些更大值的判断可能永远不能完成。有序并不自动保证持续进展。

如果两条流任意无序，又要求“全历史、精确、无遗漏”的交集，在无界取值域下就必须保存可能在未来匹配的历史信息；最坏状态会随不同值数量增长。把状态移到外存可缓解内存压力，但不会使总状态变为常数。

工程上通常选择三种明确契约之一：限定事件时间窗口并使用 watermark 与允许迟到策略；将全历史状态落在可扩展的持久化 KV 中；或者在业务允许时采用近似过滤，再由精确存储复核。watermark 只在既定迟到假设下允许清理状态，过晚数据如何补偿或丢弃必须显式定义。

精确集合交集的基本流式状态可以用每个键两位标记表达，下面代码展示逻辑，字典只是演示性的内存实现：

```Python

def intersect_events(events):
    seen =
    for side, value in events:
        if side not in ("A", "B"):
            raise ValueError("side must be A or B")
        bit = 1 if side == "A" else 2
        before = seen.get(value, 0)
        after = before | bit
        seen[value] = after
        if before != 3 and after == 3:
            yield value

```

该函数在某值第一次被两侧共同观察到时输出一次，之后保留状态防止重复输出。哈希访问平均按 $O(1)$ 计，处理 $N$ 条事件的期望时间为 $O(N)$，状态为 $O(D)$，其中 $D$ 是历史不同值数量。生产中需按 key 分区，将状态更新、消费位点与输出通过事务或一致性 checkpoint 协调；否则故障重放可能造成漏发或重发。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/字节跳动高频面试题.md`

## 26. 二面追问：每一层为什么这么设计？哪一层最容易出问题

> 被问 **1** 次｜来源：agent-interview-hub｜答案 882 字

##### 📌 京东 Agent 开发暑期一面（2026）

**来源**: [牛客公开页面](https://www.nowcoder.com/discuss/876932752833077248)
**核心考点：**

1. Agent workflow 如何拆分和编排
2. 电商 RAG 知识库怎么设计
3. 意图识别如何评估
4. Redis 向量检索、HNSW 索引如何解释
5. 幻觉兜底和转人工策略

---

##### 📌 理想汽车大模型算法实习面经

**来源**: [知乎公开页面](https://www.zhihu.com/en/article/680860432)
**核心考点：**

1. 完整 RAG 输入输出链路
2. 数据集规模、SFT 与部署效率
3. CoT / ToT 的适用边界
4. vLLM 等推理框架如何提升部署效率
5. RAG 项目上线后遇到的问题如何复盘

---

##### 📌 米哈游 AI Agent 开发提前批一面（2026-08）

**来源**：[牛客公开页面](https://www.nowcoder.com/discuss/916476300372500480)
**核心考点：**

1. AI coding 如何划分人机边界并设置质量门禁
2. 模型幻觉、事实性和忠实度如何分层治理
3. Skill 与 MCP 的职责边界和组合方式
4. Agent 项目如何说明状态、工具、可靠性与评估指标
5. Memory、RAG、工具调用和多步奖励如何设计
6. Python 装饰器与数据筛选类现场编码

> 该来源包含较完整的答题解析，适合作为复习材料；阅读时仍需结合自身项目经验组织答案。

---

##### 💡 关键观察

当前 Agent 岗位已不限于大厂，携程、快手、比心等公司都在招。面试核心一致：

- **RAG 全链路**是必考
- **Agent 记忆机制**是高频难点
- **项目实操能力**比理论更重要

> 出处：`agent-interview-hub/通用知识/其他公司面经-快手携程等.md`

## 27. 为什么上市第一天就值3.28万亿元

> 被问 **1** 次｜来源：llm-master｜答案 878 字

![这张配图围绕“3.28万亿，买的是未来”的主题展开，画面中有多个佩戴眼镜、手持“竞拍”标识的人物，分别对应标注AI服务器小模型、国产供应链工具箱、稀缺门票、利润转正的天平的展区，核心区域标注“稀缺资产”；右侧还有一个拟人化的芯片形象，旁边立有写着“预期未兑现”的指示牌，整体以卡通形式呼应文档中长鑫上市首日3.28万亿元市值相关的内容，传递出该市值所关联的稀缺性特征与预期相关的指向。](images/We7KbMhK2oBWhVxKfYgcYk9bnzh.webp)
先把几个容易混淆的估值数字拆开。
[发行资料](https://kcb.cnstock.com/p/xg/detail/688825)显示，长鑫发行价8.66元，对应发行后市值约5791.9亿元，按2025年利润计算的摊薄市盈率是308.92倍。

上市首日收盘价49元，总市值约3.28万亿元。再拿2025年归母净利润去除，静态市盈率已经接近1750倍。
但市场买的显然不是2025年那18.75亿元利润。
如果非常粗暴地把2026年一季度247.62亿元归母净利润乘以4，得到约990亿元，3.28万亿元对应约33倍市盈率。
这两个数字一个接近1750倍，一个只有33倍，差了五十多倍。
问题不在数学，而在分母：**市场正在赌2026年一季度代表一个新盈利台阶，而不是一次存储价格高点。**
长鑫的高估值，大概由六层预期叠起来：
**第一，盈利拐点。** 2025年还只是小幅盈利，2026年一季度已经爆发，静态利润严重低估了当前景气度。
**第二，AI存储周期。** AI服务器不只需要GPU，还需要HBM、服务器DRAM和更大的内存容量。市场相信存储供需偏紧会持续。
**第三，国产替代。** 中国是DRAM大市场，但长期高度依赖进口。长鑫是国内唯一实现规模化DRAM量产的IDM，战略价值不能只按普通周期股计算。
**第四，份额扩张。** 7.67%还不算高，但也意味着每抢下一个百分点，都是很大的收入空间。
**第五，A股稀缺性。** A股有芯片设计、设备和材料公司，但此前没有同体量的纯DRAM制造龙头。很多资金想配，能选的标的只有一个。
**第六，上市初期流通盘较小。** 首批无限售流通股约占发行后总股本6.73%。大量资金追逐相对有限的流通筹码，会放大首日价格。
所以3.28万亿元不是在给现有工厂贴价签。

**它是在一次性给未来几年价格、产能、良率、份额、国产替代和HBM可能性提前付款。**

这也正是估值最大的风险来源。

> 出处：`llm-master/docs/llm/news/cxmt-ipo-dram-barriers.md`

## 28. 指数加权平均为什么叫“指数”

> 被问 **1** 次｜来源：LLMForEverybody｜答案 873 字

之所以被称为“指数”，是因为它在计算平均值时，给予不同时间点的数据以指数级衰减的权重。

在每次计算时，新数据 $x_t$ 被赋予的权重是 $(1 - \beta)$，而之前的指数加权平均 $\text{EWA}_{t-1}$ 被赋予的权重是 $\beta$。由于 $\beta$ 接近 1，所以越早的数据其权重会以 $\beta$ 的多次方的速度迅速减小，这就是“指数”名称的来源。
将其展开计算$v_{100}$
$$v_{100} = 0.1 \cdot \theta_{100} + 0.9 \cdot 0.1 \cdot \theta_{99} + 0.9^2 \cdot 0.1 \cdot \theta_{98} + \cdots + 0.9^{99} \cdot 0.1 \cdot \theta_{1}$$
一般来讲，超过一定时间步后，前面的数据对最终结果的影响会变得非常小，当 $\beta = 0.9$ 时，$0.9^{99} \approx 1.0 \times 10^{-5}$，这意味着 $v_{100}$ 中的 $\theta_{1}$ 对结果的影响几乎可以忽略不计。一般来说，我们最多取到 $1/1-\beta$ 个时间步的数据，之后的数据对结果的影响可以忽略不计。
根据极限公式：
$$lim_{{x\to 0}}{(1-x)^{\frac{1}{x}}} = \frac{1}{e}$$
这边，当 $x= 1- \beta $时，${\beta^{\frac{1}{1-\beta}}} = \frac{1}{e}$

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（三）Momentum.md`

## 29. 为什么要做成“配置驱动”

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 869 字

这是本章最重要的设计思想之一。这里先把“配置驱动”这个词说清楚。它不是单纯指“项目里同时有脚本和配置文件”，而是指：**脚本本身不写死业务范围，而是由配置文件来决定这次要同步什么内容。**
脚本负责“怎么做”、配置负责“做哪些内容”。放到「电商问数」里，具体就是由配置文件来决定：

- 要同步哪些表
- 每张表里哪些字段要纳入元数据知识库
- 哪些字段需要把真实取值同步到 `Elasticsearch`
- 哪些指标要纳入知识库
- 指标和哪些字段相关

所以这里说的“配置驱动”，本质上就是：**不是代码决定同步什么，而是配置决定同步什么。**
很多同学一开始会想：“既然我要同步数仓元数据，那直接把所有表都扫一遍不就行了吗？”
理论上可以，但工程上通常不会这么做，原因至少有三个。

1. **不是所有表都值得同步**

真实数仓里往往会有很多表：中间表、临时表、废弃表、只服务某个离线任务的技术表。这些表即使真实存在，也未必适合暴露给问数系统。问数智能体真正关心的，通常只是其中一小部分“有业务意义、适合查询、适合解释”的表。

1. **数仓内容将来一定会有增量变化**

今天数仓里也许有 `100` 张表，明天可能又新增了 `10` 张。如果构建逻辑完全写死，每次新增表都得改代码，那维护成本会越来越高。

更合理的方式是：代码负责“怎么同步”、配置负责“同步哪些内容”。这样一来，新表上线时，只需要改配置，不需要动核心逻辑。

1. **字段是否同步真实取值也应该是可配的**

并不是每个字段都需要把真实取值同步到 `Elasticsearch`。
例如：`province`、`region_name`、`member_level` 这类字段，用户在自然语言里很可能直接说出它们的值，所以适合同步字段取值，建立全文索引。

但像 `order_id`、`customer_id`、`product_id` 这类技术标识字段，一般没有必要把取值全部写入 `Elasticsearch`。

因此，是否同步字段值，也应该交给配置来控制。这就是为什么项目里会专门设计一个 `YAML` 配置文件，作为同步脚本的输入。

---

> 出处：`ai-agents-from-zero/实战项目-电商问数/7-元数据知识库总览与构建入口.md`

## 30. 关键词如何变成字段候选

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 867 字

字段信息在第 9 章已经写入了 `Qdrant`。写入时，字段名、字段描述、字段别名都被转换成向量；查询时，关键词也必须转换成向量，才能在同一个向量空间里做相似度检索。

```Python

for keyword in keywords:
    embedding = await embedding_client.aembed_query(keyword)
    current_column_infos: list[ColumnInfo] = await column_qdrant_repository.search(
        embedding
    )

```

这一小段就是字段召回的核心：

```Plaintext

关键词文本
  -> Embedding 向量
  -> Qdrant 相似度搜索
  -> ColumnInfo payload

```

当前代码采用的是逐个关键词处理。关键词数量通常不多，这种写法最直观，也方便调试哪一个关键词召回了哪些字段。

如果后续关键词数量变多，可以把 Embedding 改成批量处理，减少 Embedding 请求次数：

```Python

keyword_list = list(keywords)
embeddings: list[list[float]] = await embedding_client.aembed_documents(
    keyword_list
)
column_info_map: dict[str, ColumnInfo] =
for keyword, embedding in zip(keyword_list, embeddings):
    current_column_infos: list[ColumnInfo] = await column_qdrant_repository.search(
        embedding
    )
    for column_info in current_column_infos:
        if column_info.id not in column_info_map:
            column_info_map[column_info.id] = column_info

```

这只是可选优化。本章先采用逐个处理，把召回流程讲清楚即可。

> 出处：`ai-agents-from-zero/实战项目-电商问数/11-关键词抽取与多路召回.md`

## 31. Rectified Flow核心原理（线性路径与终点预测）

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 861 字

Rectified Flow的核心思想是：先把噪声样本 $x_0$ 和数据样本 $x_1$ 配成一对，然后用线性插值构造中间点。

```LaTeX

x_t = (1-t)x_0 + t x_1

```

如果模型能在任意中间点上预测出合理的速度或终点，就可以通过ODE从噪声逐步走到数据。这里的“rectified”可以直观理解为：希望学习到更接近直线、少弯曲的生成轨迹，从而降低少步积分时的误差。
Rectified Flow将生成过程建模为一个确定性的常微分方程：

```LaTeX

\frac{dx(t)}{dt} = v(x(t), t), \quad t \in [0,1]

```

一种常见参数化是让网络 $f_\theta(x,t)$ 预测最终数据点，再由当前点和预测终点构造速度：

```LaTeX

v_\theta(x, t) = \frac{f_\theta(x,t) - x}{1-t}

```

这个参数化的直观含义是：在时刻 $t$ ，模型先估计最终干净数据点 $f_\theta(x,t)$ ，再让速度方向指向这个估计终点；剩余时间越短，速度尺度越大。训练时真实终点是 $x_1$ ，推理时终点由模型预测。

Rectified Flow的训练目标极其简单，就是最小化预测数据点与真实数据点之间的均方误差：

```LaTeX

\mathcal{L}_{\text{RF}} = \mathbb{E}_{t\sim\mathcal{U}(0,1),\, x_1\sim p_1,\, x_0\sim p_0} \left\| f_\theta\big((1-t)x_0 + tx_1,\ t\big) - x_1 \right\|_2^2

```

其中 $f_\theta(x,t)$ 是神经网络，直接预测干净数据点 $x_1$ 。生成时，我们可以使用欧拉法求解ODE：

```LaTeX

x_{t+\Delta t} = x_t + \Delta t \cdot \frac{f_\theta(x_t, t) - x_t}{1-t}

```

实际采样步数取决于模型规模、训练方式、时间步调度和ODE求解器；RF类模型通常更适合少步采样，但不是说任何RF模型都天然只需2-4步。

> 出处：`AIGC-Interview-Book/AIGC图像创作&AI绘画基础/01_扩散模型原理基础.md`

## 32. 显式运动表征什么时候仍有价值

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 861 字

需要像素级对齐、插帧、编辑传播、轨迹控制或分项评估时，光流和轨迹能提供清晰接口，也便于诊断条件是否生效。代价是估计误差会进入后续模块，光流本身也无法描述新显露区域的内容。因此，显式和隐式表征常被组合使用：隐式特征负责生成能力，显式线索提供局部约束或控制。

> **面试速答**：视频级训练目标和跨帧模块可以把运动隐式编码在时空特征中，所以模型不输入光流也能生成动态。显式光流或轨迹仍适合精确对齐、控制和诊断，但要处理遮挡与估计误差，二者通常是互补关系。

参考资料：[Video Diffusion Models](https://arxiv.org/abs/2204.03458)、[CoTracker](https://arxiv.org/abs/2307.07635)

---

# 4.1.6 时序建模基础：一致性、长程依赖、漂移与闪烁

> 时序一致性是总要求，长程依赖是建模能力，漂移和 flicker 是两类可观察的失败现象。漂移通常表现为偏差随时间逐渐累积，flicker 则多是相邻帧之间的快速抖动。先分清这四个概念，后续排查长视频生成和视频编辑问题才不会混在一起。

![图片展示了文档中关于时序建模基础部分内容的层级关系图。图中从上至下依次标注“时序一致性”“长程依赖”“漂移”“闪烁”，并用箭头表示各概念之间的层级关系。该图位于“4.1.6时序建模基础：一致性、长程依赖、漂移与闪烁”章节之后，是对上文提到的时序一致性、长程依赖、漂移与闪烁概念层级关系的直观呈现，帮助读者更清晰地理解这些概念间的关系。](images/ZLyQbVxBTo0RGUxaccdcERIhnee.webp)
图1-8 时序一致性、长程依赖与漂移、闪烁的层级关系

## 4.1.6.1 面试问题：什么是视频中的时序一致性？

**难度评分：⭐⭐⭐ (3/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

时序一致性要求视频状态沿时间合理演化：应该保持的内容不能无故改变，应该变化的内容要按运动、事件和条件正确变化。它不是“相邻帧越像越好”，也不能由单一指标完整衡量。

> 出处：`AIGC-Interview-Book/AI视频基础（精华版）/01_AI视频基础概念.md`

## 33. 为什么DDPM加噪声的幅度是不一致的

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 858 字

**核心结论：经典 DDPM 使用线性递增的** $\beta_t$ **作为有效基线，让信噪比从高到低逐步衰减，并在有限步数后接近标准高斯先验。线性不是唯一正确的调度，余弦等方案也可以通过重新分配信噪比取得更好的训练或采样表现。**
前向扩散过程的信噪比定义为：

```LaTeX

\text{SNR}_t = \frac{\text{信号方差}}{\text{噪声方差}} = \frac{\bar{\alpha}_t}{1-\bar{\alpha}_t}

```

其中累积乘积 $`\bar{\alpha}_t = \prod_{s=1}^t (1-\beta_s)`$ 。

线性递增的 $\beta_t$ 会使 $\bar{\alpha}_t$ 持续下降，从而让 $\text{SNR}_t$ 从高到低平滑衰减。这意味着噪声相对于信号的比例会逐步增加，并且前向过程更平滑，不会过早破坏全部结构，也不会到最后仍保留过多信号。
**为什么DDPM中不能用固定幅度的加噪？** 如果 $\beta_t$ 固定为常数，结果取决于这个常数的大小：

- 当 $\beta_t$ 过小时： $\bar{\alpha}_t$ 衰减过慢，需要更多步数才能接近先验，训练和采样成本上升
- 当 $\beta_t$ 过大时：前几步破坏过多结构，单步反向近似更难，训练信号也会变差
- 即使固定 $\beta_t$ 在数学上可行，也未必能在给定的有限步数内均衡覆盖重要的信噪比区域

DDPM论文中选择线性调度的两个关键依据：

1. 保证 $L_T \approx 0$ ：当 $T=1000$ 时， $\bar{\alpha}_T \approx 0$ ， $x_T$ 几乎完全服从标准高斯分布，先验 $p(x_T)=\mathcal{N}(0,I)$ 与真实后验 $q(x_T|x_0)$ 几乎一致，变分下界的常数项可以忽略
2. 让反向过程易于近似：高斯前向链的真实后验 $q(x_{t-1}|x_t,x_0)$ 具有解析高斯形式；较小的单步噪声也使不带 $x_0$ 的反向条件分布用单个高斯拟合更合理。但“后验可解析”来自高斯链结构，并非只由 $\beta_t$ 小这一点保证

> 出处：`AIGC-Interview-Book/AIGC图像创作&AI绘画基础/01_扩散模型原理基础.md`

## 34. Attention 就是在问"当前这个词,应该重点看句子里的哪些词?"

> 被问 **1** 次｜来源：llm-master｜答案 857 字

比如这句话:

> 小李说他昨天终于看懂了 Transformer

当模型处理"他"这个字时,它需要判断"他"指的是谁。
这时候,"他"这个位置就需要去"看"整句话,然后发现:

- "小李"这个位置的相关性最高
- "昨天""看懂了"等位置也有一些参考价值
- "了"这种虚词相关性很低

Attention 做的事,就是:

1. **计算相关性**:当前词和所有词的相关度分数
2. **归一化**:把分数转成概率分布(加起来等于1)
3. **加权聚合**:用这些概率去加权提取信息

这三步,就是 Attention 的全部核心。
我们用一个超简单的句子来演示:

> **远方有颗苹果树**

假设经过 embedding 后,每个字变成一个 4 维向量(实际模型通常是 512、1024 维,这里为了方便理解用 4 维)。

**输入是什么样的?**

```Python

import numpy as np

# 假设输入序列:远方有颗苹果树(已经过embedding)

# 序列长度 L=7, embedding维度 d_model=4

sentence = "远方有颗苹果树"
L = 7  # 序列长度
d_model = 4  # embedding维度

# 模拟embedding后的输入(实际中这是embedding层输出)

np.random.seed(42)
X = np.random.randn(L, d_model)
print("输入矩阵 X 的形状:", X.shape)
print("具体内容:\n", X[:3, :])  # 只打印前3个token

```

**输出:**

```Plaintext

输入矩阵 X 的形状: (7, 4)
具体内容:
 [[ 0.49671415 -0.1382643   0.64768854  1.52302986]
 [-0.23415337 -0.23413696  1.57921282  0.76743473]
 [-0.46947439  0.54256004 -0.46341769 -0.46572975]]

```

可以看到,输入就是一个 `(7, 4)` 的矩阵:

- 7 行:代表 7 个 token
- 4 列:代表每个 token 的 embedding 向量是 4 维

---

##### 第一步:计算 Q、K、V

> 出处：`llm-master/docs/llm/transformer/attention_code.md`

## 35. Adam算法的原理

> 被问 **1** 次｜来源：LLMForEverybody｜答案 853 字

Adam（Adaptive Moment Estimation）优化器是一种用于深度学习中的自适应学习率优化算法。它结合了AdaGrad算法和RMSprop算法的优点，通过计算梯度的一阶矩估计（均值）和二阶矩估计（未中心化的方差）来调整每个参数的学习率，从而实现自适应学习率。
Adam算法的关键特性包括：

1. **动量（Momentum）**：类似于物理中的动量概念，它帮助算法在优化过程中增加稳定性，并减少震荡。
2. **自适应学习率**：Adam为每个参数维护自己的学习率，这使得算法能够更加灵活地适应参数的更新需求。
3. **偏差修正（Bias Correction）**：由于算法使用了指数加权移动平均来计算梯度的一阶和二阶矩估计，因此在初始阶段会有偏差。Adam通过偏差修正来调整这一点，使得估计更加准确。

Adam算法的更新规则如下：

1. 初始化一阶矩估计（动量）$m_t$ 和二阶矩估计（梯度平方的移动平均）$v_t$ 为0，以及时间步长 $t=1$ ；
2. 在每次迭代中，计算梯度 $g_t$ ；
3. 更新一阶矩估计 $m_t$ 和二阶矩估计 $v_t$ ：

$$m_t = \beta_1 \cdot m_{t-1} + (1 - \beta_1) \cdot g_t$$
$$v_t = \beta_2 \cdot v_{t-1} + (1 - \beta_2) \cdot g_t^2$$

1. 计算偏差修正的一阶矩估计 $\hat{m}_t$ 和二阶矩估计 $\hat{v}_t$ ：

$$\hat{m}_t = \frac{m_t}{1 - \beta_1^t}$$
$$\hat{v}_t = \frac{v_t}{1 - \beta_2^t}$$

1. 更新参数 $\theta $：

$\theta_t = \theta_{t-1} - \eta \cdot \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}$

2. 其中，$\eta$ 是学习率，$\epsilon$ 是为了数值稳定性而添加的小常数（例如 $1e-8$ ），$\beta_1$ 和 $\beta_2$ 是超参数，通常分别设为0.9和0.999。

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（九）Adam.md`

## 36. SQL 生成前已经有什么

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 850 字

生成 SQL 之前，`state` 里最重要的是下面几类信息：

```Plaintext

query         # 用户原始问题
table_infos   # 可使用的表、字段、字段类型、字段描述、示例值
metric_infos  # 可参考的业务指标、指标口径、依赖字段
date_info     # 当前日期、星期、季度
db_info       # 当前数据库方言和版本

```

它们分别解决不同问题。
`query` 负责告诉模型“用户到底问了什么”：

```Plaintext

统计华北地区的销售总额

```

`table_infos` 负责告诉模型“数据库里有什么表、什么字段可以用”：

```YAML

- name: fact_order

  role: fact
  description: 订单事实表
  columns:
    - name: order_amount
      type: decimal
      role: measure
      description: 订单金额

- name: dim_region

  role: dimension
  description: 地区维度表
  columns:
    - name: region_name
      type: varchar
      role: dimension
      examples:
        - 华北

```

`metric_infos` 负责告诉模型“业务口径怎么算”：

```YAML

- name: GMV

  description: 所有订单成交金额总和
  relevant_columns:
    - fact_order.order_amount
  alias:
    - 销售总额
    - 成交额

```

`date_info` 和 `db_info` 则补充模型不能凭空确定的信息：

```YAML

date_info:
  date: "2026-04-27"
  weekday: "Monday"
  quarter: "Q2"
db_info:
  dialect: mysql
  version: 8.0.44

```

如果缺少这些上下文，模型也能写出一条“看起来像 SQL”的语句，但那条 SQL 很可能用错表、用错字段、写错指标口径，甚至不符合当前数据库版本。

所以本章的重点不是让模型自由发挥，而是让模型在前面整理好的约束范围内生成 SQL。

---

> 出处：`ai-agents-from-zero/实战项目-电商问数/14-SQL生成与执行闭环.md`

## 37. 是否用过Triton写kernel？解决了什么问题

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 846 字

**回答：**

如果确实用过，应说清具体 kernel、张量形状、数据类型、基线、瓶颈和收益；如果只是跟过教程，可明确说自己掌握到实验层面。不能把阅读 fused attention 教程写成独立生产经验。

Triton 通常用 program 实例处理一块张量，通过块级 load/store、向量运算和归约表达 GPU 计算，再由编译器映射到线程与指令。它降低手写 CUDA 的部分复杂度，但仍要理解访存、寄存器压力、布局和并行规模。

例如融合 RMSNorm 或 softmax，可减少多个小 kernel 的启动与中间结果读写；attention 可用分块和在线归一化减少大中间矩阵。流程是先写 PyTorch 等参考版本，再处理边界 mask、stride、累加精度，最后调整 block size、warp 数和 pipeline stages。

测试包括非整块长度、不同布局、极端输入与必要的梯度校验。性能测试排除 JIT 编译、完成 warmup，使用正确的设备计时并比较多个形状。小 kernel 提速不一定带来服务收益，还需确认真实图执行采用了它且没有新增转换或同步。

以 RMSNorm 为例，数学上可写为 $`y_i=x_i\gamma_i/\sqrt{\frac{1}{d}\sum_jx_j^2+\epsilon}`$。融合 kernel 可在一次读取后完成平方和归约、缩放与写回，避免多次中间张量落盘。但隐藏维度较小、行数不足时，归约与启动成本可能更重要；维度很大时，又可能出现寄存器压力和分块归约问题。

Triton 的 `num_warps`、tile 和 `num_stages` 需要联合调优：增加 stages 可能增加片上缓冲占用，增加 warps 可能改变归约与驻留关系。缓存 autotune 结果时，要把真正影响执行路径的 shape、dtype、布局和设备差异纳入分派条件；测试 mask 正确后再扩大搜索范围，防止把越界访问引起的偶然快当成最优配置。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/快手高频面试题.md`

## 38. 章节怎么安排

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 839 字

这套项目分成两段。
第一段是 `DeepAgents` 能力铺垫，主要对应第 1 到 7 章：

| 章节 | 重点 |
|-|-|
| 第 1 章 | 建立 `DeepAgents` 的定位：长任务、上下文、子智能体、长期记忆 |
| 第 2 章 | 跑通最小示例，理解 `invoke()`、`stream()` 和流式 `chunk` |
| 第 3 章 | 学会字典式子智能体，以及主智能体如何调度它们 |
| 第 4 章 | 接入已有 `LangGraph` 图、`LangChain` 的 `Agent` 或 `Runnable` |
| 第 5 章 | 理解人机协作、中断、审批、编辑和恢复执行 |
| 第 6 章 | 理解 `Backend`、文件系统、`Store` 和长期记忆 |
| 第 7 章 | 理解中间件和 `Skills`，给 `Agent` 执行链路加治理能力 |

第二段是「深度研搜」项目主线，主要对应第 8 到 14 章：

| 章节 | 重点 |
|-|-|
| 第 8 章 | 看清最终项目目标、整体架构和工程目录 |
| 第 9 章 | 搭好 `.env`、`context.py`、`monitor.py`、`llm.py`、`prompts.yml` 等底座 |
| 第 10 章 | 实现网络搜索子智能体，接入 `Tavily` |
| 第 11 章 | 实现数据库查询子智能体，接入 `MySQL` |
| 第 12 章 | 准备 `RAGFlow` 知识库，并封装知识库助手 |
| 第 13 章 | 组装主智能体，接入上传文件读取、`Markdown` 生成、`PDF` 转换 |
| 第 14 章 | 用 `FastAPI`、`WebSocket` 和前端页面完成闭环 |

这样安排的好处是，前面先把 `DeepAgents` 的核心能力拆开讲，后面再把这些能力放回一个真实项目里。你不会一开始就被完整项目淹没，也不会只停留在零散示例。

---

> 出处：`ai-agents-from-zero/实战项目-深度研搜/0-前言.md`

## 39. 适合学什么，也不刻意覆盖什么

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 839 字

这套项目非常适合学习下面这些内容：

| 学习方向 | 在项目里的体现 |
|-|-|
| `MySQL` | 模拟教学数仓、保存元数据库、执行最终 SQL 查询 |
| 数仓基础 | 理解事实表、维度表、指标、字段角色和分析型查询 |
| 元数据建模 | 构建 `table_info`、`column_info`、`metric_info`、`column_metric` 等结构化元数据 |
| `Qdrant` | 保存字段和指标向量，用于语义召回 |
| `Elasticsearch` | 保存字段真实取值，用于关键词和值域检索 |
| `Embedding` | 将字段、指标、问题等文本转成向量 |
| `LangGraph` | 编排关键词抽取、并行召回、上下文合并、SQL 生成、校验和执行 |
| `FastAPI` | 提供查询接口，组织依赖注入和生命周期管理 |
| `SSE` | 将问数过程、执行结果和异常信息实时返回前端 |
| 工程分层 | 学习配置、客户端、仓储层、服务层、智能体节点和接口层如何协作 |

同时也要把边界说清楚：

**「电商问数」适合入门到进阶阶段学习，不是完整企业级生产系统。**

它重点覆盖问数系统最核心的主链路：教学数仓、元数据知识库、混合检索、LangGraph 工作流、SQL 生成校验执行、FastAPI 接口、SSE 返回、前后端联调和日志追踪。
但它不会在第一个项目里展开所有生产级能力，比如：

- 用户权限和数据权限控制
- 多租户隔离
- 复杂 SQL 安全审计
- 查询缓存和性能治理
- 完整评测体系
- 监控告警和链路追踪平台
- 灰度发布和生产部署治理
- 更复杂的多轮问数记忆系统

这些能力当然重要，但如果全部放进第一个实战项目里，学习成本会非常高，主线反而容易被淹没。

所以这套项目更适合承担一个清晰角色：**先帮你把智能问数项目最关键、最必要、最值得学习的主链路跑通，并且讲透。**

---

> 出处：`ai-agents-from-zero/实战项目-电商问数/0-前言.md`

## 40. 请问19届毕业生还可以申请今年的暑期实习或者在四五月份申请实习吗

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 838 字

答：我基本没有看到现在公司的实习是面向19届的毕业生，主要19届今年就毕业了（一般最晚7月份），如果你已经有Offer了，其实坐等毕业，或提前去找好的那家公司实习就好。一般都是要求研一/研二，非应届。更具体的直接看公司就行，上面会注明时间的。

**8.98 星主你好，本人某211研二在读，研究推荐系统方向，从来没有实习过，也没有项目和竞赛，只发了一篇sci。刚开始准备算法（进度大概1/3），实验室都去找实习，但是都是小公司，我想准备完算法再准备准备推荐相关，想去大公司实习，我想了解的是1.您觉得我应该准备准备尽快去小公司面试入职积攒经验还是多准备面试大公司。2.如果尽快进入小公司的话，是否考虑再去面试大公司的暑期实习。3.如果准备大公司面试暑期实习的话到4，5月份 大公司招聘的还多吗。4.像我这种情况（只有一篇论文和将要准备好的算法）进入大公司难度如何。5.暑期实习和日常实习的面试先后顺序如何选择。**

答：0. 211面试大公司实习没啥问题，实习嘛，不用担心太多，要实习Offer比校招Offer更容易拿。另外大公司和小公司这个有点难区分，有点主观，比如BAT肯定是大公司，那么携程、58同城是大公司还是小公司呢？我觉得是的，但有些人认为不是。我也是211的，身边同学去美团、携程、NVIDIA等实习的人也很多，所以不要担心学历（你已经是211了，不要慌）

1. 大公司的暑期实习已经开始了，建议你多上牛客网逛逛论坛，当然我也会不定期分享。已经开始暑期实习的公司有：腾讯、字节跳动、华为、海康威视、旷视、微乳、VIVO、OPPO等
2. 3、4基本是招聘暑期实习的时间，5月份就没啥了。
3. 一篇论文够了，因为又不是顶会/顶会，其实差别不大的。我身边有同学两篇SCI，照样很难找工作，有的同学就是核心期刊，拿到商汤等公司Offer。
4. 暑期实习和日常实习可以一起投，看情况选择入职。暑期实习一般就两个月，但又转正答辩，这个是流程，日常实习就随时随刻的那种，具体要看你的时间怎么安排。

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md`

## 41. 为什么需要 KL

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 827 字

只最大化 reward 容易 reward hacking，模型可能找到奖励模型漏洞，输出怪异或不自然内容。KL 约束保留语言模型先验。

## 面试问题：DPO 如何把偏好学习转化为分类式损失？

DPO（Direct Preference Optimization）不显式训练 reward model，也不跑 PPO，而是从 KL 约束下的偏好优化推导出直接损失。

给定 prompt $x$，偏好回答 $y_w$，劣选回答 $y_l$，DPO 损失：

$$L_{\text{DPO}}=-\log\sigma\left(\beta\left[\log\frac{\pi_{\theta}(y_w|x)}{\pi_{\text{ref}}(y_w|x)}-\log\frac{\pi_{\theta}(y_l|x)}{\pi_{\text{ref}}(y_l|x)}\right]\right)$$
直觉：

- 提高模型相对参考模型生成偏好回答的概率。
- 降低模型相对参考模型生成劣选回答的概率。

$\beta$ 控制偏离参考模型的强度。

**优势：**

- 训练流程简单稳定。
- 不需要在线 RL 采样。
- 适合偏好数据充足的对齐场景。

## 面试问题：GRPO 与 PPO 的数学差异是什么？为什么适合推理模型训练？

GRPO（Group Relative Policy Optimization）使用同一 prompt 下的一组候选回答作为比较组，用组内相对奖励估计 advantage，减少对单独 value model 的依赖。
对同一问题采样多个回答：
$$\{y_1,...,y_G\}$$
得到奖励：
$$\{r_1,...,r_G\}$$
组内标准化 advantage：
$$A_i=\frac{r_i-\text{mean}(r_1,...,r_G)}{\text{std}(r_1,...,r_G)}$$
再用类似 PPO 的 clipped ratio 目标更新策略，并加入 KL 约束。

> 出处：`AIGC-Interview-Book/数学&物理本质原理基础/01_AIGC时代数学基础高频考点.md`

## 42. 5.1到底更新了什么

> 被问 **1** 次｜来源：llm-master｜答案 821 字

先把最重要的信息放在一起：

| 项目 | Claude Fable 5.1 |
|-|-|
| 发布时间 | 2026 年 9 月 1 日 |
| API 模型名 | `claude-fable-5-1` |
| 可用平台 | Claude 全平台、Claude API、AWS、Google Cloud、Microsoft Azure |
| 输入价格 | 10 美元 / 百万 Token |
| 输出价格 | 50 美元 / 百万 Token |
| 缓存读取 | 0.25 美元 / 百万 Token，比 Fable 5 低 75% |
| 默认 Effort | Claude Code 为 High；Cowork 和 Claude.ai 为 Medium |
| 核心场景 | Coding、知识工作、长时间 Agent、科学研究 |
| 数据留存 | 默认仍是 30 天；符合条件的企业客户可用 ZDR 过渡方案，后续接入 EFS |

输入和输出单价一分钱没降。
所以标题里的“降价”，准确说是 **Prompt Cache 读取降价**，不是所有 Token 打二五折。

但对 Agent 来说，这个变化很实在。长任务会反复带上系统提示、工具定义、仓库上下文和历史结果，缓存命中占比越高，降价越明显。

Anthropic 用 2026 年 8 月四周真实用量估算：典型 Fable 工作负载总成本下降约 25%，上下文和工具调用密集的 Agent 工作负载最多下降约 45%。
![这张图表对应文档中关于Anthropic 2026年8月四周真实用量测算的成本变化内容，直观展示了Fable 5与Fable 5.1模型在两类工作负载下的成本对比。图表分为左右两个部分，左侧为典型工作负载，右侧为高Agent化工作负载；每个部分均分为对应Fable 5和Fable 5.1的柱状图，柱状图按缓存读取和其他令牌的成本拆分。其中典型工作负载的成本指数从Fable 5的100降至Fable 5.1的75，标注有“25% less”；高Agent化工作负载的成本指数从Fable 5的100降至Fable 5.1的55，标注有“45% less”，清晰体现出Fable 5.1在不同任务下的成本降幅。](images/ETEobtlgHoBGjrxT6CDcxO3nnCd.webp)
*截图说明：左边是典型任务，成本指数从 100 降到 75；右边是高 Agent 化任务，从 100 降到 55。阴影部分代表缓存读取成本。
这张图也提醒录友一件事：**只有缓存真的命中，账单才会降。**
如果你的 Agent 每轮都改系统提示、打乱工具定义、塞入全新的上下文，缓存复用率很低，那 45% 和你没多大关系。上线前别只看单价，要记录 `cache_read_input_tokens`、总 Token、任务成功率和人工接管次数。

> 出处：`llm-master/docs/llm/news/claude-fable-5-1.md`