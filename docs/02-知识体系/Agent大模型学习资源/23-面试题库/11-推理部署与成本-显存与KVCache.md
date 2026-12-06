<title>11-推理部署与成本-显存与KVCache</title>

# 推理部署与成本 · 题库（显存与 KV Cache）

> 本文件 **49 题**｜多来源命中 8 题｜有成型答案 27 题。  
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。  
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. Agent 系统的缓存选型——本地缓存 vs Redis，怎么选

> 被问 **2** 次｜来源：zero2Agent｜答案 1789 字  
> 来源：字节实习二面；本轮追问：如果没有 Redis，怎么设计缓存？使用什么数据结构？（[cvte应用软件开发一面](https://www.nowcoder.com/feed/main/detail/c2155d2308de452c8a6e3cf2bbb482f3)）；[小红书 Product Engineer（AI与全栈方向）-社区工程 一面面经](https://www.nowcoder.com/feed/main/detail/70ad5ead2f784676b0b399eab877d3d4)；本轮追问：集群部署后，本地缓存是否最终会覆盖大部分数据？ / 使用本地缓存对发布、冷启动和日常运维有什么影响？ / 本地缓存对 GC 和单实例内存的影响是多少？（[9.14字节推荐架构一面](https://www.nowcoder.com/feed/main/detail/467d01beed8a40b89ac414b90fc7fb85)）；本轮追问：Guava/Tair 两级缓存和 JVM 本地缓存解决什么业务问题，为什么需要？ / 通过广播更新 JVM 本地缓存靠谱吗？有没有其他方法？（[9.15科大讯飞AI应用一面](https://www.nowcoder.com/feed/main/detail/aece93373f9c47ea95c831aef6471886)）

**新手答**：“数据量大用 Redis，小用本地缓存。”
**高手答**：
数据量只是一个维度。**选型的核心是根据一致性要求、访问模式和部署架构综合判断**：

| 维度 | 本地缓存（Guava/Caffeine） | Redis |
|-|-|-|
| 访问延迟 | 纳秒级（堆内存） | 毫秒级（网络 IO） |
| 一致性 | 单进程内一致 | 跨进程/跨机器一致 |
| 容量 | 受 JVM 堆限制（通常 < 1GB） | 独立内存，可扩展到 TB |
| 故障影响 | 进程重启即丢失 | 持久化可恢复 |
| 适合场景 | 热点数据、不常变更、可容忍短暂不一致 | 共享状态、需要跨实例一致、数据量大 |

**Agent 系统中的典型选型**：

- **工具 schema 缓存** → 本地缓存。schema 很少变更，每台机器缓存一份即可，不需要跨实例一致
- **用户会话状态** → Redis。多个 Agent 实例需要读取同一个用户的会话上下文
- **LLM 响应缓存（语义缓存）** → Redis。相同语义的请求可以跨用户复用
- **Token 消耗计数** → Redis。需要实时跨实例汇总，做预算熔断

**二级缓存架构**：
很多生产系统同时使用两者——本地缓存做 L1（减少网络 IO），Redis 做 L2（保证一致性）：

```Plaintext

请求 → L1 本地缓存（命中？） → L2 Redis（命中？） → 数据源
                ↑ 回填                    ↑ 回填

```

**关键工程问题**：

1. **热 Key**：某个 Agent 工具被高频调用，对应的 Redis Key 请求量暴涨。解法：本地缓存兜底 + Redis 读副本分散压力
2. **大 Key**：长对话的会话状态可能达到几 MB。解法：拆分存储（按轮次分 key）或压缩后存储
3. **缓存命中率计算**：`命中率 = 缓存命中次数 / 总请求次数`。L1 命中率低于 60% 说明缓存策略需要调整（TTL 太短或缓存容量不足）
4. **迁移注意点**：从本地缓存迁到 Redis 后，JVM 堆内存压力减小（GC 频率降低），但网络延迟增加。需要在延迟和一致性之间找平衡

没有 Redis 时可用进程内有界缓存，以哈希表实现按键查找，配合双向链表实现 LRU，并用 TTL、最大容量和并发控制防止内存失控；以数据库或文件为事实源，接受重启丢失及多实例间短暂不一致。
…（答案因过长被截断）

> ⚠️ 答案较长（1789 字），此处截断，完整原文见 zero2Agent/learn-agent-interview/07-engineering-pitfalls/index.md

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/07-engineering-pitfalls.md`  
> 来源：字节实习二面；本轮追问：如果没有 Redis，怎么设计缓存？使用什么数据结构？（[cvte应用软件开发一面](https://www.nowcoder.com/feed/main/detail/c2155d2308de452c8a6e3cf2bbb482f3)）；[小红书 Product Engineer（AI与全栈方向）-社区工程 一面面经](https://www.nowcoder.com/feed/main/detail/70ad5ead2f784676b0b399eab877d3d4)；本轮追问：集群部署后，本地缓存是否最终会覆盖大部分数据？ / 使用本地缓存对发布、冷启动和日常运维有什么影响？ / 本地缓存对 GC 和单实例内存的影响是多少？（[9.14字节推荐架构一面](https://www.nowcoder.com/feed/main/detail/467d01beed8a40b89ac414b90fc7fb85)）；本轮追问：Guava/Tair 两级缓存和 JVM 本地缓存解决什么业务问题，为什么需要？ / 通过广播更新 JVM 本地缓存靠谱吗？有没有其他方法？（[9.15科大讯飞AI应用一面](https://www.nowcoder.com/feed/main/detail/aece93373f9c47ea95c831aef6471886)）  
> **新手答**：“数据量大用 Redis，小用本地缓存。”  
> **高手答**：  
> 数据量只是一个维度。**选型的核心是根据一致性要求、访问模式和部署架构综合判断**：

| 维度 | 本地缓存（Guava/Caffeine） | Redis |
|-|-|-|
| 访问延迟 | 纳秒级（堆内存） | 毫秒级（网络 IO） |
| 一致性 | 单进程内一致 | 跨进程/跨机器一致 |
| 容量 | 受 JVM 堆限制（通常 < 1GB） | 独立内存，可扩展到 TB |
| 故障影响 | 进程重启即丢失 | 持久化可恢复 |
| …（答案因过长被截断） |  |  |

## 2. AI 应用的前端资源缓存怎么配的

> 被问 **2** 次｜来源：zero2Agent｜答案 1051 字  
> 来源：百度实习 AI 应用开发一面

**新手答**：“用浏览器缓存就行。”
**高手答**：
AI 应用的前端缓存策略和普通 Web 应用一样，核心是**按资源变更频率分层**——频繁变化的资源不缓存或短缓存，稳定的资源强缓存。
**分层缓存策略**：

| 资源类型 | 缓存策略 | HTTP 头配置 | 原因 |
|-|-|-|-|
| JS/CSS（带 hash） | 强缓存一年 | `Cache-Control: max-age=31536000, immutable` | 文件名含 hash，内容变则 URL 变，无需重新验证 |
| HTML 入口文件 | 协商缓存 | `Cache-Control: no-cache` + `ETag` | 每次请求都验证是否更新，保证用户拿到最新版本 |
| 图片/字体 | 强缓存 + CDN | `Cache-Control: max-age=2592000` | 静态资源很少变，CDN 边缘节点分发 |
| API 响应 | 不缓存或短缓存 | `Cache-Control: no-store` 或 `max-age=60` | AI 生成结果通常不可复用 |

**关键机制**：

1. **内容哈希命名**：构建工具（Vite/Webpack）给 JS/CSS 文件名加 hash（如 `app.3a7f2b.js`），内容变则文件名变。这样可以对带 hash 的文件设超长缓存，部署新版本时旧缓存自动失效
2. **协商缓存**：HTML 文件用 `ETag`（内容指纹）或 `Last-Modified`。浏览器每次请求时带 `If-None-Match`，服务器内容没变则返回 304，省带宽
3. **CDN 配置**：静态资源上 CDN，配置 CDN 缓存 TTL + 部署时主动刷新 CDN 缓存
4. **Service Worker**：PWA 场景下可用 Service Worker 做离线缓存，但 AI 应用通常依赖后端实时响应，离线场景有限

**AI 应用的特殊点**：

- **SSE/WebSocket 连接不走缓存**：流式响应是实时的，缓存无意义
- **对话历史可以缓存在客户端**：用 IndexedDB 或 localStorage 存已完成的对话，减少重复请求
- **模型响应缓存**：相同 query 的模型响应可以在服务端做 KV 缓存（语义缓存），但这是后端策略，不是前端配置

**差距在哪**：新手只说“浏览器缓存”——太笼统。高手按资源类型分层配置，说清了强缓存 vs 协商缓存的选择逻辑、内容哈希命名的原理、以及 AI 应用的特殊缓存考量。面试官考的是你对前端工程化的基本功。

---

> 出处：`zero2Agent/learn-agent-interview/07-engineering-pitfalls/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/07-engineering-pitfalls.md`  
> 来源：百度实习 AI 应用开发一面  
> **新手答**：“用浏览器缓存就行。”  
> **高手答**：  
> AI 应用的前端缓存策略和普通 Web 应用一样，核心是**按资源变更频率分层**——频繁变化的资源不缓存或短缓存，稳定的资源强缓存。  
> **分层缓存策略**：

| 资源类型 | 缓存策略 | HTTP 头配置 | 原因 |
|-|-|-|-|
| JS/CSS（带 hash） | 强缓存一年 | `Cache-Control: max-age=31536000, immutable` | 文件名含 hash，内容变则 URL 变，无需重新验证 |
| HTML 入口文件 | 协商缓存 | `Cache-Control: no-cache` + `ETag` | 每次请求都验证是否更新，保证用户拿到最新版本 |
| 图片/字体 | 强缓存 + CDN | `Cache-Control: max-age=2592000` | 静态资源很少变，CDN 边缘节点分发 |
| API 响应 | 不缓存或短缓存 | `Cache-Control: no-store` 或 `max-age=60` | AI 生成结果通常不可复用 |

> **关键机制**：

1. **内容哈希命名**：构建工具（Vite/Webpack）给 JS/CSS 文件名加 hash（如 `app.3a7f2b.js`），内容变则文件名变。这样可以对带 hash 的文件设超长缓存，部署新版本时旧缓存自动失效
2. **协商缓存**：HTML 文件用 `ETag`（内容指纹）或 `Last-Modified`。浏览器每次请求时带 `If-None-Match`，服务器内容没变则返回 304，省带宽
3. **CDN 配置**：静态资源上 CDN，配置 CDN 缓存 TTL + 部署时主动刷新 CDN 缓存

…（答案因过长被截断）

## 3. vLLM/SGLang 的请求调度与 Continuous Batching 如何工作？请求被抢占后如何恢复

> 被问 **2** 次｜来源：zero2Agent｜答案 1004 字  
> 来源：[阿里国际 AI Infra 实习面经](https://www.nowcoder.com/feed/main/detail/6cbfd441972d4a96ae47e1cdf54a3fef)、[AI Infra 小厂面经](https://www.nowcoder.com/feed/main/detail/166e576d5afa4a298cf9492ed51bed04)、[vLLM/SGLang 小厂面经](https://www.nowcoder.com/feed/main/detail/c7eee5b04fb8424aa4847f0e21fab875)、[爱奇艺 AI 平台研发面经](https://www.nowcoder.com/discuss/918635351327924224)；[本轮来源](https://www.nowcoder.com/feed/main/detail/945e5869249d4f4b86d4b6460f4486dd)；本轮追问：如何讲解vLLM推理框架？（[滴滴一些面经合集（算法）](https://www.nowcoder.com/feed/main/detail/37cae17c5f2a49ee81375721f53bbf9b)）；[pdd ai infra 提前批 一面面经](https://www.nowcoder.com/discuss/930808011218571264)

**新手答**：“Continuous Batching 会不断把新请求塞进 Batch，所以 GPU 利用率更高。”
**高手答**：
调度器管理 Waiting、Running 等请求状态，并在每次迭代按可用 KV Block、Token Budget、优先级和 Deadline 选择工作。Decode 请求通常每轮推进少量 Token，长 Prefill 可切成 Chunk，与 Decode 交错，避免一次 Prefill 长时间阻塞其他请求；请求完成或取消后立即回收容量，新请求无需等待整批结束。容量不足时可能选择重计算、交换或重新排队，具体抢占与恢复策略依框架版本和配置，不能把某一版实现当协议。生产设计还要处理排队上限、长短请求公平性、取消传播和资源回收，并分别观察 Queue Time、TTFT、TPOT 与 KV 水位。
**差距在哪**：新手只说动态拼批，高手能讲清调度状态、预算、抢占代价与 SLO 公平性。

---

> 出处：`zero2Agent/learn-agent-interview/17-ai-infra/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/17-ai-infra.md`  
> 来源：[阿里国际 AI Infra 实习面经](https://www.nowcoder.com/feed/main/detail/6cbfd441972d4a96ae47e1cdf54a3fef)、[AI Infra 小厂面经](https://www.nowcoder.com/feed/main/detail/166e576d5afa4a298cf9492ed51bed04)、[vLLM/SGLang 小厂面经](https://www.nowcoder.com/feed/main/detail/c7eee5b04fb8424aa4847f0e21fab875)、[爱奇艺 AI 平台研发面经](https://www.nowcoder.com/discuss/918635351327924224)；[本轮来源](https://www.nowcoder.com/feed/main/detail/945e5869249d4f4b86d4b6460f4486dd)；本轮追问：如何讲解vLLM推理框架？（[滴滴一些面经合集（算法）](https://www.nowcoder.com/feed/main/detail/37cae17c5f2a49ee81375721f53bbf9b)）；[pdd ai infra 提前批 一面面经](https://www.nowcoder.com/discuss/930808011218571264)  
> **新手答**：“Continuous Batching 会不断把新请求塞进 Batch，所以 GPU 利用率更高。”  
> **高手答**：  
> …（答案因过长被截断）

## 4. KV Cache 命中率如何评估与优化

> 被问 **2** 次｜来源：zero2Agent｜答案 715 字  
> 来源：[【社招】腾讯二面面经](https://www.nowcoder.com/feed/main/detail/12b18eae310d4b7eadd896aef7f4a712)；[10.8号顺丰AI全栈一面](https://www.nowcoder.com/discuss/937690332462927872)

**新手答**：“KV Cache 命中率取决于请求是否共享相同前缀，可以通过复用历史 KV、设计更稳定的提示词和合理管理缓存来提高。”
**高手答**：
KV Cache 的“命中率”需先定义口径：前缀缓存通常按可复用 token 数除以输入 token 数统计，也可同时看请求命中率、命中 token 数、首 token 延迟和显存占用；不能把命中率直接等同于整体加速。多数实现要求 token 前缀完全一致，因此应稳定系统提示词和模板、把公共内容放在前面、规范化序列化方式，并按租户或模型隔离缓存。工程上要采用分块缓存、LRU 或成本感知淘汰、容量上限和 TTL，避免热点挤占、跨租户数据泄露及版本变更导致错误复用。评估应按真实流量分层对比命中与未命中请求，验证延迟、吞吐、显存、质量和缓存失效；还要覆盖流式取消、长上下文、并发争用与滚动升级等失败场景。
**追问补充**：在 Spring AI 侧应在统一的 ChatClient 或拦截层规范化消息序列化，把稳定的系统提示、工具定义和示例置于前缀，动态问题放在后缀；按模型、租户和版本传递提供商的缓存参数，记录命中 token、延迟和回退原因，并在不支持缓存时保持普通调用。
**差距在哪**：浅层只会说复用历史 KV 和优化提示词，深层要先界定命中口径，再覆盖缓存键、淘汰隔离、指标验证与安全边界。

---

> 出处：`zero2Agent/learn-agent-interview/17-ai-infra/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/17-ai-infra.md`  
> 来源：[【社招】腾讯二面面经](https://www.nowcoder.com/feed/main/detail/12b18eae310d4b7eadd896aef7f4a712)；[10.8号顺丰AI全栈一面](https://www.nowcoder.com/discuss/937690332462927872)  
> **新手答**：“KV Cache 命中率取决于请求是否共享相同前缀，可以通过复用历史 KV、设计更稳定的提示词和合理管理缓存来提高。”  
> **高手答**：  
> KV Cache 的“命中率”需先定义口径：前缀缓存通常按可复用 token 数除以输入 token 数统计，也可同时看请求命中率、命中 token 数、首 token 延迟和显存占用；不能把命中率直接等同于整体加速。多数实现要求 token 前缀完全一致，因此应稳定系统提示词和模板、把公共内容放在前面、规范化序列化方式，并按租户或模型隔离缓存。工程上要采用分块缓存、LRU 或成本感知淘汰、容量上限和 TTL，避免热点挤占、跨租户数据泄露及版本变更导致错误复用。评估应按真实流量分层对比命中与未命中请求，验证延迟、吞吐、显存、质量和缓存失效；还要覆盖流式取消、长上下文、并发争用与滚动升级等失败场景。  
> **追问补充**：在 Spring AI 侧应在统一的 ChatClient 或拦截层规范化消息序列化，把稳定的系统提示、工具定义和示例置于前缀，动态问题放在后缀；按模型、租户和版本传递提供商的缓存参数，记录命中 token、延迟和回退原因，并在不支持缓存时保持普通调用。  
> **差距在哪**：浅层只会说复用历史 KV 和优化提示词，深层要先界定命中口径，再覆盖缓存键、淘汰隔离、指标验证与安全边界。

---

## 5. CUDA Graph 为什么能降低推理开销？为什么可能额外占显存，Prefill 与 Decode 哪个阶段更适合

> 被问 **2** 次｜来源：zero2Agent｜答案 561 字  
> 来源：[小马智行 AI Infra 实习面经](https://www.nowcoder.com/feed/main/detail/0e543b8a02b84b05950e55851687450f)、[爱奇艺 AI 平台研发面经](https://www.nowcoder.com/discuss/918635351327924224)

**新手答**：“CUDA Graph 把多个 Kernel 合并起来，所以执行更快，通常用于 Decode。”
**高手答**：
CUDA Graph 不是算子融合，而是先捕获一段 Kernel、Memcpy 和依赖关系，再低开销重复提交，主要减少 CPU Launch、框架调度和同步间隙。Decode 每轮形状和执行拓扑较稳定，且小 Kernel 多，通常更容易从重放获益；Prefill 的长度和 Batch 变化大，可能要按 Shape 分桶、填充，或回退 Eager。额外显存常来自捕获期的稳定地址、私有内存池、不同 Shape 的多份 Graph 以及为最大形状预留的张量。是否值得使用要比较捕获/预热成本、命中率、显存水位和端到端 TPOT，而不是只看单次 Kernel 时间；具体捕获限制以 CUDA 与推理框架版本为准。
**差距在哪**：新手把 Graph 误解成 Fusion，高手能说明它优化的是提交路径，并量化动态形状和显存代价。

---

> 出处：`zero2Agent/learn-agent-interview/17-ai-infra/index.md`

**补充视角**（其他仓库的不同答法，避免单一来源偏见）：

> 来源 `zero2Agent/publish-pdf/staging/17-ai-infra.md`  
> 来源：[小马智行 AI Infra 实习面经](https://www.nowcoder.com/feed/main/detail/0e543b8a02b84b05950e55851687450f)、[爱奇艺 AI 平台研发面经](https://www.nowcoder.com/discuss/918635351327924224)  
> **新手答**：“CUDA Graph 把多个 Kernel 合并起来，所以执行更快，通常用于 Decode。”  
> **高手答**：  
> CUDA Graph 不是算子融合，而是先捕获一段 Kernel、Memcpy 和依赖关系，再低开销重复提交，主要减少 CPU Launch、框架调度和同步间隙。Decode 每轮形状和执行拓扑较稳定，且小 Kernel 多，通常更容易从重放获益；Prefill 的长度和 Batch 变化大，可能要按 Shape 分桶、填充，或回退 Eager。额外显存常来自捕获期的稳定地址、私有内存池、不同 Shape 的多份 Graph 以及为最大形状预留的张量。是否值得使用要比较捕获/预热成本、命中率、显存水位和端到端 TPOT，而不是只看单次 Kernel 时间；具体捕获限制以 CUDA 与推理框架版本为准。  
> **差距在哪**：新手把 Graph 误解成 Fusion，高手能说明它优化的是提交路径，并量化动态形状和显存代价。

---

## 6. KV Cache压缩有哪些方法？各自的trade-off

> 被问 **2** 次｜来源：agent-interview-hub｜答案 176 字  
> 其他问法：KV Cache压缩有哪些方法？  
> 回答思路：

- 架构层面：GQA/MQA减少KV头数
- 量化：KV Cache量化到INT8/INT4
- 驱逐：H2O（保留重要token的KV）、StreamingLLM（保留attention sink + 最近窗口）
- 低秩压缩：MLA（DeepSeek V2）
- 共享：跨层KV Cache共享
- Trade-off：压缩越激进，精度损失越大但显存节省越多

> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 7. LLM推理优化做了啥？用过Continuous Batching、KV Cache、vLLM吗？线上高峰吞吐量多少

> 被问 **2** 次｜来源：zero2Agent｜答案 28 字

13. 代码单测的分支覆盖率怎么统计？代码插桩的原理是啥？

> 出处：`zero2Agent/.agents/skills/scrape-nowcoder/nowcoder-agent-excellent-full/2026-07-29-字节Agent开发二面（依旧被拷打但OC版）.md`

## 8. KV Cache 的原理？如何优化 KV Cache 的显存占用

> 被问 **2** 次｜跨 2 个仓库：LLM-Agent-Interview-Guide、agent-interview-hub｜答案 0 字  
> 其他问法：KV Cache 的原理，如何计算显存占用？

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 9. 显存还是不够，量化、卸载和分离式推理怎么选

> 被问 **1** 次｜来源：llm-master｜答案 1179 字

这些方案解决的不是同一个问题。

| 方案 | 主要解决什么 | 典型收益 | 主要代价 |
|-|-|-|-|
| PagedAttention | 预留和碎片浪费 | 提高KV池有效利用率和可服务并发 | 块管理与内核路径更复杂 |
| Prefix Cache | 公共前缀重复计算和复制 | 降低命中请求TTFT，复用KV块 | 依赖重复前缀，占用缓存容量 |
| FP8 KV Cache | 每个Token的KV字节数过高 | 相比BF16/FP16原始数据通常接近减半 | 需要硬件和内核支持，必须做质量校准 |
| CPU、NVMe或远端卸载 | GPU工作集装不下 | 用更大、更便宜的存储扩展容量 | 数据传输增加延迟，受PCIe或网络带宽约束 |
| Prefill/Decode分离 | 两阶段资源特征和延迟目标互相干扰 | 分别调优TTFT与ITL，控制尾部ITL | 需要传输KV，架构和调度更复杂 |

[vLLM的量化KV文档](https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/)支持FP8 KV Cache，并建议通过校准获得更可靠的缩放因子。精度从16位降到8位，KV主体数据的理论占用接近减半，但真实节省还要考虑Scale、对齐、临时缓冲和具体内核。
[TensorRT-LLM的KV Cache Connector](https://nvidia.github.io/TensorRT-LLM/features/kv-cache-connector.html)把CPU内存、NVMe和网络存储作为更低层级的缓存空间，也支持在不同实例间传输KV。容量变大了，但一次Cache Miss可能触发昂贵的数据搬运，所以卸载更适合有明显冷热分层、复用价值高或GPU容量特别紧张的负载。
Prefill通常更偏计算密集，Decode更受显存带宽和逐Token调度影响。将两者拆到不同实例，可以分别扩容和调优。不过[vLLM的分离式Prefill文档](https://docs.vllm.ai/en/latest/features/disagg_prefill/)明确提醒：它的主要目标是分别调优TTFT和ITL、控制尾部ITL，并不直接保证吞吐提升。
![图片为“KV池告警后，不同问题要走不同优化路径”流程图。当KV池接近上限且TTFT或ITL异常时，先判断是否大量预留、空间或成块浪费，若浪费则进行PagedAttention视需分页分配。若无浪费，再判断请求是否共享且相同前缀，是则进行Prefix Cache复用已计算KV。若否，再判断单Token KV字节是否过高，是则进行FP8 KV/GQA模型减小Token占用。流程图还涉及CPU/NVMe卸载用带宽扩容、Prefill/Decode分离分别调优TTFT与ITL等优化步骤，最终回到真实压测验证。](images/PgsVbQghBoXGmOx7Wf9co9FBnWb.webp)
这张图回答的是：看到KV池告警后应该先判断哪种浪费。碎片走分页，重复前缀走Prefix Cache，单Token太大再看量化，冷热工作集超过GPU才考虑卸载；只有Prefill和Decode互相干扰时，才进入分离式推理。

> 出处：`llm-master/docs/llm/app/kv_cache_paged_attention.md`

## 10. 为什么传统连续分配会浪费大量显存

> 被问 **1** 次｜来源：llm-master｜答案 893 字

请求的最终长度在开始时并不知道。
如果每条请求都按最大长度预留一块连续显存，短请求会留下大量未使用空间；如果只按当前长度分配，序列增长时又需要寻找更大的连续区域。请求不断进入和退出后，空闲显存可能散落在多个小洞里，总量看着够，却找不到合适的连续空间。
这里有三类浪费：

- **过度预留**：按最大长度申请，实际只用了很短一段；
- **内部碎片**：分配单元内部没有填满；
- **外部碎片**：空闲空间被切散，无法满足连续申请。

[PagedAttention论文](https://arxiv.org/abs/2309.06180)借鉴操作系统分页：把一条序列的KV Cache切成固定Token数的逻辑块，再通过块表映射到不连续的物理显存块。
这样做之后：

- 序列增长时按需增加块，不用一开始按最大长度预留；
- 不同请求释放的物理块可以立刻回到公共池；
- 一条逻辑连续的序列，可以落在不连续的物理块上；
- 多个序列的公共KV块还可以通过引用计数共享。

![这张图直观对比了传统连续分配与PagedAttention分页管理两种方式，回答了PagedAttention为何能缓解显存碎片的问题。上方“传统连续分配”部分，请求A实际占用3块显存却预留8块，结束后产生零散空闲空间，新请求需4块但因连续空间不足无法满足，导致大量显存浪费；下方“PagedAttention分页管理”部分，将请求A、B的物理块按需分配，无需连续空间，通过逻辑块ID映射实现序列不连续物理块的连贯管理，公共物理块无需连续且可重复利用，仅最后未填满的块会保留局部冗余，释放后可归入公共池，有效减少了显存浪费。](images/EXfObKNtJowADDxS2uJc0nyOnRd.webp)
这张图回答的是：PagedAttention为什么能缓解显存碎片。上方的连续分配路径被最大长度预留和零散空洞卡住；下方通过逻辑块表把序列映射到公共物理块池，只在最后一个未填满的块留下有限尾部浪费。
但别把它说成“PagedAttention把KV Cache压缩了”。
**对同一个模型、同一批有效Token和同一精度，K和V本身没有少。** PagedAttention优化的是分配、回收、共享和寻址，让更多有效KV能装进同一块GPU，而不是让每个Token凭空变小。
它也不是完全没有代价。分页需要块表和专门的注意力访问路径，块大小还会影响尾部浪费、调度粒度和内核效率。现代引擎会把这些细节封装掉，但做性能对比时仍要看具体版本、Attention Backend和工作负载。

> 出处：`llm-master/docs/llm/app/kv_cache_paged_attention.md`

## 11. 你刚才提到为了降低TTFT替换了豆包1.8 flash模型，还做了kv缓存优化。在平衡响应速度、回答准确性、调用成本这三者的时候，你们最终做了哪些关键取舍

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 878 字

**回答：**
这道题要用实际实验回答，不能仅凭“豆包1.8 flash”这个简称推断具体模型能力、价格或缓存机制。应明确真实 model ID、服务 endpoint、模型版本、输入输出 token 分布与缓存接口；模型名称的细小差异也可能对应不同服务能力。
先定义 TTFT 的观测边界。用户感知的首 token 时间不仅包含模型 prefill，还可能包含网关、排队、检索、重排和网络：

```LaTeX

T_{\mathrm{TTFT}}\approx T_{\mathrm{network}}+T_{\mathrm{queue}}+
T_{\mathrm{retrieval}}+T_{\mathrm{prefill}}+T_{\mathrm{first\ decode}}

```

这只是顺序链路的拆解，实际有并行与重叠，不能把所有阶段耗时机械相加。总回答时长还取决于输出长度与后续解码速度。更换快模型可能改善计算部分，却无法解决慢数据库或过长队列。
区分三种缓存：单次生成中复用已计算 token 的 KV Cache；跨请求复用共同前缀的 prefix cache；直接复用答案的应用缓存。前缀缓存主要减少匹配前缀的 prefill 开销，不自动加速后续每一个 decode token。命中要求与具体引擎有关，模型、token 序列、适配器和多模态输入等必须兼容；用户权限与租户隔离也不能因缓存而省略。
托管 API 用户通常不能直接修改服务端 KV 管理，只能使用供应商开放的缓存机制或调整可复用前缀；自部署才可能配置缓存引擎、KV 容量和调度。固定模板有助命中，但不能为了命中把过时规则或无关长文本永远放进前缀。
取舍可以是：简单且可验证任务使用更快模型，困难和高风险任务升级；压缩重复上下文、控制输出长度，保留关键证据；在延迟预算内选择重排深度。用同一套独立任务测首 token、完整完成时间、质量、单次成功任务成本及 p95/p99，并分别统计冷缓存、热缓存和实际命中率。缓存越大还会占用显存、限制并发，速度、质量与成本应一起评估。

> 出处：`AIGC-Interview-Book/大厂高频面试题（实时更新）/恒生电子高频面试题.md`

## 12. 为什么KV Cache是瓶颈

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 849 字

**1. 动态增长、难以预分配**
与模型权重在启动时就确定不同，KV Cache随着每一个Decode步骤动态增长。传统推理框架固定的内存管理策略（一次分配、大小固定）无法高效适配这种动态性，容易造成严重的内存碎片和浪费。
**2. 离散化浪费**
如果继续采用传统的内存分配方式（为每个请求预先分配最大长度的KV Cache空间），即使实际只用了几百个Token，也要预留4096甚至更长的KV Cache空间。这造成大量显存"空占不用"，严重的显存利用率可能不到30%。
**3. 访存瓶颈**
Decode阶段每个Token的生成需要读取全部KV Cache。随着序列长度增长，每次Decode的访存量越来越大，而计算量不变，导致GPU计算单元大量空闲等待数据。这本质上是**显存带宽**瓶颈，而非计算瓶颈。
可以总结为：**大模型的"显存墙"在于KV Cache的动态增长与GPU有限显存的矛盾。传统固定内存分配导致大量浪费，KV Cache成为显存瓶颈的原因包括：动态增长难以预分配、离散化浪费严重、Decode阶段访存压力大。PagedAttention等技术的诞生正是为了解决这些问题。**

---

# 2.主流大模型推理框架如何对比与选型？

> 当前主流大模型推理框架各有侧重：vLLM以PagedAttention和连续批处理能力闻名，是高吞吐推理服务中常见的选择；SGLang以RadixAttention和结构化生成为差异化优势；TensorRT-LLM更偏向NVIDIA GPU上的低延迟和深度优化。面试中不仅需要了解各框架特点，更需要能根据实际场景做出合理的选型判断。

## 面试问题：请简要介绍一下vLLM、SGLang、TensorRT-LLM三个大模型推理框架？

**难度评分：⭐⭐⭐⭐ (4/5) | 考察频率：⭐⭐⭐⭐⭐ (5/5)**

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.3大模型部署技术.md`

## 13. Prefix Cache为什么不是另一个PagedAttention

> 被问 **1** 次｜来源：llm-master｜答案 709 字

PagedAttention关心的是“KV块放在哪里”。Prefix Cache关心的是“这个KV块以前是不是已经算过”。
假设大量请求都包含同一个长System Prompt、相同Few-shot示例或同一份文档：

```Plaintext

公共前缀 + 用户问题A
公共前缀 + 用户问题B
公共前缀 + 用户问题C

```

如果每条请求都从头Prefill，公共前缀会被重复计算多次。Prefix Cache把已经计算完成的前缀KV块保留下来，新请求命中相同前缀后，直接复用这些块，只计算后面不同的部分。
[vLLM的Automatic Prefix Caching设计](https://docs.vllm.ai/en/latest/design/prefix_caching/)会结合父块哈希、当前块Token和LoRA、多模态输入等额外信息标识缓存块，并且只缓存完整块。多租户环境还要用Cache Salt隔离复用范围，避免不同信任域通过延迟差异推测缓存内容。
Prefix Cache主要带来两个收益：

- 减少重复Prefill计算，降低命中请求的TTFT；
- 相同前缀可以共享物理KV块，避免每条请求都复制一份。

它的边界同样明确：

- Token序列必须一致，语义相近但Token不同不能命中；
- 动态时间戳、随机ID放在Prompt前面，会让后面的大段内容一起失去命中；
- 它不能减少用户问题和输出部分的Decode计算；
- 热前缀需要占用缓存容量，低价值缓存最终仍会被淘汰；
- 命中率高不等于吞吐一定高，Decode或显存带宽可能已经成为新瓶颈。

所以工程上常把稳定内容放在Prompt前部，把每次变化的字段尽量后移。但不能为了命中率打乱指令优先级、权限边界和业务语义。

> 出处：`llm-master/docs/llm/app/kv_cache_paged_attention.md`

## 14. KV Cache 是什么？为什么需要

> 被问 **1** 次｜来源：ai-agent-interview-guide｜答案 678 字

**回答：**

1. **问题背景：**

   - Transformer 的 Self-Attention 计算中，每个新 token 需要和之前所有 token 计算注意力。
   - 自回归生成时，第 N 个 token 的 K、V 与前 N-1 个 token 重复计算。

2. **KV Cache 原理：**

   - 在自回归生成过程中，缓存每一层的 K（Key）和 V（Value）矩阵。
   - 生成第 N+1 个 token 时：
     - 只需要计算新 token 的 Q、K、V。
     - 使用缓存的 K、V 与新的 Q 计算注意力。
     - 将新的 K、V 追加到缓存中。
   - 避免了重复计算前 N 个 token 的 K 和 V。

3. **计算复杂度对比：**

```Plaintext

不使用 KV Cache：生成 n 个 token 的总计算量 ∝ n³
使用 KV Cache：生成 n 个 token 的总计算量 ∝ n²

```

1. **内存开销：**

   - KV Cache 大小 = 2 × num_layers × num_heads × seq_len × head_dim × batch_size × dtype_size
   - 例如 GPT-4 级别模型，128K context 的 KV Cache 可达数十 GB。
   - 这也是大模型推理需要大量显存的原因之一。

2. **优化技术：**

   - **GQA（Grouped Query Attention）：** 多个 Q Head 共享同一组 K、V，减少 KV Cache 大小。
   - **MQA（Multi-Query Attention）：** 所有 Q Head 共享同一组 K、V。
   - **PagedAttention（vLLM）：** 将 KV Cache 分页管理，减少内存碎片。
   - **KV Cache 量化：** 将 FP16 的 KV Cache 量化为 INT8，减少一半内存。

---

> 出处：`ai-agent-interview-guide/docs/06-面试问答集/README.md`

## 15. 应用层 Agent 的延迟如何与 KV Cache、Continuous Batching 和模型路由联动优化

> 被问 **1** 次｜来源：agent-interview-hub｜答案 664 字

##### 🔗 原始链接

- https://www.nowcoder.com/feed/main/detail/10ba23cc70984996a6e307a8f85f7ccb
- https://www.nowcoder.com/feed/main/detail/c6588e2d5ce24c3195ed40413fd19753
- https://www.nowcoder.com/discuss/865622724096315392
- https://www.nowcoder.com/discuss/909920471301226496
- https://www.nowcoder.com/feed/main/detail/566fa6594dcc446a82bd203f139c45c2
- https://www.nowcoder.com/feed/main/detail/78d6c8c30f1741e6b0a1a02d7b4bbfab
- https://www.nowcoder.com/discuss/923740641878646784

> 出处：`agent-interview-hub/阿里巴巴/真实面经-牛客实录.md`

## 16. Continuous Batching如何动态调度

> 被问 **1** 次｜来源：agent-interview-hub｜答案 510 字

```Plaintext

时间 →
Step 1: [A, B, C]          ← 3个请求同时处理
Step 5: [A完成, B, C]      ← A完成，立即插入D
         → [D, B, C]
Step 8: [D, B, C完成]      ← C完成，立即插入E
         → [D, B, E]
...

```

**核心机制：**

1. **Iteration-level调度：** 每个Decode Step后检查是否有请求完成/新请求到达
2. **完成即释放：** 请求完成后立即释放资源（GPU计算槽+KV Cache Block）
3. **即时插入：** 新请求可在任意Step加入当前Batch（需先做Prefill）
4. **Prefill-Decode混合：** 可以在同一Step中，部分请求做Prefill，部分做Decode

**效果：**

- 吞吐量提升**2-5倍**（相比Static Batching）
- GPU利用率显著提高
- 请求等待时间大幅降低
- 几乎所有现代推理框架（vLLM、TGI、TensorRT-LLM）都采用此方案

**Chunked Prefill（进阶优化）：**

- 长Prompt的Prefill可能阻塞Decode请求
- 将Prefill拆成多个Chunk，与Decode请求交替执行
- 避免Prefill导致的延迟尖峰

---

> 出处：`agent-interview-hub/通用知识/大模型推理优化与部署.md`

## 17. vLLM V1 Scheduler如何实现Continuous Batching

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 490 字

在vLLM V1 Scheduler中，围绕`waiting`队列、`running`列表和若干阻塞/完成状态来调度：

- **waiting队列**：新到达、尚未进入执行，或被抢占后重新等待的请求
- **running列表**：当前已经进入调度循环、可继续Prefill或Decode的请求
- **blocked waiting状态**：暂时不能执行的请求，例如等待远端KV、等待结构化输出grammar、等待流式输入
- **finished集合**：已经完成、被中止或出错的请求

每个Step的调度逻辑：

1. 优先检查`running`请求，决定本轮继续Decode还是补充未完成的Prefill token
2. 对长Prompt执行Chunked Prefill，避免大Prefill长期占用本轮Token预算
3. 检查KV Cache Block是否足够；不足时可能触发preemption，把部分请求放回waiting
4. 从`waiting`队列选择新请求加入running，受Token预算、请求预算、KV Cache容量和结构化输出状态约束
5. 执行模型前向后，更新请求状态、KV Cache占用和输出流

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.3大模型部署技术.md`

## 18. 一条请求的KV Cache到底有多大

> 被问 **1** 次｜来源：llm-master｜答案 477 字

对常见的标准注意力、MHA或GQA模型，可以先用下面的近似公式建立直觉：

```Plaintext

单请求KV Cache字节数
≈ 2 × 层数 × Token数 × KV头数 × Head维度 × 每元素字节数

```

前面的`2`代表Key和Value两份张量。
假设一个模型有32层、8个KV头、Head维度128，KV使用BF16，每个元素2字节：

```Plaintext

每Token KV Cache
= 2 × 32 × 8 × 128 × 2 Byte
= 131072 Byte
≈ 128 KiB

```

那么：

- 8K Token约占1 GiB；
- 32K Token约占4 GiB；
- 128K Token约占16 GiB。

这还只是一条请求。8条32K请求同时驻留，理论KV数据就接近32 GiB。
真实部署还要给模型权重、CUDA Graph、激活、中间工作区、通信缓冲和运行时预留显存。Tensor Parallel如何切分KV头、模型是否采用MQA、GQA、MLA或滑动窗口，也会改变每张卡的实际占用，所以公式用于容量初算，最终仍要以引擎指标和压测为准。
**真正容易忽略的是：模型权重是相对静态的，KV Cache却是随请求实时增长的动态工作集。**

> 出处：`llm-master/docs/llm/app/kv_cache_paged_attention.md`

## 19. Dynamic Batching：动态合并请求

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 461 字

Dynamic Batching是Triton重要的性能优化策略。
它的思想是：线上请求通常逐条到达，但GPU更适合batch计算。Triton可以在短时间内等待更多请求，把多个小请求合并成一个batch执行。
![该图片为加载失败的提示图，内容为“无法导入该图片，请从原文档中保存原图后重新上传”，搭配一个带感叹符号的灰色圆形标识。这张图片原本用于辅助说明Triton推理框架合并请求以提升GPU执行效率的相关内容，结合上下文可知，其预期是展示4个独立请求被Triton合并为指定batch进行处理的示意，但因无法导入，仅呈现了加载失败的提示信息。](images/Vta2bja4OoxEfoxyYamc6cGqnMd.webp)
例如，4个独立请求：

```Plaintext

request1: batch=1
request2: batch=1
request3: batch=1
request4: batch=1

```

Triton可以合并成：

```Plaintext

merged batch = 4

```

这样GPU执行效率通常更高。
常见配置示例：

```Plaintext

dynamic_batching
  preferred_batch_size: [4, 8, 16]
  max_queue_delay_microseconds: 1000
}

```

含义是：Triton优先尝试组成batch 4、8或16；最多等待1000微秒，如果等不到也会执行已有请求。

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.2传统模型部署：ONNX与TensorRT.md`

## 20. 为什么要单独量化KV Cache

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 414 字

**1. KV Cache是显存的最大消耗者**
在长上下文或多并发场景中，KV Cache往往比模型权重占用更多显存。例如：

- 100个并发请求 × 4096上下文 × 7B模型的KV Cache ≈ 数十GB
- 同等条件下模型权重可能只有14GB

**2. K Cache和V Cache的量化敏感度不同**
研究发现K Cache和V Cache对量化的敏感度不同：

- V Cache通常对量化更鲁棒（可以量化到更低位宽）
- K Cache用于计算Attention Score，对精度更敏感（通常需要保留较高精度）

因此很多实现对K和V采用不同的量化策略：K→INT8，V→INT4或K→FP16，V→INT8。
**3. Decode阶段是访存瓶颈**
Decode阶段每次都需要读取全部KV Cache来与当前Token计算注意力。量化KV Cache可以：

- 减少每次Decode的访存量（如INT8查表比FP16少一半带宽）
- 提高有效HBM带宽利用率
- 间接提高Decode速度

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.3大模型部署技术.md`

## 21. Continuous Batching的原理

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 384 字

Continuous Batching：**每一步Decode都可以有不同的请求参与**。请求可以随时加入批次，完成的请求可以立即退出批次，无需等待批次中的其他请求。
工作流程：

```Plaintext

Step 1: [Req_A(Prefill)                              ]  → A开始Prefill
Step 2: [Req_A(Decode_T1) + Req_B(Prefill)            ]  → A生成Token1，B加入Prefill
Step 3: [Req_A(Decode_T2) + Req_B(Decode_T1) + Req_C(Prefill)]  → C加入
Step 4: [Req_A(Decode_T3,Token:stop) + Req_B(Decode_T2) + Req_C(Decode_T1)]  → A完成退出
Step 5: [Req_B(Decode_T3) + Req_C(Decode_T2) + Req_D(Prefill)]  → D加入
...

```

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.3大模型部署技术.md`

## 22. 什么是KV Cache？为什么需要

> 被问 **1** 次｜来源：agent-interview-hub｜答案 361 字

在Transformer的Self-Attention中，每个Token需要与之前所有Token做注意力计算：

```Plaintext

Attention(Q, K, V) = softmax(QK^T / √d_k) · V

```

**如果不用KV Cache：** 生成第t个Token时，需要重新计算前面所有t-1个Token的K和V，计算量是O(t²)，总生成n个Token的计算量是O(n³)——完全不可接受。
**用了KV Cache：** 把之前每个Token在每一层的K和V向量缓存下来，生成新Token时只需计算新Token的Q，与已缓存的K做点积、与V做加权求和。计算量降为每步O(t)，总计O(n²)。
**形象理解：** 想象你在写考试答案，KV Cache就像你的草稿纸。没有草稿纸，每写一个字都要从头重新推导；有了草稿纸，只需要查看之前的中间结果。

> 出处：`agent-interview-hub/通用知识/大模型推理优化与部署.md`

## 23. 为什么KV Cache需要优化

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 325 字

大模型生成时，每生成一个token都要读取历史token的Key和Value。为了避免重复计算，推理系统会缓存这些KV，但这会带来很高的显存占用。
KV Cache占用和以下因素相关：

- 层数
- hidden size / head数 / head维度
- batch大小
- 上下文长度
- 数据精度

可以用一个简化公式估算：

```Plaintext

KV Cache显存 ≈ batch_size × seq_len × num_layers × 2 × hidden_size × bytes_per_element

```

其中 `2` 表示同时缓存Key和Value。实际工程中还会受到多查询注意力、分组查询注意力、block管理粒度和额外metadata影响。
上下文越长、并发越高，KV Cache越容易成为显存瓶颈。

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.1推理部署综述.md`

## 24. KV Cache 的显存计算 ⭐⭐⭐⭐⭐

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 305 字

**公式**：
$$\text{KV Cache Memory} = 2 \times b \times n_{kv} \times L \times s \times d_{head} \times \text{sizeof(dtype)}$$
其中：

- 2 = K 和 V

$b$ = batch size
$n_{kv}$ = KV 头数
$L$ = 层数
$s$ = 序列长度
$d_{head}$ = 每个头的维度

- sizeof(dtype) = 2 (FP16) 或 1 (INT8)

**示例：LLaMA-2 7B**

- L=32, n_kv=32, d_head=128, s=4096, b=1, FP16
- KV Cache = 2 × 1 × 32 × 32 × 4096 × 128 × 2 bytes = **2 GB**

> 出处：`LLM-Agent-Interview-Guide/02-Inference/01-KVCache-And-Acceleration.md`

## 25. 怎么计算大语言模型需要的显存量

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 297 字

以混合精度的AdamW 为例，未分片模型状态可粗略拆为 BF16 参数 $2P$ bytes、可选 FP32 master 参数 $4P$、梯度 $2P$ 或 $4P$、FP32 一阶/二阶矩 $8P$，合计通常约 $16P$ 到 $18P$ bytes；激活、临时 buffer 和碎片另计。ZeRO/FSDP 按数据并行度分片的是长期模型状态，激活并不会按同样比例下降。

```LaTeX

M_{\text{peak}}\approx M_{\text{params}}+M_{\text{grads}}+M_{\text{optimizer}}+M_{\text{activations}}+M_{\text{temporary}}

```

> 出处：`AIGC-Interview-Book/大模型基础/03_预训练：训练与数据处理.md`

## 26. 怎么节省显存

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 268 字

- **混合精度训练**：用 FP16/BF16 代替 FP32 存储和计算，降低参数、梯度和激活显存。
- **梯度累积**：用多个 micro-batch 累积梯度，模拟更大的 global batch，降低单次前向/反向的显存峰值。
- **Activation checkpointing**：不保存所有中间激活，只保存部分关键激活，反向传播时重新计算，减少激活显存。

三者通常和 ZeRO/FSDP、FlashAttention 一起使用，以支持更大模型、更长上下文或更大 batch size。

> 出处：`AIGC-Interview-Book/大模型基础/03_预训练：训练与数据处理.md`

## 27. KV Cache 的原理 ⭐⭐⭐⭐⭐

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 260 字

在自回归生成中，每生成一个新 token，需要对所有之前的 token 计算 K 和 V。KV Cache 将已计算的 K、V 缓存起来，避免重复计算。
**无 KV Cache**：

```Plaintext

生成 token 5 时：计算 token 1-4 的 K,V → 计算 token 5 的注意力
生成 token 6 时：重新计算 token 1-5 的 K,V → 计算 token 6 的注意力

```

**有 KV Cache**：

```Plaintext

生成 token 5 时：读取缓存的 K1-4, V1-4 → 只计算 K5, V5 → 拼接 → 注意力
生成 token 6 时：读取缓存的 K1-5, V1-5 → 只计算 K6, V6 → 拼接 → 注意力

```

> 出处：`LLM-Agent-Interview-Guide/02-Inference/01-KVCache-And-Acceleration.md`

## 28. 什么需要加载到GPU显存中

> 被问 **1** 次｜来源：LLMForEverybody｜答案 231 字

在大模型中,我们需要加载的主要有以下几个部分：

- 模型参数
- 模模型的优化器状态:包含前向和反向的状态
- 模型的梯度
- 模型的其它中间状态

需要注意一点:下图中展示的都是以FP32为例的情况.在真实的训练中,我们也许会在模型参数上使用FP16,在梯度上使用FP32等混合精度.某些文章和测评没有显示的表示是否使用混合精度,所以在计算显存占比的时候会有出入.
![该图片位于文档中关于“大模型加载到GPU显存的内容”相关段落之后，原文档说明该图是以FP32为例展示大模型相关显存内容，实际图片因无法导入，显示提示文字为“无法导入该图片，请从原文档中保存原图后重新上传”，该提示告知使用者当前无法正常获取并加载此图片，需获取文档内的原图重新上传以查看所需内容，这类内容用于辅助说明大模型需加载到GPU显存的相关构成及显存占用情况。](images/KAF0bP6UAog0XuxBGWAcvdvtnUc.webp)

> 出处：`LLMForEverybody/05-第五章-显卡与并行/Transformer架构的GPU并行和之前的NLP算法有什么不同？.md`

## 29. PagedAttention解决了什么

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 217 字

| 问题 | PagedAttention的解决方案 |
|-|-|
| 预留浪费 | 按需分配Block，不预先占用最大长度空间 |
| 碎片化浪费 | Block大小固定，不存在找不到足够连续内存的问题 |
| 利用率低 | 显存利用率从20-30%可提升到90%+（在典型负载下） |
| 并发能力弱 | 相同硬件下可容纳更多并发请求 |
| 无法共享 | Block为单位可实现KV Cache共享（Prefix Caching） |

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.3大模型部署技术.md`

## 30. PagedAttention和FlashAttention的设计思路？适用场景

> 被问 **1** 次｜来源：agent-interview-hub｜答案 202 字  
> 回答思路：

- FlashAttention：利用GPU SRAM做分块计算，减少HBM读写→降低IO瓶颈，加速训练和推理
- PagedAttention：将KV Cache分页管理（类似OS虚拟内存），减少显存碎片→提升serving吞吐
- FlashAttention关注单次attention的计算效率
- PagedAttention关注多请求并发时的显存利用率
- 两者可以结合使用（vLLM中同时用）

> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 31. 三者KV Cache消耗对比

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 183 字

以Llama-2-70B（层数=80, 64头, d_head=128, FP16）为例，4096上下文下：

| 方案 | KV头数 | 单请求KV Cache | 相对大小 |
|-|-|-|-|
| MHA | 64 | \~10.7GB | 1× |
| GQA (8组) | 8 | \~1.3GB | 1/8× |
| MQA | 1 | \~0.17GB | 1/64× |

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.3大模型部署技术.md`

## 32. PagedAttention 解决什么问题

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 175 字

**问题**：KV Cache 预分配导致显存浪费（因为序列长度不确定）
**方案**：借鉴操作系统的虚拟内存/分页机制：

- KV Cache 存储在非连续的物理块中
- 通过页表（Block Table）管理映射
- 按需分配，消除内部碎片
- 支持 KV Cache 在请求间**共享**（如 beam search）

**效果**：显存利用率接近 100%，吞吐量提升 2-4x。

---

> 出处：`LLM-Agent-Interview-Guide/02-Inference/01-KVCache-And-Acceleration.md`

## 33. Continuous Batching 是什么

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 168 字

1. 手写 Beam Search 解码
2. 二叉树层序遍历

---

##### 面经 7：字节跳动 - 飞书智能助手（2025.10）

1. 完整描述 RAG 系统的架构
2. 向量数据库的选型（Milvus/Weaviate/Chroma）
3. 查询改写的方法（HyDE、Multi-Query）
4. Reranking 的作用和常用模型
5. 如何评估 RAG 系统？RAGAS 指标

> 出处：`LLM-Agent-Interview-Guide/10-RealQuestions/01-ByteDance-Questions.md`

## 34. vLLM的架构你了解多少？Continuous Batching是什么

> 被问 **1** 次｜来源：agent-interview-hub｜答案 158 字  
> 回答思路：

- Continuous Batching：不等一个batch全部完成再处理下一个，而是不断地加入新请求、移出已完成请求
- 相比Static Batching提升吞吐2-3x
- vLLM架构：Scheduler + PagedAttention + Worker
- Scheduler负责请求调度和KV Cache分配

> 出处：`agent-interview-hub/腾讯/真实面经-网络实录.md`

## 35. KV Cache是什么？为什么需要KV Cache

> 被问 **1** 次｜来源：agent-interview-hub｜答案 156 字  
> 回答思路：

- 自回归生成中，每一步都要重新计算所有token的attention
- KV Cache缓存已计算过的K和V矩阵，避免重复计算
- 显存占用 = 2 × num_layers × num_heads × head_dim × seq_len × batch_size × precision
- 长序列时KV Cache会占用大量显存

> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 36. 静态 Batching vs 连续 Batching

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 150 字

| 特性 | 静态 Batching | Continuous Batching |
|-|-|-|
| 批次管理 | 等最长序列结束 | 动态插入/移除请求 |
| GPU 利用率 | 低（padding） | 高 |
| 延迟 | 高 | 低 |
| 吞吐 | 低 | 高（2-3x） |

---

> 出处：`LLM-Agent-Interview-Guide/02-Inference/01-KVCache-And-Acceleration.md`

## 37. FP32、FP16、BF16 保存一个数分别占多少字节？为什么启用 FP16 不等于整场训练显存减半，也不同于 4-bit 量化

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 142 字

**参考思路：** 分别占 4、2、2 字节；FP16 与 BF16 的数值范围和精度分配不同，选择时还要检查硬件支持。混合精度让不同计算或状态使用不同精度，部分状态仍可能保留 FP32，整场训练也有其他占用。4-bit 量化则用更少比特近似保存基础权重，不表示全部训练计算或 LoRA 参数都变成 4 位。

> 出处：`ai-agents-from-zero/30-模型训练原理与高效微调.md`

## 38. 什么是"显存墙"

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 135 字

"显存墙"指的是大模型推理中，GPU显存容量和带宽成为限制推理性能和模型规模的瓶颈。
对于一个70B参数的大模型：

- 模型权重：70B × 2字节（FP16）≈ 140GB
- 单个80GB的A100/H100 GPU无法完整存放，即使使用多卡张量并行，KV Cache的增量开销依然巨大

> 出处：`AIGC-Interview-Book/模型部署基础（精华版）/6.3大模型部署技术.md`

## 39. 解释一下KV Cache的原理

> 被问 **1** 次｜来源：AgentGuide｜答案 131 字

- 难度：⭐⭐⭐⭐
- 标签：#推理优化 #KVCache
- 公司：字节、阿里、腾讯（必考）

**考点**：

- 自回归生成中避免重复计算历史token的KV
- 空间换时间：缓存所有历史的Key和Value
- 显存占用计算：2 × n_layers × d_model × seq_len

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 40. 训练显存主要用在哪里？Adapter 文件很小，为什么仍可能显存不足？梯度检查点又节省哪部分

> 被问 **1** 次｜来源：ai-agents-from-zero｜答案 127 字

**参考思路：** 主要包括模型权重、梯度、优化器状态和计算中间结果，此外还有运行开销。Adapter 文件只反映部分训练产物，不包含整场计算所需的空间。梯度检查点少保存一些中间结果，需要时重算，以额外计算换显存；它与按步数写入磁盘的训练检查点不是同一件事。

> 出处：`ai-agents-from-zero/30-模型训练原理与高效微调.md`

## 41. vLLM中的PagedAttention你了解吗

> 被问 **1** 次｜来源：agent-interview-hub｜答案 122 字  
> 回答思路：

- 灵感来自操作系统的虚拟内存分页
- 将KV Cache按固定大小的block管理，不连续存储
- 解决了KV Cache预分配导致的显存浪费问题
- 支持动态分配/释放，提升显存利用率
- Continuous Batching进一步提升吞吐

> 出处：`agent-interview-hub/蚂蚁集团/真实面经-网络实录.md`

## 42. 为什么推理速度受限于显存带宽

> 被问 **1** 次｜来源：AgentGuide｜答案 116 字

- 难度：⭐⭐⭐⭐
- 标签：#推理 #显存带宽
- 公司：字节、阿里

**考点**：

- Decode阶段是memory-bound任务
- 每生成1个token需读取全部模型参数
- 计算量小但IO量大

---

##### 第六部分：Tokenization（3题）

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 43. KV Cache 优化方法有哪些

> 被问 **1** 次｜来源：LLM-Agent-Interview-Guide｜答案 113 字

1. DeepSeek-V3 的 MoE 架构设计
2. 模型量化的方法，GPTQ 和 AWQ 的区别
3. 投机解码（Speculative Decoding）的原理
4. 手写 BPE 分词器

---

##### 面经 4：字节跳动 - Agent 平台（2025.12）

> 出处：`LLM-Agent-Interview-Guide/10-RealQuestions/01-ByteDance-Questions.md`

## 44. 为什么要优化KV Cache

> 被问 **1** 次｜来源：AgentGuide｜答案 99 字

- 难度：⭐⭐⭐⭐
- 标签：#KVCache #优化
- 公司：字节、阿里

**考点**：

- KV Cache是推理显存瓶颈
- 长文本场景：KV Cache可占80%+显存
- 优化方法：MQA/GQA、量化、MLA

---

> 出处：`AgentGuide/docs/04-interview/16-llm-fundamentals.md`

## 45. 实现 KV Cache

> 被问 **1** 次｜来源：AgentGuide｜答案 77 字

- 难度：⭐⭐⭐⭐
- 时间：45分钟
- 语言：Python + PyTorch
- 标签：#推理优化 #KVCache

**要求**：实现 KV Cache 加速自回归生成

---

> 出处：`AgentGuide/docs/04-interview/04-coding-questions.md`

## 46. vLLM 的 PagedAttention 原理

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 47. 如何估算一个模型的显存占用

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 48. 如何降低 token 成本：摘要、缓存、模型路由、工具前置过滤分别怎么用

> 被问 **1** 次｜来源：agent-interview-hub｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）

## 49. 八股:vLLM中使用的技术是否熟悉(如Paged Attention、KV Cache)

> 被问 **1** 次｜来源：AgentGuide｜答案 0 字

*（该题在原始资料中只有题干、没有现成答案，属于高频「裸题」，需要自己组织回答。可到对应主题的「知识点」与精编文档中检索相关知识点。）