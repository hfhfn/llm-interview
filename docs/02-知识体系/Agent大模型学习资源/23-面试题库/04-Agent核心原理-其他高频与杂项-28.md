<title>04-Agent核心原理-其他高频与杂项-28</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **150 题**｜多来源命中 0 题｜有成型答案 0 题。  
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。  
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. RAG和Fine-tuning怎么选？什么时候用哪个

> 被问 **1** 次｜来源：agent-interview-hub｜答案 115 字  
> 回答思路：

- RAG：知识实时性要求高、需要溯源、知识量大且频繁更新
- Fine-tuning：需要特定行为模式、格式要求、推理时不想有检索延迟
- 在金融场景下，通常两者结合：微调模型学会金融术语和格式，RAG提供最新的政策法规

> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 2. 面试官真正想听什么

> 被问 **1** 次｜来源：AgentGuide｜答案 115 字

项目讲述的目标不是展示你知道多少名词，而是让面试官判断：

- 你是否理解业务或研究问题。
- 你是否真的设计和实现过关键模块。
- 你是否能解释技术取舍，而不是只会调包。
- 你是否有指标意识和复盘能力。
- 你是否能把一次项目经验迁移到真实工作中。

> 出处：`AgentGuide/docs/04-interview/21-storytelling.md`

## 3. 幻觉问题怎么解决

> 被问 **1** 次｜来源：agent-interview-hub｜答案 114 字  
> 回答思路：

- 检索增强（RAG引入外部知识做事实基座）
- 思维链推理（CoT让模型展示推理过程）
- 自我一致性（多次采样取多数一致的答案）
- 输出校验Agent（生成后做事实核查）
- 微调高质量数据、降低temperature

> 出处：`agent-interview-hub/快手/真实面经-网络实录.md`

## 4. 说下 Focal Loss

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 114 字

- **Focal loss 是目标检测中解决正负样本严重不平衡的方法**，在标准交叉熵损失基础上修改得到的。这个函数可以通过减少易分类样本的权重，

