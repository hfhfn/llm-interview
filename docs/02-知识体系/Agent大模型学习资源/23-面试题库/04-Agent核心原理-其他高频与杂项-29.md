<title>04-Agent核心原理-其他高频与杂项-29</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **150 题**｜多来源命中 0 题｜有成型答案 0 题。  
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。  
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 介绍一下Qwen通义千问的结构

> 被问 **1** 次｜来源：AgentGuide｜答案 88 字

- 难度：⭐⭐⭐⭐
- 标签：#Qwen #架构
- 公司：阿里（必考）

**考点**：

- 基于LLaMA改进
- 使用SwiGLU、RoPE、RMSNorm
- 支持32k/100k上下文长度

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 2. 什么叫长尾问题？怎么解决长尾分布问题

> 被问 **1** 次｜来源：AgentGuide｜答案 87 字

- 难度：⭐⭐⭐
- 标签：#长尾问题 #数据
- 公司：字节、阿里

**考点**：

- 少数类别占据大部分数据，多数类别样本稀少
- 解决：重采样、类别加权、数据增强、Few-shot学习

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 3. 实现 HyDE（假设性文档嵌入）

> 被问 **1** 次｜来源：AgentGuide｜答案 86 字

- 难度：⭐⭐⭐⭐
- 时间：35分钟
- 语言：Python
- 标签：#RAG #HyDE #查询优化

**要求**：实现查询重写，生成假设性答案用于检索

---

##### 第四部分：模型优化与推理

> 出处：`AgentGuide/docs/04-interview/04-coding-questions.md`

## 4. 训练的时候用float16、bfloat16还是float32，为什么

> 被问 **1** 次｜来源：AgentGuide｜答案 86 字

- 难度：⭐⭐⭐
- 标签：#数据类型 #训练
- 公司：字节、阿里（常考）

**考点**：

- FP32：精度高但慢
- FP16：快但容易溢出
- BF16：动态范围大，不易溢出，主流选择

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 5. 为什么需要编码

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 85 字

编码是将数据从一种形式转换为另一种形式的过程，以便在计算机系统中存储和传输。编码的主要目的是确保数据在传输过程中不会丢失或损坏，并且可以在接收端正确地解码和恢复原始数据。

> 出处：`AIGC-Interview-Book/计算机基础/计算机工程基础高频知识点.md`

## 6. 介绍一下BERT的结构

> 被问 **1** 次｜来源：AgentGuide｜答案 84 字

- 难度：⭐⭐⭐
- 标签：#BERT #Encoder
- 公司：所有大厂（经典题）

**考点**：

- Encoder-only架构
- 预训练任务：MLM + NSP
- 双向上下文建模

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 7. OpenTelemetry 在 Agent 里一般打哪些 Span

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 84 字

**A：** 顶层请求 Span；子 Span 包括每次 **LLM、检索、工具、重试、降级**；记录属性如 `model、token、tool.name、error.type`。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 8. 这些面试题来源可靠吗

> 被问 **1** 次｜来源：zero2Agent｜答案 83 字

所有题目来自真实面试反馈，包括蚂蚁集团 AI Coding 方向、阿里巴巴 Agent 研发岗、字节跳动 Agent 开发岗、腾讯 AI 智能体方向、携程 Agent 实习等真实面试场景。

## 9. 社群是免费的吗

> 被问 **1** 次｜来源：AgentGuide｜答案 82 字

**A**: 基础社群完全免费！
**免费内容**：

- Agent 学习交流
- 技术问题答疑
- 资源分享

**付费服务**（可选）：

- 1v1 简历诊断
- 模拟面试
- 深度学习陪跑

---

> 出处：`AgentGuide/FAQ.md`

## 10. 智力题:有12个外观相同的芯片、其中一个重量不同(不知轻重),用天平最少称几次能找出这张芯片

> 被问 **1** 次｜来源：AgentGuide｜答案 82 字

1. 代码题:lc215 数组中的第K个最大元素

**二面**

1. 八股:请介绍一下Transformer的核心组件及其作用
2. 八股:介绍LLM Decoder-Only架构

> 出处：`AgentGuide/docs/04-interview/12-company-interview-cases.md`

## 11. SFT后会出现哪些问题

> 被问 **1** 次｜来源：AgentGuide｜答案 82 字

- 难度：⭐⭐⭐⭐
- 标签：#SFT #问题
- 公司：字节、阿里

**考点**：

- 过拟合：模型只会模仿训练数据
- 能力退化：忘记预训练知识
- 分布偏移：训练数据偏差影响泛化

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 12. E. 小红书场景

> 被问 **1** 次｜来源：AgentGuide｜答案 82 字

1. 小红书 C 端 Agent 的离线评测和在线评测各怎么设计？
2. 推荐类 Agent 的排序指标有哪些？
3. 怎么防止 Agent 在评测集上学到了"看起来对"的捷径？

---

> 出处：`AgentGuide/docs/04-interview/18-agent-interview-playbooks/agent-evaluation-playbook.md`

## 13. 适合什么场景

