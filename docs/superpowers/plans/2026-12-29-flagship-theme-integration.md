# 旗舰材质主题接入 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 `liquid-glass` 和 `mechanical-glow` 从已注册的控件变体提升为 Material Studio 可切换的完整材质主题。

**Architecture:** 保持全局 `CandyUI.theme` 注册表不变，在 Material Studio 本地主题表中新增两个展示主题。`docs/material-studio.js` 通过统一的 `resolveVariant(name, theme)` 为十个旗舰控件选择同名变体，为其余控件选择合法的 `levitation` 回退；`core/scene.js` 和 `core/themes/visual-packs.css` 分别提供场景数据与页面材质层。

**Tech Stack:** Vanilla JavaScript, WebGL scene runtime, scoped CSS, Node.js CommonJS tests.

**Spec:** `docs/superpowers/specs/2026-12-29-flagship-theme-integration-design.md`

## Global Constraints

- 不新增控件变体，不改变 `CandyUI.<component>.render()` 或 `setVariant()` API。
- 不改变全局 `CandyUI.theme.names`；Material Studio 主题保持本地展示主题。
- `liquid-glass` 和 `mechanical-glow` 只用于十个旗舰控件：button、card、input、select、slider、dial、lever、tabs、modal、toast。
- 其余控件使用合法的 `levitation` 回退，切换主题不得抛出 `Unknown variant`。
- 场景主题 ID 固定为 `liquid-glass` 和 `mechanical-glow`，并继续支持 CSS fallback、动画开关和图形策略。
- 不增加依赖、图片、纹理或构建步骤。

## Review Focus

- 非旗舰控件切换到新主题：必须落到 `levitation`，测试通过 `resolveVariant` 规则和静态映射断言固定。
- 首次挂载与已有实例切换：两条路径都必须使用同一解析函数，测试检查 `mountAll`、`setTheme` 和应用参数的调用路径。
- 新场景主题在 WebGL 不可用时：必须仍能创建并报告主题 ID，复用现有 scene fallback 测试扩展验证。
- 主题按钮状态与页面材质变量：新增两个 `data-style`，测试总数为 8，并检查 `visual-packs.css` 的作用域选择器。
- 全局主题注册表兼容性：测试仍保持 41 个组件、839 个变体和 17 个全局主题，不把 Material Studio 展示主题混入注册表。

---

### Task 1: Lock the flagship theme integration contract with failing tests

**Files:**
- Create: `tests/flagship_theme_integration_test.cjs`
- Modify: `tests/scene_test.cjs`
- Modify: `tests/material_scene_test.cjs`

**Interfaces:**
- Consumes: `core/scene.js`, `docs/material-studio.js`, `material-studio.html`, `core/themes/visual-packs.css`.
- Produces: assertions for two scene IDs, two Material Studio theme definitions, eight theme buttons, 10 flagship mappings, 31 fallback mappings, and unchanged global registry counts.

- [ ] **Step 1: Write the failing integration test**

  In `tests/flagship_theme_integration_test.cjs`, read the four source files and assert:

  - `material-studio.html` contains `data-style="liquid-glass"` and `data-style="mechanical-glow"`, with exactly eight `data-style` buttons.
  - `docs/material-studio.js` defines both local themes with `variant`, `scene`, `flagship`, and `fallbackVariant` data.
  - The script contains the exact 10-name flagship set and a `resolveVariant(name, theme)` path used by `mountAll`, `setTheme`, and parameter application.
  - `core/scene.js` registers both scene theme IDs.
  - `core/themes/visual-packs.css` scopes page and active-nav rules to both new theme IDs.

  Extend `tests/scene_test.cjs` so `setTheme()` also covers `liquid-glass` and `mechanical-glow`. Update `tests/material_scene_test.cjs` from six to eight Material Studio style buttons and include the two new theme definitions in its theme loop.

- [ ] **Step 2: Run the new tests and verify RED**

  Run:

  ```powershell
  node tests/flagship_theme_integration_test.cjs
  node tests/scene_test.cjs
  node tests/material_scene_test.cjs
  ```

  Expected: the new integration test fails because the two theme IDs and buttons do not yet exist; existing tests remain green or fail only on the intentionally updated count/coverage assertions.

- [ ] **Step 3: Commit the test contract**

  ```powershell
  git add -- tests/flagship_theme_integration_test.cjs tests/scene_test.cjs tests/material_scene_test.cjs
  git commit -m "test: define flagship theme integration contract"
  ```

### Task 2: Add the two scene materials

**Files:**
- Modify: `core/scene.js`
- Test: `tests/scene_test.cjs`

**Interfaces:**
- Consumes: existing `THEMES` map and `CandyScene.setTheme()` contract.
- Produces: `CandyScene.themes` entries and runtime support for `liquid-glass` and `mechanical-glow` without changing renderer lifecycle or fallback behavior.

- [ ] **Step 1: Add `liquid-glass` and `mechanical-glow` to `THEMES`**

  Add data-only entries with three colors, speed, grid, and glow values. Use pale blue/white tones for `liquid-glass` and dark graphite/cyan tones for `mechanical-glow`. Keep the existing `THEMES[next]` validation and shader parameter flow unchanged.

- [ ] **Step 2: Run scene tests**

  Run `node tests/scene_test.cjs` and verify all scene runtime assertions pass, including the two new IDs and unknown-theme rejection.

