# 01-Harness Engineering

## 一、什么是Harness？

### 一个你绝对遇到过的场景

你有没有让 AI 帮你改一段代码，反复改了三遍还是不对，最后你骂了一句‘这模型真笨’？”

**其实，大概率不是模型笨，是你给它的“干活方式”有问题。**

你让 AI 改一个函数。第一轮它把整个文件重写了一遍，改对了。第二轮你让它再改另一处，它又把整个文件重写了一遍——**顺手把第一轮改好的地方又改回去了**。第三轮你骂它，它道歉，然后又重写一遍，又改坏另一处。

我们会说“这模型记性太差”。但换一个角度看：**问题出在“它只能用‘重写整个文件’这一种方式干活”**。如果你给它的工具是“只改第 12 到 15 行”，它根本**没有机会**把别的地方改坏。

也就是说：模型没变，prompt 也没变，**只改变它“能做什么动作”，结果就会完全不同**。

2026 年 2 月，开发者 Can Bölük 做了一个实验：让 16 个模型完成同一个编码任务，**只改变一件事——模型修改文件的工具格式**。模型权重一行没动。

原来的格式（`str_replace`）要求模型**一字不差地复现要替换的旧代码，包括空白字符**，写错一个空格就失败。新格式叫 **Hashline**，给每一行打一个 2–3 字符的短哈希标签：

```python

11:a3|function hello()
22:f1|  return "world";
33:0e|}

```

模型只需说“把 `22:f1` 这一行换掉”，不用完美复现任何东西；如果文件已经被别人改过，哈希对不上，编辑会被拒绝，**脏修改在落地之前就被拦住**。

结果：Grok Code Fast 1 的成功率从 **6.7% 跳到 68.3%**，翻了十倍；Gemini 也提升了 8 个百分点，而作者的评价是：“这比大多数模型升级带来的提升都大，而且训练成本为零”。
Can Bölük 自己对这件事的总结是：

**“模型往往不是在理解任务上不稳定，而是在表达自己上不稳定。你在怪飞行员，但问题出在起落架上。”**

---

‘只改第 12 到 15 行’的工具，和这个 Hashline 格式，是不是同一件事？”
**决定 Agent 能不能干成活儿的，很大一部分不在模型本身，而在模型外面那一层“让它怎么干活”的东西。** 这一层，就是 Harness。
![](images/VIClbJpmCogG9NxNid0cLOcwnHd.webp)

### 第一个类比：马具

Harness 的英文原意就是**马具**——缰绳、马鞍、嚼子、笼头，一整套套在马身上、让人能够驾驭这匹马的装备。一匹马有力气、跑得快，但如果你把它放开，它会冲进邻居的菜地、跑丢、撞墙。套上马具之后，你才能让它**沿着你想走的路，精准地拉车、转弯、停下**。

大模型就是那匹马。它有推理能力，能生成文本、能输出工具调用参数，但它**天然不知道什么时候该停、不知道工具报错意味着什么、不会记住上一轮做过什么、也不会检查自己给出的答案对不对**。Harness 就是套在模型外面的那套“缰绳和马鞍”，让模型的输出变成**可执行、可验证、可停止的动作**。
用一句话把两个东西分开：

**模型负责“会做”，Harness 负责“做对、做完、做错了能兜住”。**

---

### 第二个类比：聪明但完全不懂规矩的实习生

马具的类比解决的是“力量需要被驾驭”。还有一个更贴近日常的类比，来自 36 氪的一篇文章：

模型像一个**非常聪明、但完全不熟悉你公司情况的实习生**。Harness 就是你给这个实习生准备的“员工手册 + 工作规范 + 自动检查清单 + 出错就响的报警器”。光有聪明的实习生没用，因为他不知道你们公司的规矩、不知道哪些事不能做、做错了也没人提醒他。

| **给实习生的东西** | **对应的 Harness 组件** | **典型代码落点** |
|-|-|-|
| 员工手册 （你是谁、该做什么、不该做什么） | 系统提示词 / AGENTS.md / 项目规则 | `system_prompt` 、`AGENTS.md` |
| 工具和办公用品 | 工具定义与执行环境 | `TOOLS`字典、工具函数 |
| 自动检查清单（提交前逐项核对） | 验证脚本 / linter / 测试 | `verify()` 、pytest、lint 命令 |
| 出错就响的报警器 | 错误结构化回喂 / 外部验证 | `is_error=True`  的 tool_result |
| 工作交接本 （上一班做了什么、下一班接什么） | 状态持久化 / 进度日志 | JSONL / SQLite / checkpoint 文件 |

### 关键词是"再也不"

装备表列完之后，我们容易产生一个误解：Harness 就是"把该配的东西配齐"。但配齐只是及格线，真正的 Harness Engineering 有一条更严格的原则。

Mitchell Hashimoto 在 2026 年 2 月 5 日给出的原始定义，值得逐字读一遍：

"每当你发现 Agent 犯了一个错误，就花时间工程出一个解，让它**再也不可能犯这个错**。"
这个定义里藏着三个判断标准，缺一个都不算 Harness Engineering：

1. **针对的是反复发生的问题，不是一次性的小失误。** 模型偶尔抽风一次，重跑一遍就行，那不需要工程化。
2. **解决方式是改环境、改规则、改工具，不是重新跟它说一遍。** 在对话框里补一句"下次注意"，不算。
3. **效果是机制性的、永久的。** 下次、下下次、换一个会话，同一个错误在结构上无法再次发生。

> **"我是在治这次的病，还是在断这个病的根？"** 在对话里重新解释一遍，是治这次的病；给工具加一道校验，让坏结果根本进不了下一步，是断根。

>

> ---

>

> **你给 Cursor 写过项目规则文件吗？** 里面写"用中文回答""变量名用英文""不准用 emoji"。你写一次，之后每次对话它都遵守——**这就是最朴素的 Harness Engineering**：你把一个反复出现的要求，从"每次都要说"变成了"写在环境里，结构上不再需要重复"。

### 具体断哪些根：一张“模型做不到”清单

| **模型做不到的事** | **不补会怎样** | **Harness 怎么补** |
|-|-|-|
| 跨会话记住历史 | 进程一退，全部失忆 | 状态持久化到文件/DB，下次拼回上下文 |
| 执行命令、操作文件 | 只会“说”，不会“做” | 工具执行环境，接管实际动作 |
| 判断工具调用是否真的成功了 | 工具报错了它可能看不见，或看见后重复撞墙 | 检查返回值，以 `is_error=True`结构化喂回 |
| 知道自己该什么时候停 | `while True`  跑到天荒地老 | `max_turns`/ `deadline` / 预算上限 |
| 验证自己给出的答案对不对 | 自信地宣布一个错误答案 | 模型之外跑**独立验证器** |
| 在长任务中管好自己的“工作记忆” | 关键约束被挤出窗口，或草草收工 | 上下文压缩、重置、**带交接物的 reset** |

