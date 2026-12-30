# Workbench Infrastructure Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Context Menu, Virtual List, and Workflow as three independent native controls with real workbench interactions, 3D styles, and Material Studio demos.

**Architecture:** Each control is a self-contained `CandyUI.register()` module with a small controller API and native DOM/SVG rendering. Integration is limited to explicit script/style references, catalog expectations, and demo configuration; no third-party dependency is introduced.

**Tech Stack:** Native JavaScript DOM/Keyboard/Scroll APIs, SVG, CSS, CandyUI registry, Node.js contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-workbench-infrastructure-design.md`

## Global Constraints

- New controls are independent registrations: `contextmenu`, `virtual`, `workflow`.
- All visible text uses `textContent`, native attributes, or SVG attributes; no `innerHTML`.
- Context Menu exposes `open()`, `close()`, `setItems()`, and `disable()`.
- Virtual List exposes `setItems()`, `scrollTo()`, `getValue()`, and `disable()`.
- Workflow exposes `setData()`, `getValue()`, `selectNode()`, and `disable()`.
- Component count must increase from 47 to 50.

## Review Focus

- Context Menu receives an empty item list or a disabled item: it keeps a valid empty state and never emits a disabled selection (Task 1 test).
- Context Menu receives keyboard arrows and Enter after opening: active state follows focus and emits one `select` event (Task 1 test).
- Virtual List receives zero items or an index outside the range: it renders no invalid row and keeps `scrollTo()` bounded (Task 1 test).
- Virtual List receives thousands of items: it renders only the visible window plus overscan, not the full collection (Task 1 test).
- Workflow receives an edge pointing to a missing node: it skips invalid geometry without throwing and keeps valid nodes selectable (Task 1 test).

---

### Task 1: Implement the three independent controls

**Files:**
- Create: `components/contextmenu/contextmenu.js`
- Create: `components/virtual/virtual.js`
- Create: `components/workflow/workflow.js`
- Create: `tests/workbench_infrastructure_test.cjs`

**Interfaces:**
- Consumes: `CandyUI.register()` and `{root, options, signal, emit}` component context.
- Produces: the three registrations and their public controller methods/events.

- [ ] **Step 1: Write the failing contract test**

  Assert the three source files exist and contain registration, required public API names, `select` event emission, native accessibility markers, and no `innerHTML`.

- [ ] **Step 2: Run the focused test to verify it fails**

  Run: `node tests/workbench_infrastructure_test.cjs`

  Expected: FAIL because the three component files do not exist.

- [ ] **Step 3: Implement Context Menu**

  Normalize item IDs/labels, render a menu with disabled states and shortcuts, open at bounded coordinates, handle ArrowUp/ArrowDown/Enter/Escape, and emit `{id,item}` for enabled selection.

- [ ] **Step 4: Implement Virtual List**

  Normalize items, calculate visible start/end from scrollTop and rowHeight with overscan, render only that window with `aria-setsize`/`aria-posinset`, support keyboard selection and bounded `scrollTo(index)`.

- [ ] **Step 5: Implement Workflow**

  Normalize nodes/edges, render valid edges and node buttons in SVG, expose node selection and ArrowUp/ArrowDown/ArrowLeft/ArrowRight navigation, and emit `{id,node}` for valid selection.

- [ ] **Step 6: Run the focused test to verify it passes**

  Run: `node tests/workbench_infrastructure_test.cjs; node --check components/contextmenu/contextmenu.js; node --check components/virtual/virtual.js; node --check components/workflow/workflow.js`

  Expected: PASS with all three source contracts and syntax checks green.

### Task 2: Add 3D styles, library references, and Studio demos

**Files:**
- Create: `components/contextmenu/contextmenu.css`
- Create: `components/virtual/virtual.css`
- Create: `components/workflow/workflow.css`
- Create: `tests/workbench_infrastructure_integration_test.cjs`
- Modify: `index.html`
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Modify: `tests/material_studio_registry_test.cjs`

**Interfaces:**
- Consumes: `contextmenu`, `virtual`, and `workflow` registrations and public APIs from Task 1.
- Produces: themed styles, script/style references, demo options, filter-group panels, and registry expectations for 50 components.

- [ ] **Step 1: Write integration assertions**

  Assert the three CSS/JS resources, demo samples, filter groups, and options are present; update the registry count to 50 and aggregate variants to the exact new total.

- [ ] **Step 2: Run integration assertions to verify they fail**

  Run: `node tests/workbench_infrastructure_integration_test.cjs; node tests/material_studio_registry_test.cjs`

  Expected: FAIL because the resources, demos, and registry count are not yet wired.

- [ ] **Step 3: Implement CSS and integration**

  Add default/hologram/ceramic/neon styles, link resources in both entry pages, add Studio demo options/panels, keep new panels inside the existing studio grid, and update registry expectations.

- [ ] **Step 4: Run focused integration tests**

  Run: `node tests/workbench_infrastructure_test.cjs; node tests/workbench_infrastructure_integration_test.cjs; node tests/material_studio_registry_test.cjs; node tests/functional_style_expansion_test.cjs; git diff --check`

  Expected: all tests pass and `git diff --check` reports no errors.

### Task 3: Full regression and commit

**Files:**
- Verify: all changed files and existing regression tests.

- [ ] **Step 1: Run the full regression suite**

  Run the existing table, scene, flagship, preset, style, and syntax checks from the prior round, plus the new infrastructure control tests.

- [ ] **Step 2: Review the diff and status**

  Confirm no unrelated files changed, no `innerHTML` was introduced, the worktree is clean after commit, and main remains ahead of origin only by intended commits.

- [ ] **Step 3: Commit the complete round**

  Commit message: `feat: add contextmenu virtual and workflow controls`.
