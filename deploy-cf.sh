#!/usr/bin/env bash
# Cloudflare Pages 部署脚本
# 用法：CLOUDFLARE_API_TOKEN=xxx ./deploy-cf.sh
set -euo pipefail

PROJECT="${CF_PROJECT:-llm-interview}"
BRANCH="${CF_BRANCH:-master}"

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "错误：请设置 CLOUDFLARE_API_TOKEN"
  echo "  CLOUDFLARE_API_TOKEN=xxx ./deploy-cf.sh"
  exit 1
fi

echo "==> 构建站点"
pip install -q -r requirements.txt
mkdocs build

echo "==> 上传到 Cloudflare Pages（项目：$PROJECT）"
npx wrangler pages deploy site \
  --project-name "$PROJECT" \
  --branch "$BRANCH" \
  --commit-dirty=true

echo "==> 完成"
