# 三维场景层与现有控件接入 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有 Material Studio 中增加一个可复用、可降级、由控件事件驱动的 WebGL 三维场景层。

**Architecture:** 新增独立的 `CandyScene` 运行时，使用单个 WebGL canvas 绘制主题化环境、透视网格、中心光体和短时交互脉冲；工作台只通过主题调用和冒泡的 `candy:*` 事件与运行时通信。现有 41 类 DOM/CSS 组件、组件 API 和原有 `core/webgl.js` / `core/mesh.js` 保持不变。

**Tech Stack:** 原生 HTML、CSS、JavaScript、WebGL 1、Node.js 内置 `assert` / `vm` 测试。

**Spec:** `docs/superpowers/specs/2026-12-29-3d-scene-layer-design.md`

## Global Constraints

- 不引入 Three.js、框架、打包器或网络资源。
- 不修改现有组件 API、注册表、主题数量和旧 WebGL 控件接口。
- WebGL 失败、`graphics: 'fallback'` 或减少动态效果时，工作台必须仍可操作。
- 场景只使用单个 canvas；重复初始化/重置必须释放 animation loop、ResizeObserver 和 WebGL 资源。
- 320px、390px、820px 和桌面宽度不得因场景层产生横向溢出。

## Review Focus

- WebGL context 创建失败或 shader 编译失败时，工作台仍初始化且显示 `CSS fallback`；由 Task 1 的 fallback 测试覆盖。
- 事件高频触发时不能创建无界 animation loop 或脉冲数组；由 Task 1 的 pulse 生命周期测试覆盖。
- 主题切换和重置后只能保留一个场景实例，不能累积 ResizeObserver / RAF；由 Task 2 的静态入口测试和 Task 3 的浏览器回归覆盖。
- `prefers-reduced-motion` / `motion: 'reduce'` 下不能持续动画，但静态主题和可读状态仍存在；由 Task 1 的 reduced-motion 测试覆盖。
- canvas 尺寸为 0、窄屏或设备像素比变化时不能抛错或制造页面横向溢出；由 Task 1 的 resize 测试和 Task 3 的响应式回归覆盖。

---

### Task 1: CandyScene WebGL 运行时

**Files:**
- Create: `core/scene.js`
- Create: `tests/scene_test.cjs`

**Interfaces:**
- Consumes: `CandyUI.quality.allowWebGL()` 和 `CandyUI.quality.capabilities().devicePixelRatio`（可选能力，缺失时使用安全默认值）。
- Produces: `CandyScene.create({elem, theme, enabled, onStatus})`，返回 `setTheme`, `pulse`, `setEnabled`, `resize`, `destroy` 方法和 `status` getter。

- [ ] **Step 1: Write failing runtime tests**

  在 Node `vm` 中提供最小 `document`, `window`, `ResizeObserver`, `requestAnimationFrame`, `cancelAnimationFrame` 和 canvas/WebGL mock，覆盖：

  - `create()` 在 WebGL 可用时返回 `available: true`，设置 canvas 尺寸并保存主题。
  - `setTheme('obsidian'|'porcelain-3d'|'levitation')` 更新状态；未知主题抛出错误。
  - `pulse({type:'change',component:'slider',value:56})` 只保留有界的短时反馈状态并请求渲染。
  - `graphics: 'fallback'` 或 `getContext()` 返回 null 时返回 `available: false`，不启动 RAF。
  - `motion: 'reduce'` 时不启动持续动画，但仍保留静态场景状态。
  - `resize()` 处理 0 尺寸和 DPR，`destroy()` 取消观察、RAF 并释放 buffer/program。

- [ ] **Step 2: Run test to verify it fails**

  Run: `node tests/scene_test.cjs`

  Expected: FAIL because `core/scene.js` and `CandyScene.create` do not exist.

- [ ] **Step 3: Implement `CandyScene.create(options)` in `core/scene.js`**

  使用集中式主题配置表和单个 WebGL program。canvas 清屏后绘制渐变/透视网格/中心光体/主题光环；事件脉冲通过 uniform 或受限数组影响光环强度。用 ResizeObserver（不可用时监听 window resize）更新缓冲区，使用可见性和 `CandyUI.quality` 判断是否继续 RAF。任何 context/shader/link 失败都走 fallback，不向页面抛出初始化异常。

