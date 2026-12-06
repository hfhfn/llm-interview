# 01-基于ChatGLM-6B完成多任务项目介绍

## 学习目标

- 了解项目背景
- 理解ChatGLM-6B模型架构原理
- 安装项目必备的工具包
- 了解整体项目架构

## 1. 项目简介

LLM（Large Language Model）通常拥有大量的先验知识，使得其在许多自然语言处理任务上都有着不错的性能。但，想要直接利用 LLM 完成一些任务会存在一些答案解析上的困难，如规范化输出格式，严格服从输入信息等。因此，在这个项目中我们对大模型 [ChatGLM-6B](https://github.com/THUDM/ChatGLM-6B) 进行 Finetune，使其能够更好的对齐我们所需要的输出格式。

## 2. ChatGLM-6B模型

### 2.1 模型介绍

ChatGLM-6B 是清华大学提出的一个开源、支持中英双语的对话语言模型，基于 General Language Model (GLM) 架构，具有 62 亿参数。该模型使用了和 ChatGPT 相似的技术，经过约 1T 标识符的中英双语训练(中英文比例为 1:1)，辅以监督微调、反馈自助、人类反馈强化学习等技术的加持，62 亿参数的 ChatGLM-6B 已经能生成相当符合人类偏好的回答（目前中文支持最好）。
![](images/LBdqbHMUbonQ8GxCjmzc2xJxnwg.webp)

> ChatGLM-6B 主体为「词嵌入 → 28 层 GLMBlock（残差 + 自注意力 + FFN）→ 层归一化 → 输出头」。本项目在其上做 P-Tuning / LoRA 参数高效微调。

相比原始Decoder模块，ChatGLM-6B（第一代）模型结构有如下改动点：

- **embedding 层梯度缩减**：为了提升训练稳定性，减小了 embedding 层的梯度。梯度缩减的效果相当于把 embedding 层的梯度缩小了 10 倍，减小了梯度的范数。
- **layer normalization**：ChatGLM-6B 依然采用了LayerNorm，但是使用的Pre-LayerNorm结构 。
- **激活函数**：替换ReLU激活函数采用了 GeGLU 激活函数，即GeLU (with GLU)。
- **位置编码**：去除了绝对位置编码，采用了旋转位置编码 RoPE。

### 2.2 模型配置(6B)

| **配置** | **数据** |
|-|-|
| 参数 | 6.2B |
| 隐藏层维度 | 4096 |
| 层数 | 28 |
| 注意力头数 | 32 |
| 训练数据 | 1T |
| 词表大小 | 130528 |
| 最大长度 | 2048 |

---

### 2.3 硬件要求(官网介绍)

| **量化等级** | **最低GPU显存（推理）** | **最低GPU显存（高效参数微调）** |
|-|-|-|
| FP16(无量化) | 13GB | 14GB |
| INT8 | 10GB | 9GB |
| INT4 | 6GB | 7GB |

---

> 注意：显存的占用除了跟模型参数大小有关系外，还和文本支持最大长度有关

### 2.4 模型特点

- 优点

  - 较低的部署门槛： INT4 精度下，只需6GB显存，使得 ChatGLM-6B 可以部署在消费级显卡上进行推理。
  - 更长的序列长度： 相比 GLM-10B（序列长度1024），ChatGLM2-6B 序列长度达32K，支持更长对话和应用。
  - 人类类意图对齐训练

- 缺点：

  - 模型容量小，相对较弱的模型记忆和语言能力。
  - 较弱的多轮对话能力。

## 3. 环境配置

### 3.1 基础环境配置：

本次环境依赖于AutoDL算力：https://www.autodl.com/home

- 操作系统: ubuntu22.04
- CPUs: 14 core(s)，内存：100G
- GPUs: 1卡， A800， 80GB GPUs
- Python: 3.10
- Pytorh: 2.5.1
- Cuda: 12.4
- 价格：5.98元/小时

> **为什么要关心 GPU 型号与 CUDA**：显存大小决定能不能跑这个模型，CUDA 版本决定 PyTorch 能不能用上显卡。先学会看环境，再训练会少踩很多坑。

**云 GPU 怎么租**（以 AutoDL 为例）：

1. 登录 AutoDL 官网，选择「租用新实例」；
2. 选择算力机型：学习用可选 RTX 4090（24GB），或按需选 A100 / A800 等更大显存的机型；
3. 选择镜像：一般选带 **PyTorch** 的基础镜像（已装好驱动与框架）；
4. 开机后得到一个远程连接方式（SSH 或 JupyterLab），即可按后续步骤接入使用。

> **macOS / 无 NVIDIA 显卡的电脑怎么上课**：Mac 电脑（M 系列芯片或 AMD 显卡）**不支持 CUDA**，无法在本地训练；请直接在 AutoDL / 趋动云等云 GPU 平台上租一台实例完成所有实战，本地只负责写代码与上传。

### 3.2 GPU 型号与 CUDA 环境

**本项目用一张 A800（80GB）**。做深度学习选卡主要看三层定位——消费级（RTX 3060/3090/4090，8~~24GB）适合学习与中小模型；专业级（RTX A 系列）；数据中心（A100/H100/V100，40~~80GB）适合大模型训练与部署，一般按小时租用：
![](images/CVKcb7RnfoaR9Hxf5sKcgVAgnad.webp)
模型能跑在 GPU 上，靠的是一层完整的软件栈：显卡驱动 → CUDA Toolkit → 深度学习框架（PyTorch），上层依赖下层：
![](images/S74bbrJlNokX7mxQzsUcJdgPn5g.webp)
接入服务器后，第一步用 `nvidia-smi` 确认显卡、显存与 CUDA 版本：
![](images/Z36ibaLMwogA58x2Hb3cqxVdnod.webp)
版本匹配原则：显卡驱动支持的 CUDA 版本要 **≥** PyTorch 所需的 CUDA 版本。本项目用的是 CUDA 12.4 + PyTorch 2.5.1。
**在代码里确认 GPU 是否可用**：进入项目虚拟环境，运行下面几行即可确认 PyTorch 真的用上了 GPU：

```python

import torch
print(torch.cuda.is_available())      # 输出 True 表示检测到 GPU
print(torch.cuda.get_device_name(0))  # 输出显卡型号，如 'NVIDIA A800'
print(torch.version.cuda)             # 输出 PyTorch 对应的 CUDA 版本，如 '12.4'

```

> 需在已装好 GPU 版 PyTorch 的虚拟环境中运行（如本项目的 `llm_env`）。输出 `True` 说明环境正常，代码里的 `.to('cuda')` 会生效；输出 `False` 说明没装 GPU 版 PyTorch，或驱动 / 框架版本不匹配，需要重装匹配的 PyTorch。

### 3.3 安装依赖包：

1. 创建一个虚拟环境，您可以把 `llm_env` 修改为任意你想要新建的环境名称：

```python

conda create -n llm_env python=3.12

```

1. 激活新建虚拟环境

```python

conda activate llm_env

```

注意： **如果激活失败，则先运行 conda init，然后退出终端，重新打开一个终端。**

1. 安装相应的依赖包：

```bash

-- 成功切换到llm_env后安装
pip install -r requirements.txt

```

```latex

protobuf>=3.19.5,<3.20.1
transformers==4.33
icetk
cpm_kernels
streamlit==1.18.0
matplotlib
datasets
accelerate>=0.20.3
packaging>=20.0
psutil
pyyaml
peft==0.3.0

```

> requirements.txt文件内容如上所示

### 3.4 预训练模型下载：

- 创建目录

```python

mkdir -p /root/autodl-tmp/llm_tuning/THUDM/chatglm-6b
cd /root/autodl-tmp/llm_tuning/THUDM/chatglm-6b

```

- 安装modelscope

```python

pip install modelscope

```

- 下载chatglm-6b

```python

modelscope download --model ZhipuAI/ChatGLM-6B --local_dir ./

```

- python文件下载

如果configuration_chatglm.py、modeling_chatglm.py、quantization.py、tokenization_chatglm.py文件没有下载成功，则手动下载，然后添加到chatglm-6b的文件夹中。

下载位置：https://modelscope.cn/models/ZhipuAI/ChatGLM-6B/files

## 4. 项目架构

整个项目从「数据准备」到「推理应用」的完整链路如下图所示，各环节职责清晰：
说明：训练数据与验证数据经过「指令模板化 + 分词编码」后送入预训练大模型，通过 LoRA / P-Tuning 参数高效微调，最终服务于信息抽取与文本分类两个下游任务。

项目的核心数据流转（从原始样本到模型可用的 `input_ids` / `labels`）如下：
![](images/Y6TabzAYaoGKtgxQNEdczShanRg.gif)

## 小结总结

本章节主要介绍了项目的背景、项目的适配环境以及项目的整体架构流程，以此来方便我们整个项目的开发。