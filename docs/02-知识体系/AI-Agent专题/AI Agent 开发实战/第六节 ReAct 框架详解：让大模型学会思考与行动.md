# 第六节 ReAct 框架详解：让大模型学会思考与行动

## 什么是 ReAct 框架？

**ReAct** (代表 **Reasoning and Acting**，推理与行动) 是由普林斯顿大学和谷歌研究人员在 2022 年的一篇开创性论文中提出的概念。
![图片展示了ReAct框架的工作流程。用户查询后，模型进入思考Thought阶段，若信息充足则给出最终答案；若决定下一步行动，如调用API或搜索，执行后进入观察Observation阶段，再反馈数据回到思考阶段。此图直观呈现了ReAct框架中思考与行动的循环过程，与上文介绍的ReAct概念及大语言模型两种孤立使用方式相呼应，帮助理解其推理与行动结合的特点。](images/JEk5bSxn7otmMLxThLocmKtZnFe.webp)
在 ReAct 出现之前，大语言模型 (LLM) 通常以两种孤立的方式使用：

> 1. **纯推理 (Reasoning-only)**：提示模型逐步思考（思维链），仅依靠其内部预训练的权重来解决数学或逻辑难题。  
> 2. **纯行动 (Acting-only)**：提示模型输出一个命令或 API 调用，但不要求它解释*为什么*选择该操作。

<callout emoji="🦄">
ReAct 将这两种范式结合了起来。它的核心思想是：**推理可以帮助模型决定下一步该采取什么行动，而行动则允许模型收集信息，从而改善其未来的推理过程。**
</callout>

