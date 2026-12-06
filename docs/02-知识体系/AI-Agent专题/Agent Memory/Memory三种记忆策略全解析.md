<title>Memory三种记忆策略全解析</title>

# 为什么需要 Memory 管理？

要实现"记忆"，唯一的方法是把历史对话放进 `messages` 数据传给它。但问题来了：

- **上下文窗口有限**：GPT-4o 是 128K tokens，图片、工具调用、系统 prompt 会吃掉大量空间
- **Token 费用是实打实的**：每次都带上 100 轮历史，费用直接乘以历史长度
- **信息密度不均**：第 1 轮说的"我叫小明"比第 98 轮的废话重要得多，但朴素截断会把它一起丢掉

![这张图展示的是Buffer Window Memory（窗口截断）记忆策略的工作示意图，对应文档中介绍的窗口截断Memory方案，图中标注k=5，代表仅保留最近5轮对话内容，图中右侧粉色的多轮对话为需要保留的最近5轮，其余更早的对话则被丢弃至垃圾桶中，直观呈现了窗口截断策略“只保留最近N轮对话、更早内容直接丢弃”的核心逻辑。](images/ZoWjb63YPoNl6BxjOqMc38HSnQe.webp)

# 三种记忆策略

LangChain.js 提供了三种主流 Memory 方案：
<sheet sheet-id="OW9lS3" token="Yjgms7cOBhQ082t1oWQcJZ3dnSd"></sheet>

## 一、窗口截断（Buffer Window Memory）

只保留最近 K 轮对话，更早的直接丢弃。适合闲聊类、上下文不需要跨越太远的场景。

```Plain Text

import { ChatOpenAI } from"@langchain/openai";
import { ConversationChain } from"langchain/chains";
import { BufferWindowMemory } from"langchain/memory";
import { ChatPromptTemplate, MessagesPlaceholder } from"@langchain/core/prompts";
const model = newChatOpenAI({ modelName: "gpt-4o-mini", temperature: 0.7 });
const memory = newBufferWindowMemory({
k: 5,                    // 保留最近 5 轮
returnMessages: true,    // ChatModel 必须设为 true
memoryKey: "chat_history",
});
const prompt = ChatPromptTemplate.fromMessages([
  ["system", "你是一个友好的 AI 助手。"],
newMessagesPlaceholder("chat_history"),
  ["human", "{input}"],
]);
const chain = newConversationChain({ llm: model, memory, prompt });
// 手动查看/写入 Memory
const vars = await memory.loadMemoryVariables({});
console.log("当前窗口:", vars);
await memory.saveContext(
  { input: "LangChain 和 LangGraph 有什么区别？"
  { output: "LangChain 是链式调用，LangGraph 是有向图"
);

```

---

## 二、摘要总结（Summary Memory）

让 LLM 把旧对话压缩成摘要，新对话继续追加。历史信息不丢失，代价是额外的 LLM 调用。适合长对话、需要保留早期用户背景的场景。

```Plain Text

import { ChatOpenAI } from"@langchain/openai";
import { ConversationSummaryBufferMemory } from"langchain/memory";
import { ConversationChain } from"langchain/chains";
import { ChatPromptTemplate, MessagesPlaceholder } from"@langchain/core/prompts";
const cheapModel = newChatOpenAI({ modelName: "gpt-4o-mini", temperature: 0 });
const smartModel = newChatOpenAI({ modelName: "gpt-4o" });
// 混合版：近期保留原文，历史压缩成摘要
const memory = newConversationSummaryBufferMemory({
llm: cheapModel,         // 摘要用小模型省钱
maxTokenLimit: 1000,     // 超过 1000 tokens 触发摘要压缩
returnMessages: true,
memoryKey: "chat_history",
});
const prompt = ChatPromptTemplate.fromMessages([
  ["system", "你是一个专业的 AI 助手。以下是对话摘要，帮助你了解上下文背景。"],
newMessagesPlaceholder("chat_history"),
  ["human", "{input}"],
]);
const chain = newConversationChain({ llm: smartModel, memory, prompt });
// 即使对话很长，早期的"后端工程师"、"AI客服"等信息都会保留在摘要里
const res = await chain.invoke({ input: "现在遇到 Memory 管理的问题，你有什么建议？" });
const memVars = await memory.loadMemoryVariables({});
console.log("当前摘要:", memVars.chat_history);

```