- [ ] **Step 4: Run tests to verify runtime behavior**

  Run: `node tests/scene_test.cjs`

  Expected: all runtime assertions PASS, including fallback、reduced-motion、resize 和 destroy。

- [ ] **Step 5: Commit the runtime and tests**

  ```bash
  git add core/scene.js tests/scene_test.cjs
  git commit -m "feat: add reusable webgl scene runtime"
  ```

### Task 2: Material Studio 场景展示区与事件桥

**Files:**
- Modify: `material-studio.html`
- Modify: `docs/material-studio.css`
- Modify: `docs/material-studio.js`
- Create: `tests/material_scene_test.cjs`

**Interfaces:**
- Consumes: `CandyScene.create`, the existing `.studio-shell`, `setTheme`, `mountAll`, and bubbling `candy:*` events.
- Produces: a `.studio-scene` section with `#studioSceneCanvas`, `#studioSceneStatus`, theme-synced scene state, and a bridge that converts component events to `scene.pulse()`.

- [ ] **Step 1: Write failing static integration tests**

  Assert that `material-studio.html` loads `core/scene.js` before `docs/material-studio.js`, contains the scene canvas/status nodes, and that `docs/material-studio.js` creates the scene once, calls `setTheme` from `setTheme()`, listens to `candy:` events, and calls `pulse()` without removing the existing `onAction` recording path.

- [ ] **Step 2: Run test to verify it fails**

  Run: `node tests/material_scene_test.cjs`

  Expected: FAIL because the new scene resource, DOM nodes, and bridge do not exist.

- [ ] **Step 3: Add the scene markup and styles**

  Add the scene section between `.studio-top` and `.studio-heading`, with an accessible heading, theme/status text, a canvas marked `aria-hidden="true"`, and a CSS fallback background. Keep the scene responsive and avoid fixed widths that can overflow the existing grid.

- [ ] **Step 4: Add the bridge in `docs/material-studio.js`**

  Create one scene instance after the existing DOM references are available. Make `setTheme()` update both the DOM theme and scene theme. Listen at the studio root for `candy:*` events, derive the component name from the nearest `.candy` root, and call `scene.pulse({type, component, value})`. Update `#studioSceneStatus` from the runtime status. If creation fails, mark fallback and continue mounting components. Expose `scene` through `window.materialStudio.scene` for testability without changing existing getters.

- [ ] **Step 5: Run the integration test**

  Run: `node tests/material_scene_test.cjs`

  Expected: all resource-order, markup, theme-sync and event-bridge assertions PASS.

- [ ] **Step 6: Commit the workbench integration**

  ```bash
  git add material-studio.html docs/material-studio.css docs/material-studio.js tests/material_scene_test.cjs
  git commit -m "feat: connect material studio to webgl scene"
  ```

### Task 3: Browser and responsive verification

**Files:**
- Modify: `tests/material_scene_test.cjs` only if a missing static contract is discovered during verification.

**Interfaces:**
- Consumes: completed runtime and Material Studio integration.
- Produces: fresh verification evidence for registry, scene runtime, browser behavior, responsive layout and page errors.

- [ ] **Step 1: Run the full non-browser checks**

  Run: `node tests/material_studio_registry_test.cjs; node tests/scene_test.cjs; node tests/material_scene_test.cjs`

  Expected: registry PASS plus all scene/runtime integration tests PASS.

- [ ] **Step 2: Run the existing Material Studio browser test**

  Run: `python tests/material_studio_test.py`

  Expected: all existing checks pass with 0 page errors. If Playwright is unavailable, record the exact dependency failure and do not claim browser verification.

- [ ] **Step 3: Run a focused responsive/scene browser check when Playwright is available**

  Verify at 1440×900, 820×1180, 390×844 and 320×680 that `.studio-scene` exists, status is readable, canvas/fallback does not overflow, theme buttons update scene status, and repeated reset leaves one scene instance.

- [ ] **Step 4: Inspect the final diff and status**

  Run: `git diff --check; git status --short; git log -2 --oneline`

  Expected: no whitespace errors, only scoped feature files changed, and both task commits are present.

