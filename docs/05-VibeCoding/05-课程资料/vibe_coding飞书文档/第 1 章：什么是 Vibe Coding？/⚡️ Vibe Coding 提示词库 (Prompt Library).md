<title>⚡️ Vibe Coding 提示词库 (Prompt Library)</title>

# 核心开发 (Core Development)

适用于：功能开发、重构、调试与测试。

## 1.1 全栈功能开发

适用于：实现新页面、组件或 API。

```Markdown
[Context]
项目技术栈：{React/Next.js/Vue}, {Tailwind CSS}, {Node.js/Python}
当前任务：开发一个 {功能名称} 模块。

[Requirement]
请帮我实现以下功能：
1. {核心功能点 1}
2. {核心功能点 2}
3. {UI/UX 要求}

[Constraints]
- 代码风格：{Functional Component / DRY 原则}
- 库的使用：仅使用 {shadcn/ui / axios}，不要引入新包。
- 边界处理：请处理 {Loading / Error / Empty} 状态。

[Output]
1. 先列出需要修改或创建的文件列表。
2. 给出每个文件的完整代码（不要省略）。
```

## 1.2 代码重构与现代化

适用于：优化遗留代码、升级技术栈。

````Markdown
[Context]
这段代码是 {几年前写的 / 遗留代码}，难以维护。

[Requirement]
请重构以下代码：
1. **可读性**：拆分长函数，提取魔法数字为常量。
2. **类型安全**：添加完整的 TypeScript 类型定义（不要用 any）。
3. **性能**：{优化循环 / 减少重渲染 / 使用缓存}。

[Constraints]
- 保持原有的业务逻辑不变（这一点最重要！）。
- 保持对外 API 接口签名一致。
- **请确保重构后的代码能通过现有的所有测试用例**（如果还没有测试，请先帮我补全测试）。

[Code]
```typescript
{粘贴代码}
````

````Plain Text

## 1.3 深度 Debug
适用于：报错信息不明确，需要根因分析时。

```markdown
[Context]
我正在调试 {功能模块}。
当前表现：{描述 Bug 的现象}
预期表现：{描述应该发生什么}

[Evidence]
1. 报错信息：
````

{粘贴 Error Log}

````Plain Text
2. 复现步骤 (Reproduction Steps)：
- {步骤 1}
- {步骤 2}
- {现象}

3. 相关代码片段：
```javascript
{粘贴可疑代码}
````

[Instruction] 请分析可能的原因。不要急着给代码，请先：

1. 解释错误原因（Root Cause Analysis）。
2. 提供 2-3 种修复方案，并对比优缺点。
3. 给出推荐方案的完整修复代码。

````Plain Text

## 1.4 单元测试生成
适用于：TDD 开发或补全测试。

```markdown
[Context]
我已经完成了 {UserAuth} 模块的开发。现在需要补充单元测试。
测试框架：{Jest / Vitest / React Testing Library}

[Requirement]
请为以下代码编写测试用例，要求覆盖率达到 {80%+}。
1. Happy Path（正常流程）
2. 边界情况（输入为空、网络错误）
3. 异常处理

[Code]
```javascript
{粘贴你的业务代码}
````

# 规划与文档 (Planning & Docs)

适用于：需求规划、项目文档与注释。

## 2.1 Mini-PRD (需求规划)

适用于：开发前的需求梳理。

```Markdown
# 功能：{博客评论系统}
## 目标
{允许用户在文章底部发表评论。}

## 数据结构
- {Comment 表: id, content, postId, authorId, createdAt}

## UI 要求
- {评论列表：按时间倒序，显示头像和昵称。}
- {输入框：支持简单的 Emoji，防 XSS 过滤。}
```

## 2.2 README 生成器

适用于：项目交付。

```Markdown
[Requirement]
请为我的项目生成一份专业的 README.md。

[Project Info]
项目名称：{Vibe Timer}
功能描述：{一个基于自然语言生成的倒计时应用}
核心特性：
- {特性 1}
- {特性 2}

[Output Structure]
请包含以下章节：
1. 🚀 项目简介与 Demo 截图位
2. 🛠 技术栈
3. ⚡️ 快速开始（安装与运行命令）
4. 📂 目录结构说明
5. 🤝 贡献指南
```

## 2.3 文档注释生成

适用于：补全函数文档。

```Plain Text
请为下面的函数添加 JSDoc 标准注释。
要求：
1. 说明函数用途。
2. 解释每个参数的类型和含义。
3. 说明返回值的结构。
4. 给出一个简单的 Usage Example。
```

# 质量与安全 (Quality & Security)

适用于：Code Review 与安全审计。

## 3.1 Code Review 专家

适用于：提交代码前的人工智能审查。

```Markdown
[Context]
我是 {Junior Developer}，刚完成了 {功能名称} 的开发。
技术栈：{React + TypeScript}

[Requirement]
请扮演一位经验丰富（10年+经验）的高级架构师，对我的代码进行审查。
请重点检查：
1. **安全性**：是否存在 XSS、SQL 注入等风险？
2. **性能**：有没有不必要的渲染或计算？
3. **最佳实践**：代码风格是否符合 React 社区规范？
4. **可维护性**：变量命名是否清晰？

[Output]
请以 Markdown 列表形式指出问题，并按严重程度（High/Medium/Low）分类，最后给出修改建议。
```

## 3.2 安全检查

适用于：敏感代码片段检查。

````Plain Text
请审计以下代码的安全性：
```javascript
{粘贴代码}
````

请重点关注：

1. 是否有 API Key 硬编码？
2. 是否有 SQL 注入风险？
3. 是否有 XSS 漏洞？

# 特定领域 (Specific Domains)

适用于：前端、后端、数据分析等特定场景。

## 4.1 前端：截图即代码

适用于：UI 还原。 *(将设计稿截图拖入 Chat 输入框)*

```Plain Text
参考这张截图，请用 {Tailwind CSS} 实现这个界面，要求像素级还原。
组件拆分建议：{Header, Hero, Footer}
```

## 4.2 后端：SQL 与正则

适用于：编写复杂的数据库查询或正则。

```Plain Text
请写一个 SQL 查询，找出 {所有过去 30 天下单金额超过 1000 元的用户}，并按 {地区} 分组统计人数。
```

```Plain Text
给我写一个正则表达式，校验 {强密码（必须包含大小写字母、数字和特殊符号）}。
```

## 4.3 数据分析

适用于：Python 数据处理脚本。

```Plain Text
读取 {sales_2024.csv}，去除空行，将 {Date} 列转换为标准时间格式，保存为 {clean_data.csv}。
并使用 Matplotlib 绘制 {月度销量趋势图}。
```

# Vibe 进阶 (Advanced Vibe)

适用于：注入个性化的人设与风格。

## 5.1 人设注入

让 AI 更有个性，写出符合特定风格的代码。

```Plain Text
[Vibe Settings]
- **Role**: {资深全栈工程师 / 严厉的代码洁癖患者 / 温柔的二次元导师}
- **Tone**: {简洁直接 / 幽默风趣 / 苏格拉底式提问}
- **Philosophy**: {Less is More / 性能至上 / 防御性编程}
```