<title>Agent 0-1搭建全流程手册</title>

# 搭建前的准备工作

### （一）明确项目目标与需求

<callout emoji="✨">
明确项目目标与需求是构建` Agent `项目的首要任务，这一步就像是为旅行规划目的地和路线，只有目标明确、需求清晰，才能确保后续的开发工作有的放矢。
</callout>
**以搭建电商智能客服 Agent 为例**，我们可以从以下几个方面来确定项目目标和分析具体需求。
![](images/RWNVbGTNeogrz5xJiWEcU7iQnLc.webp)
![](images/IjK1biod3odnnoxsWSTcUUlRneh.webp)

1. **确定项目目标：**`电商智能客服 Agent `的主要目标是提升客户服务效率和质量，降低人力成本。
2. **分析具体需求：**包括对客户咨询数据的分析，了解客户常见问题的类型和分布，以及客户的咨询习惯和偏好。
3. **考虑业务流程和系统集成：**电商业务涉及多个环节和系统，如商品管理系统、订单管理系统、物流系统等。智能客服 Agent 需要与这些系统进行集成，实现数据的实时交互和共享，以便更准确地回答客户问题。
4. **设定性能指标和评估标准：**为了衡量智能客服 Agent 是否达到预期目标，需要设定明确的性能指标和评估标准。

### （二）技术选型

<callout emoji="💡">
技术选型是构建 **Agent 项目**的关键环节，合适的技术栈能够**提高开发效率、降低成本**，并确保项目的稳定性和扩展性。在技术选型时，我们需要对比不同大模型和框架的优缺点，根据项目需求和实际情况做出选择。
</callout>

> 1. **大模型选型：**目前市场上有多种大模型可供选择，它们在自然语言处理能力、生成能力、应用场景等方面存在差异。  
> 2. **框架选型：**常见的 Agent 开发框架有` LangChain、AutoGen` 等，它们为开发 Agent 提供了不同的功能和特性。

### **（三）Agent核心模块（Block）**

构建Agent的核心block是LLM，LLM的增强功能是 Retrieval，Tools use，Memory，LLM可以主动使用这些功能 — 生成自己的搜索查询、选择合适的工具并确定要保留哪些信息。
![](images/VCKkb9vl2oSqmrxLO9gcdjKFnhb.webp)

```Python

def llm_call(prompt: str, system_prompt: str = "", model="Qwen/Qwen2.5-72B-Instruct") -> str:
    """
    Calls the model with the given prompt and returns the response.
    Returns:
        str: The response from the language model.
    """
    client = OpenAI(
        api_key=os.getenv("Modelscope_SDK_Token"), # https://modelscope.cn/my/myaccesstoken
        base_url="https://api-inference.modelscope.cn/v1/"
    )
    #messages = [{"role": "user", "content": prompt}]
    messages=[
        {'role': 'system', 'content': system_prompt},
        {'role': 'user', 'content': prompt}]
    response = client.chat.completions.create(
        model=model,
        max_tokens=4096,
        messages=messages,
        temperature=0.1,
    )
    return response.choices[0].message.content

```

# 工作搭建流程

## （一）项目初始化

### 1.1 创建项目目录与基础结构

AI Agent 项目搭建的第一步，是创建项目目录并初始化基础结构。通过命令：

```Plain Text

# 初始化项目

codex init my-agent
cd my-agent

```

![](images/ZoQxbEQ0joOMxKxPYCBcuhbpnDe.webp)
可生成基础文件夹和默认配置文件，为项目后续开发提供清晰框架。
<callout emoji="✨">
**项目初始化的关键点：**

-  生成默认配置文件和目录
-  明确项目依赖与结构
-  提供团队协作基础

</callout>

### 1.2 成功指标与价值定位

在项目初始化阶段，需要明确 AI Agent 的核心价值和成功指标（KPI），例如：

> - **响应时间**：平均请求响应时间 < 200ms  
> - **准确率**：任务完成准确率 ≥ 90%  
> - **可扩展性**：新增技能模块不影响现有 Agent 性能

明确价值主张与 KPI，是后续架构设计与算法选择的基准。

---

## （二）配置管理

### 2.1 全局配置文件

全局配置保证 Agent 的统一行为和安全性，关键文件包括：

- `.env.example`：环境变量
- `settings.json`：全局参数
- `.gitignore`：忽略文件
- `README.md`：项目说明文档

![](images/Cnr3boVPboV9Ofx0uSkcfls9nAd.webp)

### 2.2 环境变量配置 `.env.example`

```Plain Text

# 模型配置

LLM_PROVIDER=openai
LLM_MODEL=gpt-3.5-turbo
OPENAI_API_KEY=your-api-key-here

# 项目配置

PROJECT_NAME=my-agent
PROJECT_ENV=development

# 向量存储配置

VECTOR_DB_PATH=./memory/vector_store

```

- 敏感信息管理最佳实践
- 多环境（dev/prod）配置方案

### 2.3 全局配置 `settings.json`