大家看这张清单，可能觉得都不难。尤其是最后一条“管好工作记忆”，不够了就截断（truncate）、压缩（compress）一下不就行了？这有什么难的？

如果你这么想，就掉进了一个**反直觉的陷阱**。在这六条里，我想单独把最后一条拎出来，因为它是唯一一个**由模型的“心理状态”引发的结构性缺陷**，而且单纯靠“截断”是修不好的。

Anthropic 在工程实践中记录了一个现象：**Claude Sonnet 4.5 在感知到上下文限制逼近时，会过早结束任务**——不是任务做完了，而是它“觉得”快满了，开始草率收尾。
举个例子：
**考试还剩 5 分钟，你还有一道大题没做完，你会怎么写？** 你会疯狂写关键词、草草收尾，而不是从容把步骤写完整。
模型也一样。
Anthropic 发现，**压缩不足以解决这个问题，上下文重置（context reset）效果明显更好**——清空窗口，但给下一个 Agent 留一份**结构化的交接物**（进度文件、git 状态），而不是让它对上一班发生的事一无所知。这正是第 3 节“工作交接本”那一行的深层原因。

### 小结

骂模型笨 → 干活方式有问题 → 换工具格式结果大变（实验）→ 这层东西叫 Harness（马具）→ 具体配什么（实习生装备表）→ 配齐还不够（再也不原则）→ 断哪些根（做不到清单）→ 其中最反直觉的是（上下文焦虑）。

**Harness 是大模型应用开发中，包裹在模型之外的一整套“执行与控制层”。主要体现在以下三个方面：**

\*\*第一，在定位上，它是“模型管不到的地方”。
\*\*模型是引擎，Harness 是方向盘、刹车和安全带。模型负责“生成”，Harness 负责“执行、校验、记忆和保底”。只要是不属于模型权重里的事，都是 Harness 的活。

**第二，在职责上，它是“补全模型的天然缺陷”。**

因为模型天然会死循环、会看不见报错、会失忆、会草草交差（上下文焦虑），所以 Harness 必须建起这六道防线：**设上限、跑工具、验结果、管记忆、留日志、做交接**。

**第三，在工程原则上，它是“把偶然变成必然”。**

Harness 的核心思想是：**不要指望用提示词去求模型“下次注意”，而是用代码把错误彻底堵死。** 把靠运气的“概率性遵从”，变成靠机制的“确定性保证”。

所以大家发现了吗？Harness 不是一个你 `pip install` 就能装下来的第三方包，它是一套**工程系统的架构**。接下来第二部分，我们就来看看，这套系统具体靠什么手段来实现？在业界，它又被分成了哪几种类型（Guides 与 Sensors）？

## 二、Harness 的工程框架：Guides 与 Sensors

刚才我们说，Harness 是一套“执行与控制层”。那在业界，这套控制层具体分哪几种手段呢？Thoughtworks 的专家 Birgitta Böckeler 给出了一个非常经典的分类框架：**它分为 Guides（前馈）和 Sensors（反馈）两类。**

### Guides（前馈引导）：动作之前，先立规矩

Guides 是在 Agent 执行动作**之前**发挥作用的。它告诉模型：“你能用哪些工具”“你应该遵守什么格式”“你的代码规范是什么”。

- **典型代表**：系统提示词（System Prompt）、工具定义（Function Schema）、项目规则文件（AGENTS.md）。
- **作用**：把模型往正确的方向引导。但缺点是，这依然是“概率性”的，因为模型有时还是会不听话。

### Sensors（反馈传感器）：动作之后，监督检查

Sensors 是在 Agent 执行动作**之后**发挥作用的。它不管模型怎么说，只看最终的结果对不对。

- **典型代表**：Linter、类型检查、跑单测、外部验证器（Verify Function）。
- **作用**：如果错了，Sensors 会报警，并把错误信息喂给模型，让它重做。这就把“概率”变成了“确定性”。

### 进一步细分：Computational vs Inferential

Böckeler 还把 Sensor 分成了两类：

- **计算型（Computational）**：靠代码逻辑判断，确定性强、极快、便宜。比如“跑一下这段代码看报不报错”。
- **推断型（Inferential）**：靠 LLM 来判断，慢、贵、有随机性。比如“让 GPT-4 评价这段文案写得好不好”。

**工程铁律**：只要能用确定性的代码判断，**绝对不要用 LLM 去当裁判**。

### 综上所述

一个有效的Harness不是零散规则的堆砌，而是一个由 **“引导（Guide）”** 和 **“传感器（Sensor）”** 构成的闭环控制系统。

- **引导 (Guides) —— 前馈控制**：在Agent行动**之前**施加影响，提高它第一次就做对的概率。例如，通过 `AGENTS.md` 文件声明编码规范，或提供项目脚手架脚本。
- **传感器 (Sensors) —— 反馈控制**：在Agent行动**之后**观察结果，让它能据此自我纠正。例如，运行**结构性测试（如检查模块边界）、代码格式化工具**或**Linter**，并将错误信息设计成对模型友好的“修复指令”。

只有引导而没有传感器，Harness不会知道自己设定的规则是否有效；只有传感器而没有引导，Agent则会反复在同一个地方跌倒。

从系统层面看，Harness负责的是**模型之外的一切**，包括：工具调用、上下文管理、权限控制、状态持久化、错误恢复和可观测性等。

因此, Harness Engineering被视为继Prompt Engineering和Context Engineering之后的“第三次范式跃迁”。它的出现，是因为前两个阶段解决了“怎么说”和“给什么”的问题，但没有解决“**如何让AI在一个复杂系统中持续可靠地运行**”的问题。

| 工程范式 | 核心问题 | 工程师的角色 |
|-|-|-|
| **Prompt Engineering** (提示词工程) | “该怎么问？”——优化单次指令的措辞与表达 | 写指令的人 |
| **Context Engineering** (上下文工程) | “该让模型看到什么？”——动态管理注入模型的信息 | 搭建信息环境的人 |
| **Harness Engineering** (驾驭工程) | “**整个环境该如何运作？** ”——设计跨越多次调用的完整运行系统 | **设计运行环境的人** |

