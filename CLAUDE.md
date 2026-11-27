# 项目协作约定

## GitHub Pages 部署

- 每次完成代码变更后，都必须通过 GitHub Pages 重新部署，使线上地址展示最新变更；部署完成后验证线上页面可访问并确认发布结果。
- 部署使用 `.github/workflows/deploy.yml` 中的 GitHub Actions 流程。该工作流当前由推送到 `main` 分支或手动触发部署；在功能分支上的本地修改不代表已发布。
- 只有确认 Pages 部署成功后，才向用户报告线上更新完成；若部署失败，继续排查修复并重新验证，不得将未部署的变更描述为线上已更新。
- 线上入口：<https://fuck-algorithm.github.io/leetcode-73-set-matrix-zeroes/>
