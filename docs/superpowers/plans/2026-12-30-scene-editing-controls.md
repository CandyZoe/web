# Scene Editing Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add Scenegraph, Transform, and Assetbrowser as native controls for the 3D workbench.

**Architecture:** Each control is a self-contained `CandyUI.register()` module with native DOM rendering, small state APIs, and existing `signal` / `emit` lifecycle. Integration adds explicit resources and Material Studio options only.

**Tech Stack:** Native JavaScript DOM/Keyboard APIs, CSS, CandyUI registry, Node.js contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-scene-editing-controls-design.md`

## Global constraints

- New registrations: `scenegraph`, `transform`, `assetbrowser`.
- No external dependencies and no new control uses `innerHTML`.
- Registry becomes 56 components / 986 variants.
- Work stays on `main`, as explicitly requested for this project.

## Review focus

- Scenegraph unknown IDs do not change selection or emit invalid events; nested children remain addressable.
- Transform number values are clamped, malformed values preserve the last valid value, and mode remains Local/World.
- Assetbrowser filters are deterministic, unknown selection IDs are ignored, and empty results retain an accessible empty state.
- All three disabled states block user changes while preserving readable state.

---

### Task 1: Implement the three independent controls

**Files:**
- Create: `components/scenegraph/scenegraph.js`
- Create: `components/transform/transform.js`
- Create: `components/assetbrowser/assetbrowser.js`
- Create: `tests/scene_editing_controls_test.cjs`

**Steps:**

1. Write the failing source contract test for registration, APIs, events, accessibility, and no `innerHTML`.
2. Run it and confirm failure because the source files do not exist.
3. Implement Scenegraph, Transform, and Assetbrowser with normalized state, native rendering, disabled behavior, and public APIs.
4. Run the focused contract and syntax checks; all must pass.

### Task 2: Add 3D styles, library references, Studio demos, and registry expectations

**Files:**
- Create: `components/scenegraph/scenegraph.css`
- Create: `components/transform/transform.css`
- Create: `components/assetbrowser/assetbrowser.css`
- Create: `tests/scene_editing_controls_integration_test.cjs`
- Modify: `index.html`
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Modify: `tests/material_studio_registry_test.cjs`

**Steps:**

1. Write integration assertions and update registry expectations to 56 / 986.
2. Run integration and registry tests and confirm they fail before wiring.
3. Add styles, resource references, three Material Studio panels/options, and registry counts.
4. Run focused integration tests and `git diff --check`.

### Task 3: Full regression and commit

1. Run the existing table, scene, flagship, preset, style, and syntax checks plus the new tests.
2. Review changed files for scope, accessibility, no new `innerHTML`, and correct `main` status.
3. Commit with message `feat: add scene editing controls`.