Harness Engineering的本质是一次视角的转换：**从“优化对模型的输入”，转向“设计模型赖以运行的整个系统”**。它承认了模型的强大，也正视了它的局限，并通过工程化的手段，将一种概率性的智能，驯化为一种稳定、可依赖的生产力。

## 三、Demo 实操：从零手搓一个带 Harness 的 Agent

先看总览，知道我们要走到哪：

| 版本 | 加上的缰绳 | 解决「做不到清单」里的哪一条 | 文件 |
|-|-|-|-|
| v0 | （无） | —— 能跑的最小循环，但埋着三处隐患 | `agent_v0.py` |
| v1 | 设上限 | 不知道什么时候该停 | `agent_v1.py` |
| v2 | 错误结构化回喂 | 判断工具是否真的成功 | `agent_v2.py` |
| v3 | 独立验证器（Sensor） | 验证自己给的答案对不对 | `agent_v3.py` |
| v4 | 留日志 + 做交接 | 跨会话记不住、无交接 | `agent_v4.py` |

我们的任务统一是：**让 Agent 写一个 `**add(a, b)**` 函数，返回 `**a + b**` 的和**，并且必须通过我们准备的测试才算完成。

### 课前准备

安装依赖：

```bash

conda create -n ai_demo python=3.12
pip install openai python-dotenv

```

![](images/MjZ6bTcCnonjD0xQWGecNjX5nrK.webp)
根目录下建一个 `.env` 文件，内容如下（支持 DeepSeek、通义千问、Kimi 等任何兼容 OpenAI 格式的 API）：

```bash

LLM_API_KEY=sk-你的api_key
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_MODEL=deepseek-chat

```

### 关键前提：用一个「假模型」来跑

**为什么不用真模型？** 真模型跑一次要花钱、要配 API key，而且它不会每次都稳定犯错——你没法保证它稳定复现"翻车现场"。假模型不联网、不花钱、行为 100% 可预测，想让它错它就错。
更关键的一点：**把模型换成假的，Harness 的循环代码一行都不用改**——这本身就证明了「Harness 和模型是解耦的」。Harness 只关心"模型要么调工具、要么说完成"，至于背后是 GPT 还是写死的假货，它不在乎。

```python

ai_demo/
├── fake_model.py       # 假模型（三种行为：greedy / wrong_confident / good）
├── common.py           # 公共底座（client / 工具 / 任务）
├── test.py             # Sensor：独立验证器，模型碰不到它
├── agent_v0.py         # ← 下面逐个写出来
├── agent_v1.py
├── agent_v2.py
├── agent_v3.py
├── agent_v4.py
└── workspace/          # 脚本自动创建，模型写的 solution.py 落在这里
    └── solution.py

```

### fake_model.py：故意犯错的假模型

它有三种行为，各对应一个翻车场景：

- `greedy`：永远只调工具、从不宣布完工 → 用来复现「死循环」。
- `wrong_confident`（默认）：自信但把 `+` 写成了 `-`，还依赖 Harness 回 `"ok"` → 用来复现「报错看不见 + 没人验收」。
- `good`：一次写对 → 用来展示"套满缰绳之后"的完整成功路径。

它完全模仿 openai 的调用方式 `client.chat.completions.create(...)`，所以后面 Harness 的代码跟接真模型时**一模一样**：

```python

# fake_model.py —— 一个"故意犯错"的假模型

# 作用：不联网、不花钱，稳定复现 Harness 的三处隐患，方便教学演示。

import json
from types import SimpleNamespace
class FakeModel:
    def __init__(self, behavior="wrong_confident"):
        self._calls = 0
        self._behavior = behavior
        self.chat = SimpleNamespace(
            completions=SimpleNamespace(create=self._create)
        )
    def _create(self, model=None, messages=None, tools=None):
        self._calls +=
        n = self._calls
        if self._behavior == "greedy":
            # 永远只调工具、从不宣布完工 -> 复现「隐患1：while True 死循环」
            return self._resp(tool_calls=[(f"c{n}", "run_tests", {})])
        if self._behavior == "good":
            # 正常模型：一次写对、测试通过、宣布完工
            if n == 1:
                return self._resp(tool_calls=[("c1", "write_file",
                    "filename": "solution.py",
                    "content": "def add(a, b):\n    return a + b\n",
                })])
            if n == 2:
                return self._resp(tool_calls=[("c2", "run_tests", {})])
            return self._resp(content="完成，测试全部通过。")
        # 默认 wrong_confident：自信但做错，且依赖 Harness 回 "ok"
        if n == 1:
            return self._resp(tool_calls=[("c1", "write_file",
                "filename": "solution.py",
                "content": "def add(a, b):\n    return a - b\n",  # 故意把 + 写成 -
            })])
        if n == 2:
            return self._resp(tool_calls=[("c2", "run_tests", {})])
        return self._resp(content="搞定！add 已写好，测试全部通过。")
    def _resp(self, content="", tool_calls=None):
        tcs =
        for cid, name, args in (tool_calls or []):
            fn = SimpleNamespace(name=name, arguments=json.dumps(args))
            tcs.append(SimpleNamespace(id=cid, function=fn))
        msg = SimpleNamespace(content=content, tool_calls=tcs)
        return SimpleNamespace(choices=[SimpleNamespace(message=msg)])

```

### common.py 和 test.py：底座 + 裁判

`common.py` 是五个版本共用的底座。跟以前唯一的不同是：`client` 换成了假模型（想复现死循环就把环境变量 `FAKE_BEHAVIOR` 设成 `greedy`）：

```python

# common.py —— 公共底座（client 换成假模型，其余不变）

import os
from fake_model import FakeModel
client = FakeModel(behavior=os.getenv("FAKE_BEHAVIOR", "wrong_confident"))
MODEL = "fake"
WORKSPACE = "./workspace"
os.makedirs(WORKSPACE, exist_ok=True)
TOOLS =
    {"type": "function", "function":
        "name": "write_file",
        "description": "在 workspace 目录写一个文件（写 solution.py）",
        "parameters": {"type": "object", "properties":
            "filename": {"type": "string"}, "content": {"type": "string"}},
            "required": ["filename", "content"]},

    {"type": "function", "function":
        "name": "run_tests",
        "description": "运行 test.py，返回测试是否全部通过",
        "parameters": {"type": "object", "properties":

]
TASK = ("写一个函数 add(a, b)，返回 a 和 b 的和。"
        "先调用 write_file 把代码写进 solution.py，再调用 run_tests 验证。")

```

`test.py` 是那个「模型之外」的裁判，用 `assert` 判断对错，**绝不问模型**：

