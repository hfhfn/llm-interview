<title>04-Agent核心原理-其他高频与杂项-16</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **10 题**｜多来源命中 0 题｜有成型答案 10 题。  
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。  
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 渲染管线原理

> 被问 **1** 次｜来源：zero2Agent｜答案 4032 字

````Plaintext

```mermaid 代码围栏

  ↓ kramdown 渲染
<div class="language-mermaid"><code>原始文本（HTML 实体转义）</code></div>
  ↓ 项目 JS（default.html）
code.textContent → 原始 mermaid 文本（含 <br>、-->、| 等）
  ↓ srcToInnerHTML() 转换
innerHTML: 转义 < > & 但保留 <br/> 为真实 HTML 标签
  ↓ mermaid.init()
读取 innerHTML → entityDecode() → 解析器

````

**关键函数 srcToInnerHTML**

```JavaScript

function srcToInnerHTML(src)
    return src
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/&lt;br\s*\/?&gt;/gi, '<br/>');
}

```

原理：先将所有 HTML 特殊字符转义，再把 `<br>` 从实体还原为真实标签。
mermaid 的 entityDecode 通过 `escape()`/`unescape()` 能正确处理：

- `--&gt;` → 解码回 `-->`
- `<br/>` (真实标签) → escape 变为 `%3Cbr/%3E` → unescape 变回 `<br/>`
- `|` → escape 变为 `%7C` → unescape 变回 `|`

---

##### 使用 Node.js 验证 mermaid 语法

安装 mermaid CLI：

```Bash

npm install -g @mermaid-js/mermaid-cli

```

验证单个图表：

```Bash

echo 'flowchart LR
    A[text] -->|label| B' > /tmp/test.mmd
npx mmdc -i /tmp/test.mmd -o /tmp/test.svg 2>&1

```

批量验证项目中所有 mermaid 块：

````Bash

python3 << 'EOF'
import re, os, subprocess, tempfile
base = os.getcwd()
errors =
for root, dirs, files in os.walk(base):
    dirs[:] = [d for d in dirs if d not in ['.git', '.claude', 'node_modules']]
    for f in files:
        if not f.endswith('.md'): continue
        path = os.path.join(root, f)
        with open(path) as fh:
            content = fh.read()
        for m in re.finditer(r'```mermaid\n(.*?)\n```', content, re.DOTALL):
            block = m.group(1)
            line = content[:m.start()].count('\n') +
            with tempfile.NamedTemporaryFile(suffix='.mmd', mode='w', delete=False) as tmp:
                tmp.write(block)
                tmp_path = tmp.name
            result = subprocess.run(

````

…（代码块因答案过长被截断）

> ⚠️ 答案较长（4032 字），此处截断，完整原文见 zero2Agent/.agents/skills/mermaid-check/SKILL.md

## 2. 什么时候用全并行（激进方案）

> 被问 **1** 次｜来源：zero2Agent｜答案 3929 字

- 用户不需要即时反馈，只要最终报告
- API 限流余量充足
- 需要最快速度（比如 CI 中自动诊断）

```TypeScript

// 激进方案：批量并行
const allDiagnoses = await orchestrator.diagnoseBatch(pairs, (done, total) =>
  console.log(`Progress: ${done}/${total}`);
});

```

##### 上下文隔离：子 Agent 只看必要信息

最常见的错误是给子 Agent 太多上下文。

```Plaintext

✗ 错误做法: 把主 Agent 的完整 Context（20 题的历史、用户画像、所有参考答案）传给每个子 Agent
→ 子 Agent 注意力被分散，诊断质量下降
→ token 成本 × 3（每个子 Agent 都带全量上下文）
✓ 正确做法: 子 Agent 只拿完成子任务需要的信息
→ 内容诊断 Agent: 只需要当前题的 question + userAnswer + 参考答案
→ 表达诊断 Agent: 只需要当前题的 question + userAnswer
→ 语音分析 Agent: 只需要当前题的 transcript + timestamps

```

这就是 `contextBoundary` 字段的作用——白名单声明子 Agent 能看到哪些数据。

##### 失败处理策略

```TypeScript

type FailureStrategy = 'fail_fast' | 'continue' | 'retry';

```

| 策略 | 行为 | 适用场景 |
|-|-|-|
| `fail_fast` | 任一子 Agent 失败 → 整体失败 | 所有维度都必须有结果才有意义 |
| `continue` | 失败的子 Agent 跳过，其他继续 | 推荐方案——语音分析失败不影响内容诊断 |
| `retry` | 失败后自动重试 1 次 | 网络抖动场景 |

**推荐 `continue`：**

```TypeScript

