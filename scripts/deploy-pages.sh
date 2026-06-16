#!/usr/bin/env bash
# 手动部署到 GitHub Pages (无需 Actions workflow 权限)
set -euo pipefail
cd "$(dirname "$0")/.."

echo "📦 构建静态站点..."
cp public/manifest.webmanifest public/manifest.webmanifest.bak
sed -i '' 's|"start_url": "/"|"start_url": "/wordremember/"|' public/manifest.webmanifest
sed -i '' 's|"scope": "/"|"scope": "/wordremember/"|' public/manifest.webmanifest
GITHUB_PAGES=true npm run build
mv public/manifest.webmanifest.bak public/manifest.webmanifest

echo "🚀 推送到 gh-pages 分支..."
cd out
git init -q
git checkout -B gh-pages
git add -A
git commit -m "deploy: $(date '+%Y-%m-%d %H:%M')" || true
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/huojb/wordremember.git
git push -f origin gh-pages

echo "✅ 部署完成: https://huojb.github.io/wordremember/"