<title>04-Agent核心原理-其他高频与杂项-9</title>

# Agent核心原理 · 题库（其他高频与杂项）

> 本文件 **2 题**｜多来源命中 0 题｜有成型答案 2 题。
> 题目由 9 个仓库自动抽取后按语义合并；答案取最完整的一份原文并标注出处，其他仓库的不同答法列为「补充视角」。
> 全库题目导航见 题库总览，按主题整理的知识点见各主题目录下的 `知识点/`。

## 1. 为什么同时支持两个 STT 方案

> 被问 **1** 次｜来源：zero2Agent｜答案 14240 字

- Whisper API：精度最高、开发最快，但需要联网 + 费用
- FunASR：完全离线、免费，但需要本地 Python 环境 + 精度略低

用户可以在配置中选择，Permission 层也会在调用 Whisper API 前确认（因为要上传音频到外部服务）。

##### 模块结构

```Plaintext

src/tools/
├── transcribe.ts          # STT 转写 Tool
├── detect-speakers.ts     # 说话人分离 Tool
└── analyze-speech.ts      # 语音特征分析 Tool（前面已实现）
src/audio/
├── preprocessor.ts        # 音频预处理（ffmpeg）
├── whisper.ts             # Whisper API 适配器
├── funasr.ts              # FunASR 本地适配器
├── speaker-detect.ts      # 说话人分离逻辑
├── types.ts               # 音频相关类型
└── utils.ts               # 工具函数

```

##### 类型定义

```TypeScript

// audio/types.ts
export interface TranscriptSegment
  start: number;           // 开始时间（毫秒）
  end: number;             // 结束时间（毫秒）
  text: string;            // 转写文本
  confidence?: number;     // 置信度 0-1
  speaker?: string;        // 说话人标签
}
export interface TranscriptResult
  fullText: string;                    // 完整转写文本
  segments: TranscriptSegment[];       // 带时间戳的逐句转写
  language: string;                    // 检测到的语言
  duration: number;                    // 总时长（毫秒）
}
export interface AudioMetadata
  path: string;
  format: string;          // wav, mp3, m4a, ...
  sampleRate: number;
  channels: number;
  duration: number;        // 秒
  fileSize: number;        // bytes
}
export interface SpeakerSegment
  speaker: 'interviewer' | 'candidate' | 'unknown';
  start: number;
  end: number;
  text: string;
}
export type STTProvider = 'whisper' | 'funasr';

```

##### 音频预处理

面试录音格式五花八门（手机录的 m4a、电脑录的 wav、在线会议导出的 mp4）。统一转换为 Whisper 能处理的格式。

```TypeScript

// audio/preprocessor.ts
import { execSync } from 'child_process';
import { statSync } from 'fs';
import { AudioMetadata } from './types';
export class AudioPreprocessor
  /
   * 探测音频元信息
   */
  probe(filePath: string): AudioMetadata

```

…（代码块因答案过长被截断）

> ⚠️ 答案较长（14240 字），此处截断，完整原文见 zero2Agent/final-project/10-stt-speech/index.md

## 2. 为什么不用 WebSocket

> 被问 **1** 次｜来源：zero2Agent｜答案 13248 字

诊断是单向流——服务端持续输出诊断进度和结果，客户端只在开始时发一次请求。SSE 恰好满足，且 Next.js API Routes 原生支持。

##### 页面结构

```Plaintext

/                          首页（上传入口 + 功能介绍）
/diagnose                  诊断主页面（上传 → 实时诊断 → 报告）
/diagnose/[sessionId]      历史诊断报告查看
/mock                      模拟面试页面
/history                   诊断历史列表
/settings                  配置页面（模型、STT、偏好）

```

##### 核心交互流程

**Flow 1：文字稿诊断**

```Plaintext

flowchart TB
    subgraph "Step 1: 上传"
        A1[粘贴文字稿] --> A2[或上传 .txt/.md 文件
        A2 --> A3[预览 + 自动检测格式
    end
    subgraph "Step 2: 实时诊断"
        B1[逐题流式输出诊断进度] --> B2[每题完成后即时展示分数
        B2 --> B3[进度条 + 当前题目高亮
    end
    subgraph "Step 3: 报告"
        C1[总览: 总分 + 雷达图] --> C2[分题详情: 折叠面板
        C2 --> C3[改进建议: 分层展示
        C3 --> C4[导出 / 分享
    end
    A3 --> B1 --> C1

```

