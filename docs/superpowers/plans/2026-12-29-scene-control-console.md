# 三维场景控制台与运行时恢复 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 将 Material Studio 的三维场景升级为可配置、可观测并能处理 WebGL context 恢复的运行时。

**Architecture:** 保持 `CandyUI.quality` 作为全局策略源，`CandyScene` 负责单 canvas 的渲染生命周期和恢复，Material Studio 只负责原生控制台 UI 与状态桥接。控制台设置通过 `candy:qualitychange` 同步到场景，不直接操作 shader。

**Tech Stack:** 原生 HTML/CSS/JavaScript、WebGL、Node.js VM 测试、静态 DOM/脚本集成测试。

**Spec:** `docs/superpowers/specs/2026-12-29-scene-control-console-design.md`

## Global Constraints

- 不引入 Three.js、打包器、外部资源或持久化层。
- 保持现有 `CandyScene` 方法、CandyUI 组件 API、主题和事件行为兼容。
- `fallback` 策略下不得保留 RAF 或 WebGL 绘制；场景降级不得阻塞控件操作。
- `destroy()` 必须移除 RAF、ResizeObserver、quality、visibility 和 context 监听器。
- 控制台必须使用原生表单控件、可见焦点、标签和 `aria-live` 状态。

## Review Focus

- context 丢失后不能继续使用旧的 WebGL 引用；测试 context lost → restored → draw。
- WebGL 恢复失败必须进入 CSS fallback，而不是抛出未捕获异常。
- `graphics` 从 fallback 切回 auto/webgl 时只能创建一个渲染循环。
- `motion: reduce` 和页面隐藏状态不得恢复持续动画。
- 控制台初始化时必须反映已有 `CandyUI.quality` 偏好，不能显示错误的默认值。

---

### Task 1: Scene runtime quality and context lifecycle

**Files:**
- Modify: `core/scene.js`
- Test: `tests/scene_test.cjs`

**Interfaces:**
- Consumes: `CandyUI.quality.getPreferences()`, `CandyUI.quality.setPreferences()` emitted `candy:qualitychange`, canvas `webglcontextlost` / `webglcontextrestored` events.
- Produces: `scene.setMotion(mode)`, `scene.setGraphics(mode)`, and `scene.status` fields `reason` / `contextLost` while preserving existing methods.

- [ ] **Step 1: Write failing tests** for motion/graphics validation, quality event synchronization, context lost/restored recovery, restore failure fallback, and listener cleanup.
- [ ] **Step 2: Run `node tests/scene_test.cjs` and confirm failure** because the new methods and lifecycle behavior are absent.
- [ ] **Step 3: Implement the minimal runtime changes**: centralize WebGL setup/teardown, add quality/context listeners, stop and restart RAF safely, use `preventDefault()` on context loss, and expose the new methods/status fields.
- [ ] **Step 4: Run `node tests/scene_test.cjs` and the existing `node tests/material_scene_test.cjs`; confirm all pass.**
- [ ] **Step 5: Commit** `feat: harden scene runtime lifecycle`.

### Task 2: Material Studio scene control console

**Files:**
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Test: `tests/material_scene_test.cjs`

**Interfaces:**
- Consumes: Task 1 `scene.setMotion()`, `scene.setGraphics()`, `scene.status` and `CandyUI.quality.getPreferences()`.
- Produces: controls `#studioSceneMotion`, `#studioSceneGraphics`, status nodes `#studioSceneFps` and `#studioSceneReason`, plus `window.materialStudio.sceneControls` for inspection.

- [ ] **Step 1: Write failing static/integration assertions** for the controls, status nodes, initial preference sync, quality bridge, and runtime status rendering.
- [ ] **Step 2: Run `node tests/material_scene_test.cjs` and confirm failure** on missing control markup and bridge calls.
- [ ] **Step 3: Add the control markup and bridge logic**: initialize from quality preferences, call `CandyUI.quality.setPreferences()`, route runtime status to all scene readouts, and keep reset/disable behavior coherent.
- [ ] **Step 4: Run `node tests/material_scene_test.cjs` and the registry test; confirm all pass.**
- [ ] **Step 5: Commit** `feat: add scene runtime controls`.

### Task 3: Control console styling and accessibility states

**Files:**
- Modify: `docs/material-studio.css`
- Test: `tests/material_scene_test.cjs`

**Interfaces:**
- Consumes: Task 2 control class names and IDs.
- Produces: responsive `.studio-scene-controls` layout, pressed/disabled states, readable fallback/recovery status, and reduced-motion-safe transitions.

- [ ] **Step 1: Add failing static assertions** for control class names, responsive styling hooks, and reduced-motion handling.
- [ ] **Step 2: Run `node tests/material_scene_test.cjs` and confirm failure** on missing CSS hooks.
- [ ] **Step 3: Add minimal CSS** matching the existing material language, with narrow-screen stacking and no horizontal overflow.
- [ ] **Step 4: Run all Node tests and `git diff --check`; confirm all pass.**
- [ ] **Step 5: Commit** `style: polish scene control console`.

### Task 4: Whole-branch verification

**Files:**
- Verify: `core/scene.js`, `material-studio.html`, `docs/material-studio.js`, `docs/material-studio.css`, `tests/scene_test.cjs`, `tests/material_scene_test.cjs`

- [ ] **Step 1: Run syntax checks** for changed JavaScript files.
- [ ] **Step 2: Run all `tests/*.cjs` tests and `git diff --check`.**
- [ ] **Step 3: Re-read the spec acceptance criteria and inspect the final diff for API, fallback, accessibility, and responsive regressions.**
- [ ] **Step 4: Record the final verification result before reporting completion.**