> 被问 **1** 次｜来源：zero2Agent｜答案 82 字

- 技术栈是 TypeScript / Next.js 的团队
- 需要在 Web 应用里内嵌 Agent 功能
- 需要工作流 + 记忆 + RAG 一体的解决方案
- 想要类型安全的 Agent 开发体验

> 出处：`zero2Agent/learn-agent-survey/02-mastra/index.md`

## 14. 实现 Multi-Head Attention

> 被问 **1** 次｜来源：AgentGuide｜答案 81 字

- 难度：⭐⭐⭐
- 时间：35分钟
- 语言：Python + PyTorch
- 标签：#MHA #Transformer

**要求**：实现多头注意力机制，支持可配置的头数

---

> 出处：`AgentGuide/docs/04-interview/04-coding-questions.md`

## 15. 文档解析方案

> 被问 **1** 次｜来源：AgentGuide｜答案 78 字

文档解析分为 Pipeline 式（分步处理 OCR、布局分析等）、端到端微调大模型（直接输出结构化结果）和 通用多模态大模型（通用视觉-语言能力）。以下逐一分析。

> 出处：`AgentGuide/resources/rag/document-parsing.md`

## 16. 多用户场景里，sessionid 设计不好会出现什么问题

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 78 字

**参考思路：** 可能串会话、串用户、误用历史，甚至泄露隐私。`session_id` 应该和用户、会话、业务租户等隔离策略一起设计，而不是随便写一个字符串。

> 出处：`ai-agents-from-zero/16-记忆与对话历史（含Redis基础）.md`

## 17. AIGC/Agent 场景还要关注什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 78 字

- 跟踪结果是否可回溯；
- 是否能接受自然语言指定目标；
- 是否支持 mask 级跟踪；
- 是否能与编辑、检索、问答、动作识别等模块组合；
- 是否有隐私、权限和安全策略。

> 出处：`AIGC-Interview-Book/经典模型/目标跟踪高频知识点.md`

## 18. 介绍一下LLaMA3.1的创新

> 被问 **1** 次｜来源：AgentGuide｜答案 75 字

- 难度：⭐⭐⭐⭐
- 标签：#LLaMA3 #创新
- 公司：字节、阿里

**考点**：

- 128k上下文窗口
- 工具调用能力
- 多语言能力增强
- 405B超大模型

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 19. 为什么需要低精度

> 被问 **1** 次｜来源：AgentGuide｜答案 73 字

```Plaintext

Behemoth（2T参数）用FP32：
参数：8TB + 梯度：8TB + 优化器状态：16TB = 32TB
需要约400张H100 → 工程上不可行

```

> 出处：`AgentGuide/docs/01-theory/11-llama-series.md`

## 20. 先抓关键差异

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 73 字

社招跳槽和校招不同，企业更看重你是否能把过去经验转成岗位确定性。你需要证明：做过真实系统、能处理复杂约束、能带来业务结果，并且已经补齐新方向主干。

> 出处：`AIGC-Interview-Book/热门AI学习核心课程与教程/15_社招AI算法岗跳槽路线.md`

## 21. 为什么 Agent 需要异步

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 73 字

1. 一次用户请求可能触发多次模型调用 + 多个工具调用。
2. 工具耗时不可控（搜索、代码执行、文件读写）。
3. 需要超时、取消、重试、并行 fan-out。

> 出处：`AIGC-Interview-Book/编程基础：Python/Python进阶知识高频考点.md`

## 22. Qwen2有哪些提升

> 被问 **1** 次｜来源：AgentGuide｜答案 72 字

- 难度：⭐⭐⭐⭐
- 标签：#Qwen2 #改进
- 公司：阿里

**考点**：

- GQA替代MHA
- 更大的词表（151k）
- 更长的训练数据和上下文窗口

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 23. server.py 先准备什么

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 72 字

进入接口函数之前，`server.py` 先做几件基础准备：定义服务生命周期、创建 FastAPI 应用、准备两个文件目录、声明后台任务表、配置跨域。

> 出处：`ai-agents-from-zero/实战项目-深度研搜/14-FastAPI接口与项目闭环.md`

## 24. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 72 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)

> 出处：`LLMForEverybody/10-第十章-热点/韩国“N 号房”事件因Deep-Fake再现，探究背后的技术和应对方法.md`

## 25. 适合什么场景

> 被问 **1** 次｜来源：zero2Agent｜答案 72 字

- 代码审查自动化（PR review bot）
- Commit message 自动生成
- 代码库文档自动生成
- Issue 分类和初步分析
- 渐进式代码重构辅助

> 出处：`zero2Agent/learn-agent-survey/05-gitagent/index.md`

## 26. 推导 Attention 机制的计算复杂度

> 被问 **1** 次｜来源：AgentGuide｜答案 71 字

- 难度：⭐⭐⭐⭐
- 要求：分析时间复杂度和空间复杂度
- 延伸：Flash Attention 如何优化？
- 标签：#Attention #复杂度分析

---

