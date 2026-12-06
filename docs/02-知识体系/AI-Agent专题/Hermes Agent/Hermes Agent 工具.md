# Hermes Agent 工具

工具是扩展智能体能力的函数。它们被组织成逻辑上的**工具集**，可以在每个平台上启用或禁用。

Hermes Agent 附带了一个广泛的内置工具注册表，涵盖网页搜索、浏览器自动化、终端执行、文件编辑、记忆、委托、RL 训练、消息投递、Home Assistant 等。
![图片左侧以黑色字体写着“ollama launch hermes”，右侧是一个黑色轮廓的卡通女孩头像。该图片位于介绍Hermes Agent工具的文档中，位于“可用工具”部分之前，起到引出Hermes Agent工具的过渡作用，与上下文关于Hermes Agent工具的介绍相呼应，营造出一种科技与艺术结合的氛围。](images/JsSRbOvyAoxdEYxHVOBcEwOCnsh.webp)

---

## 可用工具

### 工具分类

<sheet sheet-id="T2GQyc" token="Dunps6qwPhdCmjtcyKgcluRMnNf"></sheet>

---

## 使用工具集

```Python

# 使用特定工具集

hermes chat --toolsets "web,terminal"

# 查看所有可用工具

hermes tools

# 配置每个平台的工具（交互式）

hermes tools

```

常用工具集包括：

- `web` — 网页搜索和提取
- `terminal` — 终端命令执行
- `file` — 文件操作
- `browser` — 浏览器自动化
- `vision` — 图像分析
- `image_gen` — 图像生成
- `skills` — 技能系统
- `tts` — 文本转语音
- `todo` — 任务管理
- `memory` — 记忆系统
- `session_search` — 会话搜索
- `cronjob` — 定时任务
- `code_execution` — 代码执行
- `delegation` — 任务委托
- `clarify` — 澄清问题
- `homeassistant` — Home Assistant 集成
- `rl` — 强化学习训练

<callout emoji="💡">
**平台预设：**工具集还包括平台预设，如 `hermes-cli`、`hermes-telegram` 以及动态 MCP 工具集如 `mcp-<server>`。
</callout>

---

## 终端后端

终端工具可以在不同的环境中执行命令：
<sheet sheet-id="PXgO8F" token="Dunps6qwPhdCmjtcyKgcluRMnNf"></sheet>

### 配置

```YAML

# ~/.hermes/config.yaml

terminal:
  backend: local    # 或: docker, ssh, singularity, modal, daytona
  cwd: "."          # 工作目录
  timeout: 180      # 命令超时时间（秒）

```

### Docker 后端

```Python

terminal:
  backend: docker
  docker_image: python:3.11-slim

```

### SSH 后端

推荐用于安全场景——agent 无法修改自己的代码：

```Python

terminal:
  backend: ssh

```

```Python

# 在 ~/.hermes/.env 中设置凭据

TERMINAL_SSH_HOST=my-server.example.com
TERMINAL_SSH_USER=myuser
TERMINAL_SSH_KEY=~/.ssh/id_rsa

```

### Modal（无服务器云）

```YAML

terminal:
  backend: docker
  container_cpu: 1              # CPU 核心数
  container_memory: 5120        # 内存 MB（默认 5GB）
  container_disk: 51200         # 磁盘 MB（默认 50GB）
  container_persistent: true    # 跨会话持久化

```

### 容器安全

所有容器后端都使用安全加固运行：

- 只读根文件系统（Docker）
- 删除所有 Linux 能力
- 无权限提升
- PID 限制（256 个进程）
- 完整命名空间隔离
- 通过卷实现持久工作区，而非可写根层

---

## 后台进程管理

启动后台进程并管理它们：

```Bash

terminal(command="pytest -v tests/", background=true)

# 返回: {"session_id": "proc_abc123", "pid": 12345}

# 然后使用 process 工具管理：

process(action="list")       # 显示所有运行中的进程
process(action="poll", session_id="proc_abc123")   # 检查状态
process(action="wait", session_id="proc_abc123")   # 阻塞直到完成
process(action="log", session_id="proc_abc123")    # 完整输出
process(action="kill", session_id="proc_abc123")   # 终止
process(action="write", session_id="proc_abc123", data="y")  # 发送输入

```

PTY 模式（`pty=true`）启用交互式 CLI 工具如 Codex 和 Claude Code。

---

## Sudo 支持

如果命令需要 sudo，系统会提示您输入密码（为会话缓存）。或设置 `SUDO_PASSWORD` 在 `~/.hermes/.env` 中。
**警告：**在消息平台上，如果 sudo 失败，输出会包含添加到 `~/.hermes/.env` 的提示。
<callout emoji="💡">
***提示：****使用 `hermes tools` 命令可以交互式配置每个平台启用的工具。**
</callout>