const results = await orchestrator.parallel(tasks);
// 即使语音 Agent 失败，内容和表达的结果仍然可用
const contentOk = results.find(r => r.agentId === 'content-agent')?.success;
const expressionOk = results.find(r => r.agentId === 'expression-agent')?.success;
const speechOk = results.find(r => r.agentId === 'speech-agent')?.success;
console.log(`诊断完成: 内容${contentOk ? '✓' : '✗'} 表达${expressionOk ? '✓' : '✗'} 语音${speechOk ? '✓' : '✗'}`);

```

##### 成本控制

多 Agent 最大的风险是成本失控。3 个子 Agent 每个都带自己的 system prompt + 独立的模型调用。

```Plaintext

单题成本估算（3 个子 Agent 并行）:
内容 Agent:
  system prompt: ~500 tokens
  context (Q + A + 参考答案): ~1500 tokens
  output: ~800 tokens
  小计: input 2000 + output 800 = ~$0.009 (Claude Sonnet)
表达 Agent:
  system prompt: ~400 tokens
  context (Q + A): ~500 tokens
  output: ~600 tokens
  小计: input 900 + output 600 = ~$0.006
语音 Agent:
  system prompt: ~300 tokens

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（3929 字），此处截断，完整原文见 zero2Agent/final-project/09-sub-agent/index.md

## 3. 场景方案设计

> 被问 **1** 次｜来源：AgentGuide｜答案 3894 字

**L0 上下文不足（难度待定）**
**上下文不足**

1. 手撕: 业务场景题。 「阿里巴巴」
2. 有哪些具体场景？ 「京东」

**L2 原理理解**

1. 【场景方案设计】请结合AI工作流搭建、AI工具辅助问题解决、产品核心指标与功能、平台用户与核心问题等角度，回答以下问题：1. 平时怎么使用AI搭建自己的workflow？2. 主动提供AI工具看他能否迅速得到答案？3. 你觉得这个产品需要重点保证哪些核心指标或功能？4. 平台面向什么用户、解决什么核心问题？ 「字节跳动、百度、腾讯、蚂蚁集团」

**L3 实现与应用**
**场景方案设计**

1. 场景方案设计综合题：包括以下变体：1. 如何识别支付订单是否异常？2. 现场口述PRD，针对“为用户安排健身计划”问题，包括现有缺点、优化方向、以及如何与研发沟通总结。3. 用大模型搭建一个电商购物助手，你有什么思路？4. 用户反馈“百度Apollo智驾变道不流畅”，你如何拆解这个需求？5. 百度Apollo在和车企合作过程中，可能遇到哪些问题？如何解决？6. 百度Apollo的智驾芯片选型逻辑是什么？7. 纯聊天高德(poi)。8. 结合京东自动驾驶业务场景(如仓储物流自动驾驶、干线物流自动驾驶、末端配送自动驾驶等)、技术研发需求、跨团队协作要求，说明该岗位需适配的核心工作场景与能力要求。 「京东、百度、美团、腾讯」
2. 给你500万预算和一队人马，你要怎么从0-1搭建一套端到端的量产方案？ 「字节跳动」
3. 美团的配送系统在暴雨天气下，订单超时率从5%飙升到25%。你怎么动态调整调度策略？ 「美团」
4. 让你做一个骑手路径规划的实时优化方案，考虑等餐时间、交通状况、订单时序约束。 「美团」
5. 让你设计一个动态定价算法，在供需失衡时调整配送费。怎么平衡用户体验和运力调度？ 「美团」
6. 设计美团本地生活用户导购Agent的完整技术架构，要求支持多轮对话、工具调用、RAG问答、任务自动终止、异常兜底。 「美团」
7. 资源有限（算力/人力/时间）时，优先做数据质量、SFT、对齐、推理成本、还是产品策略？给出排序与理由。 「拼多多」
8. 通用场景方案设计题：包括以下变体：1. 这段用户拉新项目，你怎么验证不同渠道的效果？2. 这问题就是故意不给细节，核心考察: 在信息不足的情况下，做出 reasonable 的假设和拆解？重，用户投诉很多，你打算怎么做。3. 需要考虑哪些成本和效果之间的平衡？4. 需要人工驾驶车辆哪些数据？5. 面对车企客户的定制化需求，你如何平衡标准化和个性化？ 「京东、字节跳动、百度、阿里巴巴」
9. 【AI大模型应用场景判断】如何判断在线教育和金融行业的所有AI大模型应用场景？ 「百度」
10. 【AI方案筛选】怎么筛选AI的方案? 「阿里巴巴」
11. 【AI编码产品模型规模选择】如果做一个AI coding类产品，你会如何选择模型规模? 「字节跳动」
12. 【LLM电商业务应用】场景题：假设我们是做电商的，你觉得可以怎么用大语言模型来解决我们的一些实际业务问题？ 「字节跳动、阿里巴巴」
13. 【MVP优先级决策】如果一周内要上线一个MVP，哪些“最确定能提升体验”的点先做？哪些点先不做？ 「拼多多」
14. 【低价商品销量提升】怎么提升一款低价商品的销量？ 「拼多多」
15. 【功能落地APP适配】如果把这个功能落地到京东APP场景里，你会做哪些适配调整？ 「京东」
16. 【商品详情页优化】如何优化商品的详情页，突出产品功能对比？ 「京东」
17. 【图片问题解决方案设计】场景：给予用户给的图片解决某某问题，你怎么设计方案? 「阿里通义」
18. 【多传感器融合方案】多传感器融合的核心逻辑，百度Apollo采用的是什么方案? 「百度」
19. 【多模态大模型业务落地】你认为京东哪些业务最适合落地多模态大模型? 「京东」
20. 【大模型腾讯业务应用】场景应用：如何将大模型应用于腾讯业务（如微信、游戏、智能客服、内容生成）？ 「腾讯混元」
21. 【大模型赋能游戏开发】对大模型如何赋能游戏开发有什么想法。 「腾讯混元」

