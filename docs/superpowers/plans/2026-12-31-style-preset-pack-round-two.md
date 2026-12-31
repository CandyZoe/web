# Style Preset Pack Round Two Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add four distinct Native style presets with material-specific visual recipes while preserving the existing style preset API and validation contract.

**Architecture:** Add four definitions to `core/style-presets.js`, add preset-specific material hooks to `core/style-options.css`, add light workbench active states to `core/style-presets.css`, and extend the existing contract test. The browser continues to consume the existing catalog and apply flow; no control API or storage changes are needed.

**Tech Stack:** Vanilla JavaScript, CSS custom properties, Node.js CommonJS contract tests, in-browser workbench verification.

**Spec:** `docs/superpowers/specs/2026-12-31-style-preset-pack-round-two-design.md`

## Global Constraints

- Use the existing `CandyUI.stylePresets.catalog()`, `get()`, and `apply()` signatures without changes.
- Every new preset must provide the complete style field set required by the existing validator.
- Use `[data-style-preset="<id>"]` selectors so CSS follows the dataset written by the existing apply flow.
- Do not alter the six existing preset definitions.
- Do not add dependencies or change the control registry.

## Review Focus

- Catalog ordering and count: the contract test must pin all ten IDs in stable order.
- Validator completeness: each new preset must pass `get()` and produce independent style objects.
- Material hook coverage: each new ID needs a `style-options.css` recipe and a workbench active state.
- Existing preset compatibility: old IDs and their apply behavior must remain unchanged.
- Batch workflow: selecting and clearing a new preset must still affect the expected set of controls.

### Task 1: Extend the style preset contract test

**Files:**
- Modify: `tests/style_presets_test.cjs`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the existing `CandyUI.stylePresets` VM export and the two CSS files.
- Produces: a ten-ID contract that later implementation tasks must satisfy.

- [ ] **Step 1: Write the failing assertions**

  Change the expected catalog order and length to the original six IDs followed by `aurora-opal`, `midnight-chrome`, `citrus-signal`, and `rose-quartz`. Add assertions that each new ID has a non-empty label/description, can be retrieved through `get()`, and has matching selectors in `core/style-options.css` and `core/style-presets.css`.

- [ ] **Step 2: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: FAIL because the catalog still has six entries and the new IDs are not implemented yet.

### Task 2: Add the four preset definitions

**Files:**
- Modify: `core/style-presets.js`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the existing preset definition shape and validator.
- Produces: four catalog entries with IDs `aurora-opal`, `midnight-chrome`, `citrus-signal`, and `rose-quartz`.

- [ ] **Step 1: Implement the four definitions**

  Add the exact labels and descriptions from the spec. Give each definition a complete `style` object with a distinct light/cold, dark/chrome, yellow/orange, or pink/ceramic palette and distinct radius, depth, glow, spacing, and motion values. Keep the existing six definitions byte-for-byte unchanged.

- [ ] **Step 2: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: FAIL only on the missing CSS selectors; the catalog and validator assertions pass.

### Task 3: Add material recipes and workbench states

**Files:**
- Modify: `core/style-options.css`
- Modify: `core/style-presets.css`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the `data-style-preset` values emitted by `CandyUI.stylePresets.apply()`.
- Produces: four material-specific `--cu-material`/`--cu-shadow` recipes and four workbench `data-active` states.

- [ ] **Step 1: Add material-specific CSS hooks**

  Add one selector per new ID in `core/style-options.css`. Each selector must override `--cu-material` and `--cu-shadow` with a visibly distinct recipe: cool opal highlights, dark chrome edges, citrus instrument yellow, and rose ceramic softness.

- [ ] **Step 2: Add workbench active states**

  Add one `.studio-style-presets[data-active="<id>"]` state per new ID in `core/style-presets.css`. Keep the overall workbench bright; use readable label/select colors for the dark chrome state.

- [ ] **Step 3: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: PASS.

### Task 4: Verify the complete round

**Files:**
- Verify: `core/style-presets.js`
- Verify: `core/style-options.css`
- Verify: `core/style-presets.css`
- Verify: `tests/style_presets_test.cjs`

- [ ] **Step 1: Run the full test suite and static checks**

  Run: `Get-ChildItem tests -Filter *.cjs | ForEach-Object { node $_.FullName }; node --check docs/material-studio.js; git diff --check`

  Expected: every test exits successfully, JavaScript syntax is valid, and `git diff --check` reports no whitespace errors.

- [ ] **Step 2: Verify the workbench in a browser**

  Open `material-studio.html`, confirm the new labels are present, apply `极光蛋白石` to one control and inspect its `data-style-preset`/material variables, then batch apply `午夜铬` and clear it. Confirm the new toolbar active state and clear workflow work without affecting the existing controls.

- [ ] **Step 3: Review and commit**

  Review the diff for scope, then commit the verified implementation:

  ```bash
  git add core/style-presets.js core/style-options.css core/style-presets.css tests/style_presets_test.cjs docs/superpowers/specs/2026-12-31-style-preset-pack-round-two-design.md docs/superpowers/plans/2026-12-31-style-preset-pack-round-two.md
  git commit -m "feat: add second style preset pack"
  ```