使得模型在训练时更专注于稀疏的难分类的样本；防止大量易分类负样本在loss 中占主导地位

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/字节跳动高频面试题.md`

## 5. 为什么从顺序图开始

> 被问 **1** 次｜来源：zero2Agent｜答案 114 字

顺序图没有额外的复杂度，可以让你专注于 LangGraph 的基本操作：

1. 怎么设计 State
2. 怎么写节点
3. 怎么用 `add_edge` 连接节点
4. 怎么运行和查看结果

学完这篇，条件分支（下一篇）只是在顺序图基础上加了一个路由函数。

> 出处：`zero2Agent/learn-langgraph/03-sequential-graph/index.md`

## 6. 同一篇文章改写出两条不同问法，一条进入训练集，另一条进入测试集，为什么精确去重仍可能发现不了泄漏

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 113 字

**参考思路：** 精确去重只能识别其规则覆盖的重复，问法不同可能使两条记录不再相同，但它们仍共享来源和答案信息。应按原文或关联材料分组划分，再检查集合交叉。本课完整数据与 small 文件也有重叠，不能分别当作训练集和独立测试集。

> 出处：`ai-agents-from-zero/29-微调数据准备与对话模板.md`

## 7. 完整采集流程

> 被问 **1** 次｜来源：agent-interview-hub｜答案 112 字

本目录既提供跨平台 Agent prompt，也提供可执行的采集辅助脚本：`../../scripts/collect_interviews.py`。

> 出处：`agent-interview-hub/agents/interview-collector/README.md`

## 8. 如何确保Agent在客服场景中的安全性

> 被问 **1** 次｜来源：agent-interview-hub｜答案 112 字  
> 回答思路：

- 输入防护：Prompt注入检测、敏感词过滤
- 输出审核：涉及金额/退款等操作需人工确认
- 权限控制：Agent只能执行预定义的操作集合
- 兜底机制：识别到无法处理的问题自动转人工
- 监控告警：异常对话实时告警

> 出处：`agent-interview-hub/美团/真实面经-网络实录.md`

## 9. 为什么在attention中要进行scaled(为什么除以√dk)

> 被问 **1** 次｜来源：AgentGuide｜答案 112 字

- 难度：⭐⭐⭐
- 标签：#Attention #Scaled
- 公司：字节、美团（高频）

**考点**：

- 防止点积结果过大导致softmax梯度消失
- d_k越大，点积方差越大，需要归一化
- 数学推导：Var(Q·K^T) = d_k

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 10. 为什么需要混合精度训练

> 被问 **1** 次｜来源：AgentGuide｜答案 112 字

- 难度：⭐⭐⭐
- 标签：#混合精度 #训练优化
- 公司：字节、阿里

**考点**：

- 加速：Tensor Core对FP16/BF16有硬件加速
- 省显存：激活值和梯度减半
- 保精度：主权重保持FP32

---

##### 第四部分：模型架构（13题）

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 11. 对"生成"的理解不同

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 112 字

- **VAE**：生成是"从隐变量解码"的过程，核心是学习数据的压缩表示
- **Diffusion**：生成是"逐步去噪"的过程，核心是学习数据分布的梯度场
- **GAN**：生成是"欺骗判别器"的过程，核心是学习数据分布的边界

> 出处：`AIGC-Interview-Book/AIGC图像创作&AI绘画基础/01_扩散模型原理基础.md`

## 12. 如果重新做一遍，你会怎么改

> 被问 **1** 次｜来源：AgentGuide｜答案 111 字

回答要体现成长：

- 数据侧：扩大评估集，加入真实用户问题。
- 架构侧：把 Agent 状态、工具日志、评估结果统一 trace。
- 模型侧：根据任务类型做模型路由，控制成本。
- 安全侧：加入权限过滤、prompt 注入检测和敏感信息脱敏。

> 出处：`AgentGuide/docs/04-interview/21-storytelling.md`

## 13. 关键洞察：为什么需要三道门槛

> 被问 **1** 次｜来源：AgentGuide｜答案 111 字

单次命中（某次对话中提到了一次“喜欢吃辣”）不足以证明这个信息值得写入长期记忆。一条信息必须证明自己是“跨时间、跨查询语境、被多次验证”的，才有资格进入 MEMORY.md。这本质上是在对抗“单次偶然记忆”和“一次性热度”。

> 出处：`AgentGuide/docs/04-interview/18-agent-interview-playbooks/agent-memory-playbook.md`

## 14. 为什么转成 Path

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 111 字

相比直接把路径当普通字符串传来传去，转成 `Path` 对象至少有两个好处：语义更清楚，别人一看就知道这是路径，不是普通文本；后续做拼接、判断是否存在、读取文件时更方便。
所以这里虽然只是一个小动作，但体现的是比较好的代码习惯。

> 出处：`ai-agents-from-zero/实战项目-电商问数/7-元数据知识库总览与构建入口.md`

## 15. 为什么 build() 要写成异步方法

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 111 字

从这段代码里也能很直观地看到原因。
在 `build()` 里要频繁做这些事：

- 查数仓字段类型
- 查数仓字段示例值
- 后续还要写元数据库、写 Qdrant、写 ES

这些几乎都是 I/O 操作，所以整个构建流程天然就更适合写成异步函数。

---

> 出处：`ai-agents-from-zero/实战项目-电商问数/7-元数据知识库总览与构建入口.md`

## 16. 为什么 OpenClaw 用文件锁做 per-session 串行化，而不是消息队列

> 被问 **1** 次｜来源：zero2Agent｜答案 111 字  
> 文件锁是零依赖方案——不需要 Redis/RabbitMQ。OpenClaw 设计为个人助手（单用户），不是多租户平台，并发度低。文件锁在这个规模下延迟可忽略，但带来了简单性和可靠性。如果是多租户场景，才需要升级到消息队列。  
> 出处：`zero2Agent/learn-openclaw/09-interview/index.md`

## 17. 简单代码题 - 两数之和

> 被问 **1** 次｜来源：agent-interview-hub｜答案 110 字  
> 回答思路：哈希表解法，O(n)。AI面试代码题一般比较简单。

**AI面试体验：** 美团的AI面试是校招流程的第一步，由AI视频面试系统完成。会录制你的回答视频，建议对着镜头回答，表情自然。
**一面（技术面，65分钟）**

> 出处：`agent-interview-hub/美团/真实面经-网络实录.md`

## 18. 介绍几种常见的Adapter

> 被问 **1** 次｜来源：AgentGuide｜答案 110 字

- 难度：⭐⭐⭐
- 标签：#Adapter #PEFT
- 公司：阿里、腾讯

**考点**：

- Series Adapter：串行插入
- Parallel Adapter：并行加入
- AdapterFusion：多任务Adapter融合

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 19. DPO的原理

> 被问 **1** 次｜来源：AgentGuide｜答案 109 字

- 难度：⭐⭐⭐⭐⭐
- 标签：#DPO #对齐
- 公司：所有大厂（必考）

**考点**：

- 直接优化策略，无需reward model
- Bradley-Terry模型建模偏好
- 损失函数：-log σ(β log(π/π_ref))

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 20. 图书馆原文写的是儿童阅读课，参考答案却写成“市图书馆;成人培训”。分号正确，为什么仍要修订？两位标注者对“公众号预约”是否拆开有分歧时怎样处理

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 109 字

**参考思路：** “成人培训”没有原文依据，属于内容错误；分隔符正确不能弥补它。短语拆分要按第 2.3 节的标注规则统一口径，说明本例整体保留的依据，再复查相关样本。脚本适合检查结构和格式，专业含义与标注分歧仍需人工审核。

> 出处：`ai-agents-from-zero/29-微调数据准备与对话模板.md`

## 21. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/00-序-AGI之路/智能涌现和AGI的起源.md`