- [ ] **Step 3: Commit scene materials**

  ```powershell
  git add -- core/scene.js tests/scene_test.cjs
  git commit -m "feat: add flagship scene materials"
  ```

### Task 3: Add local Material Studio theme definitions and safe variant resolution

**Files:**
- Modify: `docs/material-studio.js`
- Test: `tests/flagship_theme_integration_test.cjs`

**Interfaces:**
- Consumes: the two scene IDs from Task 2 and existing component `CandyUI[name].variants()` functions.
- Produces: local themes `liquid-glass` and `mechanical-glow`; `resolveVariant(name, theme)` returning a legal variant ID for every registered component; all mounting, theme switching, and applied parameter options using the resolver.

- [ ] **Step 1: Define the flagship component set and theme data**

  Add the exact 10-name set. Define:

  - `liquid-glass`: title `液态玻璃`, the approved Chinese subtitle, `variant:'liquid-glass'`, `flagship:true`, `fallbackVariant:'levitation'`, `scene:'liquid-glass'`, and a clear blue-white accent.
  - `mechanical-glow`: title `发光机械`, the approved Chinese subtitle, `variant:'mechanical-glow'`, `flagship:true`, `fallbackVariant:'levitation'`, `scene:'mechanical-glow'`, and a cyan accent.

- [ ] **Step 2: Implement `resolveVariant(name, theme)`**

  Return `theme.variant` only when `theme.flagship` is true and `name` is in the flagship set; otherwise use `theme.fallbackVariant || theme.variant`. Before returning, verify the candidate with `CandyUI[name].variants()` and fall back to the component's first registered variant if needed.

- [ ] **Step 3: Route all three lifecycle paths through the resolver**

  Use `resolveVariant(name, themes[current])` in `mountAll()`, in `setTheme()` while iterating `[name, instance]`, and in the parameter editor's applied `CandyUI[name].render()` call. Initialize the editor preview with the resolved current variant instead of the raw theme ID.

- [ ] **Step 4: Run integration and syntax checks**

  Run `node tests/flagship_theme_integration_test.cjs`, `node tests/material_scene_test.cjs`, and `node --check docs/material-studio.js`. The source contract should still fail only for missing buttons and page CSS until Task 4.

- [ ] **Step 5: Commit the Material Studio bridge**

  ```powershell
  git add -- docs/material-studio.js tests/flagship_theme_integration_test.cjs
  git commit -m "feat: map flagship themes to studio controls"
  ```

### Task 4: Add theme buttons and page-level flagship material rules

**Files:**
- Modify: `material-studio.html`
- Modify: `core/themes/visual-packs.css`
- Test: `tests/flagship_theme_integration_test.cjs`

**Interfaces:**
- Consumes: local theme IDs and scene status sync from Task 3.
- Produces: two accessible theme buttons, page-level backgrounds/tokens, active navigation state, and reduced-motion-safe scope rules for both new themes.

- [ ] **Step 1: Add the two theme buttons**

  Add `data-style="liquid-glass"` and `data-style="mechanical-glow"` to the existing Material Studio theme navigation with `aria-pressed="false"`. Keep the existing six buttons and order intact.

- [ ] **Step 2: Add `visual-packs.css` rules**

  Add `.studio-shell[data-candy-theme="liquid-glass"]` and `.studio-shell[data-candy-theme="mechanical-glow"]` background/token blocks, active `.studio-nav [data-style=...]` rules, and scoped control token rules for the corresponding `data-variant` roots. Include reduced-motion rules matching the existing visual pack convention.

- [ ] **Step 3: Run the integration tests**

  Run:

  ```powershell
  node tests/flagship_theme_integration_test.cjs
  node tests/material_scene_test.cjs
  node tests/material_studio_registry_test.cjs
  git diff --check
  ```

  Expected: both new theme IDs, eight buttons, 10 flagship mappings, 31 fallback mappings, scene registration, CSS scope, and unchanged 41/839/17 global registry assertions pass.

- [ ] **Step 4: Commit page integration**

  ```powershell
  git add -- material-studio.html core/themes/visual-packs.css tests/flagship_theme_integration_test.cjs
  git commit -m "style: expose flagship themes in material studio"
  ```

### Task 5: Full verification and handoff

**Files:**
- Verify: `core/scene.js`
- Verify: `docs/material-studio.js`
- Verify: `material-studio.html`
- Verify: `core/themes/visual-packs.css`
- Verify: `tests/*.cjs`

**Interfaces:**
- Consumes: all completed tasks.
- Produces: verified global flagship theme switching with unchanged component APIs and registry counts.

- [ ] **Step 1: Run the complete suite**

  ```powershell
  node tests/scene_test.cjs
  node tests/material_scene_test.cjs
  node tests/material_studio_registry_test.cjs
  node tests/flagship_variants_test.cjs
  node tests/flagship_theme_integration_test.cjs
  node --check core/scene.js
  node --check docs/material-studio.js
  git diff --check 0070220..HEAD
  git status --short --branch
  ```

- [ ] **Step 2: Attempt browser smoke validation**

  Run `python tests/material_studio_test.py` if Playwright is available. Record the result honestly; a missing module or blocked local browser URL is a limitation, not a passing browser test.

- [ ] **Step 3: Review the final diff**

  Confirm only Material Studio local themes, scene data, page material rules, and tests changed; no new component IDs, global theme registry entries, dependencies, or API signatures were added.