> 出处：`AgentGuide/docs/04-interview/05-algorithm-specialized.md`

## 27. 并发控制 Semaphore 设多大

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 70 字

**A：** 结合 **供应商 RPM/TPM**、本机 CPU、下游工具容量；压测得到 **饱和点**，略低于饱和并留余量；按租户分桶避免噪声邻居。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 28. 场景3：学习与研究

> 被问 **1** 次｜来源：AgentGuide｜答案 69 字

```Plaintext

读论文：腾讯元宝
读源码：DeepWiki
写代码：Cursor
画图：Excalidraw
做笔记：Feishu / Notion

```

---

> 出处：`AgentGuide/resources/tools.md`

## 29. 如何处理 Agent 的长对话场景（> 10 轮）

> 被问 **1** 次｜来源：AgentGuide｜答案 67 字

- 难度：⭐⭐⭐⭐
- 标签：#Agent #长对话 #Memory

**优化策略**：

- Memory 压缩
- 滑动窗口
- 摘要生成
- 重要信息提取

---

> 出处：`AgentGuide/docs/04-interview/06-development-specialized.md`

## 30. 如何设计 Agent 的个性化能力

> 被问 **1** 次｜来源：AgentGuide｜答案 67 字

- 难度：⭐⭐⭐⭐
- 标签：#个性化 #Memory #Agent

**实现方式**：

- 用户画像
- 历史行为分析
- 偏好学习
- 动态 Prompt

---

> 出处：`AgentGuide/docs/04-interview/06-development-specialized.md`

## 31. 蓝绿与金丝雀如何取舍

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 67 字

**A：** 蓝绿适合**二进制切换、快速回滚**、可接受双倍资源；金丝雀适合**渐进验证**、对错误更敏感的生产流量，资源占用更平滑。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 32. CV岗有哪些要求

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 66 字

答：这个我会后面整理一下，做一下总结。大家可以持续关注我在星球里陆续po出的每家公司算法岗的要求。自己先做总结，然后我会给我的总结。

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md`

## 33. 你怎么看AI Agent在企业场景的商业价值

> 被问 **1** 次｜来源：agent-interview-hub｜答案 65 字  
> 回答思路：降低人力成本（客服、运维）、提升效率（知识管理、流程自动化）、创造新价值（智能分析、决策辅助）。用具体数据说明ROI。  
> 出处：`agent-interview-hub/百度/真实面经-网络实录.md`

## 34. 我是新手，不知道从哪里开始

> 被问 **1** 次｜来源：AgentGuide｜答案 65 字

**A**: 推荐从以下几个方向开始：

- 纠正文档中的错别字或格式问题
- 完善代码示例的注释
- 修复失效链接，并优先改向官方文档或一手来源

> 出处：`AgentGuide/CONTRIBUTING.md`

## 35. 实现 Semantic Cache 语义缓存

> 被问 **1** 次｜来源：AgentGuide｜答案 65 字

- 难度：⭐⭐⭐
- 时间：30分钟
- 语言：Python
- 标签：#RAG #缓存 #优化

**要求**：实现基于语义相似度的查询缓存系统

---

> 出处：`AgentGuide/docs/04-interview/04-coding-questions.md`

## 36. 遮挡导致 ID Switch 怎么办

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 65 字

- 引入 ReID 外观特征；
- 使用多阶段匹配；
- 增加轨迹缓冲时间；
- 对短时遮挡使用运动模型预测；
- 长时遮挡后使用外观和上下文共同恢复。

> 出处：`AIGC-Interview-Book/经典模型/目标跟踪高频知识点.md`

## 37. 适合什么场景

> 被问 **1** 次｜来源：zero2Agent｜答案 65 字

- Next.js 全栈 AI 应用（聊天、写作助手、代码补全）
- 需要快速上线的产品原型
- 多模型 A/B 测试场景
- 注重流式 UX 体验的前端项目

> 出处：`zero2Agent/learn-agent-survey/12-vercel-ai-sdk/index.md`

## 38. 你了解百度智能云千帆平台吗

> 被问 **1** 次｜来源：agent-interview-hub｜答案 64 字  
> 回答思路：讲了千帆是百度的大模型开发平台，提供模型训练、推理、评测、Agent开发等一站式服务。对标阿里的百炼、腾讯的HAI。  
> 出处：`agent-interview-hub/百度/真实面经-网络实录.md`

## 39. 为什么需要「人机在环」

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 63 字

**A：**高风险决策、未知法规、或 **模型置信度低** 时，人类是 **最后防线**；同时可 **收集真实反馈** 迭代提示与工具。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/06-多智能体.md`

## 40. 完整请求链路

> 被问 **1** 次｜来源：agent-interview-hub｜答案 62 字

![图片展示的是文档中“完整请求链路”部分的提示信息。画面背景为浅灰色，中间有一个黄色感叹号图标，旁边文字为“无法导入该图片，请从原文档中保存原图后重新上传。”该图片位于介绍Agent核心原理中“完整请求链路”内容之后，可能是原本应展示的与完整请求链路相关的图片未能成功导入，提示用户从原文档中保存原图后重新上传。](images/RC6zbkWMQohAqMxeooGcW6wSnke.webp)