**Flow 2：录音诊断**

```Plaintext

flowchart TB
    subgraph "Step 1: 录音"
        R1[上传音频文件
        R2[或浏览器直接录音
        R1 & R2 --> R3[音频波形预览
    end
    subgraph "Step 2: 处理"
        P1[STT 转写中...] --> P2[转写结果预览 + 人工校对
        P2 --> P3[说话人标注确认
    end
    subgraph "Step 3: 诊断"
        D1[内容 + 表达 + 语音三维并行] --> D2[语音热力图: 填充词/停顿标注在时间轴上
    end
    R3 --> P1 --> D1

```

**Flow 3：模拟面试**

```Plaintext

flowchart TB
    subgraph "配置"
        M1[选择维度 + 题数
    end
    subgraph "面试中"
        M2[Agent 提问] --> M3[用户文字输入 或 语音回答
        M3 --> M4[即时反馈: 得分 + 一句话点评
        M4 --> M5{还有题?}
        M5 -->|是| M2
        M5 -->|否| M6[总结报告
    end
    M1 --> M2

```

##### 页面设计

**首页 `/`**

![图片展示的是文档中诊断主页面的页面设计示意图。页面分为三个阶段，渐进式展开。阶段1为输入，显示“请输入问题”及“输入问题”按钮；阶段2为实时诊断（SSE流式更新），有“实时诊断”按钮，下方有“实时诊断中”提示及“实时诊断结果”区域，其中“实时诊断结果”区域有“实时诊断结果”按钮；阶段3为报告，显示“生成报告”按钮。该图与文档中介绍Agent核心原理中诊断主页面内容相关，直观呈现页面设计。](images/KdKnbEYNgo108QxCWrpcT8Vundg.webp)
**诊断主页面 `/diagnose`**

分为三个阶段，渐进式展开：

**阶段 1：输入**

![该图片展示了一段提示内容，位于对应文档中介绍Agent核心原理相关页面设计、功能流程的段落处，图中以一个灰色感叹号图标搭配文字提示，内容为“无法导入该图片，请从原文档中保存原图后重新上传”。](images/D9W4bLMwzojzECxtyfTcDtilnJe.webp)
**阶段 2：实时诊断（SSE 流式更新）**

![图片展示的是录音诊断页面实时诊断阶段的界面。界面上方有“实时诊断”标题，下方是“实时诊断”板块，显示“实时诊断中”及“实时诊断结果”两部分。实时诊断结果部分有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“实时诊断结果”板块有“实时诊断结果”标题，下方有“实时诊断结果”板块，显示“实时诊断结果”及“实时诊断结果”两部分，其中“](images/GZNdbY8lKory8Qx9KrNcKS0BnWe.webp)
**阶段 3：报告**

![该图片处于Agent核心原理题库文档的页面设计相关内容区域，对应诊断主页面的介绍位置，图中无法显示有效内容，仅提示“无法导入该图片，请从原文档中保存原图后重新上传”，结合上下文可知此处本应展示诊断主页面的相关设计内容，不过因图片导入失败，无法获取对应的设计信息。](images/QujabGuQsodJgmx7WcGcrBX7nZc.webp)
**录音诊断 `/diagnose?mode=audio`**

独特组件：
![该图片对应的内容为一段提示文字，显示在浅灰色背景上，包含一个浅灰色的感叹号图标，文字内容为“无法导入该图片，请从原文档中保存原图后重新上传”，此内容是针对文档中所需图片的提示，表明对应位置无法正常加载所需图片，需从原文档中获取原图并重新上传。](images/FOQhbvsQKop01ox1GLZcpq9Tn2b.webp)
…（答案因过长被截断）

> ⚠️ 答案较长（13248 字），此处截断，完整原文见 zero2Agent/final-project/12-web-ui/index.md