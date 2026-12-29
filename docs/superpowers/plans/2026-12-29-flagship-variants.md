# 旗舰控件高级变体 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add reusable `liquid-glass` and `mechanical-glow` variants to ten flagship CandyUI controls with coherent 3D styling and preserved behavior.

**Architecture:** Register the two new variant IDs in each component's existing `variants` map, keep rendering and controller APIs unchanged, and centralize visual rules in `core/flagship-variants.css`. Load the CSS in both the component Explorer (`index.html`) and Material Studio (`material-studio.html`) after the existing premium layers.

**Tech Stack:** Vanilla JavaScript component registry, static CSS gradients/backdrop filters/transforms, Node.js CommonJS tests.

**Spec:** `docs/superpowers/specs/2026-12-29-flagship-variants-design.md`

## Global Constraints

- Add exactly two new IDs to each of Button, Card, Input, Select, Slider, Dial, Lever, Tabs, Modal, and Toast: `liquid-glass` and `mechanical-glow`.
- Preserve all existing variant IDs, defaults, controller methods, events, and component behavior.
- Keep 41 components; increase the registered variant total from 819 to 839.
- Load `core/flagship-variants.css` in both `index.html` and `material-studio.html` after existing premium/curated style layers.
- Do not add dependencies, images, or textures.
- Reduced-motion, focus-visible, disabled, checked, selected, touch, and responsive behavior must remain usable.

## Review Focus

- A new variant must be accepted by both `CandyUI.<component>.render({ variant })` and `setVariant`; test every component/ID pair through the registry.
- CSS must be loaded in both entry pages; test resource references and ordering in the static variant test.
- Existing counts and old variant IDs must remain stable; keep the 41/839 registry assertions and the existing theme mapping checks.
- Card's new variants must retain pointer tilt and flip behavior; pin the new IDs in the Card tilt source contract.
- Glass/metal states must not become unreadable or animated forever under reduced motion; test scoped selectors, focus rules, and reduced-motion rules for both families.

---

### Task 1: Lock the 20-variant contract with failing tests

**Files:**
- Create: `tests/flagship_variants_test.cjs`
- Modify: `tests/material_studio_registry_test.cjs`

**Interfaces:**
- Consumes: the ten component script files, `index.html`, `material-studio.html`, and the future `core/flagship-variants.css` path.
- Produces: executable assertions for exact variant IDs, registry total 839, CSS loading, component selectors, and reduced-motion coverage.

- [ ] **Step 1: Write the failing flagship registry test**

In `tests/flagship_variants_test.cjs`, define the exact component list:

```js
const flagship = ['button', 'card', 'input', 'select', 'slider', 'dial', 'lever', 'tabs', 'modal', 'toast'];
const variants = ['liquid-glass', 'mechanical-glow'];
```

Read each `components/<name>/<name>.js` file and assert both IDs occur in its `variants` object. Assert `core/flagship-variants.css` exists and contains a selector for `.candy-<name>[data-variant="<variant>"]` for every pair. Assert the stylesheet contains both `@media(prefers-reduced-motion:reduce)` and `[data-candy-motion="reduce"]` rules.

- [ ] **Step 2: Extend the registry count protection**

Update `tests/material_studio_registry_test.cjs` from 819 to 839 and add explicit assertions that all 20 new IDs appear in their corresponding catalog entries while the component count remains 41 and the legacy theme count remains 17.

- [ ] **Step 3: Run the tests and verify the expected RED state**

Run: `node tests/flagship_variants_test.cjs; node tests/material_studio_registry_test.cjs`

Expected: FAIL because the new component IDs and CSS file are not implemented; the old registry assertions otherwise still identify the current 819 baseline.

- [ ] **Step 4: Commit the contract tests**

```bash
git add -- tests/flagship_variants_test.cjs tests/material_studio_registry_test.cjs
git commit -m "test: define flagship variant contract"
```

---

### Task 2: Register the 20 component variants

**Files:**
- Modify: `components/button/button.js`
- Modify: `components/card/card.js`
- Modify: `components/input/input.js`
- Modify: `components/select/select.js`
- Modify: `components/slider/slider.js`
- Modify: `components/dial/dial.js`
- Modify: `components/lever/lever.js`
- Modify: `components/tabs/tabs.js`
- Modify: `components/modal/modal.js`
- Modify: `components/toast/toast.js`
- Modify: `tests/flagship_variants_test.cjs`

**Interfaces:**
- Consumes: the exact IDs from Task 1.
- Produces: `CandyUI.<component>.variants()` containing `liquid-glass` and `mechanical-glow` for all ten components; Card recognizes both IDs as tilt-capable.

- [ ] **Step 1: Add the two labels to each component's `variants` map**

Use labels in the form `液态玻璃 · COMPONENT` and `发光机械 · COMPONENT`. Do not change `create`, `render`, or controller method signatures.

- [ ] **Step 2: Preserve Card's 3D interaction contract**