```JSON

{
  "agent":
    "default_name": "MyAgent",
    "max_iterations": 5,
    "verbose": true

  "tools":
    "search_enabled": true,
    "calculator_enabled": true

  "memory":
    "short_term_ttl": 3600,
    "long_term_enabled": true

}

```

![](images/RUxebOhRqooHACxvnymcwRMqnwb.webp)

### 2.4 开发规范与 `.gitignore`

- 忽略文件配置示例
- 代码风格规范（PEP8）
- 提交规范与分支管理

---

## （三）项目结构规划

### 3.1 模块划分

为保持高内聚低耦合，项目结构按功能模块划分：

```Plain Text

MY-AGENT/
  agents/   # Agent 定义
  skills/   # 技能模块
  tools/    # 工具集成
  memory/   # 记忆与存储
  prompts/  # 提示词模板

```

![](images/XLKYbnDN2oM9gDx1ryIcckNynoO.webp)

### 3.2 模块设计原则

<callout emoji="✨">

- **Agents**：定义角色及任务逻辑
- **Skills**：提供具体任务能力（如数据分析）
- **Tools**：封装外部 API 或计算工具
- **Memory**：管理短期与长期记忆
- **Prompts**：系统提示与任务模板

</callout>

---

## （四）定义 Agent

### 4.1 Agent 配置文件 `agent.yaml`

```Bash

name: "MyAssistantAgent"
role: "通用智能助手"
description: "具备搜索、计算、数据分析能力的AI助手"
goals:
  - "准确理解用户需求"
  - "合理调用工具解决问题"
  - "输出清晰、有用的回答"
tools:
  - "search"
  - "calculator"
  - "data_analysis"
memory:
  enabled: true
  type: "hybrid" # short_term + long_term

```

![](images/LZ9FbmDeYo2OqIxxdrNcfaiJnRd.webp)

### 4.2 Agent 初始化与核心逻辑 `agent.py`

```Python

from agents.base import BaseAgent
from tools import ToolRegistry
from memory import MemoryManager
from prompts import PromptManager
class MyAssistantAgent(BaseAgent):
    def __init__(self, config_path="agents/agent.yaml"):
        super().__init__(config_path)
        self.tools = ToolRegistry.load(self.config["tools"])
        self.memory = MemoryManager(self.config["memory"])
        self.prompts = PromptManager()
    def run(self, user_input: str) -> str:
        # 1. 加载历史记忆
        context = self.memory.retrieve(user_input)
        # 2. 构建提示词
        prompt = self.prompts.build("system", "task", user_input, context)
        # 3. 调用 LLM 决策
        response = self.llm.call(prompt)
        # 4. 解析工具调用
        tool_calls = self.parse_tool_calls(response)
        # 5. 执行工具并获取结果
        tool_results = self.execute_tools(tool_calls)
        # 6. 生成最终回答
        final_answer = self.generate_final_answer(user_input, tool_results)
        # 7. 存储记忆
        self.memory.store(user_input, final_answer)
        return final_answer

```

![](images/PFbzbk3XTo7XKSxJoZgcH7qfnQg.webp)

---

## （五）工具模块封装

工具模块封装可复用组件：

```Python

# tools/base.py

class BaseTool:
    name: str
    description: str
    def run(self, *args, **kwargs):
        raise NotImplementedError
class ToolRegistry:
    _tools =
    @classmethod
    def register(cls, tool: BaseTool):
        cls._tools[tool.name] = tool
    @classmethod
    def load(cls, tool_names: list):
        return [cls._tools[name] for name in tool_names if name in cls._tools]

```

![](images/KYAAbu5PGoKKiSxjFTscAYJvnYb.webp)

### 示例工具实现

```Plain Text

def search(query):
    # 外部搜索 API 调用
    response = requests.get(f"https://api.example.com/search?q={query}")
    return response.json()
def calculator(expression):
    return eval(expression)

```

---

## （六）技能模块开发

### 6.1 数据分析技能 `data-analysis.py`

```Python

# skills/data-analysis.py

import pandas as pd
from tools import CalculatorTool
class DataAnalysisSkill:
    name = "data_analysis"
    description = "对数据进行清洗、统计分析，生成分析结果"
    def __init__(self):
        self.calculator = CalculatorTool()
    def run(self, file_path: str, analysis_type: str = "summary") -> str:
        # 1. 读取数据
        df = pd.read_csv(file_path)
        # 2. 数据清洗
        df = df.dropna()
        # 3. 分析逻辑
        if analysis_type == "summary":
            summary = df.describe().to_string()
            return f"数据摘要:\n{summary}"
        elif analysis_type == "correlation":
            corr = df.corr().to_string()
            return f"相关性分析:\n{corr}"
        else:
            return "不支持的分析类型"

```

### 6.2 报告生成技能 `report-generation.py`

- 基于 Markdown 的报告模板
- 数据可视化集成（matplotlib）
- 生成示例报告的完整代码

### 6.3 代码解释器技能 `code-interpreter.py`

- 安全沙箱执行 Python 代码
- 支持用户提供的代码片段运行
- 错误捕获与结果返回

