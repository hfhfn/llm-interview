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

## 二、Cloudflare Pages（wrangler 直传）

**站点地址**：https://llm-interview-4sg.pages.dev/
**自定义域名**：https://llm.hfhfn.dpdns.org/

### 已创建的项目

| 项 | 值 |
|---|---|
| 项目名 | `llm-interview` |
| 生产分支 | `master` |
| Account ID | `20265cf496a87fcaafdaa97937089998` |
| 构建方式 | 本地构建 + wrangler 直传（无 Git 集成） |

### 部署命令

```bash
# 需要 Cloudflare API Token（Pages:Edit 权限）
export CLOUDFLARE_API_TOKEN="你的token"
./deploy-cf.sh
```

或手动：

```bash
mkdocs build
npx wrangler pages deploy site --project-name llm-interview --branch master --commit-dirty=true
```

### 自动化部署（推荐，已配置）

`.github/workflows/deploy.yml` 里有 `deploy-cloudflare` job：push 到 `master` 后，
会同时部署 GitHub Pages 和 Cloudflare Pages（各自用不同的 `SITE_URL` 构建）。

需要在 GitHub 仓库配置两个 secret：

| Secret | 值 |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Dashboard → My Profile → API Tokens → Create Custom Token<br>Permissions: `Account` → `Cloudflare Pages` → `Edit` |
| `CLOUDFLARE_ACCOUNT_ID` | `20265cf496a87fcaafdaa97937089998` |

配置命令：

```bash
gh secret set CLOUDFLARE_API_TOKEN --repo hfhfn/llm-interview
gh secret set CLOUDFLARE_ACCOUNT_ID --repo hfhfn/llm-interview --body 20265cf496a87fcaafdaa97937089998
```

未配置 token 时该 job 自动跳过（日志里会有 notice），不影响 GitHub Pages 部署。

> 注意：`wrangler pages deploy` **不支持 OAuth 登录**，必须用 `CLOUDFLARE_API_TOKEN`。
> 创建 Token：Dashboard → My Profile → API Tokens → Create Custom Token
> Permissions: `Account` → `Cloudflare Pages` → `Edit`

### 大文件处理

原仓库有 7 个 >10MB 的文件，已全部压缩到 20MB 以下并放回 `docs/`：

| 文件 | 原大小 | 压缩后 | 方法 |
|---|---:|---:|---|
| Hello-Agents 教材 | 98MB | 16.8MB | PDF 图片重采样 |
| FDE 模式行业观察（腾讯研究院） | 43MB | 9.6MB | PDF 图片重采样 |
| AI 大模型就业资料（面试题）.xlsx | 32MB | 0.2MB | 移除嵌入 OLE 对象，保留全部 1,214 行 |
| Agentic Design Patterns | 21MB | 4.7MB | PDF 图片重采样 |

原始文件保留在 `_大文件归档/`（已在 .gitignore 中排除，不推送）。

> 压缩仅影响 PDF 内嵌图片分辨率与 Excel 的嵌入附件，**正文文字、表格数据完整保留**。

### 绑定自定义域名

1. Cloudflare Dashboard → Workers & Pages → `llm-interview` → **Custom domains**
2. **Set up a custom domain** → 输入 `llm.hfhfn.dpdns.org`
3. 若 `dpdns.org` 托管在同一账户，CNAME 会自动创建；否则手动添加：
   `llm` → CNAME → `llm-interview-4sg.pages.dev`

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
