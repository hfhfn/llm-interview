<title>04-Agent核心原理-其他高频与杂项-12</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **4 题**｜多来源命中 0 题｜有成型答案 4 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 用户评价（User Evaluation）

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 9011 字

- **Human Evaluation**：通过让人类观察者对生成视频进行主观评价，可以提供更直观的质量感知。通常通过问卷调查或直接观看视频来进行。

**7. 计算效率（Computational Efficiency）**

- **Time to Generate**：衡量生成视频所需的时间，包括模型推理时间和任何后处理时间。
- **GPU Memory Usage**：评估生成视频所需的 GPU 内存，这对于实际应用非常重要。

## 6.介绍一下AI视频领域的视频帧数、视频帧率、视频分辨率、视频码率的概念

**1. 视频帧数、视频帧率、视频分辨率、视频码率的基础定义与关联关系**

| **概念** | **定义** | **数学表达/单位** | **相互影响** |
|-|-|-|-|
| **视频帧数** | 视频总包含的静止画面（帧）数量 | N（无单位） | 总时长=帧数÷FPS |
| **视频帧率（FPS）** | 每秒显示的帧数（Frames Per Second），决定流畅度 | FPS（帧/秒） | FPS越高代表视频流畅度越好，数据量=分辨率×FPS×时长 |
| **视频分辨率** | 单帧图像的像素尺寸（宽×高），决定清晰度 | 如1920×1080（像素） | 分辨率↑ → 存储需求↑，计算复杂度↑ |
| **视频码率** | 单位时间的数据量（与前三者强相关） | Mbps（兆比特/秒） | 码率≈分辨率×FPS×压缩率 |

**核心公式**：

视频数据量 ≈ 分辨率 × 色彩深度 × FPS × 时长 × (1 - 压缩率)

**2. 实际案例：短视频平台自适应码率技术**

- **问题**：用户网络带宽波动时，如何避免卡顿？
- **解决方案**：

  1. **动态调整分辨率**：4G环境使用720p，弱网切换480p；
  2. **降低FPS**：从30FPS降至15FPS减少数据量；
  3. **关键帧优先**：保持关键动作帧（如舞蹈转身）的高质量，过渡帧压缩更狠。
**3. 三大领域应用场景**
**AIGC（生成式AI）**

- **视频生成控制**：

  - **帧率与运动连贯性**：生成舞蹈视频时，FPS<24会产生卡顿感（如早期Stable Video）；
  - **分辨率与细节**：4K分辨率需更大的Diffusion模型（如Sora的Patches技术）。

- **案例**：Runway ML生成视频时，用户可指定“1080p@30FPS”参数平衡质量与成本。

**传统深度学习**

- **动作识别优化**：

  - **FPS选择**：UCF101数据集处理时，采样15FPS（保留动作特征，减少冗余帧）；
  …（答案因过长被截断）

> ⚠️ 答案较长（9011 字），此处截断，完整原文见 AIGC-Interview-Book/AI视频基础/01_AI视频核心基础知识.md

## 2. 核心差异总结表

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 8663 字

| 特性 | 静态库 (`.a`, `.lib`) | 动态库 (`.so`, `.dll`, `.dylib`) |
|-|-|-|
| **链接时机** | 编译时 | 运行时 |
| **代码位置** | 嵌入到最终可执行文件中 | 独立的库文件 |
| **可执行文件大小** | 较大 (包含库代码) | 较小 (仅含引用) |
| **内存占用** | 较高 (每个程序独立拷贝) | 较低 (多个程序共享内存中同一份代码) |
| **更新库** | 需重新编译链接整个程序 | **替换库文件即可** (需注意ABI兼容性) |
| **部署复杂度** | 简单 (单文件) | 较复杂 (需同时部署程序+所有依赖的动态库) |
| **运行时依赖** | 无 | **必须有对应版本的库文件存在** |
| **加载速度** | 启动快 (代码已在可执行文件中) | 启动稍慢 (需加载和链接库) |
| **插件化支持** | 困难 | **天然支持** (`dlopen`/`LoadLibrary`) |

**通俗易懂的实际案例：AI推理引擎集成**