---

## （七）接入记忆系统

### 7.1 基础记忆管理 `base.py`

```Python

# memory/base.py

class MemoryManager:
    def __init__(self, config):
        self.config = config
        self.short_term =
        if config.get("long_term_enabled"):
            from memory.vector_store import VectorStore
            self.long_term = VectorStore(config["vector_db_path"])
        else:
            self.long_term = None
    def store(self, user_input: str, agent_response: str):
        # 存储短期记忆
        self.short_term.append({"user": user_input, "agent": agent_response})
        # 存储长期记忆
        if self.long_term:
            self.long_term.add_text(user_input, metadata={"role": "user"})
            self.long_term.add_text(agent_response, metadata={"role": "agent"})
    def retrieve(self, user_input: str, top_k: int = 3):
        # 从长期记忆召回相关历史
        if self.long_term:
            similar = self.long_term.search(user_input, top_k=top_k)
            context = "\n".join([item["text"] for item in similar])
            return context
        return ""

```

### 7.2 向量存储实现 `vector-store.py`（基于 Chroma）

```Python

# memory/vector_store.py

import chromadb
from chromadb.utils import embedding_functions
class VectorStore:
    def __init__(self, persist_path: str):
        self.client = chromadb.PersistentClient(path=persist_path)
        self.embedding_fn = embedding_functions.OpenAIEmbeddingFunction(api_key="your-key")
        self.collection = self.client.get_or_create_collection(
            name="agent_memory",
            embedding_function=self.embedding_fn
        )
    def add_text(self, text: str, metadata: dict = None):
        self.collection.add(
            documents=[text],
            metadatas=[metadata or
            ids=[f"mem_{len(self.collection.get()['ids'])}"]
        )
    def search(self, query: str, top_k: int = 3):
        results = self.collection.query(
            query_texts=[query],
            n_results=top_k
        )
        return [{"text": doc, "metadata": meta} for doc, meta in zip(results["documents"][0], results["metadatas"][0])]

```

### 7.3 历史数据库 `histor.db`

- SQLite 存储交互历史
- 结构化查询与备份方案

---

## （八）提示词与任务模板

模板用于规范 Agent 输出，提高一致性。

```Python

# prompts/__init__.py

class PromptManager:
    def __init__(self):
        self.templates =
            "system": self.load_template("prompts/system.md"),
            "task": self.load_template("prompts/task.md"),
            "examples": self.load_template("prompts/examples.md")

    def load_template(self, path: str) -> str:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    def build(self, system_key: str, task_key: str, user_input: str, context: str = "") -> str:
        system_prompt = self.templates[system_key]
        task_prompt = self.templates[task_key].format(user_input=user_input, context=context)
        return f"{system_prompt}\n\n{task_prompt}"

```

### 系统提示词 `system.md` 示例

````Haskell

你是一个智能助手，具备以下能力：

1.  理解用户需求，决定是否需要调用工具
2.  合理使用搜索、计算器、数据分析工具
3.  根据工具结果生成清晰、有用的回答
4.  保持回答简洁，避免不必要的解释

当你需要调用工具时，请按以下格式输出：

```tool

{
  "name": "工具名称",
  "params": {"参数名": "参数值"}
}

````

````Python

### 10.3 任务模板 `task.md` 与示例优化 `examples.md`

- 任务模板动态变量替换
- Few-shot 示例设计
- 提示词迭代优化方法

---

## 11. 项目整合与完整运行示例

（约800字）

### 11.1 项目入口 `main.py`

```python

from agents import MyAssistantAgent
if __name__ == "__main__":
    agent = MyAssistantAgent()
    print("Agent 已启动，输入 'exit' 退出")
    while True:
        user_input = input("你: ")
        if user_input.lower() == "exit":
            break
        response = agent.run(user_input)
        print(f"Agent: {response}")

````

---

## （九）测试与部署

### 9.1 测试策略

-  单元测试：技能模块和工具接口
-  集成测试：Agent 与 Memory、Prompt、Tools 组合
-  性能测试：负载与响应时间

### 9.2 部署与运维

-  多实例部署
-  日志监控
-  灰度策略与回滚

---

# 总结

本文系统梳理了从零到一搭建 AI Agent 的完整流程，包括项目初始化、配置管理、模块规划、工具集成、技能开发、记忆系统、提示词模板、测试与部署。遵循模块化、可扩展、可复用原则，可大幅提升 Agent 项目的稳定性与可维护性。
在 LLM 领域取得成功并不在于构建最复杂的Agent系统。而是在于构建适合业务需求的系统。从简单的结构化提示词开始，通过综合评估对其进行优化，并且仅在较简单的解决方案不足时才添加多步骤Agent系统。
<callout emoji="✨">
**在实施Agent时，尝试遵循三个核心原则：**

1. 保持Agent设计的简单性。
2. 通过明确展示Agent的计划步骤来优先考虑透明度。
3. 通过全面的工具文档和测试精心设计Agent-计算机接口 (ACI) 。

</callout>