> 📝 **术语链接**：为了彻底理解 ReAct，建议先熟悉 [思维链 (CoT)](https://qubittool.com/zh/glossary/chain-of-thought) 以及 [AI Agent (智能体)](https://qubittool.com/zh/glossary/ai-agent) 的基本概念。

## ReAct 是如何工作的：轨迹循环

ReAct 的核心是一个无限循环，直到模型确定它已经获得了最终答案才会停止。这个循环由三个不同的阶段组成：

1. **思考 (Thought)**：LLM 分析当前问题的状态，并决定接下来需要什么信息。
2. **行动 (Action)**：LLM 选择一个特定的工具（如 `搜索`、`计算器`、`天气API`），并提供必要的输入参数。
3. **观察 (Observation)**：系统执行该工具，并将原始输出结果返回给 LLM。

随后，LLM 会基于这个 `Observation` 生成一个新的 `Thought`，循环往复。

### 一个真实的 ReAct 执行轨迹

**用户查询**："现任美国总统和苹果公司 CEO 的年龄差是多少？"

- **思考 1**：我需要查明现任美国总统是谁，以及苹果的 CEO 是谁。然后我需要他们的年龄。先从美国总统开始。
- **行动 1**：`搜索[现任美国总统 2026]`
- **观察 1**：`[搜索结果: ...]`
- **思考 2**：好的，总统是 X，今年 Y 岁。现在我需要找苹果的 CEO。
- **行动 2**：`搜索[苹果 CEO 2026]`
- **观察 2**：`[搜索结果: 蒂姆·库克...]`
- **思考 3**：蒂姆·库克是 CEO。我来查查他的年龄。
- **行动 3**：`搜索[蒂姆·库克 年龄]`
- **观察 3**：`[搜索结果: 蒂姆·库克 65 岁...]`
- **思考 4**：总统 Y 岁，库克 65 岁。差值是 Y - 65。我需要计算一下。
- **行动 4**：`计算器[Y - 65]`
- **观察 4**：`[结果: Z]`
- **思考 5**：我已经得出了最终答案。
- **最终答案**："他们的年龄差是 Z 岁。"

## ReAct vs 思维链 (CoT)

<sheet sheet-id="eswDLk" token="NxkYssLlNhU1ojtwjDjcYlOGnED"></sheet>

## ReAct 实战指南 (Python 示例)

虽然 LangChain 等框架将这一过程高度封装，但从零手写一个 ReAct Agent 才能真正看清它的底层运作方式。它极其依赖严格的提示词工程。
python

```Python

import openai
import re
client = openai.OpenAI()

# 1. 定义一个简单的模拟工具def get_weather(location):

    if "London" in location: return "Rainy, 12°C"return "Sunny, 25°C"# 2. 强制执行 ReAct 循环的 System Prompt
REACT_PROMPT = """
你将在 Thought（思考）、Action（行动）、PAUSE（暂停）、Observation（观察）的循环中运行。
在循环的最后，你将输出 Answer（答案）。
使用 Thought 描述你对问题的思考过程。
使用 Action 运行一个可用的工具，然后返回 PAUSE。
Observation 将会是执行该行动后的结果。
你可用的行动有：
get_weather:
例如: get_weather: London
返回该地点的当前天气。
示例会话：
Question: 伦敦的天气怎么样？
Thought: 我应该查询伦敦的天气。
Action: get_weather: London
PAUSE
你将被再次调用，并获得以下输入：
Observation: Rainy, 12°C
然后你输出：
Answer: 伦敦的天气是雨天，12°C。
"""# 3. 运行 Agentdef run_react_agent(prompt):
    messages =
        {"role": "system", "content": REACT_PROMPT},
        {"role": "user", "content": prompt}

    for _ in range(5): # 最大 5 次迭代，防止死循环
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            stop=["Observation:"] # 当期望获得观察结果时，停止生成文本
        )
        result = response.choices[0].message.content
        print(result)
        messages.append({"role": "assistant", "content": result})
        if "Answer:" in result:
            break# 解析行动
        action_match = re.search(r"Action: (\w+): (.*)", result)
        if action_match:
            action, action_input = action_match.groups()
            # 执行工具if action == "get_weather":
                observation = get_weather(action_input)
            else:
                observation = "错误: 找不到该工具"print(f"Observation: {observation}")
            messages.append({"role": "user", "content": f"Observation: {observation}"})

# 测试代理

run_react_agent("伦敦的天气怎么样？")

```

> 🔧 **立即体验**：为 ReAct Agent 定义工具时，确保你的 JSON 描述完美无缺。使用我们的 [JSON 格式化工具](https://qubittool.com/zh/tools/json-formatter) 校验你的 Schema。

## 构建 ReAct Agent 的最佳实践

1. **提供极度清晰的工具描述** — LLM 的 `Thought` 完全依赖于确切知道工具的作用。像"搜索网络"这样的描述太模糊了。应该使用："在实时互联网上搜索当前事件、新闻和客观事实。"
2. **设置硬性迭代上限 (Max Steps)** — ReAct 循环很容易陷入无限的失败重试死循环中（例如，反复尝试同一个错误的搜索词）。务必在代码层设置硬停止条件（如 `max_iterations=5`）。
3. **强制格式输出** — 较小的模型（如 Llama-3-8B）可能会忘记输出 `PAUSE` 或 `Action:` 关键字。使用 JSON 模式、Structured Outputs 功能或非常严格的 System Prompt 来强制约束格式。
4. **优雅处理工具故障** — 如果工具抛出了 500 错误，不要让应用程序崩溃。将错误字符串作为 `Observation` 返回给模型（如 `Observation: API 返回 500 内部错误`）。LLM 会读取这个错误，并生成一个新的 `Thought` 来尝试其他替代工具。

⚠️ **常见错误**:

- **给 Agent 塞了太多工具** → **解决方案**：上下文窗口有容量和注意力限制。如果你塞入 100 个工具，LLM 会彻底晕头转向。请使用分层路由架构或工具检索 (Tool Retrieval) 系统。
- **忘记设置 "PAUSE" 停止词** → **解决方案**：确保在调用大模型 API 时显式传入 `stop=["Observation:"]` 参数，否则模型会自己把观察结果给"幻觉"出来！

## 常见问题 (FAQ)

### OpenAI 出了 Function Calling，ReAct 是不是过时了？

完全没有。OpenAI 的函数调用（或工具调用）只是一种更可靠的、结构化输出 JSON 的方式，用来执行 `Action` 阶段。其底层的认知架构——即要求模型在决定调用函数前，先生成一段思考 (`Thought`)——依然是纯正的 ReAct 思想，并且这仍被业界公认为最佳实践。

### 为什么我的 ReAct Agent 会自己捏造 (幻觉) Observation？

当你在 API 调用中没有配置正确的 `stop` (停止序列) 时就会发生这种情况。LLM 不知道它应该停下来等待环境的回复，所以它就顺着往下自己瞎编了。请确保传递 `stop=["Observation:"]`。

### 哪些模型最适合跑 ReAct？

具备强大逻辑推理和指令遵循能力的模型。GPT-4o、Claude 3.5 Sonnet 和 DeepSeek-V3 是运行 ReAct 的佼佼者。参数量较小的模型（<10B 参数）往往很难在多轮对话中维持严格的 `Thought -> Action` 格式。

## 总结

ReAct 框架将大语言模型从静态的文本生成器，转变为动态的、自主的问题解决专家。通过强制执行"推理、行动、观察"的严格循环，ReAct Agent 能够穿梭于复杂的外部环境中，灵活调用工具，并具备了从错误中自我恢复的智能。