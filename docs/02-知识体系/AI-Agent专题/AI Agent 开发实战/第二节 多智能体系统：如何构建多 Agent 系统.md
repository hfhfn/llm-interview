<title>第二节 多智能体系统：如何构建多 Agent 系统</title>
img sheet

#### 视频：一堂课搞懂复杂多Agent系统选型

## 一、什么是多智能体系统

多智能体系统（Multi-Agent System）是由多个相互协作的智能体组成的分布式系统。每个Agent都是独立的决策单元，拥有自己的目标、知识和能力，通过通信和协调机制共同完成复杂任务。

### 为什么需要多Agent

![图片是一张多智能体系统选型流程图。从开始选型，根据任务类型分为简单问答、需要外部信息、复杂长任务、高准确度要求、大规模企业系统等分支。复杂长任务分支中，若子任务可独立则为Planning模式，顺序/并行执行；若不可独立则为Multi-Agent模式。其他任务类型分支分别对应ReAct模式、Tool Use模式、Reflection模式+可选Human-in-the-Loop、Multi-Agent + Human-in-the-Loop。该图与上下文介绍的多智能体系统选型流程相契合，直观呈现了不同任务类型对应的模式选择。](images/PVIBbMwBzoXLTixgtfZc9Wngnad.webp)
<sheet sheet-id="vystsy" token="KSWls7EYihWU4JtRo3CcUylLn7f"></sheet>

## 二、多Agent架构模式

根据Agent之间的组织关系，多智能体系统主要分为三种架构模式：

## 层级式架构（Hierarchical）

层级式架构采用管理者-执行者模式，由一个或多个管理Agent负责任务分解和协调，执行Agent负责具体任务。
![这张图展示了多智能体系统的一种架构模型，核心为上方的“管理者Agent任务规划与分配”模块，该模块负责规划并向三个执行Agent分配任务，三个执行Agent分别为负责数据收集的“执行Agent 1”、负责数据分析的“执行Agent 2”以及负责报告生成的“执行Agent 3”。图中用箭头清晰呈现了各模块间的信息交互关系，管理者Agent向各执行Agent传递任务指令，各执行Agent也可向管理者Agent反馈相关信息，该架构与文档中介绍的多智能体系统适用场景、优缺点内容相匹配，体现了管理者集中控制的特点。](images/TwyIbchdOo7Hc1xiMnnckFunnVe.webp)
<callout emoji="🤜"></callout>

**适用场景**：

- 任务有明确的分解结构
- 需要集中控制和监督
- 执行流程相对固定

**优点**：控制清晰、易于管理、责任明确
**缺点**：管理者成为瓶颈、灵活性较低

## 对等式架构（Peer-to-Peer）

对等式架构中所有Agent地位平等，通过协商和投票机制达成共识，共同完成任务。
![这张图片展示的是多智能体系统对等式架构的交互示意图，呈现了三个地位平等的智能体角色：Agent 1研究员、Agent 2分析师、Agent 3撰稿人。图中通过箭头直观呈现Agent间的双向交互关系，Agent 1与Agent 2、Agent 2与Agent 3之间均存在双向连接，同时Agent 1与Agent 3之间也存在双向连接，体现了对等式架构中所有Agent以平等身份，通过相互协商交互完成任务的特点，与文档中对等式架构的相关说明内容相匹配。](images/CGi0bJODgoKcynx7n1OcwD4Sn9e.webp)
<callout emoji="🤜">

**适用场景**：

- 需要多方协商决策
- Agent能力相近或互补
- 任务边界不明确

**优点**：灵活性高、无单点故障、适应性强
**缺点**：协调开销大、可能产生冲突
</callout>

## 混合式架构（Hybrid）

混合式架构结合层级式和对等式的优点，在不同层级或子系统中采用不同的组织方式。
![图片展示了混合式架构下的多Agent系统结构。决策层有协调者Agent，执行层分为团队A和团队B，团队A有Leader A和Worker A1、A2，团队B有Leader B和Worker B1、B2。Leader A和Leader B分别与Worker A1、A2、B1、B2有连接，Leader A还与协调者Agent有连接。该图直观呈现了混合式架构中不同层级和子系统间的组织方式，与上下文介绍的混合式架构结合层级式和对等式优点相契合。](images/TUO0b77DHobnfPxKiOjcSLWGnla.webp)
<callout emoji="🤜">

**适用场景**：

- 大型复杂系统
- 需要兼顾效率和灵活性
- 多团队协作项目

</callout>

# 三、Agent间通信与协调

多Agent系统的核心挑战在于如何实现高效的通信和协调。
![图片展示了多智能体系统特征，包括自主性（独立决策能力）、社会性（Agent间交互协作）、反应性（感知环境并响应）、主动性（目标驱动行为），这些特征共同构成多Agent系统，其下还有涌现智能（1+1>2）。该图位于介绍多智能体系统特征的上下文之后，直观呈现了多Agent addCriterion图片](images/WJGmbnCJho1gKoxG256cIrDwneN.webp)

## 通信模式

<sheet sheet-id="KYPkn6" token="KSWls7EYihWU4JtRo3CcUylLn7f"></sheet>