---

> 出处：`agent-interview-hub/项目实战/03-生产级Agent应用.md`

## 41. ARQs的三步工作流程

> 被问 **1** 次｜来源：AgentGuide｜答案 62 字  
> 💡 **流程图建议**：这里可以绘制ARQs的三步流程图，展示"输入 → 引导ARQ → 响应生成 → [可选]验证 → 输出"的完整流程。  
> 出处：`AgentGuide/docs/02-tech-stack/22-parlant-agent-compliance-deep-dive.md`

## 42. 如何实现 Agent 的并发控制

> 被问 **1** 次｜来源：AgentGuide｜答案 60 字

- 难度：⭐⭐⭐⭐
- 标签：#并发控制 #Agent #分布式

**设计要点**：

- 任务队列
- 限流策略
- 资源池管理
- 死锁避免

---

> 出处：`AgentGuide/docs/04-interview/06-development-specialized.md`

## 43. 适合什么场景

> 被问 **1** 次｜来源：zero2Agent｜答案 60 字

- 需要自动化深度研究报告的业务
- 竞品分析、市场调研自动化
- 企业内部知识库的深度问答
- 想学习多 Agent 系统设计（读源码）

> 出处：`zero2Agent/learn-agent-survey/08-deerflow/index.md`

## 44. 如何处理 Agent 的幻觉问题

> 被问 **1** 次｜来源：AgentGuide｜答案 59 字

- 难度：⭐⭐⭐⭐
- 标签：#幻觉 #Agent #可靠性

**缓解策略**：

- RAG 增强
- 引用来源
- 置信度评分
- 人工审核

---

> 出处：`AgentGuide/docs/04-interview/06-development-specialized.md`

## 45. 适合什么场景

> 被问 **1** 次｜来源：zero2Agent｜答案 59 字

- Go 技术栈的后端团队
- 高并发 Agent 服务（每秒大量请求）
- 需要低延迟、低资源消耗的部署
- 字节跳动 / 豆包生态下的应用

> 出处：`zero2Agent/learn-agent-survey/04-eino/index.md`

## 46. 只靠「请诚实回答」能否解决幻觉

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 57 字

**A：** 不能作为唯一手段。需 **RAG/工具/校验** 与**系统提示**结合，并对关键场景 **拒答或降级**。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 47. 检测器不稳定怎么办

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 57 字

- 提升检测器召回；
- 调整检测阈值，保留低分框用于轨迹恢复；
- 引入时序平滑和轨迹插值；
- 使用分割 mask 辅助框定位。

> 出处：`AIGC-Interview-Book/经典模型/目标跟踪高频知识点.md`

## 48. 相机运动明显怎么办

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 56 字

- 使用全局运动估计或相机运动补偿；
- 结合光流、特征点匹配或视觉里程计；
- 在运动剧烈场景中降低单纯 IoU 匹配权重。

> 出处：`AIGC-Interview-Book/经典模型/目标跟踪高频知识点.md`

## 49. 腾讯元宝用过吗？和ChatGPT/文心一言相比有什么特点

> 被问 **1** 次｜来源：agent-interview-hub｜答案 55 字  
> 回答思路：用过。讲了元宝的联网搜索能力、文件处理能力、以及混元模型的中文理解优势。客观评价了各家产品的优劣。  
> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 50. Pipeline 式方案

> 被问 **1** 次｜来源：AgentGuide｜答案 55 字

Pipeline 式方案通常将文档解析分解为文本识别、布局分析、表格/公式解析等步骤，适合需要模块化控制的场景。

> 出处：`AgentGuide/resources/rag/document-parsing.md`

## 51. 语义缓存如何保证安全

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 55 字

**A：** 分租户隔离、键含模型与 Prompt 版本、相似度阈值保守、敏感任务禁用或二次确认、TTL 与主动失效。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 52. 推导 BLEU 分数的计算公式

> 被问 **1** 次｜来源：AgentGuide｜答案 54 字

- 难度：⭐⭐
- 要求：从 n-gram 精确度到 BLEU-4 的完整推导
- 标签：#BLEU #评估指标 #公式推导

---

> 出处：`AgentGuide/docs/04-interview/05-algorithm-specialized.md`

## 53. 如何做「关键路径」与「非关键路径」分级

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 54 字

**A：** 关键路径（支付、删数据）强模型 + HITL + 审计；非关键（草稿、摘要）小模型 + 宽松超时 + 积极缓存。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 54. 介绍一下推荐算法的链路流程。

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 54 字

推荐系统通常包括以下步骤：

