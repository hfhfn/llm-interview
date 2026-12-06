<title>04-Agent核心原理-其他高频与杂项-10</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **3 题**｜多来源命中 0 题｜有成型答案 3 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 你对加班的看法

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 13143 字

**参考资料**

- [ ] 揭秘HR最常问的50个面试问题，你中枪了吗？

##### 2021届

> Date：2020-08-02

- [ ] NLP算法面试必备！史上最全！PTMs：NLP预训练模型的全面总结
- [ ] 字节跳动Ailab-NLP提前批四面面经
- [ ] 一文梳理常见机器学习面试题
- [ ] 2021届校招算法岗知识点总结
- [ ] Machine Learning Interview Questions
- [ ] 160+ Data Science Interview Questions

##### 2020届

> Date：2019-12-31

- [ ] 2020届校招面试各类算法问题及个人理解的汇总
- [ ] 2020算法岗面经集合
- [ ] 百度凤巢广告算法提前批三面面经（已发offer）
- [ ] 从0到1：终于告别0offer
- [ ] 深夜-作业帮NLP凉面
- [ ] 寒武纪服务器软件工程师面经
- [ ] 春招计算机视觉面经(阿里海康大华 华为腾讯、水晶光电、虹软)
- [ ] 美的提前批面试【数据挖掘】
- [ ] 银行笔试面试经验分享及资料分享
- [x] 发个面经吧，bat加字节
- [x] 回馈牛客，字节算法三面许愿求offer
- [x] 字节跳动2020届提前批 AI Lab cv 三面视频面
- [x] 春招实习数分面经
- [x] 阿里算法面经
- [x] 菜鸡总结暑期实习求职经历（附部分面经）
- [x] 字节AiLab CV 面经，已经收到感谢信 …（答案因过长被截断）

> ⚠️ 答案较长（13143 字），此处截断，完整原文见 AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试经验汇总.md

## 2. 最重要的一条规则 --- “先理解再委派”

> 被问 **1** 次｜来源：zero2Agent｜答案 11770 字
> When workers report research findings, **you must understand them before directing follow-up work**. Never write “based on your findings” or “based on the research.” You never hand off understanding to another worker.

这是区分好 Coordinator 和差 Coordinator 的分水岭。差的 Coordinator 是传话筒（“根据你的发现去修”）；好的 Coordinator 先消化结果，再给出精确指令（“修 src/auth/validate.ts:42 的空指针，Session.expired 为 true 时 user 字段是 undefined”）。

**1.4 Worker 的工具上下文注入**

```TypeScript

export function getCoordinatorUserContext(
  mcpClients: ReadonlyArray<{ name: string }>,
  scratchpadDir?: string,
): { [k: string]: string
  if (!isCoordinatorMode()) return
  const workerTools = isEnvTruthy(process.env.CLAUDE_CODE_SIMPLE)
    ? [BASH_TOOL_NAME, FILE_READ_TOOL_NAME, FILE_EDIT_TOOL_NAME]
        .sort().join(', ')
    : Array.from(ASYNC_AGENT_ALLOWED_TOOLS)
        .filter(name => !INTERNAL_WORKER_TOOLS.has(name))
        .sort().join(', ')
  let content = `Workers spawned via the Agent tool have access to these tools: ${workerTools}`
  if (scratchpadDir && isScratchpadGateEnabled())
    content += `\n\nScratchpad directory: ${scratchpadDir}\n`
      + 'Workers can read and write here without permission prompts.'

  return { workerToolsContext: content
}

```

三个关键点：

1. **SIMPLE 模式**：只给 Worker 最基础的 Bash + Read + Edit
2. **正常模式**：给 Worker 全部异步工具，但过滤掉内部工具（TeamCreate、TeamDelete、SendMessage、SyntheticOutput）--- Worker 不能自己创建或管理其他 Worker
3. **Scratchpad**：一个共享目录，Worker 可以无权限读写，用于跨 Worker 传递知识

---

##### 二、Dream Task 源码实证

> 源文件：`src/tasks/DreamTask/DreamTask.ts`

Dream Task 是 Claude Code 的 **后台记忆整理** 机制 --- 像人睡觉时整理白天记忆一样（所以叫 “Dream”）。

**2.1 状态模型**

```TypeScript

export type DreamPhase = 'starting' | 'updating'
export type DreamTaskState = TaskStateBase &
  type: 'dream'
  phase: DreamPhase

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（11770 字），此处截断，完整原文见 \[zero2Agent/learn-claude-code/11-autonomous-agents/index.md\](../09-AI编程与CodingAgent/知识点/8-Claude Code源码实证/09-8-001-Coordinator-Mode-源码实证.md)

## 3. 场景 2：危险操作

> 被问 **1** 次｜来源：zero2Agent｜答案 11280 字

Coder 要执行 `rm -rf src/`。这种危险操作需要 Leader 审批，不能自行决定。
这两个场景都需要：发出请求 → 等待批准/拒绝 → 根据结果执行。

---

##### 源码实证：SendMessageTool 的结构化消息

Claude Code 的 `SendMessage` 工具不只是发文本——它用 Zod discriminated union 定义了三种**结构化消息类型**，这就是内置的协议层。

**消息类型定义**

源码位于 `src/tools/SendMessageTool/SendMessageTool.ts`：

```TypeScript

// SendMessageTool.ts — StructuredMessage schema
const StructuredMessage = lazySchema(() =>
  z.discriminatedUnion('type',
    z.object({
      type: z.literal('shutdown_request'),
      reason: z.string().optional(),
    }),
    z.object({
      type: z.literal('shutdown_response'),
      request_id: z.string(),
      approve: semanticBoolean(),  // true/false 语义布尔
      reason: z.string().optional(),
    }),
    z.object({
      type: z.literal('plan_approval_response'),
      request_id: z.string(),
      approve: semanticBoolean(),
      feedback: z.string().optional(),
    }),
  ]),
)

```

关键设计：`message` 字段是 `z.union([z.string(), StructuredMessage])`——普通文本和协议消息走同一个工具，用类型区分。

**输入验证规则**

源码中有严格的验证约束：

```TypeScript

// validateInput 片段
if (input.message.type === 'shutdown_response' && input.to !== TEAM_LEAD_NAME)
  return { result: false, message: `shutdown_response must be sent to "team-lead"`
}
if (input.message.type === 'shutdown_response' && !input.message.approve
    && (!input.message.reason || input.message.reason.trim().length === 0))
  return { result: false, message: 'reason is required when rejecting a shutdown request'
}
if (input.to === '*')
  return { result: false, message: 'structured messages cannot be broadcast (to: "*")'
}

```

三条硬约束：

1. **shutdown_response 必须发给 team-lead**——不能发给其他 agent
2. **拒绝关机必须给出理由**——空理由被拒绝
3. **结构化消息不能广播**——只能点对点

---

##### 源码实证：协议的路由分发

`SendMessageTool.call()` 中用 switch 分发结构化消息：
…（代码块因答案过长被截断）

> ⚠️ 答案较长（11280 字），此处截断，完整原文见 \[zero2Agent/learn-claude-code/10-team-protocols/index.md\](../09-AI编程与CodingAgent/知识点/8-Claude Code源码实证/09-8-018-消息类型定义.md)