## 协调机制

python

```Python

from enum import Enum
from dataclasses import dataclass
from typing import List, Dict, Anyclass CoordinationType(Enum):
    CONTRACT_NET = "contract_net"
    VOTING = "voting"
    AUCTION = "auction"
    NEGOTIATION = "negotiation"@dataclassclass Task:
    id: str
    description: str
    requirements: List[str]
    priority: int@dataclassclass Bid:
    agent_id: str
    task_id: str
    capability_score: float
    estimated_time: floatclass ContractNetProtocol:
    def __init__(self, manager_agent):
        self.manager = manager_agent
        self.bids: Dict[str, List[Bid]] =
    def announce_task(self, task: Task) -> None:
        self.bids[task.id] =
        for agent in self.get_available_agents():
            agent.receive_announcement(task)
    def collect_bid(self, bid: Bid) -> None:
        if bid.task_id in self.bids:
            self.bids[bid.task_id].append(bid)
    def award_contract(self, task_id: str) -> str:
        bids = self.bids.get(task_id, [])
        if not bids:
            return None
        best_bid = max(bids, key=lambda b: b.capability_score / b.estimated_time)
        return best_bid.agent_id
    def get_available_agents(self):
        pass

```

## 冲突解决策略

多Agent系统中常见的冲突类型及解决方案：

1. **资源冲突**：多个Agent竞争同一资源

   - [ ] 解决：优先级队列、资源预留、时间片轮转

2. **目标冲突**：Agent目标相互矛盾

   - [ ] 解决：协商机制、仲裁Agent、目标权重调整

3. **信息冲突**：Agent持有不一致的信息

   - [ ] 解决：共识算法、信息融合、可信度评估

## 主流多Agent框架对比

<sheet sheet-id="qhxfjk" token="KSWls7EYihWU4JtRo3CcUylLn7f"></sheet>