- 数据收集（用户行为、物品信息等）
- 特征工程
- 模型选择和训练
- 推荐列表生成
- 排序等

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/快手高频面试题.md`

## 55. 你对千帆平台的了解？用过吗

> 被问 **1** 次｜来源：agent-interview-hub｜答案 53 字  
> 回答思路：了解千帆提供模型推理API、模型微调、知识库管理等功能。实际调用过文心一言的API做过小项目。  
> 出处：`agent-interview-hub/百度/真实面经-网络实录.md`

## 56. 你对美团的AI战略怎么看

> 被问 **1** 次｜来源：agent-interview-hub｜答案 53 字  
> 回答思路：美团是生活服务平台，AI的价值在于提升用户体验和商家效率。讲了对美团"零售+科技"定位的理解。  
> 出处：`agent-interview-hub/美团/真实面经-网络实录.md`

## 57. Qwen 系列的核心技术演进

> 被问 **1** 次｜来源：AgentGuide｜答案 53 字

- 难度：⭐⭐⭐
- 要求：对比 Qwen 1.0 → 2.0 → 2.5 的改进
- 标签：#论文解读 #Qwen #技术演进

---

> 出处：`AgentGuide/docs/04-interview/05-algorithm-specialized.md`

## 58. 指数退避为什么要加 jitter

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 53 字

**A：** 避免大量客户端在同一时刻齐刷刷重试，造成**重试风暴**；抖动把时间错开，减轻服务端同步压力。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 59. Group Convolution 的原理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 53 字

Group Convolution 将输入特征图和卷积核分成多个组，每组独立进行卷积操作，最后将结果拼接起来。

> 出处：`AIGC-Interview-Book/模型部署基础/模型压缩知识点.md`

## 60. Agent 中的幻觉问题如何缓解

> 被问 **1** 次｜来源：agent-interview-hub｜答案 52 字

**考察点**：RAG、验证步骤、confidence scoring、human-in-the-loop

> 出处：`agent-interview-hub/通用知识/Agent核心概念面试题-进阶篇.md`

## 61. Llama 3 的训练技巧

> 被问 **1** 次｜来源：AgentGuide｜答案 52 字

- 难度：⭐⭐⭐
- 要求：解释数据配比、训练稳定性、长上下文扩展
- 标签：#论文解读 #Llama3 #训练

---

> 出处：`AgentGuide/docs/04-interview/05-algorithm-specialized.md`

## 62. 如何处理用户数据隐私

> 被问 **1** 次｜来源：AgentGuide｜答案 52 字

- 难度：⭐⭐⭐
- 标签：#隐私 #安全 #合规

**保护措施**：

- 数据脱敏
- 加密存储
- 访问控制
- 合规审计

---

> 出处：`AgentGuide/docs/04-interview/06-development-specialized.md`

## 63. 如果你的技术方案和组长意见不一致，你怎么处理

> 被问 **1** 次｜来源：agent-interview-hub｜答案 51 字  
> 回答思路：先充分沟通，用数据和实验说话。如果还是有分歧，先执行组长方案，同时用小实验验证自己的方案。  
> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 64. 场景 1：关机

> 被问 **1** 次｜来源：zero2Agent｜答案 51 字

Leader 发 “请关机” → Coder 可能正在执行重要任务，直接关掉会丢失工作。需要一个询问-确认流程。

> 出处：[`zero2Agent/learn-claude-code/10-team-protocols/index.md`](../09-AI编程与CodingAgent/知识点/8-Claude Code源码实证/09-8-018-消息类型定义.md)

## 65. 如何让多个agent协同工作的？举个具体的协同机制例子。

> 被问 **1** 次｜来源：AgentGuide｜答案 50 字

- 难度：⭐⭐⭐
- 岗位：通用
- 标签：#Multi-Agent #协作机制
- 公司：字节、阿里(高频)

---

> 出处：`AgentGuide/docs/04-interview/03-agent-questions.md`

## 66. 你对ai coding 怎么看

> 被问 **1** 次｜来源：zero2Agent｜答案 49 字

螺旋数组。
加面：
本来要做题的， 面试官不知道啥情况， 给我出不了题， 说，算了，  问问问题吧。  40min。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/all-in-one.md`

## 67. 你对ai coding 怎么看

> 被问 **1** 次｜来源：zero2Agent｜答案 49 字

螺旋数组。
加面：
本来要做题的， 面试官不知道啥情况， 给我出不了题， 说，算了，  问问问题吧。  40min。

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/unknown-字节面经-硕一.md`

## 68. 自然语言处理有哪些任务

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 47 字

自然语言处理任务包括**文本分类、命名实体识别、情感分析、机器翻译、文本生成、问答系统等。**

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/华为高频面试题.md`

## 69. 我想贡献内容，但不确定写得对不对

> 被问 **1** 次｜来源：AgentGuide｜答案 46 字

**A**: 没关系！提交 PR 后，我会仔细 Review 并给出建议。不用担心犯错，一起改进就好。

> 出处：`AgentGuide/CONTRIBUTING.md`

## 70. RAG中知识库搭建，对知识库的文件文档进行动态增量更新，怎么来避免新旧文档的分布不一致导致的检索偏差问题

> 被问 **1** 次｜来源：AgentGuide｜答案 44 字

- 难度：⭐⭐⭐
- 岗位：算法岗重点
- 标签：#增量更新 #分布一致性
- 公司：美团(真题)

