# New Controls Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Kanban, Heatmap, and Splitter as three independent controls with real interactions, 3D styles, and Material Studio demos.

**Architecture:** Each control is a self-contained `CandyUI.register()` module with a small public controller API and native DOM rendering. Shared integration is limited to explicit script/style references, catalog expectations, and demo configuration; no third-party dependency is introduced.

**Tech Stack:** Native JavaScript DOM/Pointer/Keyboard APIs, CSS, CandyUI registry, Node.js contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-new-controls-design.md`

## Global Constraints

- New controls are independent registrations: `kanban`, `heatmap`, `splitter`.
- All visible text uses `textContent` or native attributes; no `innerHTML`.
- Kanban exposes `setItems()`, `moveCard(cardId,laneId)`, `getValue()`, and `disable()`.
- Heatmap exposes `setData()`, `getValue()`, and `selectCell(row,column)`.
- Splitter exposes `setSizes()`, `getSizes()`, `collapse(side)`, and `disable()`.
- Component count must increase from 41 to 44.

## Review Focus

- Kanban receives a move request for a missing card/lane: it does nothing and emits no invalid move (Task 1 test).
- Kanban keyboard movement follows the same path as pointer drag and emits one `move` event (Task 1 test).
- Heatmap receives values outside the configured range: cell rendering remains clamped and `aria-label` stays informative (Task 1 test).
- Splitter receives sizes below minimums or a disabled state: sizes stay valid and pointer/keyboard changes are blocked (Task 1 test).
- Material Studio references every new script/style and exposes all three controls in the right filter groups (Task 2 test).

---

### Task 1: Implement the three independent controls

**Files:**
- Create: `components/kanban/kanban.js`
- Create: `components/heatmap/heatmap.js`
- Create: `components/splitter/splitter.js`
- Create: `tests/new_controls_test.cjs`

**Interfaces:**
- Consumes: `CandyUI.register()` and `{root, options, signal, emit}` component context.
- Produces: the three registrations and their public controller methods/events.

- [ ] **Step 1: Write the failing contract test**

  Assert the three source files exist and contain registration, required public API names, `move`/`select`/`resize` events, native accessibility markers, and no `innerHTML`.

- [ ] **Step 2: Run the focused test to verify it fails**

  Run: `node tests/new_controls_test.cjs`

  Expected: FAIL because the three component files do not exist.

- [ ] **Step 3: Implement Kanban**

  Normalize lanes/cards by string IDs, render lane headers and cards, support pointer drag/drop and keyboard move buttons, prevent invalid moves, and emit `{cardId,from,to}` on `moveCard()` success. `getValue()` returns card lane assignments.

- [ ] **Step 4: Implement Heatmap**

  Render a grid from `rows`, `columns`, and `cells`; clamp the displayed ratio to 0–100; expose each cell as a focusable button with `aria-label`; emit `{row,column,value,cell}` on selection; update through `setData()`.

- [ ] **Step 5: Implement Splitter**

  Render two panels and a separator with `role="separator"`; support pointer drag and ArrowLeft/ArrowRight or ArrowUp/ArrowDown based on direction; clamp sizes to `minSize`; expose collapse and disable behavior; emit `{sizes}` on changes.

- [ ] **Step 6: Run the focused test to verify it passes**

  Run: `node tests/new_controls_test.cjs; node --check components/kanban/kanban.js; node --check components/heatmap/heatmap.js; node --check components/splitter/splitter.js`

  Expected: PASS with all three source contracts and syntax checks green.

- [ ] **Step 7: Commit the controls**

  ```bash
  git add components/kanban/kanban.js components/heatmap/heatmap.js components/splitter/splitter.js tests/new_controls_test.cjs
  git commit -m "feat: add kanban heatmap and splitter controls"
  ```

### Task 2: Add 3D styles, library references, and Studio demos

**Files:**
- Create: `components/kanban/kanban.css`
- Create: `components/heatmap/heatmap.css`
- Create: `components/splitter/splitter.css`
- Modify: `index.html`
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Modify: `tests/material_studio_registry_test.cjs`
- Modify: `tests/new_controls_test.cjs`

**Interfaces:**
- Consumes: the three registrations and controller APIs from Task 1.
- Produces: 3D material styles, 44-component directory integration, and interactive demo options.

- [ ] **Step 1: Extend the contract test**

  Assert the three CSS files are referenced by both HTML entry points, Material Studio contains `data-sample="kanban|heatmap|splitter"`, options for each demo, and the 3D style names.

- [ ] **Step 2: Run the focused test to verify integration is red**

  Run: `node tests/new_controls_test.cjs`

  Expected: FAIL because the CSS references and demo panels are not yet integrated.

- [ ] **Step 3: Add 3D component styles**

  Add default, hologram, ceramic, and neon selectors for cards, heatmap cells, and splitter panels/separators. Include responsive stacking for narrow screens and visible focus states.

- [ ] **Step 4: Add scripts/styles and Studio panels**

  Add new CSS references and JS scripts to `index.html` and `material-studio.html`; add three panels in the control/data groups, three `options` entries, and event recording labels in `docs/material-studio.js`.

- [ ] **Step 5: Update registry expectations and run integration tests**

  Update the registry test to 44 components and run `node tests/new_controls_test.cjs; node tests/material_studio_registry_test.cjs; node tests/functional_style_expansion_test.cjs; node --check docs/material-studio.js`.

  Expected: all pass and registry reports 44 components.

- [ ] **Step 6: Commit integration**

  ```bash
  git add components/kanban/kanban.css components/heatmap/heatmap.css components/splitter/splitter.css index.html material-studio.html docs/material-studio.js tests/material_studio_registry_test.cjs tests/new_controls_test.cjs
  git commit -m "feat: integrate new controls into studio"
  ```

### Task 3: Full verification and handoff

**Files:**
- Modify: `.superpowers/sdd/2026-12-30-new-controls/progress.md`

- [ ] **Step 1: Run the full regression set**

  Run new-control, registry, table, scene, flagship, preset, syntax, and `git diff --check` commands.

- [ ] **Step 2: Self-review the diff**

  Confirm the new controls have keyboard paths, no unsafe HTML insertion, old 41 controls remain registered, and the working tree is clean.

- [ ] **Step 3: Record the ledger and finish**

  Record task completion and verification in the ignored SDD ledger; report commit IDs and branch status.
