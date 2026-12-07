# 简历出题器 · AI 桥接服务

## 为什么需要它

出题器的**默认模式完全在浏览器本地运行**，不需要这个服务。

但如果你想让 AI 基于简历细节补充题目，浏览器直接调 `cc-switch`（`127.0.0.1:15721`）会被 CORS 拦截：

```
TypeError: Failed to fetch
```

这个桥接服务在中间转发一次，补上 CORS 头，就能正常调用了。

---

## 启动

```bash
cd interview-bridge
python serve.py
```

看到这个就成功了：

```
AI 桥接服务已启动
  本地地址: http://127.0.0.1:8765
  上游 cc-switch: http://127.0.0.1:15721
  Ctrl+C 停止
```

然后刷新出题器页面，配置区会多出一个 **「✨ AI 补充 3 题」** 按钮。

---

## 参数

```bash
python serve.py --port 8765                    # 改端口
python serve.py --upstream http://127.0.0.1:15721   # 改上游
```

也可以用环境变量：

| 变量 | 默认值 |
|---|---|
| `CCS_UPSTREAM` | `http://127.0.0.1:15721` |
| `CCS_MODEL` | 空（自动从 cc-switch 拉取，优先用 settings.json 里配的） |

---

## 健康检查

```bash
curl http://127.0.0.1:8765/health
```

返回示例：
```json
{
  "ok": true,
  "upstream": "http://127.0.0.1:15721",
  "model": "ccs-claude-trae--deepseek-v4.1-flash-max[1m]",
  "models": [
    {"id": "ccs-claude-trae--deepseek-v4.1-flash-max[1m]", "name": "deepseek-v4.1-flash-max（本地中转-TRAE）"},
    {"id": "ccs-claude-deepseek--deepseek-flash[1m]", "name": "deepseek-flash（DeepSeek）"}
  ]
}
```

---

## 工作方式

```
浏览器 (出题器页面)
    ↓ POST http://127.0.0.1:8765/v1/messages
桥接服务 (serve.py)
    ↓ 转发，补 CORS 头
cc-switch (127.0.0.1:15721)
    ↓
模型 API
```

只暴露两个路由：

| 路由 | 作用 |
|---|---|
| `GET /health` | 健康检查，页面用它决定是否显示 AI 按钮 |
| `POST /v1/messages` | 转发到上游同名接口 |

---

## 安全说明

- 服务只监听 `127.0.0.1`，局域网其他机器访问不到。
- 不做任何鉴权转发，完全依赖 cc-switch 自己的鉴权。
- 简历内容只在**你点击 AI 按钮时**才发送，且只发给本机 cc-switch。
- 不需要 AI 时不用启动这个服务，出题器照常工作。

---

## 不用桥接的替代方案

如果不想跑额外进程，也可以：

1. 用默认的本地规则出题（已覆盖 202 组题库 + 简历项目匹配）
2. 把生成的题复制到任意 AI 工具里，让它补充

---

## 常见问题

**Q：页面看不到 AI 按钮？**
A：桥接服务没启动，或者端口不是 8765。启动后刷新页面。

**Q：点了 AI 按钮报错 "HTTP 500"？**
A：cc-switch 可能没在运行。检查 `127.0.0.1:15721` 是否监听：

```bash
curl http://127.0.0.1:15721/v1/models
```

**Q：用哪个模型？**

A：桥接启动时会调用 cc-switch 的 `/v1/models` 拉取可用模型列表：

1. 优先选 `~/.claude/settings.json` 里 `ANTHROPIC_DEFAULT_SONNET_MODEL` 配的那个
2. 找不到就用列表第一个

页面上的「模型」下拉可以随时切换，不需要重启桥接。

> ⚠️ **聚合模式必须指定模型**：cc-switch 在聚合模式下不传 `model` 会返回空内容。
> 桥接会自动补上默认模型，所以页面上不选也能用。

想固定某个模型，设 `CCS_MODEL` 环境变量后重启桥接：
```bash
CCS_MODEL=ccs-claude-trae--deepseek-v4.1-flash-max[1m] python serve.py
```