---

> 出处：`AgentGuide/docs/04-interview/02-rag-questions.md`

## 71. 在真实场景中，如何防止Agent泄露用户隐私或越权操作？从算法和系统层面谈谈你的设计。

> 被问 **1** 次｜来源：AgentGuide｜答案 43 字

- 难度：⭐⭐⭐⭐
- 岗位：通用
- 标签：#安全性 #隐私保护
- 公司：字节、阿里(重要)

---

> 出处：`AgentGuide/docs/04-interview/03-agent-questions.md`

## 72. Agent 工作原理（V0.3）

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 43 字

这一节聚焦本教程里的 classic 路线，因为它最适合拆开理解 Agent 的内部工作机制。

> 出处：`ai-agents-from-zero/21-Agent智能体.md`

## 73. 二面：Agent 设计、模型原理与系统能力

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 43 字  
> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/拼多多高频面试题.md`

## 74. 你能承受高压工作环境吗？对加班怎么看

> 被问 **1** 次｜来源：agent-interview-hub｜答案 41 字  
> 回答思路：表示理解华为的工作文化，以结果为导向。（华为面试必问，一定要表态积极）  
> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 75. 我可以翻译成英文吗

> 被问 **1** 次｜来源：AgentGuide｜答案 41 字

**A**: 当然可以！英文版的建立会让更多人受益。请先在 Issue 中说明你的计划。

> 出处：`AgentGuide/CONTRIBUTING.md`

## 76. Agent整体流程是怎么做的？包括哪些模块

> 被问 **1** 次｜来源：AgentGuide｜答案 41 字

- 难度：⭐⭐
- 岗位：通用
- 标签：#Agent架构 #模块设计
- 公司：字节、阿里

---

> 出处：`AgentGuide/docs/04-interview/03-agent-questions.md`

## 77. 有没有做过消融实验?哪些模块对最终性能提升最关键

> 被问 **1** 次｜来源：AgentGuide｜答案 40 字

1. 如果让你将该项目部署上线,你会考虑哪些工程优化点?(如推理加速、缓存策略等)

> 出处：`AgentGuide/docs/04-interview/12-company-interview-cases.md`

## 78. 运行过程怎么观察：stream 与 LangSmith

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 40 字

在真实项目里，只会 `invoke()` 还不够，因为 Agent 往往不是一步完成的。

> 出处：`ai-agents-from-zero/21-Agent智能体.md`

## 79. 这里是WHUer研究生小白，现在要准备投cv算法岗了。星主能否讲一讲

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 40 字

**1.作为cv算法工程师一天的工作经历**
**2.对这个职业未来发展的规划**

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md`

## 80. 传统 Pipeline API 解决方案

> 被问 **1** 次｜来源：LLMForEverybody｜答案 40 字

- PyTorch
- FairScale
- DeepSpeed
- Megatron-LM

> 出处：`LLMForEverybody/01-第一章-预训练/大模型并行策略[中文翻译].md`

## 81. RAG如果有噪声怎么办

> 被问 **1** 次｜来源：AgentGuide｜答案 38 字

- 难度：⭐⭐
- 岗位：通用
- 标签：#噪声处理 #数据质量
- 公司：字节、阿里

---

> 出处：`AgentGuide/docs/04-interview/02-rag-questions.md`

## 82. 如何提高信噪比

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 38 字

在机器学习任务中，我们可以通过多种方法来提高数据的信噪比，从而提升模型性能：

> 出处：`AIGC-Interview-Book/机器学习基础/模型评估知识点.md`

## 83. 你对华为的企业文化怎么看

> 被问 **1** 次｜来源：agent-interview-hub｜答案 36 字  
> 回答思路：理解狼性文化的核心是奋斗和客户导向，认同以奋斗者为本的理念。  
> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 84. 你对性格测试结果怎么看？华为综合测评有什么体验

> 被问 **1** 次｜来源：agent-interview-hub｜答案 35 字  
> 回答思路：坦诚地分享了测评体验，讲了自己的性格特点如何适应团队协作。  
> 出处：`agent-interview-hub/华为/真实面经-网络实录.md`

## 85. C：URL 短链服务（中等）

> 被问 **1** 次｜来源：agent-interview-hub｜答案 35 字

- 短链生成与重定向
- 点击统计与分析
- 过期策略
- Rate limiting

> 出处：`agent-interview-hub/项目实战/实操考题/04-AI限时全栈开发.md`

## 86. 为什么 K3 突然这么会写前端

> 被问 **1** 次｜来源：llm-master｜答案 35 字

这不是参数从 1T 涨到 2.8T，就自动掉下来的礼物。
背后至少有三层原因。

> 出处：`llm-master/docs/llm/news/kimi-k3.md`

## 87. 如何平衡 AI 生成代码的效率与代码可维护性

> 被问 **1** 次｜来源：agent-interview-hub｜答案 34 字

**考察点**：AI 倾向于生成"能跑"的代码，但不一定是"好"的代码

