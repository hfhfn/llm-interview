<title>04-Agent核心原理-推理范式与规划-3</title>

# Agent核心原理 · 题库（推理范式与规划）

> 本文件 **3 题**｜多来源命中 0 题｜有成型答案 3 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 怎样停止后台 WebUI

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 30499 字

先确保 Train 页的训练已经结束或中断，Chat 页加载的模型也已卸载。停止 WebUI 服务与停止其中的训练是两件事；训练的中断入口见第 8.2 节。
在 **AutoDL 终端**列出 WebUI 进程：

```Bash

ps -eo pid,ppid,lstart,args | grep '[l]lamafactory-cli webui'

```

核对命令包含 `llamafactory-cli webui`，启动时间与目标服务一致。在这个终端输入刚查到的 PID，再检查一次；不要照抄截图中的进程编号：

```Bash

read -r -p "输入要停止的 WebUI PID：" webui_pid
ps -p "$webui_pid" -o pid,ppid,lstart,args

```

确认是目标服务后，才执行下面的停止命令。条件判断只接受大于 `1` 的进程编号，避免空值、`0` 或系统主进程被当成目标：

```Bash

[[ "$webui_pid" =~ ^[1-9][0-9]*$ ]] && (( webui_pid > 1 )) && kill -TERM "$webui_pid"
ps -p "$webui_pid" -o pid,ppid,lstart,args
python - <<'PY'
import socket
with socket.socket() as s:
    s.settimeout(2)
    print("7860 连接检查：", s.connect_ex(("127.0.0.1", 7860)))
PY

```

这里用 Python 检查端口，无需额外安装网络工具。返回 `0` 表示仍可连接；非 `0` 表示连接未成功，还需结合 `ps` 判断目标进程是否退出。确认目标进程退出、端口不能连接后，再启动新的 WebUI；仍有占用时先核对遗留进程。关闭本机 SSH 隧道、退出 `tail` 或关闭网页，都不等于停止远端服务。

---

##### 5、模型与对话模板配置

**5.1 模型与微调方式**

在 WebUI 的训练页面，按本课程的第一轮练习选择：

| 页面项目 | 本课程选择 |
|-|-|
| 模型名称 | 搜索 `Qwen3-0.6B`；本章界面示例中的选项叫 `Qwen3-0.6B-Thinking` |
| 模型路径 | 先确认是 `Qwen/Qwen3-0.6B`；下载后也可以填本地模型目录 |
| 模型来源 | ModelScope |
| 训练阶段 | SFT（监督微调） |
| 微调方法 | LoRA |
| 量化等级 | 不开启 |

“模型名称”是 WebUI 的显示名，下载用的仓库 ID 是 `Qwen/Qwen3-0.6B`。**模型路径决定加载什么权重，对话模板决定怎样组织消息**；模板在下一小节设置。

下图只截取页面上方的模型设置。按三行核对：第一行看模型名称、仓库 ID 和 ModelScope；第二行选 LoRA，检查点路径留空；第三行不开量化，并选择下一小节要用的 `qwen3_nothink` 模板。
![](images/KBinb9ddPo5F4Mxoc4BcPHbYneh.webp)
…（答案因过长被截断）

> ⚠️ 答案较长（30499 字），此处截断，完整原文见 ai-agents-from-zero/31-LLaMA-Factory环境搭建与微调实战.md

## 2. 如何快速估计推理计算量

> 被问 **1** 次｜来源：LLMForEverybody｜答案 5117 字

如果你固定了计算能力，要得到TTFT和Throughput等数据，你需要知道是在Prefilling阶段和Decoding的计算量分别是多少。
一个简单的估计是：
Prefilling_FLOPs = 2 \* Batch_size \* Prompt_size \* Parameters
Decoding_FLOPs_Per_Step = 2 \* Batch_size \* Parameters
Decoding_FLOPs = 2 \* Batch_size \* Completion_size \* Parameters
然而，如果你想仔细的审查每一步的计算量，我们可以用Qwen2.5-32B为例，分别计算两个阶段的FLOPs
首先我们来看模型的结构，Qwen2.5-32B的模型结构如下：

```Python

config =
  "attention_dropout": 0.0,
  "bos_token_id": 151643,
  "eos_token_id": 151643,
  "hidden_act": "silu",
  "hidden_size": 5120,
  "initializer_range": 0.02,
  "intermediate_size": 27648,
  "max_position_embeddings": 131072,
  "max_window_layers": 64,
  "model_type": "qwen2",
  "num_attention_heads": 40,
  "num_hidden_layers": 64,
  "num_key_value_heads": 8,
  "rms_norm_eps": 1e-05,
  "rope_theta": 1000000.0,
  "sliding_window": 131072,
  "torch_dtype": "bfloat16",
  "transformers_version": "4.43.1",
  "vocab_size": 152064
}

```

