# Hermes Agent MCP 集成

![图片展示了Hermes Agent的相关内容。左侧以像素风格呈现“HERMES AGENT”字样，右侧是Hermes Agent的网页界面，显示其为由Nous Research构建的自我改进AI代理，可持久化知识、生成代码等。界面中“Get Started”按钮显眼，下方有“Quickstart”指南，列出安装、设置等步骤。该图片与文档中介绍Hermes Agent及其配置MCP服务器的内容相关，直观呈现了Hermes Agent的品牌标识及功能介绍。](images/OaGBb0J70oeBXhxncaEc1XI1npb.webp)

## 配置 MCP 服务器

### 基本配置

在 `~/.hermes/config.yaml` 中添加 MCP 服务器：

```Python

mcp_servers:
  github:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-github"]
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: "ghp_xxx"

```

### 常用 MCP 服务器

<sheet sheet-id="msaxL3" token="B7ClsFA67hfrAetaQ1ac0hapn2b"></sheet>

### 完整示例

```Bash

mcp_servers:
  github:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-github"]
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: "${GITHUB_TOKEN}"
  filesystem:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-filesystem", "/home/user/projects"]
  postgres:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-postgres"]
    env:
      DATABASE_URL: "postgresql://user:pass@localhost/db"

```

---

## 使用 MCP 工具

配置 MCP 服务器后，工具会自动可用：

```Python

# 列出可用工具

hermes
❯ /tools

```

MCP 工具会以 `mcp-<server>-<tool>` 格式显示。

### GitHub 示例

```Python

❯ 创建一个新的 GitHub issue

```

Hermes 会使用 MCP GitHub 服务器来：

- 创建 issue
- 添加标签
- 分配给适当的开发者

---

## 过滤 MCP 工具

可以使用 `allowed_tools` 或 `blocked_tools` 来过滤工具：

```YAML

mcp_servers:
  github:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-github"]
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: "ghp_xxx"
    allowed_tools:
      - github_list_issues
      - github_create_issue
      - github_get_issue
    blocked_tools:
      - github_delete_repository

```

**安全建议：**始终限制允许的工具，特别是对于具有敏感操作的服务器如 GitHub（删除操作）或文件系统（删除操作）。

---

## MCP 工具集

MCP 工具作为工具集自动添加到 Hermes：

```Python

# MCP 工具集自动命名为 mcp-&lt;server&gt;

hermes chat --toolsets "mcp-github,mcp-filesystem"

```

---

## 自定义 MCP 服务器

您可以创建自己的 MCP 服务器来扩展 Hermes：

1. 实现 MCP 协议
2. 在 config.yaml 中配置
3. 工具自动可用

有关创建 MCP 服务器的详细信息，请参阅 MCP 规范。

---

## 故障排除

<sheet sheet-id="hMJFAS" token="B7ClsFA67hfrAetaQ1ac0hapn2b"></sheet>
<callout emoji="💡">
***提示：****使用 `hermes doctor` 可以诊断 MCP 配置问题。**
</callout>