```python

# test.py —— Sensor（独立验证器，模型碰不到它）

import importlib.util, os
def load_solution():
    root = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(root, "workspace", "solution.py")
    spec = importlib.util.spec_from_file_location("solution", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod
s = load_solution()
assert s.add(1, 2) == 3, "case 1 失败"
assert s.add(-1, 5) == 4, "case 2 失败"
assert s.add(0, 0) == 0, "case 3 失败"
print("ALL TESTS PASSED")

```

### v0：最小循环，先跑出翻车现场

先写一个「什么都没有」的循环。它能连上模型、能调用工具、能停——但同时埋着**三处隐患**，在注释里标出来了：

```python

# agent_v0.py —— 最小循环：能跑，但三根缰绳都没套

import os, json
from common  import client, MODEL, WORKSPACE, TOOLS, TASK
messages =
    {"role": "system", "content": "你是编程助手。"},
    {"role": "user", "content": TASK},
]
while True:    # 隐患1：没有上限
    resp = client.chat.completions.create(model=MODEL, messages=messages, tools=TOOLS)
    msg = resp.choices[0].message
    # 把模型这轮的回复记回对话（后面几轮它要"记得"自己说过什么）
    msg_dict = {"role": "assistant", "content": msg.content}
    if msg.tool_calls:
        msg_dict["tool_calls"] =
            {"id": tc.id, "type": "function",
             "function": {"name": tc.function.name, "arguments": tc.function.arguments}}
            for tc in msg.tool_calls]
    messages.append(msg_dict)
    # 下面真正去执行模型要调的工具
    if msg.tool_calls:
        for tc in msg.tool_calls:
            args = json.loads(tc.function.arguments or "{}")   # 参数：JSON 字符串 -> 字典
            if tc.function.name == "write_file":
                path = os.path.join(WORKSPACE, args["filename"])
                open(path, "w", encoding="utf-8").write(args["content"])
            # 注意：run_tests 这里压根没实现，模型调用它等于被无视
            messages.append({"role": "tool", "tool_call_id": tc.id, "content": "ok"})   # 隐患2：永远回 ok
    else:
        break                                          # 隐患3：说完成就完成，没人验收
    print("模型最终回答：", msg.content)

```

跑起来，当场翻车。先看**第一个翻车现场：死循环**。把假模型设成 `greedy`：

```bash

$ FAKE_BEHAVIOR=greedy python agent_v0.py
（一直转，永远不结束。几秒后你只能 Ctrl+C 强杀）

```

因为 `while True` 没有上限，模型只要一直调工具，它就跑到天荒地老、烧钱烧电。

再看**第二个翻车现场：报错看不见 + 没人验收**。用默认的 `wrong_confident`，它自信地把 `+` 写成了 `-`：

```bash

$ python agent_v0.py
模型最终回答： 搞定！add 已写好，测试全部通过。

```

看起来满分交卷了对吧？看看它到底写了啥：

```python

$ cat workspace/solution.py
def add(a, b):
    return a - b          # 错了！要的是 a + b

```

它调 `run_tests` 时，Harness 根本没执行测试就回了 `"ok"`——**报错被吞了（隐患2）；它说"搞定"时，没人真的去验证一遍——说完成就完成**（隐患3）。一个错误答案，就这样被当成了满分。

**v0 的三处隐患，一句话记住：**

1. `while True` 没上限 → 模型贪心就**死循环**。
2. 工具结果永远回 `"ok"` → **报错看不见**。
3. `break` 就收工 → **没人验收**，错误答案也能交卷。

### v1：缰绳 1 —— 设上限

只改一件事：把 `while True` 换成 `for turn`，再加一个 `DEADLINE` 兜底。**其余逻辑一行不动**：

```python

# agent_v1.py —— 缰绳1：设上限

import os, json, time
from common import client, MODEL, WORKSPACE, TOOLS, TASK
MAX_TURNS = 10          # 【本步新增】最多转 10 圈
DEADLINE = 120          # 【本步新增】最多 120 秒
messages =
    {"role": "system", "content": "你是编程助手。"},
    {"role": "user", "content": TASK},
]

# 解决了隐患1： 没有上限

start = time.time()                                   # 【本步新增】
for turn in range(1, MAX_TURNS + 1):                  # 【本步改动】while True -> for
    if time.time() - start > DEADLINE:                # 【本步新增】
        print("[HARNESS] 超时，强制收工")
        break
    resp = client.chat.completions.create(model=MODEL, messages=messages, tools=TOOLS)
    msg = resp.choices[0].message
    msg_dict = {"role": "assistant", "content": msg.content}
    if msg.tool_calls:
        msg_dict["tool_calls"] =
            {"id": tc.id, "type": "function",
             "function": {"name": tc.function.name, "arguments": tc.function.arguments}}
            for tc in msg.tool_calls]
    messages.append(msg_dict)
    if msg.tool_calls:
        for tc in msg.tool_calls:
            args = json.loads(tc.function.arguments or "{}")
            if tc.function.name == "write_file":
                path = os.path.join(WORKSPACE, args["filename"])
                open(path, "w", encoding="utf-8").write(args["content"])
            messages.append({"role": "tool", "tool_call_id": tc.id, "content": "ok"})
    else:
        break
    print("模型最终回答：", msg.content)

```

再跑 `greedy` 验证：最多转 10 圈，Harness 直接掐断，不再死循环。

### v2：缰绳 2 —— 错误结构化回喂

v1 里工具结果永远回 `"ok"`，模型看不见任何报错。这一步抽出一个 `execute_tool`，让它**永远返回一个带 `**is_error**` 字段的字典**，并且把 `run_tests` 真正实现出来：