我们可以看到，这个模型有64层，每层有40个attention heads，每个attention head有8个key-value heads，每个head的hidden size是5120，intermediate size是27648，vocab size是152064
我们可以计算出这个模型的参数量是：

```Python

def calculate_total_parameters(config):
    # 计算嵌入层参数量
    embedding_params = config['vocab_size'] * config['hidden_size']
    # 计算每层的参数量
    # 前馈网络（FFN）部分
    ffn_params = 3 * (config['hidden_size'] * config['intermediate_size'])  # 三个线性层
    # 多头注意力机制部分 Q, K, V
    attention_params = 2 * config['hidden_size'] * config['hidden_size']*config['num_key_value_heads']/config['num_attention_heads'] + config['hidden_size'] * config['hidden_size']
    # 输出投影部分O
    output_projection_params = config['hidden_size'] * config['hidden_size']  # 输出投影
    # 每层的总参数量
    layer_params = ffn_params + attention_params + output_projection_params
    # 总参数量

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（5117 字），此处截断，完整原文见 LLMForEverybody/02-第二章-部署与推理/模型部署不求人！从TTFT到Throughput的性能估算终极公式.md

## 3. 确定性动作交给 Hook，需要推理的流程不要硬塞进 Hook。

> 被问 **1** 次｜来源：llm-master｜答案 2772 字

##### 第三阶段：用 Skills，把专项知识从常驻上下文里搬出去

项目继续往前走，你会遇到另一类东西：

- 发版时才需要的检查清单；
- 排查线上问题时才需要的 Runbook；
- 评审支付代码时才需要的安全规则；
- 调某个内部 API 时才需要的字段说明和脚本。

这些内容很重要，但不是每个任务都要看。
塞进 `CLAUDE.md`，上下文会越来越胖；做成 Hook，又没办法表达“先根据现象判断，再选择不同排查路径”。这时候该用 Skill。

Skill 是一套**按需加载的知识和工作流**。Claude Code 启动时通常只看到它的名称和描述，判断当前任务相关时，才加载完整内容：

```Plaintext

.claude/skills/payment-review/
├── SKILL.md
├── references/
│   ├── risk-rules.md
│   └── database-schema.md
├── scripts/
│   └── check-money-unit.sh
└── assets/
    └── review-template.md

```

这里最重要的不是文件夹长什么样，而是**上下文加载方式变了**。
`CLAUDE.md` 是“每次都带上”；Skill 是“这次用到才展开”。`SKILL.md` 还可以继续指向参考资料、脚本和模板，让 Claude 用到哪一块再读哪一块。

这就是渐进式披露。关于 Skill 怎么分类、怎么写 description、怎么积累 Gotchas，我们在 Claude Skills 实战 已经详细讲过，这里不重复。
现在可以把 Hook 和 Skill 分清了：

- Hook 由事件触发，强调**这件事必须发生**；
- Skill 由用户调用或任务意图触发，强调**这类事应该怎么做**；
- Hook 更像闸门，Skill 更像专项作业手册；
- Hook 追求稳定重复，Skill 允许 Claude 根据现场推理。

例如，`PostToolUse` Hook 可以在支付代码被修改后运行金额单位扫描；`payment-review` Skill 则告诉 Claude 发现问题以后，应该如何判断风险、补测试和给出修复方案。

##### 第四阶段：拆 Subagents，把“一个 Claude 全包”变成角色分工

有了 Skills，Claude 已经能按需获得专项能力。但复杂任务还有一个更隐蔽的问题：**所有工作仍然挤在同一个上下文里。**
主 Agent 先读几十个文件定位问题，又改代码、跑测试，最后还让它审查自己的实现。上下文越来越脏，早期约束被压缩；更麻烦的是，让同一个 Agent 给自己的答案挑错，天然容易自我认可。

Subagents 解决的不是“再加一份提示词”，而是**再开一个独立的执行上下文**。
一个自定义子 Agent 可以这样定义：

```Markdown

---

name: payment-security-reviewer
description: 支付模块改动完成后，独立检查金额、权限和幂等风险
tools: Read, Glob, Grep, Bash
model: sonnet
skills:
  - payment-review

---

只做安全评审，不修改业务代码。结论必须包含风险位置、触发条件和验证证据。

```

它拥有自己的系统提示、工具范围、模型、权限、Skills 和上下文窗口。主 Agent 只需要把任务委派出去，最后接收摘要，不必把子 Agent 读过的几十个文件和全部命令输出都塞回主线程。
…（答案因过长被截断）

> ⚠️ 答案较长（2772 字），此处截断，完整原文见 llm-master/docs/llm/claude/claude_code_extensions_evolution.md