> 出处：`agent-interview-hub/通用知识/AI协作与工程化面试题-进阶篇.md`

## 88. 推导 Cross-Entropy Loss 与 Negative Log-Likelihood 的关系

> 被问 **1** 次｜来源：AgentGuide｜答案 34 字

- 难度：⭐⭐⭐
- 要求：证明两者等价
- 标签：#损失函数 #理论推导

---

> 出处：`AgentGuide/docs/04-interview/05-algorithm-specialized.md`

## 89. LLM应用的场景

> 被问 **1** 次｜来源：LLMForEverybody｜答案 34 字

![图片展示的是文档中关于LLM应用场景部分的图片导入提示。画面背景为浅灰色，中间有一个黄色感叹号图标，旁边文字为“无法导入该图片，请从原文档中保存原图后重新上传。”该图片位于介绍LLM应用场景的内容之后，可能是原图因某些原因无法正常导入，提示用户从原文档保存原图后再进行上传操作，以确保后续内容展示的完整性和正确性。](images/EaKPbbtsxoZnSsxLuj1ctGG0nNg.webp)

> 出处：`LLMForEverybody/07-第七章-Agent/LLM应用落地指南之应用的分类(一).md`

## 90. B：实时聊天室（中等）

> 被问 **1** 次｜来源：agent-interview-hub｜答案 33 字

- WebSocket 实时通信
- 消息持久化
- 多房间支持
- 在线用户列表

> 出处：`agent-interview-hub/项目实战/实操考题/04-AI限时全栈开发.md`

## 91. 如何调试 AI 生成的代码

> 被问 **1** 次｜来源：agent-interview-hub｜答案 31 字

**考察点**：不是盲目相信、不是全部重写，而是精准定位和修正

> 出处：`agent-interview-hub/通用知识/AI协作与工程化面试题-进阶篇.md`

## 92. D：个人博客系统（中等）

> 被问 **1** 次｜来源：agent-interview-hub｜答案 31 字

- Markdown 编辑与渲染
- 标签与分类
- 搜索功能
- RSS 订阅

> 出处：`agent-interview-hub/项目实战/实操考题/04-AI限时全栈开发.md`

## 93. Agent 工作原理（V1.0）

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 31 字

这一节对应当前官方主线，也就是你项目里更现代的 Agent 入口。

> 出处：`ai-agents-from-zero/21-Agent智能体.md`

## 94. 如何选择策略

> 被问 **1** 次｜来源：LLMForEverybody｜答案 31 字

以下是何时使用并行策略的粗略概述。每个列表中的第一个通常更快。

> 出处：`LLMForEverybody/01-第一章-预训练/大模型并行策略[中文翻译].md`

## 95. AI 生成的代码有安全漏洞，你怎么识别

> 被问 **1** 次｜来源：agent-interview-hub｜答案 30 字

**考察点**：SQL 注入、XSS、硬编码密钥、不安全的依赖

> 出处：`agent-interview-hub/通用知识/AI协作与工程化面试题-进阶篇.md`

## 96. 什么场景不该用 Agent

> 被问 **1** 次｜来源：agent-interview-hub｜答案 29 字

**考察点**：简单规则能搞定的、低延迟要求的、成本敏感的

> 出处：`agent-interview-hub/通用知识/Agent核心概念面试题-进阶篇.md`

## 97. 为什么要用reference model? 为了解决什么问题

> 被问 **1** 次｜来源：AgentGuide｜答案 29 字

1. 如何让多个agent协同工作的?举个具体的协同机制例子

> 出处：`AgentGuide/docs/04-interview/12-company-interview-cases.md`

## 98. 如何让 Agent 从经验中学习改进

> 被问 **1** 次｜来源：agent-interview-hub｜答案 28 字

**考察点**：反思机制、记忆更新、few-shot 积累

> 出处：`agent-interview-hub/通用知识/Agent核心概念面试题-进阶篇.md`

## 99. K-Means++ 的数学原理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 28 字

K-Means++ 的数学原理主要基于概率选择和距离度量。

> 出处：`AIGC-Interview-Book/机器学习基础/经典机器学习算法知识点.md`

## 100. AI 反复生成错误代码时你怎么办

> 被问 **1** 次｜来源：agent-interview-hub｜答案 27 字

**期望**：换思路、给更多上下文、手动分析后精确提问

> 出处：`agent-interview-hub/通用知识/AI协作与工程化面试题-进阶篇.md`

## 101. 如何处理中文、英文、数字和代码混读

> 被问 **1** 次｜来源：AgentGuide｜答案 27 字

1. 参考音频带噪或情感很强时，怎样避免污染目标音色？

> 出处：`AgentGuide/docs/04-interview/23-frontier-interview-guides/speech-generation.md`

## 102. 这次贡献解决什么问题

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 26 字  
> 出处：`AIGC-Interview-Book/.github/PULL_REQUEST_TEMPLATE.md`

## 103. AI 生成了多个方案，你如何选择

> 被问 **1** 次｜来源：agent-interview-hub｜答案 25 字

