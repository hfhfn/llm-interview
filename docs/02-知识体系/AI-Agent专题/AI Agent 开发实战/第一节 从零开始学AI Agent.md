<title>第一节 从零开始学AI Agent</title>

### **`视频：`一堂课搞懂AI Agent智能体原理**

> 与传统的聊天机器人不同，AI Agent能够自主规划任务、调用工具、执行复杂操作

![](images/T88Lbc0s6oIXwjx3KdVcmGRynfD.webp)

# 一、什么是AI Agent

AI Agent是一种基于大语言模型（LLM）的智能系统，它超越了简单的问答模式，具备**感知、决策、行动**的完整闭环能力。
![](images/LamXbjYJ2oshrCxdzogcbLShnUh.webp)
![](images/IksRb1RgUo9aVMxPxK9cvXh2nbd.webp)

## Agent vs 传统Chatbot

<sheet sheet-id="VGqh3m" token="CUqlso3hqhGPGdtsqKoch9y2njg"></sheet>

# 二、四大核心组件详解

## 规划（Planning）

规划是Agent的"大脑"，负责将复杂目标分解为可执行的子任务。

**常见规划策略：**

<sheet sheet-id="G5VJZn" token="CUqlso3hqhGPGdtsqKoch9y2njg"></sheet>

```Python

 # ReAct模式示例
def react_loop(agent, goal):
    while not goal_achieved:
        # 思考：分析当前状态
        thought = agent.think(current_state)
        # 行动：选择并执行工具
        action = agent.select_action(thought)
        # 观察：获取执行结果
        observation = agent.execute(action)
        # 更新状态
        current_state = update_state(observation)

```

### 记忆（Memory）

记忆系统让Agent能够积累经验、保持上下文一致性。
<callout emoji="🤜">

**三层记忆架构：**

- **短期记忆（Short-term）**：当前对话上下文，通常存储在提示词中
- **工作记忆（Working）**：当前任务的中间状态和临时数据
- **长期记忆（Long-term）**：持久化的知识库，通常使用向量数据库存储

</callout>

```Python

# 向量数据库实现长期记忆from langchain.vectorstores import Chroma

from langchain.embeddings import OpenAIEmbeddings
class AgentMemory:
    def __init__(self):
        self.short_term = []  # 最近N轮对话self.long_term = Chroma(embedding_function=OpenAIEmbeddings())
    def store(self, content, memory_type="short"):
        if memory_type == "short":
            self.short_term.append(content)
            if len(self.short_term) > 10:
                self.short_term.pop(0)
        else:
            self.long_term.add_texts([content])
    def retrieve(self, query, k=5):
        return self.long_term.similarity_search(query, k=k)

```

### 工具调用（Tool Use）

工具是Agent与外部世界交互的桥梁，极大扩展了Agent的能力边界。

**常见工具类型：**

<sheet sheet-id="VGIMyp" token="CUqlso3hqhGPGdtsqKoch9y2njg"></sheet>

```Python

from langchain.tools import Tool, tool
@tooldef search_web(query: str) -> str:
    """搜索网络获取最新信息"""# 实现搜索逻辑return search_results
@tool  def execute_python(code: str) -> str:
    """执行Python代码并返回结果"""# 安全执行代码return exec_result
tools = [search_web, execute_python]

```

### 反思（Reflection）

反思机制让Agent能够从错误中学习，持续优化执行策略。
<callout emoji="🤜">

**反思的三个层次：**

1. **结果评估**：检查输出是否满足目标
2. **过程分析**：回顾执行步骤，找出可优化点
3. **策略调整**：基于反思结果修改后续计划

</callout>

```C++

def reflect(agent, task, result):
    reflection_prompt = f"""
    任务：{task}
    执行结果：{result}
    请分析：
    1. 结果是否完全满足任务要求？
    2. 执行过程中有哪些可以优化的地方？
    3. 如果需要重新执行，应该如何调整策略？
    """return agent.llm.invoke(reflection_prompt)

```

# 三、主流Agent框架对比

<sheet sheet-id="SipEzz" token="CUqlso3hqhGPGdtsqKoch9y2njg"></sheet>

