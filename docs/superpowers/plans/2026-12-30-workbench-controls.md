# Workbench Controls Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Command, Gantt, and Radar as three independent native controls with real workbench interactions, 3D styles, and Material Studio demos.

**Architecture:** Each control is a self-contained `CandyUI.register()` module with a small public controller API and native DOM/SVG rendering. Integration is limited to explicit script/style references, catalog expectations, and demo configuration; no third-party dependency is introduced.

**Tech Stack:** Native JavaScript DOM/Keyboard APIs, SVG, CSS, CandyUI registry, Node.js contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-workbench-controls-design.md`

## Global Constraints

- New controls are independent registrations: `command`, `gantt`, `radar`.
- All visible text uses `textContent`, native attributes, or SVG attributes; no `innerHTML`.
- Command exposes `setItems()`, `focus()`, `clear()`, and `disable()`.
- Gantt exposes `setItems()`, `setRange()`, `getValue()`, and `disable()`.
- Radar exposes `setData()`, `getValue()`, `selectDimension()`, and `disable()`.
- Component count must increase from 44 to 47.

## Review Focus

- Command receives an empty query or no matching commands: it keeps a valid empty state and does not execute an unrelated item (Task 1 test).
- Command keyboard selection follows filtering and emits one `execute` event for Enter (Task 1 test).
- Gantt receives an item outside the configured range: it clamps the visible bar and keeps an informative `aria-label` (Task 1 test).
- Gantt receives invalid dates or progress: it skips invalid geometry without throwing and keeps the remaining rows usable (Task 1 test).
- Radar receives values outside its range or too few dimensions: it clamps geometry and preserves accessible labels/selection (Task 1 test).

---

### Task 1: Implement the three independent controls

**Files:**
- Create: `components/command/command.js`
- Create: `components/gantt/gantt.js`
- Create: `components/radar/radar.js`
- Create: `tests/workbench_controls_test.cjs`

**Interfaces:**
- Consumes: `CandyUI.register()` and `{root, options, signal, emit}` component context.
- Produces: the three registrations and their public controller methods/events.

- [ ] **Step 1: Write the failing contract test**

  Assert the three source files exist and contain registration, required public API names, `execute`/`select` events, native accessibility markers, and no `innerHTML`.

- [ ] **Step 2: Run the focused test to verify it fails**

  Run: `node tests/workbench_controls_test.cjs`

  Expected: FAIL because the three component files do not exist.

- [ ] **Step 3: Implement Command**

  Normalize command IDs/labels, render a searchable input and result list, update active result on ArrowUp/ArrowDown, execute the active item on Enter, handle empty matches, and emit `{id,item}` on `execute`.

- [ ] **Step 4: Implement Gantt**

  Normalize task dates, render accessible task rows and timeline bars from a configured range, clamp bars/progress, support ArrowUp/ArrowDown selection, and emit `{id,item}` on selection.

- [ ] **Step 5: Implement Radar**

  Normalize dimensions and series values, render SVG grid/polygon/labels with clamped coordinates, expose dimension buttons for keyboard selection, and emit `{dimension,index,value}` on selection.

- [ ] **Step 6: Run the focused test to verify it passes**

  Run: `node tests/workbench_controls_test.cjs; node --check components/command/command.js; node --check components/gantt/gantt.js; node --check components/radar/radar.js`

  Expected: PASS with all three source contracts and syntax checks green.

### Task 2: Add 3D styles, library references, and Studio demos

**Files:**
- Create: `components/command/command.css`
- Create: `components/gantt/gantt.css`
- Create: `components/radar/radar.css`
- Modify: `index.html`
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Modify: `tests/material_studio_registry_test.cjs`
- Modify: `tests/workbench_controls_test.cjs`

**Interfaces:**
- Consumes: `command`, `gantt`, and `radar` registrations and public APIs from Task 1.
- Produces: themed styles, script/style references, demo options, filter-group panels, and registry expectations for 47 components.

- [ ] **Step 1: Write integration assertions**

  Assert the three CSS/JS resources, demo samples, filter groups, and options are present; update the registry count to 47 and aggregate variants to the exact new total.

- [ ] **Step 2: Run integration assertions to verify they fail**

  Run: `node tests/workbench_controls_test.cjs; node tests/material_studio_registry_test.cjs`

  Expected: FAIL because the resources, demos, and registry count are not yet wired.

- [ ] **Step 3: Implement CSS and integration**

  Add default/hologram/ceramic/neon styles, link resources in both entry pages, add Studio demo options/panels, keep new panels inside the existing studio grid, and update registry expectations.

- [ ] **Step 4: Run focused integration tests**

  Run: `node tests/workbench_controls_test.cjs; node tests/material_studio_registry_test.cjs; node tests/functional_style_expansion_test.cjs; git diff --check`

  Expected: all tests pass and `git diff --check` reports no errors.

### Task 3: Full regression and commit

**Files:**
- Verify: all changed files and existing regression tests.

- [ ] **Step 1: Run the full regression suite**

  Run the existing table, scene, flagship, preset, style, and syntax checks listed in the repository's prior round, plus the new control tests.

- [ ] **Step 2: Review the diff and status**

  Confirm no unrelated files changed, no `innerHTML` was introduced, the worktree is clean after commit, and main remains ahead of origin only by intended commits.

- [ ] **Step 3: Commit the complete round**

  Commit message: `feat: add command gantt and radar controls`.
