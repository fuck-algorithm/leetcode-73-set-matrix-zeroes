# Publish leetcode-73-set-matrix-zeroes to GitHub Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: `superpowers:subagent-driven-development`
> Steps use checkbox (`- [ ]`) syntax.

**Goal:** 把 `fuck-algorithm/leetcode-73-set-matrix-zeroes` 仓库设为 public，启用 GitHub Pages（source = GitHub Actions），通过现有 `deploy.yml` workflow 部署上线，最后把仓库的 website 字段设置为 Pages URL `https://fuck-algorithm.github.io/leetcode-73-set-matrix-zeroes/`。

**Architecture:** 本仓库是 Vite + React 应用，`vite.config.ts` 已将 `base` 设为 `/leetcode-73-set-matrix-zeroes/`，`.github/workflows/deploy.yml` 已配置完整的构建→上传 artifact→部署 Pages 流水线。数据流：push 到 main → workflow `build` job 执行 `npm ci && npm run build` 产出 `dist/` → `upload-pages-artifact` 打包 → `deploy` job 用 `deploy-pages` 部署到 Pages site。前置条件：仓库须为 public（免费账户 Pages 要求）、Pages site 须先通过 API 创建（source 设为 `workflow`）。本计划不改动任何代码，仅通过 `gh` CLI 调整仓库配置并触发部署。

**Tech Stack:** GitHub CLI (`gh`) 2.94.0，GitHub REST API（`repos`、`pages`、`actions` 端点），GitHub Pages，GitHub Actions（`actions/deploy-pages@v4` 等）。

**Risks:**
- 改可见性为 public 是对外不可逆动作 → 缓解：用户已明确要求，Task 2 单列并在执行前确认 token 有 admin 权限（Task 1 已验证 `admin: true`）
- owner 是组织 `fuck-algorithm`，组织级 Pages 策略可能阻止创建 site → 缓解：Task 3 若 API 返回组织限制错误，则报错并提供组织管理员需到 `Settings → Pages` 调整的指引
- 仓库改为 public 后历史 commit 可能暴露敏感信息 → 缓解：本仓库为算法可视化教学项目，无密钥/无 `.env`，已确认安全
- workflow 触发后首次部署可能因 Pages site 未就绪而失败 → 缓解：Task 3 先创建 Pages site（source=workflow），Task 4 再触发部署并轮询 workflow 状态，失败则重试一次

---

### Task 1: 验证 gh token 对仓库的 admin 权限

**Depends on:** None
**Files:**
- 无文件改动（纯验证步骤）

- [ ] **Step 1: 查询 token 对该仓库的权限 — 确认具备 admin 才能改可见性与创建 Pages**

```bash
gh api repos/fuck-algorithm/leetcode-73-set-matrix-zeroes --jq '.permissions'
```

Expected:
  - Output contains: `"admin":true`
  - Exit code: 0

- [ ] **Step 2: 验证 Actions 已启用 — 确认 workflow 能正常运行**

```bash
gh api repos/fuck-algorithm/leetcode-73-set-matrix-zeroes/actions/permissions --jq '.enabled'
```

Expected:
  - Output: `true`
  - Exit code: 0

---

### Task 2: 将仓库可见性设为 public

**Depends on:** Task 1
**Files:**
- 无文件改动（仅修改 GitHub 仓库元数据）

- [ ] **Step 1: 把仓库从 PRIVATE 改为 PUBLIC — 满足免费账户 Pages 的 public 要求**

```bash
gh repo edit fuck-algorithm/leetcode-73-set-matrix-zeroes --visibility public --accept-visibility-change-consequences
```

Expected:
  - Exit code: 0
  - Output contains: `has changed visibility` 或无错误输出

- [ ] **Step 2: 验证可见性已切换为 public**

```bash
gh repo view fuck-algorithm/leetcode-73-set-matrix-zeroes --json visibility,isPrivate --jq '{visibility, isPrivate}'
```

Expected:
  - Output contains: `"visibility":"PUBLIC"` and `"isPrivate":false`
  - Exit code: 0

---

### Task 3: 启用 GitHub Pages site（source 设为 GitHub Actions）

**Depends on:** Task 2
**Files:**
- 无文件改动（在 GitHub 端创建 Pages site 资源）

- [ ] **Step 1: 创建 Pages site 并指定 build source 为 workflow — 让 deploy.yml 接管部署**