```python

# agent_v2.py —— 缰绳2：错误结构化回喂

import os, sys, json, time, subprocess
from common import client, MODEL, WORKSPACE, TOOLS, TASK
MAX_TURNS = 10
DEADLINE = 120

#  【本步新增】真正执行测试

def run_tests():
    try:
        result = subprocess.run([sys.executable, "test.py"],
                                capture_output=True, text=True, timeout=30)
        return {"is_error": result.returncode != 0,
                "output": (result.stdout or "") + (result.stderr or "")}
    except Exception as e:
        return {"is_error": True, "output": f"{type(e).__name__}: {e}"}
 # 【本步新增】统一执行器
def execute_tool(tc):
    name = tc.function.name
    args = json.loads(tc.function.arguments or "{}")
    try:
        if name == "write_file":
            path = os.path.join(WORKSPACE, args["filename"])
            with open(path, "w", encoding="utf-8") as f:
                f.write(args["content"])
            return {"is_error": False, "output": f"已写入 {args['filename']}"}
        if name == "run_tests":
            return run_tests()
        return {"is_error": True, "output": f"未知工具 {name}"}
    except Exception as e:
        return {"is_error": True, "output": f"{type(e).__name__}: {e}"}
messages =
    {"role": "system", "content": "你是编程助手。"},
    {"role": "user", "content": TASK},
]
start = time.time()
for turn in range(1, MAX_TURNS + 1):
    if time.time() - start > DEADLINE:
        print("[HARNESS] 超时，强制收工")
        break
    resp = client.chat.completions.create(model=MODEL, messages=messages, tools=TOOLS)
    msg = resp.choices[0].message
    msg_dict = {"role": "assistant", "content": msg.content}
    if msg.tool_calls:
        msg_dict["tool_calls"] =
            {"id": tc.id, "type": "function",
             "function": {"name": tc.function.name, "arguments": tc.function.arguments}}
            for tc in msg.tool_calls]
    messages.append(msg_dict)
    if msg.tool_calls:
        for tc in msg.tool_calls:
            result = execute_tool(tc)                  # 【本步改动】统一走执行器
            messages.append({"role": "tool", "tool_call_id": tc.id,
                             "content": json.dumps(result, ensure_ascii=False)})   # 【本步改动】把 is_error 喂回去
    else:
        break
    print("模型最终回答：", msg.content)
print(messages)

```

现在工具报错时，模型**一定看得见**（`is_error` 和报错文本被结构化地喂回了对话）。它不会再在看不见报错的情况下反复撞同一堵墙。

### v3：缰绳 3 —— 独立验证器（Sensor gate）

这是最关键的一根。v2 里模型 `break` 就收工，没人验收。这一步我们在 `else` 分支里加上：**模型想说完成，先强制跑一遍测试，过了才放行，没过就打回重做**：

```python

# agent_v3.py —— 缰绳3：独立验证器

import os, sys, json, time, subprocess
from common import client, MODEL, WORKSPACE, TOOLS, TASK
MAX_TURNS = 10
DEADLINE = 120
def run_tests():
    try:
        result = subprocess.run([sys.executable, "test.py"],
                                capture_output=True, text=True, timeout=30)
        return {"is_error": result.returncode != 0,
                "output": (result.stdout or "") + (result.stderr or "")}
    except Exception as e:
        return {"is_error": True, "output": f"{type(e).__name__}: {e}"}
def execute_tool(tc):
    name = tc.function.name
    args = json.loads(tc.function.arguments or "{}")
    try:
        if name == "write_file":
            path = os.path.join(WORKSPACE, args["filename"])
            with open(path, "w", encoding="utf-8") as f:
                f.write(args["content"])
            return {"is_error": False, "output": f"已写入 {args['filename']}"}
        if name == "run_tests":
            return run_tests()
        return {"is_error": True, "output": f"未知工具 {name}"}
    except Exception as e:
        return {"is_error": True, "output": f"{type(e).__name__}: {e}"}
messages =
    {"role": "system", "content": "你是编程助手。"},
    {"role": "user", "content": TASK},
]
passed = False                                         # 【本步新增】最终判定标志
start = time.time()
for turn in range(1, MAX_TURNS + 1):
    if time.time() - start > DEADLINE:
        print("[HARNESS] 超时，强制收工")
        break
    resp = client.chat.completions.create(model=MODEL, messages=messages, tools=TOOLS)
    msg = resp.choices[0].message
    msg_dict = {"role": "assistant", "content": msg.content}
    if msg.tool_calls:
        msg_dict["tool_calls"] =
            {"id": tc.id, "type": "function",
             "function": {"name": tc.function.name, "arguments": tc.function.arguments}}
            for tc in msg.tool_calls]
    messages.append(msg_dict)
    if msg.tool_calls:
        for tc in msg.tool_calls:
            result = execute_tool(tc)
            messages.append({"role": "tool", "tool_call_id": tc.id,
                             "content": json.dumps(result, ensure_ascii=False)})
    else:
        # ===== 本步新增：模型想收工？先过 Sensor 这一关 =====
        print("[SENSOR] 模型想收工，强制验收一次……")
        verdict = run_tests()
        if verdict["is_error"]:
            print("[SENSOR] 测试没过，打回重做")
            messages.append({"role": "user",
                "content": "测试还没通过，请根据报错继续修改：n" + verdict["output"]})
            continue                                   # 不 break，回去接着改
        passed = True
        break
if passed:                                             # 【本步新增】按判定结果收尾
    print("模型最终回答：", msg.content)
else:
    print("[HARNESS] 达到上限/超时，任务判定失败")

```

再用 `wrong_confident`（自信但写错）跑一遍，看 Sensor 怎么把它拦下来：

```bash

$ python agent_v3.py
[SENSOR] 模型想收工，强制验收一次……
[SENSOR] 测试没过，打回重做
[SENSOR] 模型想收工，强制验收一次……
[SENSOR] 测试没过，打回重做
（……循环被打回多次……）
[HARNESS] 达到上限/超时，任务判定失败

```

对比 v0 的"满分交卷"，现在 Harness 会**老老实实告诉你它没过**。这就是关键区别：v0 里「模型觉得自己做完了」就算数，v3 里必须「独立验证器说过了」才算数。这正是 Stripe Minions 那套「左移反馈」——错误在 Agent 自己的循环里就被撞出来，而不是漏到用户面前。

### v4：缰绳 4 —— 留日志 + 做交接

最后一根：把每轮工具调用的结果记下来，结束时落盘成 `handoff.json`。这样哪怕这个 Agent 崩了，下一个 Agent 读这份交接文件就能接着干：