> 💡 想要快速找到适合您需求的Agent工具？访问 [AI Agent工具导航](https://qubittool.com/zh/tools/agent-directory) 获取完整的工具列表和对比。

# 四、实战：构建多Agent协作系统

### 使用CrewAI构建研究团队

```Python

from crewai import Agent, Task, Crew, Process
from langchain_openai import ChatOpenAI
llm = ChatOpenAI(model="gpt-4-turbo", temperature=0.7)
researcher = Agent(
    role='高级研究员',
    goal='深入研究指定主题，收集全面准确的信息',
    backstory='''你是一位经验丰富的研究专家，擅长从多个来源
    收集和验证信息。你注重数据的准确性和时效性。''',
    verbose=True,
    allow_delegation=False,
    llm=llm
)
analyst = Agent(
    role='数据分析师',
    goal='分析研究数据，提取关键洞察和趋势',
    backstory='''你是一位资深数据分析师，擅长发现数据中的
    模式和趋势。你能够将复杂数据转化为可操作的洞察。''',
    verbose=True,
    allow_delegation=False,
    llm=llm
)
writer = Agent(
    role='内容撰稿人',
    goal='将分析结果转化为清晰易懂的报告',
    backstory='''你是一位专业的技术写作专家，擅长将复杂的
    技术内容转化为易于理解的文章。''',
    verbose=True,
    allow_delegation=False,
    llm=llm
)
research_task = Task(
    description='''研究2026年多智能体系统的最新发展趋势，
    包括主流框架、应用场景和技术突破。''',
    expected_output='详细的研究报告，包含数据来源和关键发现',
    agent=researcher
)
analysis_task = Task(
    description='''基于研究数据，分析多Agent系统的发展方向，
    识别主要趋势和潜在机会。''',
    expected_output='趋势分析报告，包含数据可视化建议',
    agent=analyst
)
writing_task = Task(
    description='''整合研究和分析结果，撰写一份完整的
    多智能体系统发展报告。''',
    expected_output='结构清晰、内容详实的最终报告',
    agent=writer
)
crew = Crew(
    agents=[researcher, analyst, writer],
    tasks=[research_task, analysis_task, writing_task],
    process=Process.sequential,
    verbose=True
)
result = crew.kickoff()
print(result)

```

### 使用AutoGen构建对话式多Agent系统

```Python

import autogen
config_list = [{"model": "gpt-4-turbo", "api_key": "your-api-key"}]
user_proxy = autogen.UserProxyAgent(
    name="用户代理",
    human_input_mode="TERMINATE",
    max_consecutive_auto_reply=10,
    code_execution_config={"work_dir": "workspace"}
)
architect = autogen.AssistantAgent(
    name="系统架构师",
    system_message='''你是一位资深系统架构师，负责设计
    多Agent系统的整体架构和技术选型。''',
    llm_config={"config_list": config_list}
)
developer = autogen.AssistantAgent(
    name="开发工程师",
    system_message='''你是一位经验丰富的开发工程师，
    负责实现架构师设计的系统组件。''',
    llm_config={"config_list": config_list}
)
reviewer = autogen.AssistantAgent(
    name="代码审查员",
    system_message='''你是一位严格的代码审查专家，
    负责审查代码质量和安全性。''',
    llm_config={"config_list": config_list}
)
groupchat = autogen.GroupChat(
    agents=[user_proxy, architect, developer, reviewer],
    messages=[],
    max_round=20
)
manager = autogen.GroupChatManager(
    groupchat=groupchat,
    llm_config={"config_list": config_list}
)
user_proxy.initiate_chat(
    manager,
    message="设计并实现一个简单的多Agent任务调度系统"
)

```

### 使用LangGraph构建复杂工作流

```Python

from langgraph.graph import StateGraph, END
from typing import TypedDict, Annotated, Listimport operator
class MultiAgentState(TypedDict):
    messages: Annotated[List[str], operator.add]
    current_agent: str
    task_status: dict
    final_result: strdef research_node(state: MultiAgentState) -> dict:
    return
        "messages": ["研究Agent: 完成信息收集"],
        "current_agent": "analyst",
        "task_status": {**state["task_status"], "research": "done"}

def analysis_node(state: MultiAgentState) -> dict:
    return
        "messages": ["分析Agent: 完成数据分析"],
        "current_agent": "writer",
        "task_status": {**state["task_status"], "analysis": "done"}

def writing_node(state: MultiAgentState) -> dict:
    return
        "messages": ["撰写Agent: 完成报告撰写"],
        "current_agent": "reviewer",
        "task_status": {**state["task_status"], "writing": "done"}

def review_node(state: MultiAgentState) -> dict:
    if needs_revision(state):
        return
            "messages": ["审核Agent: 需要修改"],
            "current_agent": "writer"

    return
        "messages": ["审核Agent: 审核通过"],
        "final_result": "任务完成",
        "current_agent": "end"

def route_after_review(state: MultiAgentState) -> str:
    if state["current_agent"] == "end":
        return END
    return state["current_agent"]
def needs_revision(state):
    return False
workflow = StateGraph(MultiAgentState)
workflow.add_node("researcher", research_node)
workflow.add_node("analyst", analysis_node)
workflow.add_node("writer", writing_node)
workflow.add_node("reviewer", review_node)
workflow.set_entry_point("researcher")
workflow.add_edge("researcher", "analyst")
workflow.add_edge("analyst", "writer")
workflow.add_edge("writer", "reviewer")
workflow.add_conditional_edges("reviewer", route_after_review)
app = workflow.compile()
result = app.invoke({
    "messages":
    "current_agent": "researcher",
    "task_status":
    "final_result": ""
})

```

# 五、多Agent系统最佳实践

### 角色设计原则

- **单一职责**：每个Agent专注于特定领域
- **能力互补**：Agent之间形成能力互补
- **边界清晰**：明确定义每个Agent的职责范围
- **可替换性**：设计标准接口，便于Agent替换升级

### 通信协议设计

python

```Python

from dataclasses import dataclass
from typing import Any, Optionalfrom datetime import datetime
from enum import Enum
class MessageType(Enum):
    REQUEST = "request"
    RESPONSE = "response"
    BROADCAST = "broadcast"
    ACK = "acknowledgment"@dataclassclass AgentMessage:
    sender: str
    receiver: str
    msg_type: MessageType
    content: Any
    timestamp: datetime
    correlation_id: Optional[str] = Nonedef to_dict(self) -> dict:
        return
            "sender": self.sender,
            "receiver": self.receiver,
            "type": self.msg_type.value,
            "content": self.content,
            "timestamp": self.timestamp.isoformat(),
            "correlation_id": self.correlation_id

```

### 监控与调试

- **日志追踪**：记录每个Agent的决策过程
- **状态可视化**：实时展示系统状态
- **性能指标**：监控响应时间、成功率等
- **异常告警**：及时发现和处理异常

# 六、常见问题

## 多Agent系统和单Agent有什么区别？

单Agent系统由一个智能体独立完成所有任务，适合简单场景。多Agent系统由多个专业化Agent协作，能够处理更复杂的任务，具有更好的可扩展性和容错性。多Agent系统通过分工协作实现"1+1>2"的效果。

## 如何选择合适的多Agent框架？

选择框架需考虑以下因素：

- **任务复杂度**：简单任务选CrewAI，复杂流程选LangGraph
- **交互模式**：对话式选AutoGen，工作流式选CrewAI
- **团队技术栈**：考虑学习成本和维护成本
- **性能要求**：高并发场景需要考虑框架的扩展能力

## 多Agent系统的主要挑战是什么？

主要挑战包括：通信开销（Agent间消息传递成本）、协调复杂性（任务分配和冲突解决）、状态一致性（分布式环境下的数据同步）、调试困难（多Agent交互难以追踪）。解决这些挑战需要良好的架构设计和工程实践。

## 如何优化多Agent系统的性能？

性能优化策略包括：

1. 减少不必要的Agent间通信
2. 实现有效的任务缓存机制
3. 使用异步通信减少等待时间
4. 合理设计Agent粒度，避免过度拆分
5. 选择合适的LLM模型，平衡性能和成本

# 七、总结

多智能体系统代表了AI应用从单体智能向群体智能演进的重要方向。通过合理的架构设计、高效的通信协调机制，多Agent系统能够解决单个Agent难以处理的复杂问题。