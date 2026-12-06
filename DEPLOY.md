# 部署说明

站点用 **MkDocs Material** 构建，静态产物在 `site/`。支持两条部署路径。

---

## 一、GitHub Pages（已配置，自动部署）

**地址**：https://hfhfn.github.io/llm-interview/

- 工作流：`.github/workflows/deploy.yml`
- 触发：push 到 `master` 或手动 `workflow_dispatch`
- 构建：`mkdocs build`（`SITE_URL` 由工作流注入）
- 产物：`site/` → GitHub Pages

**手动触发**
```bash
gh workflow run deploy.yml
```

---

## 二、Cloudflare Pages（推荐，绑定自定义域名）

### 方式 A：Git 集成（推荐）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 授权 GitHub，选择仓库 `hfhfn/llm-interview`
3. 构建设置：

   | 项 | 值 |
   |---|---|
   | Production branch | `master` |
   | Framework preset | `None` |
   | Build command | `pip install -r requirements.txt && mkdocs build` |
   | Build output directory | `site` |
   | Root directory | `/` |

4. 环境变量（可选）：

   | 变量 | 值 |
   |---|---|
   | `PYTHON_VERSION` | `3.11` |
   | `SITE_URL` | `https://你的域名/` |

5. 点 **Save and Deploy**，首次构建约 2–3 分钟

> 注意：仓库约 132MB，Cloudflare 构建时克隆会比较慢，首次可能 3–5 分钟。

### 方式 B：wrangler 直接上传（跳过构建）

```bash
pip install -r requirements.txt
mkdocs build
npx wrangler pages deploy site --project-name llm-interview
```

需要先在浏览器完成 `wrangler login`，或用 `CLOUDFLARE_API_TOKEN` 环境变量。

### 绑定自定义域名

Cloudflare Pages 项目 → **Custom domains** → **Set up a custom domain** → 输入你的域名 → 按提示添加 CNAME 记录（Cloudflare 托管的域名会自动配置）。

---

## 三、本地预览

```bash
pip install -r requirements.txt
mkdocs serve          # http://127.0.0.1:8000
mkdocs build          # 产物在 site/
```

---

## 四、内容维护

| 想做什么 | 改哪里 |
|---|---|
| 加一篇新文档 | 放进 `docs/` 对应目录，按需更新 `mkdocs.yml` 的 `nav` |
| 改首页 | `docs/index.md` |
| 改配色/排版 | `docs/assets/extra.css` |
| 改进度勾选逻辑 | `docs/assets/progress.js` |
| 加目录索引页 | 在含大量 md 的目录跑索引生成脚本，或手写 `_index.md` |

**大文件**：单个文件需 < 25MB（Cloudflare 限制）。超过的放 `_大文件归档/`，该目录已在 `.gitignore` 中排除。

---

## 五、构建参数说明

| 参数 | 作用 |
|---|---|
| `docs_dir: docs` | 内容目录 |
| `site_dir: site` | 产物目录 |
| `site_url: !ENV [SITE_URL, ...]` | 站点根地址，用于 sitemap 与绝对链接 |
| `hooks/search_trim.py` | 构建后截断搜索索引文本，把 56MB 压到 16MB |
| `exclude_docs` | 排除归档目录与临时文件 |