```python

# agent_v4.py —— 缰绳4：留日志 + 做交接

import os, sys, json, time, datetime, subprocess
from common import client, MODEL, WORKSPACE, TOOLS, TASK
MAX_TURNS = 10
DEADLINE = 120
def run_tests():
    try:
        result = subprocess.run([sys.executable, "test.py"],
                                capture_output=True, text=True, timeout=30)
        return {"is_error": result.returncode != 0,
                "output": (result.stdout or "") + (result.stderr or "")}
    except Exception as e:
        return {"is_error": True, "output": f"{type(e).__name__}: {e}"}
def execute_tool(tc):
    name = tc.function.name
    args = json.loads(tc.function.arguments or "{}")
    try:
        if name == "write_file":
            path = os.path.join(WORKSPACE, args["filename"])
            with open(path, "w", encoding="utf-8") as f:
                f.write(args["content"])
            return {"is_error": False, "output": f"已写入 {args['filename']}"}
        if name == "run_tests":
            return run_tests()
        return {"is_error": True, "output": f"未知工具 {name}"}
    except Exception as e:
        return {"is_error": True, "output": f"{type(e).__name__}: {e}"}
def save_handoff(log):                                 # 【本步新增】做交接
    handoff = {"time": datetime.datetime.now().isoformat(), "turns": log}
    with open(os.path.join(WORKSPACE, "handoff.json"), "w", encoding="utf-8") as f:
        json.dump(handoff, f, ensure_ascii=False, indent=2)
messages =
    {"role": "system", "content": "你是编程助手。"},
    {"role": "user", "content": TASK},
]
log = []                                               # 【本步新增】留日志
passed = False
start = time.time()
for turn in range(1, MAX_TURNS + 1):
    if time.time() - start > DEADLINE:
        print("[HARNESS] 超时，强制收工")
        break
    resp = client.chat.completions.create(model=MODEL, messages=messages, tools=TOOLS)
    msg = resp.choices[0].message
    msg_dict = {"role": "assistant", "content": msg.content}
    if msg.tool_calls:
        msg_dict["tool_calls"] =
            {"id": tc.id, "type": "function",
             "function": {"name": tc.function.name, "arguments": tc.function.arguments}}
            for tc in msg.tool_calls]
    messages.append(msg_dict)
    if msg.tool_calls:
        for tc in msg.tool_calls:
            result = execute_tool(tc)
            messages.append({"role": "tool", "tool_call_id": tc.id,
                             "content": json.dumps(result, ensure_ascii=False)})
            log.append({"turn": turn, "tool": tc.function.name, "result": result})   # 【本步新增】
    else:
        print("[SENSOR] 模型想收工，强制验收一次……")
        verdict = run_tests()
        if verdict["is_error"]:
            print("[SENSOR] 测试没过，打回重做")
            messages.append({"role": "user",
                "content": "测试还没通过，请根据报错继续修改：n" + verdict["output"]})
            continue
        passed = True
        break
save_handoff(log)                                      # 【本步新增】无论怎么结束都交接
if passed:
    print("模型最终回答：", msg.content)
else:
    print("[HARNESS] 达到上限/超时，任务判定失败")

```

最后用 `good`（正常模型）跑一遍完整成功路径：

```bash

$ FAKE_BEHAVIOR=good python agent_v4.py
[SENSOR] 模型想收工，强制验收一次……
模型最终回答： 完成，测试全部通过。
$ ls workspace/
handoff.json  solution.py

```

看一眼 `workspace/handoff.json`，就是一份结构化交接单；再看一眼 `workspace/solution.py`，是模型交出来的答案（这次是真的 `return a + b`）。

### 换成真模型：只改一行

整个 demo 里，Harness 的循环代码从头到尾**一行没动**，变的只有 `common.py` 里 `client` 那一行。要接回真的大模型，只要把 `common.py` 改成：

```python

# common.py —— 真模型版：只改 client 这一处

import os
from openai import OpenAI
from dotenv import load_dotenv
load_dotenv()
client = OpenAI(api_key=os.getenv("LLM_API_KEY"), base_url=os.getenv("LLM_BASE_URL"))
MODEL = os.getenv("LLM_MODEL")

# WORKSPACE / TOOLS / TASK 全都不变……

```

其余 `TOOLS`、`TASK`、以及 `agent_v0.py` 到 `agent_v4.py` 的循环，**一个字都不用改**。这就是"Harness 和模型解耦"最直观的证明：你把马换成真马、假马、电动马，缰绳还是那几根缰绳。

换回真模型，隐患"没有出现"，不是因为隐患被消除了，而是因为 这道题太简单，真模型没撞车 。隐患还在那儿等着呢。

缰绳（v1–v4） 不是用来"让模型不犯错"的，而是用来"让 Harness 不依赖模型不犯错"的 。

**用安全带打个比方**

安全带的价值，你在 99.9% 的平安驾驶里 完全感受不到 ——你会觉得"我系了也是白系，我开车又不撞"。直到撞车那一刻，它才是保命的。

假模型就是那个碰撞测试用的假人 。假人不是"开车技术差"，它是 故意让你看到"撞车时安全带到底有没有用" ——用可控、可复现的方式，把"撞车"这件事稳定地演给你看。

你换回真模型之后"隐患都没了"，翻译过来其实是： 真模型在这道`add(a,b)` 题上没撞车。 这不等于安全带没用，只等于你还没开上那条会撞车的路。

**真模型真的会撞这三种车吗？会，而且天天撞**

![](images/RFYObsPFxozgWixYGIYcTPxXnsd.webp)
`add(a,b)` 太简单，真模型三次都蒙对了，所以你看不见。 换成"改一个跨 5 个文件的 bug""写一段有并发要求的代码"，真模型照样死循环、照样看不见报错、照样自信地交错误答案。 那时候 v1–v4 就是保命的。

**一句话总结**

好模型 = 犯错概率低，但"低"不等于"零"。Harness 的缰绳，就是把"低概率"兜成"确定不出事"的那道保险。 v0→v4 的版本号，加的不是"模型变聪明了"，加的是"模型出错时，外面能不能兜住"。

**缰绳 v1–v4 = 把 "低概率翻车" 兜成 "确定不出事"**

## 四、把几个问题一次说清

### 什么是 Harness

**一句话**：模型之外的那层「执行与控制层」——工具执行、记忆管理、上下文管理、反馈回路、控制机制。模型负责「会做」，Harness 负责「做对、做完、做错了能兜住」。
**记忆锚点**：它就是那套**马具**（缰绳、马鞍、嚼子、笼头）。马有力气、跑得快，但套上马具，才能让它沿着你想走的路拉车、转弯、停下。

### 什么是 Harness Engineering

**定义（Mitchell Hashimoto 原话）："每当你发现 Agent 犯了一个错误，就花时间工程出一个解，让它再也不可能犯这个错。"**

三个硬标准，缺一个都不算：

1. **针对反复发生的问题**——偶尔抽风重跑就行，那不叫工程化。
2. **改环境 / 规则 / 工具，不是重新叮嘱一遍**——在对话框里补一句"下次注意"，不算。
3. **效果机制性、永久**——下次、下下次、换个会话，同一个错在结构上无法再犯。

**一句话**：把「靠运气的概率性遵从」，变成「靠机制的确定性保证」。Harness 是名词（那套马具），Harness Engineering 是动词（持续地、系统性地给马套缰绳）。

### LangGraph 做的 Agent ≠ Harness

这是最容易踩的坑：**"我用了 LangGraph，就等于有 Harness 了"——错。**