**考察点**：性能、可维护性、团队熟悉度、扩展性

> 出处：`agent-interview-hub/通用知识/AI协作与工程化面试题-进阶篇.md`

## 104. 一个对比例子

> 被问 **1** 次｜来源：zero2Agent｜答案 25 字

假设任务是：

> 帮我分析今天某个币种是否有异常风险。  
> 出处：`zero2Agent/learn-agent-basic/02-workflow-vs-agent/index.md`

## 105. MLP的工作原理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 24 字

MLP的工作原理基于前向传播和反向传播两个过程。

> 出处：`AIGC-Interview-Book/深度学习基础/03_网络层.md`

## 106. 异步任务队列选型：Celery vs RQ vs Dramatiq

> 被问 **1** 次｜来源：AgentGuide｜答案 23 字

- 难度：⭐⭐
- 标签：#任务队列 #异步处理

---

> 出处：`AgentGuide/docs/04-interview/06-development-specialized.md`

## 107. PEFT的应用场景

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 20 字

1. AIGC
2. 传统深度学习
3. 自动驾驶

> 出处：`AIGC-Interview-Book/机器学习基础/机器学习优化方法知识点.md`

## 108. 群主你好，请问一下大厂对于找实习一般有些什么要求呢？最近周围有师兄在发实习内推的消息，想投一投试试。想问一下

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 18 字

1. 实习需要走在线笔试再面试等流程吗

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md`

## 109. 为什么需要ARQs？现有方法的局限

> 被问 **1** 次｜来源：AgentGuide｜答案 16 字

我们先来看看现有推理技术的问题：

> 出处：`AgentGuide/docs/02-tech-stack/22-parlant-agent-compliance-deep-dive.md`

## 110. 为什么Opset会影响兼容性

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 14 字

兼容性问题主要来自三个方面。

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.2传统模型部署：ONNX与TensorRT.md`

## 111. Flash Attention 如何实现的？为什么更快

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 10 字

1. DPO 的数学推导

> 出处：`LLM-Agent-Interview-Guide/10-RealQuestions/01-ByteDance-Questions.md`

## 112. Flash Attention 的原理？为什么能加速

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 113. 对齐税（Alignment Tax）如何理解

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 114. Agent 在多个失败方案之间反复切换时，如何检测路径震荡并强制产生新计划

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 115. 在这个产品的研发过程中，你承担了什么角色？主要完成了哪些任务

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 116. 那你是怎么判断一个问题是简单还是复杂的

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 117. 产品理解（小红书特色）

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 118. 为什么不用 Milvus 或 Elasticsearch？向量库选型如何解释

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 119. 心理咨询/生活服务 Agent 如何做安全流转和转人工

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 120. 金融/支付场景中如何降低幻觉并保证可追溯

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 121. Outcome、Trajectory、State Grading 为什么要分开

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 122. Shadow Mode 如何避免副作用

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 123. 什么是 LCEL？相比传统 Chain 有什么优势

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 124. 什么是条件边？如何实现分支逻辑

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 125. 如何让同一个 Agent 同时服务 Web、Slack、邮件和 CLI

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 126. 用户身份和 Agent 身份为什么必须分离

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 127. 长任务如何跨 Worker 恢复

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 128. 有一千条数据需要做求和处理，这种数据处理场景怎么设计实现

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 129. 如何评价一次 Context Evolution 是否有效

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 130. 用户如何查看和删除 Agent 学到的个人信息

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 131. Agent 能否修改自身安全 Policy？为什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 132. 目标岗位属于哪种类型

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 133. JD 中出现的是模型训练、Agent 应用还是平台能力

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 134. 是否准备传统工程与算法基础

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 135. 消息队列如 Kafka 如何保证消息不丢失

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 136. 出错时怎么恢复

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 137. 为什么传统测试方法全线崩溃

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 138. 为什么要用multi-head attention

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 139. 在Agent多轮对话任务中,你觉得Attention的局限性体现在哪些方面

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 140. 你怎么判断一个 Agent 版本能不能上线

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 141. 你说的"150 task 基准"是怎么构建的

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 142. 你怎么看待"读 Transcript"这件事？为什么不能只靠分数

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 143. 你说"一切不可被机器验证的约束都是无效约束"，能举一个具体例子吗

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 144. 为什么要把"做事的 Agent"和"评判的 Agent"分开

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 145. Mem0、Zep、HippoRAG 各有什么特点？你会在什么场景选哪个

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 146. 你怎么看待 RDSClaw 在 LoCoMo10 上的 +13.90% 提升？最重要的提升来自哪里

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 147. 如果让你设计小红书的 Agentic Search——用户问"上海有什么好吃的湖南菜"——请描述核心流程。

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 148. Deep Research 场景下，Agent 怎么判断"搜够了"

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 149. 你在 GoAfar 里用 GPT-4o 生成纠错轨迹，你怎么保证这些轨迹的质量

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 150. 如果在小红书为 C 端 Agent 合成训练数据，你的种子数据从哪来

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）