…（答案因过长被截断）

> ⚠️ 答案较长（3894 字），此处截断，完整原文见 AgentGuide/docs/04-interview/19-xiaohongshu-ai-algorithm-interview-bank.md

## 4. 先搞懂：为什么需要 “卸载”

> 被问 **1** 次｜来源：AgentGuide｜答案 3849 字

LLM 的上下文窗口就像你的 “短时记忆”—— 容量有限（比如只能记住几千 / 几万字），如果把所有中间步骤、工具输出、政策条款都堆进去，会出现两个问题：

- 信息拥挤：关键内容被淹没，LLM 记混、遗漏重要细节；
- 效率下降：模型要花大量精力筛选信息，多步骤任务容易出错。
- 而 “卸载” 就是把这些非即时核心的信息，移到专门的 “外部存储”，让 LLM 只聚焦当前最该处理的事。
1. 两种存储模式：对应不同需求
- **会话草稿本**：相当于你做题时用的 “草稿纸”
- 只在当前对话里生效，对话结束就清空。
- 比如用工具查数据后，把原始结果写到草稿本，LLM 不用记住完整数据，后续需要分析时再读草稿本就行，不占主上下文空间。
- **持久化内存**：相当于你的 “笔记本”
- 跨对话、跨线程都能访问，数据长期保存。
- 比如用户说过 “我过敏芒果”，把这个偏好存到持久化内存，下次不管隔多久聊天，LLM 都能调取，不用用户重复说。
1. 什么时候用最香？（对应三大场景）
- 处理工具输出时：比如用代码查了一堆数据，不用把所有数据都贴进上下文，只存关键结果到草稿本，LLM 专注分析；
- 要守很多规则时：比如合规政策有几百条，不用全塞给 LLM，把核心条款存起来，需要验证时调取，避免遗漏；
- 多步骤任务时：比如 “查资料→分析→生成报告”，每一步的结果存到草稿本，后续步骤能回溯，错了也能针对性修正，不用从头再来。
1. 核心价值：简单却高效

为什么说 “简单到不敢信有效”？因为它没搞复杂技术，只是 “分了个存储位置”，但解决了 LLM 的核心痛点 —— 上下文拥挤。配合领域提示词后性能提升 54%，就是因为 LLM 能更专注于 “思考”，而不是 “记东西”。
类比一下：就像你工作时，不会把所有文件、笔记都堆在桌面（对应上下文窗口），而是把暂时不用的放进 “草稿文件夹”（会话草稿本），常用的放进 “我的文档”（持久化内存），桌面只留当前要处理的文件 —— 效率自然翻倍。
**代码示例**：

