# 3D Style Preset Pack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add four Native style presets with explicit CSS 3D context, deeper material recipes, and safe hover depth while preserving the existing style preset API.

**Architecture:** Extend `core/style-presets.js` with four definitions, add material and 3D hooks to `core/style-options.css`, add readable workbench active states to `core/style-presets.css`, and extend `tests/style_presets_test.cjs` to assert catalog, CSS hook, precedence, and 3D property coverage.

**Tech Stack:** Vanilla JavaScript, CSS custom properties, CSS perspective/transform-style, Node.js CommonJS contract tests, browser workbench verification.

**Spec:** `docs/superpowers/specs/2026-12-31-3d-style-preset-pack-design.md`

## Global Constraints

- Continue using `CandyUI.stylePresets.catalog()`, `get()`, and `apply()` without changing signatures.
- Every new preset must pass the complete existing style validator.
- New 3D rules must use `[data-style-preset="<id>"]` and appear after the generic material rule.
- Respect `prefers-reduced-motion: reduce` for the new hover depth transitions.
- Do not alter the existing fourteen preset definitions.

## Review Focus

- Catalog count/order: contract must pin all eighteen IDs.
- 3D hook coverage: each new ID needs perspective and preserve-3d declarations.
- CSS precedence: new rules must win over the generic material rule.
- Interaction safety: hover depth must not block clicks or permanently animate in reduced-motion mode.
- Dark workbench readability: `facet-armor` and `neon-volume` labels/selects remain readable.

### Task 1: Extend the 3D preset contract

**Files:**
- Modify: `tests/style_presets_test.cjs`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the existing style preset VM API and CSS text.
- Produces: an eighteen-ID catalog contract and 3D CSS coverage assertions.

- [ ] **Step 1: Write the failing assertions**

  Append `prism-depth`, `orbit-float`, `facet-armor`, and `neon-volume` to the expected catalog order and change the expected catalog length to 18. Add the IDs to the existing CSS hook/workbench checks and assert that each new selector block contains `perspective:` and `transform-style:preserve-3d`.

- [ ] **Step 2: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: FAIL because the catalog still has fourteen entries and no new 3D selectors exist.

### Task 2: Add the 3D preset definitions

**Files:**
- Modify: `core/style-presets.js`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the existing definition shape and validator.
- Produces: four complete catalog entries with exact IDs, labels, descriptions, and distinct depth/glow values.

- [ ] **Step 1: Implement the definitions**

  Add the four exact labels and descriptions from the spec. Use distinct parameter combinations for prism blue, orbit aqua, armor graphite, and neon violet. Keep all existing definitions unchanged.

- [ ] **Step 2: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: FAIL only on missing CSS and workbench selectors.

### Task 3: Add 3D material CSS and workbench states

**Files:**
- Modify: `core/style-options.css`
- Modify: `core/style-presets.css`
- Test: `tests/style_presets_test.cjs`

**Interfaces:**
- Consumes: the four `data-style-preset` values written by the existing apply flow.
- Produces: material recipes, explicit 3D context, reduced-motion-safe hover depth, and active workbench states.

- [ ] **Step 1: Add material and 3D hooks**

  Add one rule per ID after the generic material rule. Each rule must set `--cu-material`, `--cu-shadow`, `perspective`, and `transform-style:preserve-3d`. Add a shared hover selector for common surfaces that uses a short `translateZ`/lift transition only for hover-capable pointers, and disable the transition in the reduced-motion media query.

- [ ] **Step 2: Add readable workbench states**

  Add one active state per ID. Keep prism/orbit light, and explicitly set label/output/select colors for the dark armor and neon states.

- [ ] **Step 3: Run the focused contract test**

  Run: `node tests/style_presets_test.cjs`

  Expected: PASS with 18 presets, 59 components, and 1062 combinations.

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

  Open the workbench, apply `棱镜深域` to one control and inspect its material, perspective, and transform-style values. Then batch apply `切面装甲`, verify 59 controls, and clear all overrides back to zero.

- [ ] **Step 3: Review and commit**

  Review the diff and commit the verified implementation:

  ```bash
  git add core/style-presets.js core/style-options.css core/style-presets.css tests/style_presets_test.cjs docs/superpowers/specs/2026-12-31-3d-style-preset-pack-design.md docs/superpowers/plans/2026-12-31-3d-style-preset-pack.md
  git commit -m "feat: add 3d style preset pack"
  ```