## 22. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/10分钟了解什么是多模态大模型.md`

## 23. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/10分钟搞清楚为什么Transformer中使用LayerNorm而不是BatchNorm.md`

## 24. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/为什么大型语言模型都在使用SwiGLU作为激活函数？.md`

## 25. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/全网最全的大模型分词器（Tokenizer）总结.md`

## 26. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/全网最全的神经网络优化器optimizer总结.md`

## 27. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型分布式训练并行技术（一）概述.md`

## 28. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型分布式训练并行技术（三）流水线并行.md`

## 29. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型分布式训练并行技术（二）数据并行.md`

## 30. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型分布式训练并行技术（五）混合并行.md`

## 31. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型分布式训练并行技术（四）张量并行.md`

## 32. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型并行策略[中文翻译].md`

## 33. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型训练框架（一）综述.md`

## 34. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型训练框架（三）DeepSpeed.md`

## 35. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型训练框架（二）FSDP.md`

## 36. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型训练框架（五）Accelerate.md`

## 37. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/大模型训练框架（四）Megatron-LM.md`

## 38. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/搞懂大模型的分词器（一）.md`

## 39. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/搞懂大模型的分词器（三）.md`

## 40. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/搞懂大模型的分词器（二）.md`

## 41. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/搞懂大模型的分词器（五）.md`

## 42. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/搞懂大模型的分词器（四）.md`

## 43. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/最简单的方式理解Mamba（中文翻译）.md`

## 44. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/混合专家模型MoE详解节选.md`

## 45. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（一）概述.md`

## 46. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（七）AdaDeleta.md`

## 47. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（三）Momentum.md`

## 48. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（九）Adam.md`

## 49. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（二）SGD.md`

## 50. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（五）Rprop.md`

## 51. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（八）RMSprop.md`

## 52. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（六）AdaGrad.md`

## 53. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（十一）AdamW.md`

## 54. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（十二）RAdam.md`

## 55. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（十）Nadam.md`

## 56. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（四）ASGD.md`

## 57. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的激活函数（一）概述.md`

## 58. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的激活函数（三）ReLU和它的变种.md`

## 59. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的激活函数（二）Sigmiod、Softmax和Tanh.md`

## 60. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的激活函数（五）门控系列-GLU、Swish和SwiGLU.md`

## 61. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的激活函数（六）GELU和Mish.md`

## 62. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的激活函数（四）ELU和它的变种SELU.md`

## 63. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/02-第二章-部署与推理/DevOps，AIOps，MLOps，LLMOps，这些Ops都是什么？.md`

## 64. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/02-第二章-部署与推理/vLLM使用PagedAttention轻松、快速且廉价地提供LLM服务（中文版翻译）.md`

## 65. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/02-第二章-部署与推理/大模型推理框架（一）综述.md`

## 66. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/02-第二章-部署与推理/大模型推理框架（三）Text generation inference (TGI).md`

## 67. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/02-第二章-部署与推理/大模型推理框架（二）vLLM.md`

## 68. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/02-第二章-部署与推理/大模型推理框架（五）Ollama.md`

## 69. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/02-第二章-部署与推理/大模型推理框架（四）TensorRT-LLM.md`

## 70. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Adapters（一）概述.md`

## 71. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Adapters（三）QLoRA.md`

## 72. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Adapters（二）LoRA.md`

## 73. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Adapters（四）AdaLoRA.md`

## 74. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Soft prompts（一）概述.md`

## 75. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Soft prompts（三）Prefix-Tuning.md`

## 76. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Soft prompts（二）Prompt Tuning.md`

## 77. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Soft prompts（五）Multitask prompt tuning.md`

## 78. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调之Soft prompts（四）P-Tuning.md`

## 79. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调框架（一）综述.md`

## 80. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调框架（三）LLama-Factory.md`

## 81. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/03-第三章-微调/大模型微调框架（二）Huggingface-PEFT.md`

## 82. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/05-第五章-显卡与并行/Transformer架构的GPU并行和之前的NLP算法有什么不同？.md`

## 83. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/07-第七章-Agent/10分钟了解如何进行多模态RAG.md`

## 84. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/07-第七章-Agent/Agent设计范式与常见框架.md`