- **场景**：你开发了一个图像分类的AI模型（比如ResNet50），并编写了C++的推理代码（包含模型加载、预处理、推理、后处理）。现在需要将这个功能集成到两个不同的应用程序中：

  1. **一个轻量级的命令行工具**：用于快速测试单张图片分类。
  2. **一个大型的图形界面软件**：包含图像编辑、管理、分析等多种功能，你的分类功能只是其中一部分。

- **解决方案与对比**：

  - **方案A (全用静态库)**:
    1. 将你的推理代码编译成一个静态库 `libresnet.a`。
    2. 编译命令行工具时，链接 `libresnet.a`，生成独立的 `classify_tool`。部署只需这一个文件。
    3. 编译图形界面软件时，也链接 `libresnet.a`。最终生成一个很大的 `image_editor_app` 文件。部署也只需这一个文件。
    - **优点**：两个应用都独立部署，互不影响。
    - **缺点**：
      - 图形界面软件变得非常庞大，因为它包含了完整的ResNet50推理代码。
      - 如果你修复了推理库 `libresnet.a` 中的一个bug，你需要**重新编译并重新发布两个应用程序**，用户需要重新下载安装整个大软件包。命令行工具也需要重新编译发布。
      - 如果系统同时运行 `classify_tool` 和 `image_editor_app`，内存中会存在两份完全相同的ResNet50推理代码，浪费内存。
  - **方案B (全用动态库)**:
    1. 将你的推理代码编译成一个动态库 `libresnet.so` (Linux) 或 `resnet.dll` (Windows)。
    …（答案因过长被截断）

> ⚠️ 答案较长（8663 字），此处截断，完整原文见 AIGC-Interview-Book/编程基础：C和C++/C和C++实战及经典考点.md

## 3. MSE 与 MAE 对比

> 被问 **1** 次｜来源：AIGC-Interview-Book｜答案 8626 字

- MSE 对大误差更敏感，优化更平滑。
- MAE 对异常值更鲁棒，但在 0 点不可导，实践中可用 Smooth L1/Huber Loss 折中。

Huber Loss：
$$L_{\delta}(r)=\begin{cases}\frac{1}{2}r^2, & |r|\le\delta \\\delta(|r|-\frac{1}{2}\delta), & |r|>\delta\end{cases}$$

---

# 5. LayerNorm 和 RMSNorm 的核心反向传播直觉是什么？

LayerNorm 对单个样本的 hidden 维度归一化：
$$\mu=\frac{1}{d}\sum_i x_i$$
$$\sigma^2=\frac{1}{d}\sum_i(x_i-\mu)^2$$
$$\hat{x}_i=\frac{x_i-\mu}{\sqrt{\sigma^2+\epsilon}}$$
$$y_i=\gamma_i\hat{x}_i+\beta_i$$
反向传播中，每个 $x_i$ 的梯度不仅来自自己的输出，还会通过均值 $\mu$ 和方差 $\sigma^2$ 影响所有维度。因此 LayerNorm 的梯度是跨 hidden 维耦合的。
RMSNorm：
$$\text{RMS}(x)=\sqrt{\frac{1}{d}\sum_i x_i^2+\epsilon}$$
$$y_i=\gamma_i\frac{x_i}{\text{RMS}(x)}$$
RMSNorm 不减均值，只按均方根缩放，反向传播少了均值中心化相关项，计算更简单。

**面试回答重点：**

- LayerNorm 稳定每个 token 的 hidden 分布。
- RMSNorm 保留方向信息，只控制向量尺度。
- 两者都让残差网络中的激活尺度更稳定，改善深层 Transformer 训练。
- Pre-Norm Transformer 中归一化放在子层前，更利于梯度通过残差路径传播。

---

# 6. 最大似然估计为什么等价于最小化负对数似然？