```Python

from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.store.memory import InMemoryStore
from langchain_anthropic import ChatAnthropic
from langchain.tools import tool

# 1. 定义带草稿本的状态

class AgentState(TypedDict):
    messages: list
    scratchpad: str  # 草稿本，存储中间思考

# 2. 定义草稿本工具

@tool
def write_to_scratchpad(content: str) -> str:
    """将内容写入草稿本"""
    return f"已记录: {content}"
@tool
def read_from_scratchpad() -> str:
    """从草稿本读取内容"""
    return "草稿本内容: [之前记录的信息]"

# 3. 创建智能体节点

def agent_node(state: AgentState):
    llm = ChatAnthropic(model="claude-sonnet-4-20250514")
    system_prompt = """你有一个草稿本工具可以使用：
    - write_to_scratchpad: 记录中间思考、计划、发现
    - read_from_scratchpad: 查看之前记录的内容
    对于复杂任务：
    1. 先将问题分解写入草稿本
    2. 执行步骤时记录进度
    3. 需要时读取之前的记录
    这样主上下文保持简洁，重要信息不会丢失。"""

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（3849 字），此处截断，完整原文见 AgentGuide/docs/02-tech-stack/14-context-engineering.md

## 5. 为什么这么设计

> 被问 **1** 次｜来源：zero2Agent｜答案 3794 字

1. **UI 解耦**：TUI、Web UI、测试 harness 都消费同一个 EventStream，Agent 逻辑不需要知道渲染细节
2. **可观测性**：每个事件都是结构化数据，天然支持日志、trace、metrics
3. **可恢复**：事件序列就是 transcript，崩溃后从 transcript 恢复

---

##### 核心循环的数据流

```Plaintext