![图片展示了ConversationSummary Memory（摘要总结）的记忆策略。上方以“ConversationSummary Memory 旧讨论压缩摘要保留关键信息”为标题，左侧有多个对话气泡，右侧是大脑图标，中间有黑色箭头指向“摘要”板块，其中列出摘话、摘要、摘点等内容。下方是“洽谈织纪”板块，有建议压缩、不接财等信息。该图与文档中介绍的摘要总结策略内容相契合，直观呈现了该策略的运作方式。](images/IvpfbiU1coavI2xc2p2cmw1CnTc.webp)

---

## **三、向量检索（VectorStore Memory）**

把每一轮对话存入向量数据库，每次对话用当前输入做语义检索，找出最相关的历史片段塞进上下文。适合超长对话和知识密集型问答。

```Plain Text

import { ChatOpenAI, OpenAIEmbeddings } from"@langchain/openai";
import { VectorStoreRetrieverMemory } from"langchain/memory";
import { MemoryVectorStore } from"langchain/vectorstores/memory";
import { ConversationChain } from"langchain/chains";
import { ChatPromptTemplate } from"@langchain/core/prompts";
const vectorStore = newMemoryVectorStore(newOpenAIEmbeddings());
const memory = newVectorStoreRetrieverMemory({
vectorStoreRetriever: vectorStore.asRetriever(3), // 检索最相关的 3 条
memoryKey: "relevant_history",
inputKey: "input",
});
const prompt = ChatPromptTemplate.fromMessages([
  ["system", `你是专业 AI 助手。以下是从历史对话检索到的相关片段：
{relevant_history}
根据这些上下文回答问题。`],
  ["human", "{input}"],
]);
const chain = newConversationChain({
llm: newChatOpenAI({ modelName: "gpt-4o-mini" }),
  memory,
  prompt,
});
// 预加载历史
await memory.saveContext(
  { input: "我叫小明，用的向量库是 Milvus"
  { output: "了解，Milvus 适合生产环境"
);
// 跨越多轮后，相关信息依然能被语义检索出来
await chain.invoke({ input: "我应该用什么向量库？" }); // 会检索到 Milvus 相关历史

```

生产环境可以无缝替换为持久化向量库：

```Plain Text

import { Milvus } from"@langchain/community/vectorstores/milvus";
const milvusStore = awaitMilvus.fromExistingCollection(
newOpenAIEmbeddings(),
  { collectionName: "conversation_memory", url: "http://localhost:19530"
);
const persistentMemory = newVectorStoreRetrieverMemory({
vectorStoreRetriever: milvusStore.asRetriever(5),
memoryKey: "relevant_history",
inputKey: "input",
});

```

![图片展示了LLM（大型语言模型）与记忆策略的关系。LLM接收外部知识库输入，与大脑连接，大脑包含短期记忆、长期记忆、行动历史和策略模块。短期记忆与LLM相连，长期记忆、行动历史和策略模块也与LLM相关。该图与文档中介绍的Memory三种记忆策略全解析上下文相关，直观呈现了LLM与不同记忆策略的联系。](images/Mf0DbyL9VoLlydxinw5cz4tDnxh.webp)

---

# 选型对比：什么场景用哪种？

<sheet sheet-id="0nk7FB" token="Yjgms7cOBhQ082t1oWQcJZ3dnSd"></sheet>

**选型决策树：**

- 对话轮数 < 10 轮 → 窗口截断（最简单）
- 对话轮数 > 10 轮，且上下文连贯性重要 → 摘要总结（用混合版 SummaryBuffer）
- 对话轮数极长 / 需要精准回溯 → 向量检索
- 追求极致效果 → 摘要 + 向量检索组合

