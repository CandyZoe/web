# Table View Configuration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a reusable Table view toolbar for column visibility, row density, and view reset without changing existing table behavior.

**Architecture:** Keep view state inside `core/table14.js`, derive visible columns during header/body rendering, and expose a small public API for hosts that want to save or restore the state. Render the toolbar with native controls and map the existing 3D table variants to dedicated view-toolbar styles.

**Tech Stack:** Native browser DOM APIs, existing CandyUI registration system, Node.js contract tests, CSS custom styling.

**Spec:** `docs/superpowers/specs/2026-12-30-table-view-config-design.md`

## Global Constraints

- Preserve existing search, sorting, batch actions, detail drawer, pagination, and 3D material behavior.
- Use `getViewConfig()`, `setViewConfig()`, and `resetViewConfig()` as the public view API.
- Supported density values are exactly `comfortable` and `compact`; their row heights are 36 and 28.
- If a view configuration would hide every column, keep the first column visible.
- User-visible text must use `textContent` or native control properties.

## Review Focus

- A caller hides every column: the first column remains visible (Task 1 test).
- A caller restores an unknown column key: unknown keys are ignored and known columns remain stable (Task 1 test).
- A density change affects virtual-list measurement: `candy:style` is emitted and the configured row height changes (Task 1 test).
- A user toggles a column while a search filter is active: the filtered row set remains unchanged and only rendering changes (Task 1 test).
- A material variant changes while the view toolbar exists: the toolbar receives the mapped material variant (Task 2 test).

---

### Task 1: Implement the reusable Table view configuration API

**Files:**
- Modify: `core/table14.js`
- Create: `tests/table_view_config_test.cjs`

**Interfaces:**
- Consumes: existing `columns`, `rowHeight`, `paint()`, and `emit()` context.
- Produces: `getViewConfig() -> {columns:[{key:string,hidden:boolean}],density:'comfortable'|'compact'}`, `setViewConfig(config) -> object`, and `resetViewConfig() -> object`.

- [ ] **Step 1: Write the failing contract test**

  Assert that the core contains the view API, `ctable14-viewbar`, `column.hidden`, `comfortable`, `compact`, `candy:style`, and the first-column visibility guard. Assert that the Material Studio and style files are not yet part of this focused core test.

- [ ] **Step 2: Run the focused test to verify it fails**

  Run: `node tests/table_view_config_test.cjs`

  Expected: FAIL because the Table core has no view configuration API or view toolbar.

- [ ] **Step 3: Implement the minimal view state in `core/table14.js`**

  Capture the initial column visibility and row height. Add a view toolbar with native column checkboxes, two density buttons, and a reset button. Add `visibleColumns()` and use it in header, body, spacer, and cell rendering. Implement the three public methods; unknown keys are ignored, all-hidden configs are corrected, and every successful change calls `paint()` plus `emit('style', {rowHeight, density, view})` through the existing `candy:style` path.

- [ ] **Step 4: Run the focused test to verify it passes**

  Run: `node tests/table_view_config_test.cjs`

  Expected: PASS for the core API and safety markers.

- [ ] **Step 5: Run existing Table contracts**

  Run: `node tests/table_actions_test.cjs; node tests/table_batch_core_test.cjs; node tests/table_batch_actions_test.cjs; node --check core/table14.js`

  Expected: all existing contracts pass.

- [ ] **Step 6: Commit the core feature**

  ```bash
  git add core/table14.js tests/table_view_config_test.cjs
  git commit -m "feat: add table view configuration API"
  ```

### Task 2: Add material styles and Material Studio integration

**Files:**
- Modify: `components/table/table.js`
- Modify: `components/table/v15.css`
- Modify: `docs/material-studio.js`
- Modify: `tests/material_studio_registry_test.cjs`
- Modify: `tests/table_view_config_test.cjs`

**Interfaces:**
- Consumes: the Task 1 API and `candy:style` event.
- Produces: `holo-viewbar`, `ceramic-viewbar`, `neon-viewbar` variants and a Material Studio demo with status feedback.

- [ ] **Step 1: Extend the contract test**

  Assert the three view-toolbar variants are registered and styled, and Material Studio contains “列视图”, “紧凑模式”, `getViewConfig`, and `resetViewConfig` markers.

- [ ] **Step 2: Run the focused test to verify the integration is red**

  Run: `node tests/table_view_config_test.cjs`

  Expected: FAIL on missing material variants or Material Studio controls.

- [ ] **Step 3: Register and style the view toolbar**

  Add three table variants to `components/table/table.js`. Add base view-toolbar styles and the hologram, ceramic, and neon material overrides in `components/table/v15.css`, including responsive wrapping for narrow screens.

- [ ] **Step 4: Wire Material Studio controls and status feedback**

  Add the view-toolbar markers to `docs/material-studio.js`, listen for `candy:style`, and report visible-column count plus current density in the device table status line. Keep the existing batch and detail handlers intact.

- [ ] **Step 5: Update registry expectations and run integration tests**

  Increase the registry variant total by 3 and run `node tests/table_view_config_test.cjs; node tests/material_studio_registry_test.cjs; node tests/functional_style_expansion_test.cjs; node --check docs/material-studio.js`.

  Expected: all commands pass; registry reports 881 variants.

- [ ] **Step 6: Commit the integration**

  ```bash
  git add components/table/table.js components/table/v15.css docs/material-studio.js tests/material_studio_registry_test.cjs tests/table_view_config_test.cjs
  git commit -m "feat: add table view toolbar styles and studio demo"
  ```

### Task 3: Full verification and handoff

**Files:**
- Modify: `.superpowers/sdd/2026-12-30-table-view-config/progress.md`

- [ ] **Step 1: Run the complete regression set**

  Run the table, scene, Material Studio, flagship, preset, syntax, and `git diff --check` commands used by the previous round.

- [ ] **Step 2: Self-review the diff**

  Confirm existing table actions and detail drawer remain intact, no unsafe HTML insertion was added, and `main` is clean.

- [ ] **Step 3: Record the ledger and finish**

  Record completed tasks and verification results in the ignored SDD ledger; report the two commit IDs and the final branch status.