Extend the Card `isTilt()` variant allow-list so `liquid-glass` and `mechanical-glow` keep the existing pointer-parallax path. Do not change the touch or reduced-motion guard.

- [ ] **Step 3: Run the registry and syntax checks**

Run:

```powershell
node tests/flagship_variants_test.cjs
node tests/material_studio_registry_test.cjs
node --check components/button/button.js
node --check components/card/card.js
node --check components/input/input.js
node --check components/select/select.js
node --check components/slider/slider.js
node --check components/dial/dial.js
node --check components/lever/lever.js
node --check components/tabs/tabs.js
node --check components/modal/modal.js
node --check components/toast/toast.js
```

Expected: the variant source assertions pass, while CSS selector assertions remain RED until Task 3; every syntax check exits 0.

- [ ] **Step 4: Commit the registrations**

```bash
git add -- components/button/button.js components/card/card.js components/input/input.js components/select/select.js components/slider/slider.js components/dial/dial.js components/lever/lever.js components/tabs/tabs.js components/modal/modal.js components/toast/toast.js tests/flagship_variants_test.cjs
git commit -m "feat: register flagship liquid glass and mechanical variants"
```

---

### Task 3: Implement the shared liquid-glass and mechanical-glow styles

**Files:**
- Create: `core/flagship-variants.css`
- Modify: `index.html`
- Modify: `material-studio.html`
- Modify: `tests/flagship_variants_test.cjs`

**Interfaces:**
- Consumes: the 20 registered IDs from Task 2 and the existing DOM class contracts for each flagship component.
- Produces: component-scoped visual rules for both material families, page-level CSS resource loading, and no changes to old variant selectors.

- [ ] **Step 1: Add component-scoped liquid-glass rules**

Style Button, Card, Input, Select, Slider, Dial, Lever, Tabs, Modal, and Toast with translucent gradients, border refraction, backdrop blur where supported, soft inner highlights, hover lift, active feedback, focus rings, and readable text. Preserve Card front/back transforms and component-specific structures such as `.c17-surface`, `.c18-lever-*`, `.cn-item`, `.cf-panel`, and `.cf-toast`.

- [ ] **Step 2: Add component-scoped mechanical-glow rules**

Use dark metallic gradients, clipped/chamfered edges where compatible, inset grooves, cold accent glow, raised shadows, and pressed travel. Keep controls readable and avoid changing layout dimensions that existing responsive rules depend on.

- [ ] **Step 3: Add state, accessibility, responsive, and motion rules**

Cover hover/active/focus-visible/disabled/checked/selected states for both families. Add `@media(prefers-reduced-motion:reduce)` and `[data-candy-motion="reduce"]` rules that disable animation and transitions without removing contrast or focus indicators. Add coarse-pointer rules only where they improve touch targets without changing component geometry.

- [ ] **Step 4: Load the shared stylesheet in both entry pages**

Add `core/flagship-variants.css` after the existing premium material/curated links in `index.html` and after `core/themes/visual-packs.css` in `material-studio.html`.

- [ ] **Step 5: Run the variant and reference tests**

Run: `node tests/flagship_variants_test.cjs; node tests/material_studio_registry_test.cjs; git diff --check`

Expected: both tests pass, all 20 component selectors are present, both pages reference the stylesheet, registry counts are 41/839/17, and diff check is clean.

- [ ] **Step 6: Commit the shared styles**

```bash
git add -- core/flagship-variants.css index.html material-studio.html tests/flagship_variants_test.cjs
git commit -m "style: add flagship liquid glass and mechanical glow variants"
```

---

### Task 4: Full verification and handoff

**Files:**
- Verify: `components/**/*.js` for the ten flagship components
- Verify: `core/flagship-variants.css`
- Verify: `index.html`
- Verify: `material-studio.html`
- Verify: `tests/*.cjs`

**Interfaces:**
- Consumes: all completed tasks.
- Produces: verified B-scope implementation ready for remote push and visual review.

- [ ] **Step 1: Run the complete static/runtime suite**

Run:

```powershell
node tests/scene_test.cjs
node tests/material_scene_test.cjs
node tests/material_studio_registry_test.cjs
node tests/flagship_variants_test.cjs
node --check core/scene.js
node --check docs/material-studio.js
git diff --check 3694c45..HEAD
git status --short
```

Expected: all tests pass, all syntax checks exit 0, diff check is clean, and the worktree is clean after the task commits.

- [ ] **Step 2: Attempt browser smoke validation if Playwright is available**

Run: `python tests/material_studio_test.py`

Expected: record whether the environment can execute it; if the Playwright module is missing, report that limitation and rely on the static/runtime evidence without claiming browser validation.

- [ ] **Step 3: Review the final diff against the spec**

Confirm that only the ten flagship components gained the two new IDs, old variants remain intact, CSS selectors are scoped, and Card's tilt/reduced-motion behavior is preserved.