```bash
gh api --method POST repos/fuck-algorithm/leetcode-73-set-matrix-zeroes/pages \
  -f build_type=workflow
```

Expected:
  - Exit code: 0
  - Output contains: `"build_type":"workflow"` and `"status":"built"`（或 `queued`）

- [ ] **Step 2: 验证 Pages site 已创建且 source 为 workflow**

```bash
gh api repos/fuck-algorithm/leetcode-73-set-matrix-zeroes/pages --jq '{build_type, status, public}'
```

Expected:
  - Exit code: 0
  - Output contains: `"build_type":"workflow"`

- [ ] **Step 3: 失败降级 — 若 Step 1 返回组织限制或已存在错误，则改用 PUT 更新**

```bash
gh api --method PUT repos/fuck-algorithm/leetcode-73-set-matrix-zeroes/pages \
  -f build_type=workflow
```

Expected:
  - Exit code: 0（仅在 Step 1 失败时执行）
  - Output contains: `"build_type":"workflow"`

---

### Task 4: 触发部署 workflow 并等待成功

**Depends on:** Task 3
**Files:**
- 无文件改动（触发现有 deploy.yml 并轮询状态）

- [ ] **Step 1: 触发 deploy.yml 的 workflow_dispatch — 手动启动一次部署**

```bash
gh workflow run deploy.yml --repo fuck-algorithm/leetcode-73-set-matrix-zeroes --ref main
```

Expected:
  - Exit code: 0

- [ ] **Step 2: 轮询最近一次 workflow run 状态 — 等待 build+deploy 完成（最多 10 分钟）**

```bash
# 先拿到最新 run id
RUN_ID=$(gh run list --repo fuck-algorithm/leetcode-73-set-matrix-zeroes \
  --workflow deploy.yml --limit 1 --json databaseId --jq '.[0].databaseId')
echo "run id: $RUN_ID"
gh run watch "$RUN_ID" --repo fuck-algorithm/leetcode-73-set-matrix-zeroes --exit-status
```

Expected:
  - Exit code: 0
  - Output contains: `success` 或 `✓` / completed 标记

- [ ] **Step 3: 验证 Pages site 状态为 built — 确认部署已上线**

```bash
gh api repos/fuck-algorithm/leetcode-73-set-matrix-zeroes/pages --jq '{status, url}'
```

Expected:
  - Exit code: 0
  - Output contains: `"status":"built"` and `"url":"https://fuck-algorithm.github.io/leetcode-73-set-matrix-zeroes/"`

- [ ] **Step 4: 验证线上页面可访问 — 确认 HTML 已实际提供**

```bash
curl -sS -o /dev/null -w "%{http_code}" https://fuck-algorithm.github.io/leetcode-73-set-matrix-zeroes/
```

Expected:
  - HTTP status: `200`
  - Exit code: 0

---

### Task 5: 把仓库 website 设置为 Pages URL

**Depends on:** Task 4
**Files:**
- 无文件改动（修改仓库 homepageUrl 元数据）

- [ ] **Step 1: 设置仓库 homepage 为 Pages URL — 让仓库首页指向已部署站点**

```bash
gh repo edit fuck-algorithm/leetcode-73-set-matrix-zeroes \
  --homepage "https://fuck-algorithm.github.io/leetcode-73-set-matrix-zeroes/"
```

Expected:
  - Exit code: 0

- [ ] **Step 2: 验证 homepageUrl 已更新**

```bash
gh repo view fuck-algorithm/leetcode-73-set-matrix-zeroes --json homepageUrl --jq '.homepageUrl'
```

Expected:
  - Output: `https://fuck-algorithm.github.io/leetcode-73-set-matrix-zeroes/`
  - Exit code: 0

- [ ] **Step 3: 最终汇总 — 输出仓库可见性、Pages 状态、homepage 三项确认**

```bash
echo "=== 最终状态 ==="
gh repo view fuck-algorithm/leetcode-73-set-matrix-zeroes --json visibility,homepageUrl --jq '{visibility, homepageUrl}'
gh api repos/fuck-algorithm/leetcode-73-set-matrix-zeroes/pages --jq '{status, url, build_type}'
```

Expected:
  - Output contains: `"visibility":"PUBLIC"`, `"homepageUrl":"https://fuck-algorithm.github.io/leetcode-73-set-matrix-zeroes/"`, `"status":"built"`, `"build_type":"workflow"`
  - Exit code: 0