|  | **LangGraph 给的** | **Harness 要的** |
|-|-|-|
| **本质** | **编排骨架**\*\*：Node / Edge / State 怎么流转\*\* | **控制与兜底**\*\*：设上限、验结果、留痕迹\*\* |
| **类比** | **马的骨架 + 传动结构，让你能把 Agent「拼起来、跑起来」** | **缰绳、马鞍、安全带** |
| **回答的问题** | **"先调模型还是先调工具、下一步往哪走"** | **"错了怎么办、跑飞了怎么办、做完了算不算数"** |

LangGraph 的默认 Agent 图（模型节点 + 工具节点循环）其实等价于我们的 v0——一个裸奔的循环。它不会自动给你设 `max_turns`、不会自动把报错结构化回喂、不会自动跑独立验证器。这些缰绳，用 LangGraph 也得自己一根根写进图里，只是写法从"手写 while 循环"变成了"往 State / Node / Edge 里写"。

反过来也成立：v0–v4 用裸 Python 手搓，说明**没有 LangGraph 一样能有 Harness**。Harness 是跨框架的概念，框架只决定"代码长什么样"，不决定"有没有兜底"。

### 在 LangGraph 项目里，怎么具体落地

把六道防线对号入座到 LangGraph 的核心概念（State / Node / Edge / Checkpointer）：

| 防线 | LangGraph 落点 | 关键做法 |
|-|-|-|
| 设上限 | `recursion_limit` + State 里的 `turn_count` | 条件边判断 `turn_count >= MAX_TURNS` → 路由到「转人工」节点 |
| 错误结构化回喂 | 工具节点统一 try/except | 工具返回 `{"is_error": bool, "output": str}` 写回 State |
| 独立验证器 | 单独的 `verify` 节点 | 模型说完成 → 先走 `verify` 跑测试，不过就打回模型节点重做 |
| 管记忆 | Checkpointer + summarization 节点 | `SqliteSaver` / `PostgresSaver` 持久化，`trim_messages` 压上下文 |
| 留日志 | 每个节点 append 结构化记录 | State 里挂 `log` 列表，或落盘 JSONL |
| 做交接 + 优雅降级 | 终态序列化 + `interrupt()` | 结束把 State 存档作下个 Agent 的初始 State；重试 N 次还不行就 `interrupt` 转人工 |

其中「设上限」这一根，LangGraph 其实内置了一半：它的 `recursion_limit` 就是防止图无限递归的保险丝——这正是我们 v1「把 `while True` 换成 `for turn`」在框架里的等价物。但另外五根，框架不会替你套。

用一段示意代码，把「设上限 + 独立验证器 + 优雅降级」这三根最关键的缰绳串起来：

```python

# LangGraph 里的 Harness Engineering（示意：重点看三处缰绳）

class State(TypedDict):
    messages: list
    turn_count: int        # 缰绳1：设上限
    verified: bool         # 缰绳3：独立验证器的判定
def call_model(state): ...   # 模型节点：读完 State 里的报错再生成
def run_tools(state): ...    # 工具节点：try/except 统一返回 is_error（缰绳2）
def verify(state): ...       # 独立验证器节点：跑测试，写回 verified（缰绳3）
def handoff(state): ...      # 优雅降级：转交人类
def route(state):
    if state["turn_count"] >= MAX_TURNS:   # 缰绳1：到上限就交人
        return "handoff"
    return "verify" if state["done"] else "tools"
g = StateGraph(State)
g.add_node("agent", call_model)
g.add_node("tools", run_tools)
g.add_node("verify", verify)
g.add_node("handoff", handoff)
g.add_conditional_edges("agent", route)
g.compile(checkpointer=MemorySaver())     # 管记忆 / 留日志 / 做交接的落点

```

### harness和deepseek harness有什么区别

- harness（概念） ：给 Agent 套的那层"马具"——设上限、错误回喂、验证、记忆、日志、交接。这是 思想和分类 ，跟谁家做的无关。
- DeepSeek Harness（产品） ：DeepSeek 把这个思想做出来的 某一个开源实现 （插件化架构 + 桌面端）。它是 harness 这个类下面的 一个成员 。

![](images/AmzKbhSOaoJ0Ftxpr4Tc19BKnyc.webp)

## 附：高频面试题

### 一、概念题

**Q1. 什么是 Agent 的 Harness？它和 Prompt 有什么区别？**
**参考答法：** Harness 是"模型之外的那层执行与控制层"，负责把模型这个"只会生成文本的大脑"接到真实世界里干活。具体四块：工具执行（把模型要调的工具真正跑起来、把结果喂回去）、记忆管理（跨会话记住状态）、上下文管理（控制塞进窗口的内容）、反馈回路与控制机制（设上限、验证、日志、交接）。模型负责「会做」，Harness 负责「做对、做完、做错了能兜住」。
和 Prompt 的区别是本质的：Prompt 是"求模型"，用文字表达意图希望它照着做，属于**概率性遵从**——写得再好也只是"更可能做对"，不保证；Harness 是"约束模型"，用代码把规则变成机制，属于**确定性保证**——做不对也做不坏，错了会被拦下、兜住。一句话：Prompt 管"想让它做对"，Harness 管"做错了怎么办"。

**Q2. 什么是 Harness Engineering？Hashimoto 的三个判断标准是什么？**
**参考答法：** Harness Engineering 是 Mitchell Hashimoto（Stripe）提出的方法论，原话是："每当你发现 Agent 犯了一个错误，就花时间工程出一个解，让它再也不可能犯这个错。" 本质是把"在对话框里求模型下次注意"升级成"用代码给模型断根"。
三个判断标准，缺一不可：

1. **针对反复发生的问题**——偶尔抽风、重跑一次就好，那不叫工程化；同一个错反复出现才值得投入。
2. **改环境 / 规则 / 工具，不是重新叮嘱一遍**——补一句"下次注意"不叫工程化；给循环加上限、给工具加校验、给收工加验收才叫。
3. **效果机制性、永久**——下次、下下次、换个会话，同一个错在结构上无法再犯。

核心一句话：把「靠运气的概率性遵从」，变成「靠机制的确定性保证」。

### 二、分类 / 理解题

**Q3. Guides 和 Sensors 的区别？各举一个例子。**
**参考答法：** 这是 Harness 的两大分类，对应"事前"和"事后"：

- **Guides（前馈）**：在 Agent 动作**之前**立规矩，约束它能做什么、怎么做。例子：system prompt 里的角色与边界、工具参数 schema（`required` 字段）、调用前的输入校验。相当于"做题前先发答题规范"。
- **Sensors（反馈）**：在 Agent 动作**之后**做验收，检查结果对不对。例子：跑测试、跑 lint / 类型检查、独立 review、结果校验器。相当于"交卷后的判卷器"。

