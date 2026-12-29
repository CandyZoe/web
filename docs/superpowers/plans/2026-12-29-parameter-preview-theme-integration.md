# Parameter Preview Theme Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Material Studio parameter debugger preview all eight local material themes while safely resolving flagship and fallback variants.

**Architecture:** Keep `resolveVariant(name, theme)` as the single variant-selection path. Add a shared preview theme list in `docs/material-studio.js`; the dialog stores a theme ID, resolves a preview variant for the selected component, and re-resolves against the workbench `current` theme when applying changes.

**Tech Stack:** Native browser JavaScript, HTML dialog controls, Node.js contract tests, existing CandyUI registry and Material Studio bridge.

**Spec:** `docs/superpowers/specs/2026-12-29-parameter-preview-theme-integration-design.md`

## Global Constraints

- Preview theme IDs are exactly `obsidian`, `porcelain-3d`, `levitation`, `holographic`, `titanium`, `pearl`, `liquid-glass`, and `mechanical-glow`.
- The flagship set remains exactly `button, card, input, select, slider, dial, lever, tabs, modal, toast`.
- Non-flagship controls use `fallbackVariant: 'levitation'` for the two flagship themes, then the resolver's legal-variant fallback.
- Do not add entries to global `CandyUI.theme.names` or add new component variants.
- Preview changes must stay inside the independent dialog instance; applying uses the current Material Studio theme.

## Review Focus

- Selecting a flagship theme for a non-flagship control must not throw an unknown-variant error; Task 1 asserts resolver-based preview rendering.
- Selecting a flagship control must retain its dedicated `liquid-glass` or `mechanical-glow` variant; Task 1 asserts the flagship path.
- Switching preview themes must not change the workbench `current` theme; Task 2 asserts theme ID is local to the dialog and Task 3 asserts apply uses `themes[current]`.
- Existing legacy theme mappings must remain usable; Task 1 keeps the original six theme IDs in the preview contract.
- Applying style-only changes must not replace the current control with a preview theme variant; Task 3 asserts the no-options-change path keeps the existing instance and uses current-theme resolution.

---

### Task 1: Define the preview theme contract

**Files:**
- Create: `tests/parameter_preview_theme_test.cjs`
- Modify: `tests/material_scene_test.cjs` only if a shared assertion needs alignment (prefer not to modify)

**Interfaces:**
- Consumes: `docs/material-studio.js` dialog source and the existing flagship integration contract.
- Produces: a static contract requiring eight preview IDs, preview theme metadata, resolver-based rendering, and current-theme apply behavior.

- [ ] **Step 1: Write the failing contract test**

  Assert that `docs/material-studio.js` contains all eight preview theme IDs, creates the preview selector with the full theme list, stores a preview theme ID separately from `variant`, calls `resolveVariant(name, previewTheme)` for preview rendering, and calls `resolveVariant(name, themes[current])` in the apply path. Assert that the preview selector includes both flagship theme labels and that the script does not add them to `CandyUI.theme.names`.

- [ ] **Step 2: Run the contract to verify it fails**

  Run: `node tests/parameter_preview_theme_test.cjs`

  Expected: FAIL because the dialog currently contains only three theme options and renders directly from the selected variant.

- [ ] **Step 3: Commit the red contract**

  ```bash
  git add -- tests/parameter_preview_theme_test.cjs
  git commit -m "test: define parameter preview theme contract" -- tests/parameter_preview_theme_test.cjs
  ```

### Task 2: Add full theme metadata and safe preview resolution

**Files:**
- Modify: `docs/material-studio.js`

**Interfaces:**
- Consumes: existing `themes`, `flagshipComponents`, and `resolveVariant(name, theme)`.
- Produces: a preview theme list derived from the eight local theme records; `editParameters()` uses a `previewThemeId` and a theme object when drawing the independent preview.

- [ ] **Step 1: Implement the minimal preview theme metadata path**

  Build the dialog `<select>` from the same eight local `themes` records instead of hard-coding three options. Keep `previewThemeId` separate from the resolved `opts.variant`. When drawing, resolve the selected theme with `resolveVariant(name, themes[previewThemeId])` before calling `CandyUI[name].render`; when the preview selector changes, update the theme ID, redraw the preview, and refresh the style editor. Keep the dialog preview container’s `data-candy-theme` equal to the selected theme ID.

- [ ] **Step 2: Run the focused contract and syntax checks**

  Run: `node tests/parameter_preview_theme_test.cjs; node --check docs/material-studio.js`

  Expected: the contract passes and Node reports no syntax errors.

- [ ] **Step 3: Commit the preview integration**

  ```bash
  git add -- docs/material-studio.js
  git commit -m "feat: add full theme coverage to parameter preview" -- docs/material-studio.js
  ```

### Task 3: Preserve current-theme apply behavior and run regression

**Files:**
- Modify: `tests/parameter_preview_theme_test.cjs` only if an assertion needs to cover the final apply branch
- No production files beyond `docs/material-studio.js`

**Interfaces:**
- Consumes: Task 2’s `previewThemeId` and resolver-based preview rendering.
- Produces: verified behavior where applying edits reuses the workbench `themes[current]` resolution and does not persist the temporary preview theme.

- [ ] **Step 1: Extend the contract for both apply branches**

  Assert that the options-change branch renders with `resolveVariant(name,themes[current])`, and the style-only branch does not assign the selected preview theme to `current` or call `setTheme` on the workbench.

- [ ] **Step 2: Run the complete targeted regression**

  Run:

  ```bash
  node tests/scene_test.cjs
  node tests/material_scene_test.cjs
  node tests/material_studio_registry_test.cjs
  node tests/flagship_variants_test.cjs
  node tests/flagship_theme_integration_test.cjs
  node tests/parameter_preview_theme_test.cjs
  node --check core/scene.js
  node --check docs/material-studio.js
  git diff --check
  ```

  Expected: all tests exit 0; registry remains 41 components, 839 variants, 17 global themes; no whitespace errors.

- [ ] **Step 3: Commit the regression contract update**

  ```bash
  git add -- tests/parameter_preview_theme_test.cjs
  git commit -m "test: lock current-theme parameter apply behavior" -- tests/parameter_preview_theme_test.cjs
  ```