## 85. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/07-第七章-Agent/GraphRAG解锁大模型对叙述性私人数据的检索能力（中文翻译）.md`

## 86. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/07-第七章-Agent/向量数据库拥抱大模型.md`

## 87. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/07-第七章-Agent/干货-落地企业级RAG的实践指南.md`

## 88. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/07-第七章-Agent/搭配Knowledge-Graph的RAG架构.md`

## 89. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/08-第八章-大模型企业落地/大模型复读机问题.md`

## 90. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/08-第八章-大模型企业落地/大模型应用涌现出的新工作机会-红队测试Red-teaming.md`

## 91. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/08-第八章-大模型企业落地/大模型落地难点之结构化输出.md`

## 92. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/09-第九章-评估指标/大模型性能评测之大海捞针.md`

## 93. 欢迎关注我的GitHub和微信公众号，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/09-第九章-评估指标/大模型性能评测之数星星.md`

## 94. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/11-第十一章-数学/calculus/0基础学习AI大模型必备数学知识之微积分（二）.md`

## 95. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/11-第十一章-数学/linear-algebra/0基础学习AI大模型必备数学知识之线性代数（一）.md`

## 96. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/11-第十一章-数学/linear-algebra/0基础学习AI大模型必备数学知识之线性代数（三）.md`

## 97. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/11-第十一章-数学/linear-algebra/0基础学习AI大模型必备数学知识之线性代数（二）.md`

## 98. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/11-第十一章-数学/Probability&Statistics/0基础学习AI大模型必备数学知识之概率统计（一）贝叶斯定理和概率分布.md`

## 99. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/draft/md/template.md`

## 100. 欢迎关注我的GitHub和微信公众号[真-忒修斯之船]，来不及解释了，快上船！

> 被问 **1** 次｜来源：LLMForEverybody｜答案 109 字