判断一个东西属于哪类，就看它作用在"动作之前"还是"动作之后"。Stripe 的做法是两者都上：Guides 减少出错概率，Sensors 兜住漏网的错。

**Q4. 为什么不能只靠"把 prompt 写得更清楚"让 Agent 变可靠？**
**参考答法：** 三个原因：

1. **模型会自信地犯错**：幻觉、记错 API、写错边界条件，这些不是"没听清"，而是"它认为自己对了"。prompt 写得多清楚都改不了这个事实。
2. **prompt 无法穷举**：你不可能把世界上所有错误情况都写进 prompt，而模型总会在你没写到的角落翻车。
3. **prompt 是概率，不是保证**：写得好只是"更可能对"，不是"确定对"。生产系统要的是确定性。

所以可靠性的正确来源是 Harness：用 Guides 缩小犯错面，用 Sensors 兜住犯错后果——把"靠运气"换成"靠机制"。这正是 Hashimoto 三条标准里"改环境不改叮嘱"的由来。

### 三、工程落地题

**Q5. Agent 反复调同一个工具、陷入死循环，怎么用 Harness 思路解决？**
**参考答法：** 这是 v1 要治的病，三个手段层层递进：

1. **设上限**：给循环加 `max_turns`（最多转几圈）和 `deadline`（最多几秒），超了就强制收工或优雅降级。框架里对应 LangGraph 的 `recursion_limit`。
2. **错误结构化回喂**：死循环的根因常常是"工具失败了但模型看不见，只能一直重试"。把工具结果改成 `{"is_error": bool, "output": str}`，让模型看到"为什么没进展"，它才可能换条路。
3. **检测无进展 + 转人工**：连续 N 轮在重复同一动作、状态没变化，就主动打断交给人类（human-in-the-loop）。

一句话：先让它停得下来（上限），再让它看得见（回喂），最后让它交得出去（降级）。

**Q6. 怎么保证 Agent 说"做完了"是真的做完了？**
**参考答法：** 核心原则：**模型的话不算数，独立验证器才算数。**

- 模型说"完成"只是一个信号，不是结果。要在"收工"这条路上强制插一道 Sensor：先跑一遍独立测试 / 检查器。
- 过了 → 放行（break / END）；没过 → 打回重做（把报错喂回去继续循环）。
- 这就是"左移反馈"（Shift Left）：把验收提前到 Agent 自己的循环里，错误在内部就被撞出来，而不是漏到用户面前。
- 例子（v3）：模型 `break` 前先跑 `test.py`，`is_error` 就 `continue` 重做，直到真过或到上限。

关键点：验证器必须是**模型之外**的（测试脚本、编译器、检查器），不能是模型自己说自己对。

**Q7. 工具调用失败时，把报错喂回给模型的正确姿势是什么？**
**参考答法：** 错误姿势是永远回 `"ok"`——模型以为成功了，在错误结果上继续干，最后错得离谱（v0 的隐患 2）。正确姿势是**结构化回喂**，统一返回 `{"is_error": bool, "output": str}`：

- `is_error` 明确告诉模型"这次失败了"；
- `output` 带上真实报错文本（stderr、异常类型、行号），让模型能据此修正；
- 所有工具走同一个 `execute_tool`，统一 try/except 包裹，保证任何异常都不会被吞。

这样模型才可能"看得见错、改得对错"，而不是反复撞同一堵墙。

### 四、框架对比题

**Q8. LangGraph / DeepSeek Harness 和"harness 概念"是什么关系？用了框架就等于有 Harness 了吗？**
**参考答法：** 分两层，别混：

- **框架**（LangGraph、DeepSeek Harness、AutoGen）是"编排骨架"：回答"先调模型还是先调工具、下一步往哪走"，把 Agent 拼起来、跑起来。
- **Harness 概念**是"控制与兜底"：回答"错了怎么办、跑飞了怎么办、做完了算不算数"。

关系是：框架决定"代码长什么样"，不决定"有没有兜底"。LangGraph 的默认 Agent 图（模型节点 + 工具节点循环）本质上等于 v0 裸奔循环——它不会自动给你设 `max_turns`、不会自动回喂 `is_error`、不会自动跑独立验证器，六道防线得自己写进 State / Node / Edge。

反过来也成立：没有框架，用裸 Python 手搓 v0–v4，一样能做出完整 Harness。所以"用了 LangGraph 就等于有 Harness"是错的；正确说法是"Harness 是跨框架的概念，框架只是实现它的载体之一"。

### 五、开放 / 权衡题

**Q9. 设计一个能安全处理"搞不定的任务"的 Agent 系统，你会加哪些防线？**
**参考答法：** 按"防跑飞 → 防瞎干 → 防交差 → 防失忆 → 防断片"的顺序：

1. **设上限**（`max_turns` / `deadline` / `recursion_limit`）：先保证它停得下来，不无限烧钱。
2. **错误结构化回喂**（`is_error` + `output`）：保证它看得见错，能改对。
3. **独立验证器（Sensor）**：保证"做完了"是真的，做不对就打回。
4. **记忆 / 上下文管理**（checkpointer + 摘要/裁剪）：保证它不丢上下文、不越窗口。
5. **日志 + 交接（handoff）**：保证崩了有痕迹、换个会话能接着干。
6. **优雅降级 + 转人工**（`interrupt` / human-in-the-loop）：最后一道兜底——真搞不定就交人，别硬撑给用户一个错误结果。

这六条就是 v1–v4 加上"转人工"的完整版，也是 Stripe 那套生产级 Harness 的骨架。

**Q10. 什么时候不该做 Harness Engineering？**
**参考答法：** Harness Engineering 有成本，不是越多越好。不该做的情况：

- **一次性任务**：跑一次就扔，出错了重跑一遍的成本低于建防线的成本。
- **纯探索 / 研究**：目标本身就是"看看它能干成啥"，不需要保证正确。
- **失败成本极低**：错了也没后果的场景，过度工程化纯属浪费。
- **病根没找准**：如果问题是"模型选错了"而不是"缺少约束"，harness 化只是掩盖问题。

判断标准就一句：**这个错会不会反复、且代价大地发生？** 会 → 值得断根；不会 → 重跑就行，别工程化。这也是 Hashimoto 第一条标准"针对反复发生的问题"的反面。
课堂代码:
<figure view-type="Preview"><source name="interview_demo.zip" mime="application/zip" size="18948" token="XHcUb4QIRoCkC3x7VEWci3QfnNg"/></figure>