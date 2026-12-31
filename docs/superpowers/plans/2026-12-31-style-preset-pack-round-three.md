# Style Preset Pack Round Three Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add four additional Native material presets with distinct holographic, glass, forged-metal, and neon-crystal visual recipes while preserving the existing style preset API.

**Architecture:** Extend the ordered definitions in `core/style-presets.js`, add four dataset-driven material recipes to `core/style-options.css`, add matching bright workbench active states to `core/style-presets.css`, and extend the existing preset contract test. No control implementation or workbench behavior changes are required.

**Tech Stack:** Vanilla JavaScript, CSS custom properties, Node.js CommonJS contract tests, browser workbench verification.

**Spec:** `docs/superpowers/specs/2026-12-31-style-preset-pack-round-three-design.md`

## Global Constraints

- Continue using `CandyUI.stylePresets.catalog()`, `get()`, and `apply()` without changing their signatures.
- Every new preset must provide the complete style field set required by the existing validator.
- CSS hooks must use `[data-style-preset="<id>"]` and appear after `.candy[data-candy-style]`.
- Workbench states must use `.studio-style-presets[data-active="<id>"]`.
- Do not alter the existing ten preset definitions.

## Review Focus

- Stable catalog order: the contract test must pin all fourteen IDs.
- Complete style schema: every new preset must validate against all 59 controls and return copies.
- CSS precedence: each new material rule must follow the generic rule so it is not silently overridden.
- Contrast: dark `lava-forge` and `violet-pulse` workbench states must keep labels and selectors readable.
- Existing flow: batch apply and clear must still work after adding the new options.

### Task 1: Extend the preset contract

**Files:**
- Modify: `tests/style_presets_test.cjs`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the existing `CandyUI.stylePresets` VM API and style CSS files.
- Produces: a fourteen-ID catalog and CSS hook contract for the four new IDs.

- [ ] **Step 1: Write the failing assertions**

  Append `sapphire-hologram`, `forest-glass`, `lava-forge`, and `violet-pulse` to the expected catalog order and change the expected catalog length to 14. Add the four IDs to the existing CSS hook and workbench state checks.

- [ ] **Step 2: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: FAIL because the catalog still contains ten entries and the new IDs do not exist.

### Task 2: Add the four preset definitions

**Files:**
- Modify: `core/style-presets.js`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the current definition object and validator.
- Produces: four catalog entries with exact IDs, labels, descriptions, and complete style objects.

- [ ] **Step 1: Implement the definitions**

  Add the four exact labels and descriptions from the spec. Use distinct palettes and parameter combinations for sapphire blue, forest green, lava red/black, and violet neon. Leave the existing ten definitions unchanged.

- [ ] **Step 2: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: FAIL only on missing CSS hooks and workbench active states.

### Task 3: Add material recipes and workbench states

**Files:**
- Modify: `core/style-options.css`
- Modify: `core/style-presets.css`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the four `data-style-preset` values emitted by the existing apply flow.
- Produces: four material recipes and four active workbench states.

- [ ] **Step 1: Add material recipes**

  Add one selector per new ID after the generic `.candy[data-candy-style]` rule. Override `--cu-material` and `--cu-shadow` with sapphire refraction, forest glass, forged lava, and violet pulse recipes.

- [ ] **Step 2: Add workbench states**

  Add one active state per ID. Keep sapphire and forest light enough for the bright workbench, and explicitly set readable label/output/select colors for the dark lava and violet states.

- [ ] **Step 3: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: PASS with 14 presets, 59 components, and 826 combinations.

### Task 4: Verify and commit

**Files:**
- Verify: `core/style-presets.js`
- Verify: `core/style-options.css`
- Verify: `core/style-presets.css`
- Verify: `tests/style_presets_test.cjs`

- [ ] **Step 1: Run the full suite and static checks**

  Run: `Get-ChildItem tests -Filter *.cjs | ForEach-Object { node $_.FullName }; node --check docs/material-studio.js; git diff --check`

  Expected: all tests exit successfully, syntax check passes, and no whitespace errors are reported.

- [ ] **Step 2: Verify the browser workflow**

  Open the workbench, apply `蓝宝石全息` to one control and inspect the dataset/material variables, then batch apply `熔岩锻造` to all controls and clear all overrides. Confirm the new labels, active state, material recipe, 59-control batch count, and zero count after clearing.

- [ ] **Step 3: Review and commit**

  Review the diff and commit the verified implementation:

  ```bash
  git add core/style-presets.js core/style-options.css core/style-presets.css tests/style_presets_test.cjs docs/superpowers/specs/2026-12-31-style-preset-pack-round-three-design.md docs/superpowers/plans/2026-12-31-style-preset-pack-round-three.md
  git commit -m "feat: add third style preset pack"
  ```
