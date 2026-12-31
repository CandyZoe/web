# Material Studio 材质方案对比 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an in-workbench comparison flow for two saved Material Studio presets without changing the existing preset format or load behavior.

**Architecture:** Keep comparison state in `docs/material-studio.js` next to the existing preset bridge. Derive a small summary from the existing `readPresets()` records, render it into a dedicated HTML region, and delegate loading to the existing `applyPreset()` function.

**Tech Stack:** Native JavaScript, DOM events, existing localStorage preset snapshots, CSS, Node contract tests.

**Spec:** `docs/superpowers/specs/2026-12-31-material-preset-compare-design.md`

## Global Constraints

- No backend, network, framework, or dependency changes.
- Preserve the existing preset storage key and snapshot shape.
- Comparison is limited to Material Studio; do not modify `index.html`.
- Loading a compared preset must use existing `applyPreset()` behavior.

## Review Focus

- Missing one or both selections must show a readable status and not throw.
- Comparing a preset with itself must report no parameter difference.
- Style coverage must count only components with a non-empty saved style.
- A deleted preset must disappear from both selectors after refresh.
- Loading A/B must keep existing preset controls and style pickers synchronized.

---

### Task 1: Add the failing comparison contract

**Files:**
- Create: `tests/material_preset_compare_test.cjs`
- Modify: `docs/superpowers/specs/2026-12-31-material-preset-compare-design.md` only if a contract detail needs clarification.

**Interfaces:**
- Required HTML IDs: `studioPresetCompare`, `studioComparePresetA`, `studioComparePresetB`, `studioCompareSummary`, `studioCompareLoadA`, `studioCompareLoadB`.
- Required JS functions: `comparePresets(nameA,nameB)`, `renderPresetComparison()`.

- [x] **Step 1: Write the failing test**

Assert the HTML IDs, comparison function names, summary fields, diff list limit, and both load button routes are present.

- [x] **Step 2: Run the contract and verify it fails**

Run: `node tests/material_preset_compare_test.cjs`

Expected: FAIL because the comparison region and bridge functions do not exist.

### Task 2: Implement comparison state and loading routes

**Files:**
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`

**Interfaces:**
- `comparePresets(nameA, nameB)` returns `{ ready, theme, style, options, components, message }`.
- `renderPresetComparison()` reads the two selectors, renders the summary, and updates the `aria-live` output.
- `loadComparedPreset(name)` loads a valid saved preset through `applyPreset()` and refreshes the comparison view.

- [x] **Step 1: Implement the HTML comparison region**

Place it after the existing preset controls with two selects, two load buttons, summary output, and a diff list.

- [x] **Step 2: Implement `comparePresets`**

Read two saved records, return an incomplete state if either is missing, compare theme IDs, count non-empty styles, compare sanitized component options, and return at most eight differing component names plus the remaining count.

- [x] **Step 3: Implement rendering and load handlers**

Populate both selectors from `readPresets()`, render a readable summary, and route A/B buttons through `applyPreset()` without duplicating load logic.

- [x] **Step 4: Run the focused contract**

Run: `node tests/material_preset_compare_test.cjs`

Expected: PASS with the comparison UI, diff summary, and load routes present.

### Task 3: Polish and verify

**Files:**
- Modify: `core/style-presets.css`

- [x] **Step 1: Add a light responsive comparison card**

Use the existing light studio visual language, with clear A/B columns, readable status colors, and mobile stacking.

- [x] **Step 2: Run all tests and syntax checks**

Run: `Get-ChildItem tests -Filter *.cjs | ForEach-Object { node $_.FullName }`, `node --check docs/material-studio.js`, and `git diff --check`.

- [x] **Step 3: Browser-verify the comparison flow**

Create two saved presets, select both, verify summary text and differing component list, then load A and B and verify the existing preset status changes.

### Task 4: Review and commit

- [x] **Step 1: Request a focused code review**

Review only the comparison changes for missing-selection safety, comparison correctness, and load synchronization.

- [ ] **Step 2: Commit on `main`**

Commit message: `feat: add material preset comparison`.