[GitHub: LLMForEverybody](https://github.com/luhengshiwo/LLMForEverybody)
仓库上有原始的Markdown文件，完全开源，欢迎大家Star和Fork！

> 出处：`LLMForEverybody/draft/md/在坚冰还盖着北海的时候，我看到了怒放的梅花.md`

## 101. Context Engine 的 assemble() 方法为什么重要

> 被问 **1** 次｜来源：zero2Agent｜答案 109 字  
> 它解决了 Agent 的核心难题：token 预算有限，但需要最大化上下文信息量。assemble() 的优先级策略决定了 Agent "记住什么、忘记什么"——这直接影响任务完成质量。好的 assemble 策略 = 好的 Agent。  
> 出处：`zero2Agent/learn-openclaw/05-memory/index.md`

## 102. 用 Easy Dataset 从文档制作问答，为什么要经历“检查分块 → 生成问答 → 对照来源审核 → 导出检查”

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 108 字

**参考思路：** 分块影响生成时能看到的上下文，生成结果可能遗漏限制条件或写错事实，所以要回到来源检查数字、条件和答案依据，保存修订后再导出。打开导出文件核对条数、角色和修改后的答案，确认审核结果确实进入了后续数据。

> 出处：`ai-agents-from-zero/29-微调数据准备与对话模板.md`

## 103. RAdam算法的原理

> 被问 **1** 次｜来源：LLMForEverybody｜答案 107 字

Radam（Rectified Adam）是一种优化算法，它是Adam优化器的一个变种，旨在解决Adam在不同数据集和任务中性能不一致的问题。Radam通过动态调整学习率来适应不同的训练阶段，从而提高模型的训练效果。

> 出处：`LLMForEverybody/01-第一章-预训练/神经网络的优化器（十二）RAdam.md`

## 104. Agent 如何处理错误和模糊性

> 被问 **1** 次｜来源：agent-interview-hub｜答案 106 字

**参考答案：**

- **模糊性**：向用户澄清、多候选方案并行探索、置信度阈值触发确认
- **错误处理**：

  - 重试（指数退避）
  - 降级（切换到简单策略）
  - 回滚（恢复到上一个正确状态）
  - 人工介入（超过错误阈值时）

---

> 出处：`agent-interview-hub/小红书/面试题与面经.md`

## 105. 这条路适合什么人

> 被问 **1** 次｜来源：zero2Agent｜答案 106 字

- 你想理解 Claude Code / Cursor 这类产品的底层原理
- 你在准备 Agent 方向的技术面试，需要展示源码级理解
- 你要开发部署一个真正可控的 Agent

它不适合：只想快速出 Demo、不关心底层原理的场景。

---

> 出处：`zero2Agent/learn-openclaw/01-core-idea/index.md`

## 106. RMSNorm正则化有什么好处和优势

> 被问 **1** 次｜来源：AgentGuide｜答案 105 字

- 难度：⭐⭐⭐
- 标签：#RMSNorm #归一化
- 公司：字节、阿里

**考点**：

- 相比LayerNorm：去掉mean计算，只保留RMS
- 计算效率提升10-20%
- 效果不降：LLaMA系列都用RMSNorm

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 107. 解释一下P-tuning

> 被问 **1** 次｜来源：AgentGuide｜答案 105 字

- 难度：⭐⭐⭐
- 标签：#PTuning #PEFT
- 公司：字节、阿里

**考点**：

- 在输入中插入可学习的伪token
- 与prefix-tuning类似，但更灵活
- P-tuning v2：在每层都加入可训练参数

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 108. 为什么 Full Compact 输出 +两个块

> 被问 **1** 次｜来源：zero2Agent｜答案 105 字

`<analysis>` 是思维草稿（scratchpad），让模型先梳理完整上下文再写摘要。压缩后 `<analysis>` 被丢弃，只保留 `<summary>` 进入新上下文——既保证摘要质量，又不浪费 token。

> 出处：`zero2Agent/learn-claude-code/06-context-compact/index.md`

## 109. 为什么用 EventStream 而不是直接返回结果

> 被问 **1** 次｜来源：zero2Agent｜答案 105 字  
> 生产级 Agent 的单次任务可能执行几分钟甚至更长。如果等整个执行完才返回，用户体验极差（无响应）。EventStream 让 UI 可以实时渲染中间状态——正在思考、正在读文件、正在执行命令——每一步都有视觉反馈。  
> 出处：`zero2Agent/learn-openclaw/02-node-to-agent/index.md`

## 110. 介绍一下GBDT算法原理

> 被问 **1** 次｜来源：agent-interview-hub｜答案 104 字  
> 回答思路：

- 梯度提升决策树，通过boosting方式串行训练多棵树
- 每棵新树拟合前面所有树的残差（梯度）
- 支持回归和分类任务
- 与XGBoost的区别：XGBoost加了正则化项、支持并行、缺失值处理

> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 111. 实时交互场景

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 104 字

这类场景对延迟非常敏感，用户希望很快得到反馈。
典型例子包括：

- 智能客服、语音助手、实时翻译
- 搜索排序、推荐系统、广告排序
- 人脸识别、OCR识别、拍照识物

这些场景中，推理延迟过高会直接影响用户体验和业务转化率。

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.1推理部署综述.md`

## 112. 在DeepSeek-R1上PRM和MCTS是否有用

> 被问 **1** 次｜来源：AgentGuide｜答案 102 字

- 难度：⭐⭐⭐⭐⭐
- 标签：#PRM #MCTS #DeepSeek
- 公司：字节、阿里

**考点**：

- PRM：过程奖励，引导推理方向
- MCTS：蒙特卡洛树搜索，增强推理规划
- 组合使用：显著提升复杂推理能力

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 113. 什么是Agent

> 被问 **1** 次｜来源：LLMForEverybody｜答案 102 字

Agent指的是一个能够感知其环境并根据感知到的信息做出决策以实现特定目标的系统，通过大模型的加持，Agent比以往任何时候都要更加引人注目。
**Agent的本质还是prompt engineering**

> 出处：`LLMForEverybody/07-第七章-Agent/Agent设计范式与常见框架.md`

## 114. 如果让你从0开始搭建蚂蚁的Agent平台，你会怎么做

> 被问 **1** 次｜来源：agent-interview-hub｜答案 101 字  
> 回答思路：

- 基础层：LLM推理服务、向量数据库、工具注册中心
- 编排层：工作流引擎、多Agent调度、记忆管理
- 应用层：对话管理、意图路由、输出安全审核
- 运维层：监控、评估、A/B测试、灰度发布

> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 115. 怎么解决训练使用float16导致溢出的问题

> 被问 **1** 次｜来源：AgentGuide｜答案 101 字

- 难度：⭐⭐⭐
- 标签：#FP16 #溢出
- 公司：字节、美团

**考点**：

- Loss Scaling：放大loss防止梯度下溢
- 动态Loss Scaling：自动调整scale因子
- 梯度裁剪：防止梯度爆炸

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 116. 你如何向非技术经理解释 Agent 的风险

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 101 字

**A：** 用 **「能办事的实习生」** 类比：能力强但可能 **记错、被误导、误操作**；所以我们要 **权限卡、审批、监控录像（日志）**，重要操作 **双人复核**——对应最小权限、人在回路、审计。

---

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/01-基础概念.md`

## 117. 讲讲你对AI Agent的理解，支付宝上的Agent应该具备什么能力

> 被问 **1** 次｜来源：agent-interview-hub｜答案 100 字  
> 回答思路：

- Agent = LLM + 规划 + 工具调用 + 记忆 + 反思
- 支付宝场景：理解用户金融意图、操作账户功能（转账/理财等）、信息查询、风控安全
- 关键挑战：金融场景对准确性和安全性要求极高，容错率低

> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 118. 介绍一下FlashAttention的原理

> 被问 **1** 次｜来源：AgentGuide｜答案 100 字

- 难度：⭐⭐⭐⭐⭐
- 标签：#FlashAttention #优化
- 公司：字节、阿里（必考）

**考点**：

- IO-aware算法：减少HBM访问
- Tiling技术：分块计算
- 加速2-4倍，不损失精度

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 119. 为什么不用 MSE 分类用交叉熵

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 100 字

MSE （ Mean Squared Error ）损失函数对离群点敏感，而交叉熵（Cross Entropy）损失函数在分类问题中表现更好，
因为它能更好地刻画分类任务中标签概率分布与模型输出概率分布之间的差异。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/趣玩科技高频面试题.md`

## 120. Reviewer要不要看Worker的完整思考过程

> 被问 **1** 次｜来源：llm-master｜答案 100 字

通常不需要，也不应该把内部推理当成证据。
Reviewer需要的是任务包、最终Artifact、可核验的证据、关键决策说明和未解决项。这样上下文更小，也能减少Reviewer被Worker原始叙述带偏。

> 出处：`llm-master/docs/llm/app/multi_agent_roles.md`

## 121. 为什么需要 Command

> 被问 **1** 次｜来源：zero2Agent｜答案 100 字

自然语言的问题是歧义。“重新开始”是重置当前 session？还是创建新 session？“跳过”是跳过当前题还是跳过当前阶段？
Command 给用户一条确定性通道：输入明确、行为可预测、不经过 LLM 解析。

> 出处：`zero2Agent/final-project/08-hook-command/index.md`

## 122. 方案 A：Set-of-Mark（SoM）标注选择

> 被问 **1** 次｜来源：zero2Agent｜答案 99 字

```Plaintext

截图 → 视觉模型检测可交互元素 → 标注编号 → 发给 LLM
LLM 回复："点击标记 [7] 的按钮"

```

优点：LLM 只需选 ID，不需要空间推理能力；定位精确。
缺点：多一步检测；遗漏元素时无法操作。

> 出处：`zero2Agent/learn-agent-basic/14-multimodal-realtime/index.md`

## 123. 为什么要按 API-round 分组

> 被问 **1** 次｜来源：zero2Agent｜答案 99 字

PTL 重试时需要从头部丢弃消息。按 API-round 分组（`groupMessagesByApiRound`）保证每个组是一次完整的 API 往返，不会拆散 tool_use/tool_result 配对。

> 出处：`zero2Agent/learn-claude-code/06-context-compact/index.md`

## 124. 总计 150 步，预热从 5 步改成 15 步，训练安排会怎样变化？怎样判断这项调整是否有帮助

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 98 字

**参考思路：** 预热包含在总预算内，总数仍为 150 步，后续衰减阶段从 145 步变成 135 步。学习率上升过程拉长是确定变化；是否更稳定、任务效果是否更好，要在相同起点和其他条件下比较日志与验证回答。

> 出处：`ai-agents-from-zero/30-模型训练原理与高效微调.md`

## 125. 多个Reviewer投票是不是更可靠

> 被问 **1** 次｜来源：llm-master｜答案 98 字

只有评审标准相对独立时才可能更可靠。
三个Reviewer用同一个模型、同一份Prompt和同一批证据，很可能犯同一种错。高风险场景更有效的做法，是让规则校验、模型语义审查和人工审批分别守不同门禁。

> 出处：`llm-master/docs/llm/app/multi_agent_roles.md`

## 126. 解释一下prefix-tuning

> 被问 **1** 次｜来源：AgentGuide｜答案 97 字

- 难度：⭐⭐⭐
- 标签：#PrefixTuning #PEFT
- 公司：字节、阿里

**考点**：

- 在输入前添加可训练的连续向量
- 不修改模型参数，只优化prefix
- 每个任务学习不同的prefix

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 127. 为什么说本地 tiktoken 计数只能「估算」

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 97 字

**A：** 实际计费依赖服务商的分词器版本、特殊 token、多模态输入等；不同模型与版本可能不一致。本地计数用于**预算控制与截断**，最终应以 API 返回的 **usage** 与账单**对账**。

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/08-工程化实践.md`

## 128. 两张卡做数据并行，每卡 batch=4、累积=4，有效批次是多少？两张卡用 TP 合作处理同一批 4 篇文章、仍累积 4 次，又是多少

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 97 字

**参考思路：** 前者为 4×4×2=32，后者为 4×4=16。有效批次计入的是不同样本的份数，不能把 TP 合作处理的相同输入重复计算。混合并行时要按实际数据并行组数计算，不能直接乘全部 GPU 数量。

> 出处：`ai-agents-from-zero/33-微调显存优化与多卡训练.md`

## 129. 什么是冷启动？为什么要冷启动

> 被问 **1** 次｜来源：AgentGuide｜答案 96 字

- 难度：⭐⭐⭐
- 标签：#冷启动 #训练
- 公司：字节、阿里

**考点**：

- 冷启动：从强监督模型开始RL训练
- 原因：纯RL难以收敛，需要好的初始策略
- DeepSeek-R1使用SFT模型冷启动

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 130. 如何测试 Agent

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 96 字

**A：单元测工具**、**模拟环境**、**回归集**（固定任务与期望轨迹范围）、**对抗用例**（注入、越权）、**线上金丝雀**；避免只测最终答案而忽略 **过程正确性**。

---

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/01-基础概念.md`

## 131. 为什么说 Temporal 的范围更宽

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 96 字

静止镜头几乎没有目标运动，但仍有帧序、持续时间和状态保持等时序关系；反过来，亮度闪烁或纹理随机变化会产生帧间差异，却不一定对应有效运动。因此，不能把“帧间有变化”直接等同于“模型学到了运动”。

> 出处：`AIGC-Interview-Book/AI视频基础（精华版）/01_AI视频基础概念.md`

## 132. 什么时候不该用 Agent

> 被问 **1** 次｜来源：AgentGuide｜答案 95 字

- 任务流程固定，用普通 workflow 更稳定。
- 成功标准无法定义，也没有人工审核。
- 工具风险高，但没有权限、日志和回滚。
- 只是一次文本生成，不需要环境反馈。
- 评测成本太高，无法证明改动有效。

> 出处：`AgentGuide/docs/01-theory/01-what-is-agent.md`

## 133. 介绍一下LLaMA的结构

> 被问 **1** 次｜来源：AgentGuide｜答案 95 字

- 难度：⭐⭐⭐⭐
- 标签：#LLaMA #架构
- 公司：字节、阿里（高频）

**考点**：

- RMSNorm代替LayerNorm
- SwiGLU激活函数
- RoPE位置编码
- GQA（LLaMA2）

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 134. 适合什么场景

> 被问 **1** 次｜来源：zero2Agent｜答案 95 字

- 主要用 Gemini 模型的项目
- 需要 Google Search grounding 的 Agent
- 计划部署到 Google Cloud / Vertex AI
- 需要多 Agent 编排但不想用 LangGraph

> 出处：`zero2Agent/learn-agent-survey/10-google-adk/index.md`

## 135. 可解释性（Explainability）

> 被问 **1** 次｜来源：agent-interview-hub｜答案 94 字

- **定义**：AI 的决策过程应能被理解和解释
- **实践**：

  - Chain-of-Thought 推理让决策过程可见
  - 提供决策依据和关键因素
  - 支持"为什么"类型的用户追问
  - 工具调用的理由记录

> 出处：`agent-interview-hub/通用知识/Agent安全与评估体系.md`

## 136. 为什么使用 Nginx

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 94 字

在实际工程部署服务的时候，处于安全性的考虑，服务器往往只会开设一个端口，如8080端口，但是我们会在服务器部署多个服务，这时候就需要Nginx来帮我们做反向代理，将请求分发到不同的服务上。

> 出处：`AIGC-Interview-Book/计算机基础/计算机工程基础高频知识点.md`

## 137. 解释一下混合精度的原理

> 被问 **1** 次｜来源：AgentGuide｜答案 93 字

- 难度：⭐⭐⭐
- 标签：#混合精度 #训练优化
- 公司：字节、阿里（高频）

**考点**：

- FP16计算+FP32主权重
- Loss Scaling防止梯度下溢
- 训练速度提升2-3倍，显存减半

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 138. 小红书做独立 AI 功能的意义

> 被问 **1** 次｜来源：agent-interview-hub｜答案 92 字

**参考答案：**

- 小红书有独特的生活方式内容数据，AI 可挖掘决策价值
- AI 搜索/推荐增强用户找信息效率
- AI 创作工具降低 UGC 门槛
- 差异化竞争：结合社区生态的 AI，而非通用 AI

---

> 出处：`agent-interview-hub/小红书/面试题与面经.md`

## 139. Agent在多轮对话中，Attention机制有什么局限性

> 被问 **1** 次｜来源：agent-interview-hub｜答案 92 字  
> 回答思路：

- 上下文窗口有限，长对话会超出限制
- 注意力分散，关键信息可能被淹没
- 位置偏差（lost-in-the-middle问题）
- 解决方案：滑动窗口、摘要压缩、重要信息前置

> 出处：`agent-interview-hub/快手/真实面经-网络实录.md`

## 140. 差异化学习策略

> 被问 **1** 次｜来源：AgentGuide｜答案 92 字

**算法岗**（6-8周）：

- 理论深度 + 实验设计
- 论文阅读 + 算法实现
- 产出：论文 + 开源项目

**开发岗**（4-6周）：

- 框架速通 + 系统实战
- 性能优化 + 工程实践
- 产出：完整系统 + 业务指标

> 出处：`AgentGuide/PROJECT_SUMMARY.md`

## 141. DeepSeek-R1-Zero里的Zero含义

> 被问 **1** 次｜来源：AgentGuide｜答案 92 字

- 难度：⭐⭐⭐⭐
- 标签：#DeepSeek #R1
- 公司：字节、阿里（最新）

**考点**：

- Zero：不依赖监督数据，纯RL训练
- 从SFT模型出发，仅用RL自我进化
- 证明RL的潜力

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 142. 如何做「人在回路」又不打断体验

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 92 字

**A：分级**：低风险自动执行；中风险 **异步审批**；高风险 **实时确认**。产品上 **预授权**（例如仅本次会话可读某目录）、**可撤销**、**默认最小权限**。

---

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/01-基础概念.md`

## 143. 举一个「不是 Agent 但常被误认为 Agent」的例子。

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 92 字

**A：固定三步的 RAG 流水线**（query 改写 → 检索 → 生成），若无 **基于观察的再决策循环**，更像 Chain；若加入 **多轮检索策略与失败分支** 则接近 Agent。

---

> 出处：`ai-agent-interview-guide/docs/01-面试八股文/01-基础概念.md`

## 144. 什么是长度外推

> 被问 **1** 次｜来源：AgentGuide｜答案 91 字

- 难度：⭐⭐⭐
- 标签：#长度外推 #位置编码
- 公司：字节、阿里

**考点**：

- 模型在训练长度之外的序列上推理
- 挑战：位置编码未见过的位置
- 解决：ROPE、ALiBi、NTK等方法

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 145. 如果一个模板变量越来越多，你会如何判断它是不是该拆分

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 91 字

**参考思路：** 看变量是否服务同一个任务、是否来自同一层上下文、是否经常一起变化。如果一个模板同时管规则、业务输入、检索结果、历史消息和输出格式，可能就该拆成更小的模板或链路节点。

> 出处：`ai-agents-from-zero/13-提示词与消息模板.md`

## 146. PPL (Perplexity) 及其数学公式

> 被问 **1** 次｜来源：AgentGuide｜答案 90 字

- 难度：⭐⭐⭐
- 标签：#困惑度 #评估
- 公司：所有大厂

**考点**：

- PPL = exp(-1/N Σ log P(w_i|context))
- 困惑度越低越好
- 衡量模型对测试集的预测能力

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 147. 请问鹅厂暑假实习信息填写中的可开始实习时间和可实习时长会对录取的结果有影响吗？还有，这个有内推的名额吗

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 90 字

答：0. 对录取结果会有影响，一般建议写长一点。实习时间尽量早一点，时长也是。如果实习的开始不能提前，那时长建议写长一点。

1. 鹅厂的内推有的，我后面(三天内)整理一下，发出来给大家。

> 出处：`AIGC-Interview-Book/AI行业面试求职经验指南/AI算法岗面试常见&经典问题答疑汇总.md`

## 148. 如何解决类别极度不平衡的问题

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 90 字

- 在机器学习中，类别不平衡是指数据集中各类样本的数量差异较大，这可能导致模型对多数类过度拟合，而对少数类泛化能力差。

![](images/GIOQbVBjaoYNEnxu7KUcotUanud.webp)

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/字节跳动高频面试题.md`

## 149. 鞍点的几何解释

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 90 字

从几何角度上看，鞍点类似于马鞍的形状。在二维空间中，**可以将鞍点想象为一个山谷和山脊交汇的地方**。沿着一个方向，它是山谷（局部最小值），沿着另一个方向，它是山脊（局部最大值）。

> 出处：`AIGC-Interview-Book/机器学习基础/机器学习优化方法知识点.md`

## 150. 实现 Agent 任务成功率统计

> 被问 **1** 次｜来源：AgentGuide｜答案 89 字

- 难度：⭐⭐
- 时间：20分钟
- 语言：Python
- 标签：#评估 #Agent #监控

**要求**：统计 Agent 执行任务的成功率、平均步数、Token 消耗

---

##### 第六部分：综合实战

> 出处：`AgentGuide/docs/04-interview/04-coding-questions.md`