给定独立同分布数据：
$$D=\{x_1,x_2,...,x_N\}$$
似然函数：
$$L(\theta)=p(D|\theta)=\prod_{i=1}^{N}p(x_i|\theta)$$
最大似然估计：
$$\theta_{\text{MLE}}=\arg\max_{\theta}\prod_i p(x_i|\theta)$$
乘积不方便计算，取对数：
$$\log L(\theta)=\sum_i \log p(x_i|\theta)$$
因为 $\log$ 是单调递增函数，最大化似然等价于最大化对数似然：
$$\theta_{\text{MLE}}=\arg\max_{\theta}\sum_i\log p(x_i|\theta)$$
深度学习优化器通常做最小化，因此写成最小化负对数似然：
$$\theta_{\text{MLE}}=\arg\min_{\theta}-\sum_i\log p(x_i|\theta)$$

**大模型对应：**

自回归语言模型：
训练损失：
这就是 token 级负对数似然。

---

# 7. Cross Entropy、KL 散度和最大似然之间有什么关系？

交叉熵：
$$H(P,Q)=-\sum_x P(x)\log Q(x)$$
KL 散度：
$$D_{KL}(P\|Q)=\sum_x P(x)\log\frac{P(x)}{Q(x)}$$
展开 KL：
$$D_{KL}(P\|Q)=\sum_x P(x)\log P(x)-\sum_x P(x)\log Q(x)$$
因为：
\$\$

> ⚠️ 答案较长（8626 字），此处截断，完整原文见 AIGC-Interview-Book/数学&物理本质原理基础/02_AIGC数学公式推导高频考点.md

## 4. Step 3: 最小实现（创建流程文件）

> 被问 **1** 次｜来源：AgentGuide｜答案 8283 字

- `AGENT.MD`: 固定流程（一次只做一个任务、阻塞写明、同一任务同一 commit）。
- `task.json`: 初始化 8-12 个 V1 任务，状态用 `pending`。
- `progress.txt`: 初始化日志头与首条记录（设计已确认/计划已落地）。

**Step 4: 运行测试验证通过**

Run: `npm run test -- tests/workflow/task_schema.test.ts`
Expected: PASS.

**Step 5: Commit**

```Bash

git add AGENT.MD task.json progress.txt tests/workflow/task_schema.test.ts
git commit -m "chore: add persistent workflow files"

```

---

**Task 3: 数据解析脚本（从 markdown 到结构化问题）**
**Files:**

- Create: `scripts/build-data.ts`
- Create: `scripts/lib/parse_knowledge.ts`
- Create: `scripts/lib/parse_company.ts`
- Create: `scripts/lib/types.ts`
- Create: `tests/data/parse_knowledge.test.ts`
- Create: `tests/fixtures/knowledge_sample.md`
- Create: `tests/fixtures/company_sample.md`

**Step 1: 写失败测试（能提取题目与频次）**

```TypeScript

it('parses knowledge markdown into question rows', async () =>
  const rows = await parseKnowledge('tests/fixtures/knowledge_sample.md');
  expect(rows.length).toBeGreaterThan(0);
  expect(rows[0]).toHaveProperty('question');
  expect(rows[0]).toHaveProperty('memberCount');
});

```

**Step 2: 运行测试验证失败**

Run: `npm run test -- tests/data/parse_knowledge.test.ts`
Expected: FAIL with `Cannot find module` or parser not implemented.

**Step 3: 写最小实现（解析器）**

- 按 `## 分类`、`### 编号`、`出现次数`、`出现公司`、`常见变体` 解析。
- 输出统一结构：`id/title/category/memberCount/companies/variants/source`。

**Step 4: 运行测试验证通过**

Run: `npm run test -- tests/data/parse_knowledge.test.ts`
Expected: PASS.

**Step 5: Commit**

```Bash

git add scripts/lib/types.ts scripts/lib/parse_knowledge.ts scripts/lib/parse_company.ts scripts/build-data.ts tests/data/parse_knowledge.test.ts tests/fixtures/knowledge_sample.md tests/fixtures/company_sample.md
git commit -m "feat: add markdown parsers for interview data"

```

---

**Task 4: AI 范围过滤与 JSON 产物生成**

…（答案因过长被截断）

> ⚠️ 答案较长（8283 字），此处截断，完整原文见 AgentGuide/apps/InterviewGuide/plans/2026-02-26-interviewguide-v1-implementation-plan.md