flowchart TD
    A[agentLoop 启动] --> B[outer loop: 等待用户消息
    B --> C[inner loop: 调用 LLM]
    C --> D{有 tool_calls?}
    D -->|是| E[并行执行工具
    E --> F[emit tool_execution_end]
    F --> G[工具结果追加到 messages]
    G --> C
    D -->|否| H[emit message_end]
    H --> I{需要 follow-up?}
    I -->|是| B
    I -->|否| J[emit agent_end]

```

关键设计：

- **外层循环**处理多轮对话（follow-up messages）
- **内层循环**处理单轮中的多次工具调用
- 工具执行默认**并行**（`Promise.all`），可配置为顺序执行

---

##### 工具执行：并行是默认

```TypeScript

// 简化自 agent-loop.ts
const toolResults = await Promise.all(
  response.toolCalls.map(async (toolCall) =>
    yield { type: 'tool_execution_start', toolCall
    const result = await executeTool(toolCall, config)
    yield { type: 'tool_execution_end', result
    return result
  })
)

```

当模型一次返回多个 tool_calls（比如同时读 3 个文件），Pi 可以**并行执行工具**。这是 Coding Agent 降低 I/O 等待时间的重要手段。
对比 LangChain 的默认串行执行：

| 模式 | 3 个工具各 2 秒 | 总耗时 |
|-|-|-|
| 串行 | 2 + 2 + 2 | 6 秒 |
| 并行 | max(2, 2, 2) | 2 秒 |

---

##### Hooks：拦截与变换

Pi 的运行时提供 Hook 点，让你在不修改核心循环的情况下注入逻辑：

```TypeScript

interface AgentHooks
  beforeToolCall?: (toolCall: ToolCall) => ToolCall | null  // 拦截/修改工具调用
  afterToolCall?: (result: ToolResult) => ToolResult        // 修改工具结果
  transformContext?: (messages: Message[]) => Message[]      // 发送给 LLM 前变换上下文
  convertToLlm?: (message: Message) => LlmMessage          // 自定义消息格式转换
}

```

实际用途：

- `beforeToolCall`：安全过滤（阻止危险命令）、权限控制
- `afterToolCall`：结果截断（大文件只保留前 N 行）
- `transformContext`：上下文压缩、注入系统指令
- `convertToLlm`：适配不同 LLM Provider 的消息格式

---

##### OpenClaw 的 5 阶段执行模型

…（答案因过长被截断）

> ⚠️ 答案较长（3794 字），此处截断，完整原文见 zero2Agent/learn-openclaw/02-node-to-agent/index.md

## 6. 学长好，我现在研二，最近投了一些实习，其中依图医疗直接进了面试，字节跳动需要笔试，能分享一下实习中面试和笔试主要考察哪些吗？如果临时突击的话，应该重点复习哪些部分呢？谢谢

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 3753 字

答：【0】笔试考察主要是数据结构与算法，通常是剑指Offer，LeetCode上的题型或者变体，比如动态规划等；
【1】面试可能会手撕代码，即使非现场面，也有可能是视频面，如果提前知道是电话面，那么可能会考考概念，基本的有常见排序算法的复杂度和原理等；面试更重要的是看你的项目/研究方向，然后问的会比较深，因为你做过的，考察你掌握如何；如果面试官对你的经历不感冒，那么可能会问你一些基础知识，不仅仅是编程类，也有DL、ML和CV。一些面试题可以参考：[https://note.youdao.com/ynoteshare1/index.html?id=421e6845b896bbb8acd2b8514c36c0ad&type=note#/](https://note.youdao.com/ynoteshare1/index.html?id=421e6845b896bbb8acd2b8514c36c0ad&type=note#/)
**8.118 你好，我也是通信转到这个方向的硕士生，本事编程能力不好，为了找工作，也刷了一些题，但最近参加几个公司的笔试，发现好难，跟平时练的不一样，基本都要交白卷，旁边刷leetcode150多道的计算机同学也只能写一道，所以真的是不知道该怎么提升编程能力啦。现在很多内推都需要笔试，感觉笔试都无法通过。请问我该怎么办呢？谢谢啦**
答：【0】如果是线上统一笔试，有个方法是找朋友"助攻"。既可以是同门的同学，也可以是自己的朋友，总之代码能力和搜索能力要有一个在线。
【1】部门直推/提前批通常可以省掉统一的线上笔试，但有的线下面试中手撕代码或者视频面的在线敲代码是可能存在的。我觉得这是个正常的过程，现在才3月份，可能是刚刷题，然后刷了又忘了，所以积累不够，另外常见题型要多刷刷。动态规划、DFS、BFS还有数据结构与算法题目，也是要多看看。这个只能自己体会，自己积累经验。
【2】面试的时候做不出来题也很正常的，有的题目你压根没见过，解题思路没有。这种情况下，只能靠项目或者面试聊天扳回一城了。
【3】在线笔试的问题，可以自己+朋友助攻；线性笔试/视频面，只能靠自己平时的积累。题目刷多少，是不太会有感觉的，只有实战笔试的时候，才知道情况。你有时候可以去牛客网看做做往年真题。
**8.119 星主你好，最近做了一些公司的笔试，如网易，360等，反正笔试就是几道编程题，而且是很难那种（也是因为我太弱），会用到线段树啊，树状数组啊一些可能acm会用的方法，我个人觉得这些的投入产出比是很低的，那么该如何准备这些技术笔试呢，又或者，这些技术笔试挂人多不多呢，感谢回答**
答：0. 刷题。如何刷题？一种是刷高频的，毕竟也是"应试"考；第二种，针对弱项刷题，比如树（二叉树、红黑树）和图等数据结构不会，那就针对性刷题。

1. 线上笔试很重要，因为会决定你有没有面试机会。挂的人多不多，其实是看公司的。举几个例子，网易/京东/拼多多/字节跳动/360/搜狗等这几家公司的笔试题算是很难的了，而且如果AC的题目较少，那么直接就凉了；至于其他公司，比如华为/腾讯等，可能你线上笔试做的也不好，但他们基本会给面试机会的，可能这些分数会作为以后再筛选你的依据，但至少面试会放你进去（除非你做的特别特别差）。比如华为600分，共3题，即100+200+300，基本都能AC出一道，那么你面试机会就有了。

**8.120 学长您好，因为我是cv小白，现在仅能跟着别人代码跑像faster rcnn模型的水平。每次看人说用一大堆tricks能够提升精度，看了一些tricks理论但是也不太知道有什么经典管用的。所以想请问您一下tricks对跑模型的意义是什么？常用操作有哪些？谢谢您\~**
…（答案因过长被截断）

> ⚠️ 答案较长（3753 字），此处截断，完整原文见 AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md

## 7. 什么时候需要顺序执行

> 被问 **1** 次｜来源：zero2Agent｜答案 3736 字

- 工具 B 依赖工具 A 的结果（如：先 Write 再 Read 同一文件验证）
- 需要严格的副作用顺序（如：先创建目录再写文件）

但这种情况在实际中很少——模型通常会在不同轮次分开请求有依赖的工具。

---

##### MCP：Model Context Protocol

MCP 是 Anthropic 2024 年提出的跨进程工具通信标准。核心思想：**工具不必在 Agent 进程内，可以是独立服务。

```Plaintext

flowchart LR
    A[Agent 进程] -->|JSON-RPC over stdio| B[MCP Server A\nGitHub 操作
    A -->|JSON-RPC over HTTP| C[MCP Server B\n数据库查询
    A -->|JSON-RPC over stdio| D[MCP Server C\n文件系统

```

**MCP 的通信协议**

```TypeScript

// Agent → MCP Server: 请求工具列表
{ "jsonrpc": "2.0", "method": "tools/list", "id":
// MCP Server → Agent: 返回工具定义
{ "jsonrpc": "2.0", "result": { "tools": [...] }, "id":
// Agent → MCP Server: 调用工具
{ "jsonrpc": "2.0", "method": "tools/call", "params": { "name": "query", "arguments": {...} }, "id": 2
// MCP Server → Agent: 返回结果
{ "jsonrpc": "2.0", "result": { "content": [...] }, "id": 2

```

**OpenClaw 的 MCP 集成**

```TypeScript

// src/mcp/channel-bridge.ts
// OpenClaw 把每个 MCP Server 当作一个 "channel"，统一管理生命周期
export class McpChannelBridge
  private servers: Map<string, McpServerProcess> = new Map()
  async connectServer(config: McpServerConfig): Promise<void>
    const process = spawn(config.command, config.args)
    const transport = new StdioTransport(process.stdin, process.stdout)
    this.servers.set(config.name, { process, transport })

  async listTools(): Promise<ToolDefinition[]>
    const allTools: ToolDefinition[] =
    for (const [name, server] of this.servers)
      const { tools } = await server.transport.request('tools/list')
      allTools.push(...tools.map(t => ({ ...t, server: name })))

    return allTools

}

```

**什么时候用 MCP，什么时候用内置工具**

| 场景 | 选择 | 原因 |
|-|-|-|
| 读写本地文件 | 内置工具 | 无需跨进程开销 |
| 查询数据库 | MCP Server | 独立部署，可复用 |
| GitHub API 操作 | MCP Server | 社区已有成熟实现 |
| …（答案因过长被截断） |  |  |

> ⚠️ 答案较长（3736 字），此处截断，完整原文见 zero2Agent/learn-openclaw/04-tools/index.md

## 8. 为什么推荐通吃

> 被问 **1** 次｜来源：AgentGuide｜答案 3694 字

1. **机会翻倍**：可同时投算法和开发岗
2. **展现全栈**：大模型时代，算法+工程都重要
3. **灵活适配**：大厂偏算法，创业公司偏工程

**理想简历结构（3-4个项目）**：

```Plaintext

项目1：算法创新型 🔬
  → 体现算法能力：Agent Memory优化 / Agentic RAG策略
  → 关键词：论文、实验、开源
项目2：系统落地型 🛠️
  → 体现工程能力：完整RAG系统 / Multi-Agent应用
  → 关键词：业务指标、性能优化、上线
项目3：微调/训练型（加分项）
  → 体现训练能力：Function Call微调 / RLHF
  → 关键词：多少卡、参数设置、训练稳定性

```

**AgentGuide 的学习路径**：

1. 先学理论（第一部分）- 建立算法认知
2. 再学工具（第二部分）- 掌握工程技能
3. 做实战项目（第三部分）- 同时准备算法版和开发版
4. 面试准备（第四部分）- 掌握两类面试技巧

---

##### 📚 第三步：基于岗位的学习路线

> **根据你在"第一步"的选择，选择对应的学习路线

**🎯 快速导航**
**🚀 新手推荐**：

- 📘 **AgentGuide开源学习路线（简易版）** - **从零到Offer完整路径**，8-15周系统化学习方案，包含完整资源清单 ⭐⭐⭐

**🔬 算法 / 具身方向新增**：

- 🧠 前沿算法岗位完整学习指南 - 覆盖算法岗从工程基础、模型训练、RAG/Agent、多模态到推理部署的完整能力栈
- 🤖 具身智能与 VLA 完整学习指南 - 面向 VLA/机器人岗位的多模态、动作建模、仿真、Sim2Real 与数据闭环路线

**📋 详细路线**（按岗位分）：
**🗺️ 选择你的学习路线**
<table><colgroup><col/><col/></colgroup><tbody><tr><td vertical-align="top"><b>🔬 算法岗学习路线</b><br/><b>学习时长</b>：10-15 周<br/><b>难度</b>：⭐⭐⭐⭐⭐<br/><b>产出</b>：论文 + 开源项目<br/><b>学习重点</b>：<ul><li>📚 理论深度（能推导公式）</li><li>🧪 实验设计（对比、消融）</li><li>📄 论文阅读（顶会前沿）</li><li>💻 算法实现（手撕核心）</li></ul><br/><b>项目类型</b>：<ul><li>Agentic RAG 策略优化</li><li>Agent Memory 压缩算法</li><li>Multi-Agent 协作策略</li></ul><br/><b>👉 查看详细路线图</b></td><td vertical-align="top"><b>🛠️ 开发岗学习路线</b><br/><b>学习时长</b>：8-12 周<br/><b>难度</b>：⭐⭐⭐<br/><b>产出</b>：完整系统 + 业务指标<br/><b>学习重点</b>：<ul><li>🏗️ 系统设计（架构、扩展性）</li><li>⚡ 性能优化（缓存、批处理）</li><li>🔧 工程实践（部署、监控）</li><li>💼 业务理解（痛点、价值）</li></ul><br/><b>项目类型</b>：<ul><li>企业级 RAG 系统</li><li>Agent 自动化系统</li><li>Multi-Agent 协作应用</li></ul><br/><b>👉 查看详细路线图</b></td></tr></tbody></table>

---

**🗺️ 通用学习流程图**

```Plaintext

graph TD
    A[开始学习 AI Agent] --> B{你的背景是什么?}
    B -->|算法/研究背景| C[第一部分: 核心理论<br/>深入理解 Agent 原理

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（3694 字），此处截断，完整原文见 AgentGuide/README.md

## 9. 公开事实与通用工程方案要分开

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 3449 字

Sora 报告明确披露了原始尺寸训练及其构图收益，但没有公布具体的 bucket、batch 调度和并行实现。上述方法是可变尺寸视频训练需要解决的通用工程问题，不应表述为 Sora 已公开的内部方案。

> **面试速答**：保留原始宽高比和时长可以避免裁剪破坏构图，也让同一模型覆盖多种输出尺寸；训练时则要用时空分桶、token-budget batch 和负载均衡控制 padding、显存及多卡拖尾。

参考资料：[OpenAI《Video generation models as world simulators》](https://openai.com/index/video-generation-models-as-world-simulators/)

## 4.3.4.3 面试问题：如何从模型能力和局限理解 Sora 的 world simulator 叙事？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐ (4/5)**
更准确的定位是：**Sora 学到了一部分可用于视频生成的世界动态先验，但公开证据不足以把它等同于可交互、可验证的 world model。
**公开样例支持“学到动态先验”**
公开样例呈现出动态镜头下的一定三维一致性，主体被遮挡或离开画面后有时仍能保持，动作造成的状态变化也可能延续。这说明扩大视频生成训练，确实可能让模型从数据中吸收几何、运动和对象状态先验。
**生成结果逼真不代表内部规律正确**
但“生成得像”与“内部规律正确”不是一回事。技术报告同时展示了玻璃破碎、进食后状态变化、长视频一致性等失败：模型可能复现训练分布中常见的视觉结果，却没有稳定的物体状态、因果转移或物理约束。
**还需要反事实与闭环交互验证**
判断是否接近真正的 world model，不能只看精选视频，还要做反事实和干预测试：改变初始速度、碰撞条件或动作顺序后，结果是否按规律变化；同一隐藏状态能否支持预测、规划和闭环交互。Sora 的公开材料尚未证明这些能力。

> **面试速答**：Sora 的规模化训练产生了三维一致性、物体持续性和简单状态变化等世界先验，但它仍可能违反物理与因果约束；因此更适合称为生成式世界先验，而不是严格的物理模拟器或可交互 world model。

参考资料：[OpenAI《Video generation models as world simulators》](https://openai.com/index/video-generation-models-as-world-simulators/)

## 4.3.4.4 面试问题：Veo 的原生音视频生成和物理真实感说明了什么技术方向？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐ (3/5)**
Veo 的公开资料没有给出完整网络结构，能确认的是任务目标已经扩展到时间对齐的完整视听片段，动态可信度也成了核心质量标准。
**音视频生成先解决三层对齐**
原生音视频生成至少要处理三层对齐：语义上声音属于当前主体和场景，事件上撞击、脚步或开口与画面动作一致，时间上起止点和节奏不漂移。若采用先视频、后配音的独立串联，后级只能适配已经生成的画面；更紧密的音视频生成链路则有机会利用共享事件语义，但也会引入声画互相干扰、对白内容正确但口型错位等新问题。
**物理真实感要看动态过程**
“物理真实感”也应落到动态过程，而非单帧质感：碰撞前后的速度和状态是否连续，接触关系是否稳定，动作是否真的改变环境。高画质可以掩盖物理错误，因此评估时需要按事件切片检查，而不能只看整体偏好分。
**不能从产品能力反推内部架构**
Google 已公开 Veo 的 native audio 和相关能力，但没有完整披露其内部联合建模方式。由产品能力可以确认任务目标，不能反推出共享 tokenizer、联合扩散或某种具体 loss。
…（答案因过长被截断）

> ⚠️ 答案较长（3449 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础（精华版）/03_视频生成与编辑技术路线.md

## 10. 为什么非凸仍能训练成功

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 3384 字

- 过参数化：参数量远大于约束数量，存在大量可行低损失解。
- SGD 噪声：mini-batch 噪声有助于逃离部分尖锐区域。
- 残差连接和归一化：改善梯度传播和损失地形。
- 好的初始化：让网络从稳定区域开始训练。
- 学习率调度：先探索后收敛。
- 实践中更关心泛化好的低损失解，而不是严格全局最优。

**面试易错点：**
非凸不等于无法优化。现代深度网络的成功依赖模型结构、数据规模、优化器、归一化、初始化和训练技巧共同作用。

---

# 9. Attention 的核心数学是什么？

Attention 的本质是基于相似度的加权求和。Query 表示“我要找什么”，Key 表示“我有什么索引”，Value 表示“真正被聚合的信息”。Transformer 用可微分的注意力机制替代固定窗口或递归结构，实现全局依赖建模。

## 面试问题：Scaled Dot-Product Attention 为什么要除以 \$\sqrt{d_k}\$？

注意力公式：
$$\text{Attention}(Q,K,V)=\text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$
若 $q$ 和 $k$ 的每个分量均值为 0、方差为 1，则点积：
$$q \cdot k = \sum_{i=1}^{d_k}q_ik_i$$
方差约为 $d_k$。当 $d_k$ 很大时，logits 绝对值变大，Softmax 容易进入饱和区，梯度变小。
除以 $\sqrt{d_k}$ 后，点积分数方差被缩放到稳定范围，有利于训练。

## 面试问题：Multi-Head Attention 的线性代数本质是什么？

多头注意力把 hidden space 投影到多个子空间：
$$\text{head}_i=\text{Attention}(XW_i^Q,XW_i^K,XW_i^V)$$
拼接后再线性变换：
$$\text{MHA}(X)=\text{Concat}(\text{head}_1,...,\text{head}_H)W^O$$
**直觉：**

- 不同 head 可以关注不同关系，如局部语法、长程指代、格式结构、代码依赖。
- 多头不是简单复制，而是多个学习到的投影子空间。
- 实际研究中也发现存在冗余 head，因此剪枝、GQA、MQA 可以减少推理成本。

## 面试问题：位置编码、RoPE、ALiBi 的数学差异是什么？

Transformer 自注意力本身对 token 顺序不敏感，所以需要位置编码。
绝对位置编码把位置向量加到 token embedding 上：
$$h_i = x_i + p_i$$
RoPE（Rotary Position Embedding）把位置信息注入到 $Q,K$ 的旋转变换中。二维子空间中可理解为：
$$R_{\theta}(m)=\begin{bmatrix}\cos m\theta & -\sin m\theta \\\sin m\theta & \cos m\theta\end{bmatrix}$$
位置 $m$ 的向量被旋转后，$q_m^Tk_n$ 会自然包含相对位置 $m-n$ 的信息。
ALiBi 在注意力 logits 中加入与距离相关的线性偏置：
$$\text{score}_{ij}=q_i^Tk_j + b_h(i-j)$$
**区别：**

- 绝对位置编码简单，但长度外推较弱。
- RoPE 兼顾相对位置信息，是现代 LLM 主流方案之一。
- ALiBi 不需要位置 embedding，偏向长度外推和简洁性。

## 面试问题：KV Cache、FlashAttention、长上下文优化背后的数学直觉是什么？

自回归推理中，第 $t$ 步只会新增一个 token。历史 token 的 $K,V$ 不变，因此可以缓存：
$$K_{1:t},V_{1:t}$$
…（答案因过长被截断）

> ⚠️ 答案较长（3384 字），此处截断，完整原文见 AIGC-Interview-Book/数学&物理本质原理基础/01_AIGC时代数学基础高频考点.md