![这是三种Memory记忆策略的选型对比图，对比对象分别为窗口截断、摘要标述、向量检索。图中对三种策略从Token消耗、信息保留力、适用场景等维度进行了对比，其中窗口截断的推荐指数为五颗星，摘要标述为三颗星，向量检索为四颗星。窗口截断的Token消耗为低，适合闲聊、短对话；摘要标述能保留早期信息，适合长对话、上下文连贯的场景；向量检索适合知识问答、超长历史，在三种策略中实现复杂度最高。](images/Rlg0bKDukoxrDFxibducg7VRnZe.webp)

---

# 常见坑

### 坑1：`returnMessages` 忘了设 `true`

```Plain Text

// ❌ 返回字符串，ChatModel 不认识
const memory = newBufferWindowMemory({ k: 5 });
// ✅ 返回 Message 对象，适配 ChatModel
const memory = newBufferWindowMemory({ k: 5, returnMessages: true });

```

### 坑2：`memoryKey` 和 Prompt 占位符不一致

```Plain Text

// ❌ memory 用 "history"，Prompt 用 "chat_history"，直接报错
const memory = newConversationSummaryMemory({ memoryKey: "history" });
const prompt = ChatPromptTemplate.fromMessages([
newMessagesPlaceholder("chat_history"),  // 对不上
]);
// ✅ 保持一致
const memory = newConversationSummaryMemory({ memoryKey: "chat_history" });

```

### 坑3：摘要 Memory 的额外 LLM 调用计入费用

摘要每次对话后都会触发一次 LLM。高频场景下费用不可忽视。建议摘要专用小模型，并设合理的 `maxTokenLimit` 避免频繁压缩。

### 坑4：向量检索结果不够稳定

向量检索是语义相似度，不是精确匹配。用户说"你之前说的第 3 点"时，检索结果可能召回语义相近但并非第 3 点的内容。对"明确引用历史"的意图，可结合时间戳/序号做精确检索。

### 坑5：多用户场景 Memory 没做隔离

```Plain Text

// ❌ 所有用户共享同一个 Memory 实例，历史互相污染
const sharedMemory = newBufferWindowMemory({ k: 5 });
// ✅ 按 userId / sessionId 隔离
const memoryStore = newMap<string, BufferWindowMemory>();
functiongetMemory(userId: string)
if (!memoryStore.has(userId))
    memoryStore.set(userId, newBufferWindowMemory({ k: 5, returnMessages: true }));

return memoryStore.get(userId)!;
}

```

---

## 可收藏清单 ✅

**选型：**

-  对话 < 10 轮 → `BufferWindowMemory`
-  需要保留早期信息 → `ConversationSummaryBufferMemory`（混合版）
-  超长对话 / 知识问答 → `VectorStoreRetrieverMemory`

**代码规范：**

-  ChatModel 场景，`returnMessages: true` 必须设
- `memoryKey` 与 Prompt 占位符严格对齐
-  摘要 Memory 的 LLM 单独指定便宜模型
-  多用户按 `userId` / `sessionId` 隔离 Memory 实例

**性能与成本：**

- `maxTokenLimit` 设合理值控制摘要频率
-  向量检索的 `k` 值 3\~5 条通常够用
-  生产向量库选持久化方案（Milvus、Pinecone）

**调试技巧：**

- `memory.loadMemoryVariables({})` 随时查看 Memory 内容
- `verbose: true` 查看完整 LLM 调用链路

---

# 总结

这篇从头到尾拆解了 LangChain 三种 Memory 策略：

- **窗口截断**：实现最简单，只保留最近 K 轮，适合轻量级闲聊场景
- **摘要总结**：用 LLM 压缩历史，信息不丢失，混合版（SummaryBuffer）是长对话首选
- **向量检索**：语义召回历史片段，适合超长对话和知识密集型问答，生产级方案
- **选型核心**：轮数少用截断，轮数多用摘要，轮数极长且需精准回溯用向量检索
- **关键细节**：`returnMessages`、`memoryKey` 对齐、多用户隔离，三个坑几乎人人踩过