# 3D Workbench Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Viewport, Inspector, and Notification as three independent native controls for 3D workbench operation, parameter tuning, and runtime feedback.

**Architecture:** Each control is a self-contained `CandyUI.register()` module with a small controller API and native DOM rendering. Integration is limited to explicit script/style references, catalog expectations, and demo configuration; no third-party dependency is introduced.

**Tech Stack:** Native JavaScript DOM/Keyboard APIs, CSS, CandyUI registry, Node.js contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-3d-workbench-controls-design.md`

## Global Constraints

- New controls are independent registrations: `viewport`, `inspector`, `notification`.
- All visible text uses `textContent` or native attributes; no `innerHTML`.
- Viewport exposes `setCamera()`, `getCamera()`, `reset()`, and `disable()`.
- Inspector exposes `setData()`, `getValue()`, `setValue()`, and `disable()`.
- Notification exposes `setItems()`, `markRead()`, `markAllRead()`, `remove()`, and `getValue()`.
- Component count must increase from 50 to 53.

## Review Focus

- Viewport receives an unknown camera preset or zoom outside the allowed range: it keeps a valid camera state and does not emit invalid values (Task 1 test).
- Inspector receives a number value outside min/max or an unknown property: it clamps known fields and ignores unknown writes (Task 1 test).
- Notification receives an empty list or removes an unknown ID: it keeps a valid live region and emits no invalid change event (Task 1 test).
- Notification has a mix of read/unread items: `markAllRead()` updates every item and the unread count (Task 1 test).
- All three disabled states block user changes while preserving readable state (Task 1 test).

---

### Task 1: Implement the three independent controls

**Files:**
- Create: `components/viewport/viewport.js`
- Create: `components/inspector/inspector.js`
- Create: `components/notification/notification.js`
- Create: `tests/3d_workbench_controls_test.cjs`

**Interfaces:**
- Consumes: `CandyUI.register()` and `{root, options, signal, emit}` component context.
- Produces: the three registrations and their public controller methods/events.

- [ ] **Step 1: Write the failing contract test**

  Assert the three source files exist and contain registration, required public API names, `cameraChange`/`change` event emission, native accessibility markers, and no `innerHTML`.

- [ ] **Step 2: Run the focused test to verify it fails**

  Run: `node tests/3d_workbench_controls_test.cjs`

  Expected: FAIL because the three component files do not exist.

- [ ] **Step 3: Implement Viewport**

  Normalize camera state, render preset/zoom/rotation controls, clamp zoom and preset values, support keyboard buttons, and emit `{camera}` on valid changes.

- [ ] **Step 4: Implement Inspector**

  Normalize grouped fields, render native inputs/selects, clamp number values, ignore unknown property writes, and emit `{id,value,values}` on changes.

- [ ] **Step 5: Implement Notification**

  Normalize notification IDs/read state, render live status and accessible actions, support type filtering/read/delete/all-read operations, and emit `{action,id,items}` on valid changes.

- [ ] **Step 6: Run the focused test to verify it passes**

  Run: `node tests/3d_workbench_controls_test.cjs; node --check components/viewport/viewport.js; node --check components/inspector/inspector.js; node --check components/notification/notification.js`

  Expected: PASS with all three source contracts and syntax checks green.

### Task 2: Add 3D styles, library references, and Studio demos

**Files:**
- Create: `components/viewport/viewport.css`
- Create: `components/inspector/inspector.css`
- Create: `components/notification/notification.css`
- Create: `tests/3d_workbench_controls_integration_test.cjs`
- Modify: `index.html`
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Modify: `tests/material_studio_registry_test.cjs`

**Interfaces:**
- Consumes: `viewport`, `inspector`, and `notification` registrations and public APIs from Task 1.
- Produces: themed styles, script/style references, demo options, filter-group panels, and registry expectations for 53 components.

- [ ] **Step 1: Write integration assertions**

  Assert the three CSS/JS resources, demo samples, filter groups, and options are present; update the registry count to 53 and aggregate variants to the exact new total.

- [ ] **Step 2: Run integration assertions to verify they fail**

  Run: `node tests/3d_workbench_controls_integration_test.cjs; node tests/material_studio_registry_test.cjs`

  Expected: FAIL because the resources, demos, and registry count are not yet wired.

- [ ] **Step 3: Implement CSS and integration**

  Add default/hologram/ceramic/neon styles, link resources in both entry pages, add Studio demo options/panels, keep new panels inside the existing studio grid, and update registry expectations.

- [ ] **Step 4: Run focused integration tests**

  Run: `node tests/3d_workbench_controls_test.cjs; node tests/3d_workbench_controls_integration_test.cjs; node tests/material_studio_registry_test.cjs; node tests/functional_style_expansion_test.cjs; git diff --check`

  Expected: all tests pass and `git diff --check` reports no errors.

### Task 3: Full regression and commit

**Files:**
- Verify: all changed files and existing regression tests.

- [ ] **Step 1: Run the full regression suite**

  Run the existing table, scene, flagship, preset, style, and syntax checks from the prior round, plus the new 3D workbench control tests.

- [ ] **Step 2: Review the diff and status**

  Confirm no unrelated files changed, no `innerHTML` was introduced, the worktree is clean after commit, and main remains ahead of origin only by intended commits.

- [ ] **Step 3: Commit the complete round**

  Commit message: `feat: add viewport inspector and notification controls`.