> 💡 想要快速找到适合您需求的Agent工具？访问 [AI Agent工具导航](https://qubittool.com/zh/tools/agent-directory) 获取完整的工具列表和对比。

## 实战代码示例

### 使用LangChain构建ReAct Agent

```Python

from langchain.agents import AgentExecutor, create_react_agent
from langchain_openai import ChatOpenAI
from langchain.tools import Tool
from langchain import hub
llm = ChatOpenAI(model="gpt-4-turbo", temperature=0)
tools =
    Tool(
        name="Search",
        func=lambda q: search_api(q),
        description="搜索网络获取信息"
    ),
    Tool(
        name="Calculator",
        func=lambda expr: eval(expr),
        description="执行数学计算"
    )
]
prompt = hub.pull("hwchase17/react")
agent = create_react_agent(llm, tools, prompt)
agent_executor = AgentExecutor(agent=agent, tools=tools, verbose=True)
result = agent_executor.invoke({
    "input": "查询今天上海的天气，并计算华氏温度"
})

```

### 使用CrewAI构建多Agent团队

```SQL

from crewai import Agent, Task, Crew, Process
researcher = Agent(
    role='研究员',
    goal='收集和分析市场数据',
    backstory='你是一位经验丰富的市场研究专家',
    tools=[search_tool, scrape_tool],
    llm=llm
)
analyst = Agent(
    role='分析师',
    goal='基于研究数据生成洞察报告',
    backstory='你是一位数据分析专家，擅长发现趋势',
    tools=[analysis_tool],
    llm=llm
)
writer = Agent(
    role='撰稿人',
    goal='将分析结果转化为易读的报告',
    backstory='你是一位专业的商业写作专家',
    llm=llm
)
research_task = Task(
    description='研究2024年AI Agent市场趋势',
    agent=researcher,
    expected_output='市场数据和关键发现'
)
analysis_task = Task(
    description='分析市场数据，识别主要趋势',
    agent=analyst,
    expected_output='趋势分析报告'
)
report_task = Task(
    description='撰写最终市场分析报告',
    agent=writer,
    expected_output='完整的市场分析报告'
)
crew = Crew(
    agents=[researcher, analyst, writer],
    tasks=[research_task, analysis_task, report_task],
    process=Process.sequential
)
result = crew.kickoff()

```

### 使用LangGraph构建状态机Agent

```C++

from langgraph.graph import StateGraph, END
from typing import TypedDict, Annotated
import operator
class AgentState(TypedDict):
    messages: Annotated[list, operator.add]
    next_step: strdef plan_step(state: AgentState):
    # 规划下一步行动return {"next_step": "execute", "messages": ["计划完成"]}
def execute_step(state: AgentState):
    # 执行行动return {"next_step": "reflect", "messages": ["执行完成"]}
def reflect_step(state: AgentState):
    # 反思结果if task_complete:
        return {"next_step": "end", "messages": ["任务完成"]}
    return {"next_step": "plan", "messages": ["需要重新规划"]}
workflow = StateGraph(AgentState)
workflow.add_node("plan", plan_step)
workflow.add_node("execute", execute_step)
workflow.add_node("reflect", reflect_step)
workflow.set_entry_point("plan")
workflow.add_edge("plan", "execute")
workflow.add_edge("execute", "reflect")
workflow.add_conditional_edges(
    "reflect",
    lambda x: x["next_step"],
    {"plan": "plan", "end": END}
)
app = workflow.compile()

```

## Coding Agent：开发者的AI助手

Coding Agent是AI Agent在软件开发领域的专业应用，它们能够理解代码、编写程序、调试错误，甚至完成完整的开发任务。

### 主流Coding Agent对比

<sheet sheet-id="HUrkJe" token="CUqlso3hqhGPGdtsqKoch9y2njg"></sheet>

### Coding Agent的工作流程

![](images/UyR7bFWkSodcFpxcPN8cXTMznOc.webp)

### Coding Agent最佳实践

1. **清晰的需求描述**：提供详细的功能需求和约束条件
2. **渐进式开发**：将大任务拆分为小的可验证步骤
3. **代码审查**：始终审查Agent生成的代码
4. **测试驱动**：要求Agent同时生成测试用例
5. **版本控制**：使用Git追踪所有变更

# 四、Agent开发最佳实践

## 提示工程优化

python

```Python

system_prompt = """
你是一个专业的任务执行Agent。

## 工作原则

1. 在行动前先分析任务，制定清晰的计划
2. 每次只执行一个工具调用
3. 仔细观察工具返回结果
4. 如果结果不符合预期，反思原因并调整策略
5. 完成任务后，总结执行过程

## 可用工具

{tools_description}

## 输出格式

思考：[分析当前状态和下一步计划
行动：[选择的工具和参数
"""

```

## 错误处理与恢复

```Python

class RobustAgent:
    def __init__(self, max_retries=3):
        self.max_retries = max_retries
    def execute_with_retry(self, task):
        for attempt in range(self.max_retries):
            try:
                result = self.execute(task)
                if self.validate_result(result):
                    return result
                # 结果不满足要求，反思并重试self.reflect_and_adjust(task, result)
            except Exception as e:
                self.handle_error(e, attempt)
        return self.fallback_response(task)

```

## 安全考虑

<callout emoji="🤜">

- **沙箱执行**：代码执行应在隔离环境中进行
- **权限控制**：限制Agent可访问的资源和操作
- **输入验证**：对用户输入和工具输出进行验证
- **审计日志**：记录所有Agent行为以便追溯

</callout>

## 常见问题

### Agent和RAG有什么区别？

<callout emoji="🤜">
RAG（检索增强生成）是一种增强LLM知识的技术，而Agent是一种能够自主执行任务的系统。Agent可以使用RAG作为其记忆系统的一部分，但Agent的能力远不止于此——它还包括规划、工具调用和反思等能力。
</callout>

### 如何选择合适的Agent框架？

<callout emoji="🤜">

- **快速原型**：选择CrewAI或AutoGPT
- **生产级应用**：选择LangChain + LangGraph
- **多Agent协作**：选择CrewAI或AutoGen
- **代码生成**：选择MetaGPT或专业Coding Agent

</callout>

### Agent的Token消耗如何优化？

<callout emoji="🤜">

1. 使用简洁的提示模板
2. 实现有效的记忆压缩策略
3. 选择合适的模型（简单任务用小模型）
4. 使用TOON等Token优化格式传输数据

</callout>

### Agent会取代程序员吗？

> 短期内不会。

当前的Coding Agent更像是强大的编程助手，能够处理重复性工作和加速开发流程，但复杂的系统设计、架构决策和创新性工作仍需要人类程序员。
Agent和人类的协作模式将成为主流。

# 五、总结

AI Agent代表了人工智能应用的重要演进方向。通过结合规划、记忆、工具调用和反思四大核心能力，Agent能够自主完成复杂任务，为各行各业带来效率革命。