# Material Studio Presets and Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add browser-local material presets and reusable JSON/CandyUI code export to Material Studio.

**Architecture:** Keep preset behavior inside the existing Material Studio bridge. A versioned localStorage record stores the current local theme plus per-component serializable options, resolved variant, and instance-local style; loading rebuilds existing instances through `mountAll()` and `setTheme()`. Export functions consume the same snapshot so saved JSON and code stay consistent.

**Tech Stack:** Native browser JavaScript, HTML/CSS controls, localStorage, Node.js static contract tests, existing CandyUI style schema.

**Spec:** `docs/superpowers/specs/2026-12-29-material-studio-presets-export-design.md`

## Global Constraints

- Use storage key `candyui.material-studio.presets.v1`.
- A preset stores `name`, `theme`, and `components`; each component stores serializable `options`, `variant`, and `style`.
- Do not upload presets or add backend/account/cloud synchronization.
- Do not change global `CandyUI.theme` registration or component variants.
- Invalid or unavailable localStorage data must fail safely and leave the current workbench usable.
- Code export uses `CandyUI.<component>.render(...)` with `#<component>-target` placeholders and no event callbacks or DOM references.

## Review Focus

- localStorage access can throw under privacy/file-origin restrictions; Task 2 wraps reads and writes and Task 1 asserts the guarded path.
- corrupted or wrong-version JSON must not break Material Studio startup; Task 1 asserts safe parse/fallback behavior.
- loading a preset must not duplicate component roots or leave the scene on the previous theme; Task 2 asserts destroy/rebuild and `setTheme` synchronization.
- style overrides containing `null` or absent values must remain serializable and reloadable; Task 1 asserts style is stored separately from options.
- exported code must not contain `onAction`, functions, or live DOM nodes; Task 1 asserts callback-free serialization and placeholder targets.

---

### Task 1: Define the preset and export contract

**Files:**
- Create: `tests/material_studio_preset_test.cjs`

**Interfaces:**
- Consumes: `docs/material-studio.js` preset bridge and `material-studio.html` preset controls.
- Produces: a static contract for storage, snapshot shape, safe loading, UI hooks, JSON export, and CandyUI code export.

- [ ] **Step 1: Write the failing contract test**

  Assert the HTML contains `studioPresetName`, `studioPresetSave`, `studioPresetSelect`, `studioPresetLoad`, `studioPresetDelete`, `studioPresetJson`, and `studioPresetCode`. Assert the script contains the exact storage key, `snapshotPreset`, `savePreset`, `applyPreset`, `deletePreset`, and `exportPreset` paths; stores `theme`, `components`, `variant`, and `style`; guards `localStorage` and JSON parsing; and generates both JSON and `CandyUI.<name>.render` output with `#<component>-target` placeholders and no `onAction` callbacks.

- [ ] **Step 2: Run the contract to verify it fails**

  Run: `node tests/material_studio_preset_test.cjs`

  Expected: FAIL because Material Studio currently has no preset controls or preset manager.

- [ ] **Step 3: Commit the red contract**

  ```bash
  git add -- tests/material_studio_preset_test.cjs
  git commit -m "test: define material studio preset contract" -- tests/material_studio_preset_test.cjs
  ```

### Task 2: Implement local presets and export controls

**Files:**
- Modify: `material-studio.html`
- Modify: `docs/material-studio.css`
- Modify: `docs/material-studio.js`

**Interfaces:**
- Consumes: existing `options`, `customOptions`, `instances`, `themes`, `resolveVariant`, `mountAll()`, and `setTheme()`.
- Produces: `snapshotPreset(name)`, `savePreset(preset)`, `applyPreset(preset)`, `deletePreset(name)`, `exportPreset(preset, format)`, and UI event handlers for save/load/delete/copy.

- [ ] **Step 1: Implement the minimal preset UI and manager**

  Add an accessible preset toolbar to Material Studio with name input, save button, saved-preset select, load/delete buttons, JSON/code copy buttons, and an `aria-live` status output. Use `candyui.material-studio.presets.v1`; read/write through guarded helpers that return an empty list on storage or JSON errors. Normalize saved records to the required `name`, `theme`, `components` shape.

  `snapshotPreset(name)` must serialize current theme, every entry in `options`, current `customOptions` excluding callbacks, `resolveVariant(component,themes[current])`, and `instances[component].getStyle()`. `applyPreset(preset)` must destroy existing instances, restore serializable `customOptions`, remount, and call `setTheme(preset.theme)` so scene and controls use the saved theme. `deletePreset(name)` removes the named record and refreshes the selector.

  `exportPreset(preset,'json')` returns formatted JSON. `exportPreset(preset,'code')` returns one commented `CandyUI.<component>.render({...})` block per component with `#<component>-target` and no callbacks. Copy handlers use `navigator.clipboard.writeText()` with the existing text-selection fallback.

- [ ] **Step 2: Add scoped preset toolbar styles**

  Style the toolbar in `docs/material-studio.css` using existing `--pm-*` tokens, with wrapping desktop layout and a single-column mobile layout. Keep focus-visible states and the existing reduced-motion behavior; do not alter component styles.

- [ ] **Step 3: Run the focused contract and syntax checks**

  Run: `node tests/material_studio_preset_test.cjs; node --check docs/material-studio.js`

  Expected: the contract passes and the bridge has no syntax errors.

- [ ] **Step 4: Commit the preset implementation**

  ```bash
  git add -- material-studio.html docs/material-studio.css docs/material-studio.js
  git commit -m "feat: add material studio presets and export" -- material-studio.html docs/material-studio.css docs/material-studio.js
  ```

### Task 3: Run the complete regression and finish on main

**Files:**
- Modify: `tests/material_studio_preset_test.cjs` only if a final contract assertion is needed

**Interfaces:**
- Consumes: Task 2 preset manager, toolbar, and export functions.
- Produces: verified regression coverage with the existing scene, registry, flagship, and parameter preview features intact.

- [ ] **Step 1: Extend the contract for preset round-trip invariants**

  Assert that loading destroys and remounts existing instances, calls `setTheme(preset.theme)`, and that code export uses the stored component variant/style rather than the transient UI selection.

- [ ] **Step 2: Run the complete targeted regression**

  Run:

  ```bash
  node tests/scene_test.cjs
  node tests/material_scene_test.cjs
  node tests/material_studio_registry_test.cjs
  node tests/flagship_variants_test.cjs
  node tests/flagship_theme_integration_test.cjs
  node tests/parameter_preview_theme_test.cjs
  node tests/material_studio_preset_test.cjs
  node --check core/scene.js
  node --check docs/material-studio.js
  git diff --check
  ```

  Expected: all tests exit 0; registry remains 41 components, 839 variants, 17 global themes; no whitespace errors.

- [ ] **Step 3: Commit the final contract update**

  ```bash
  git add -- tests/material_studio_preset_test.cjs
  git commit -m "test: lock material studio preset round trip" -- tests/material_studio_preset_test.cjs
  ```
