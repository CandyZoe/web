# Material, Light, and Sequencer Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add Materialeditor, Lightstudio, and Sequencer as native controls for the 3D workbench.

**Architecture:** Each control is a self-contained `CandyUI.register()` module with native DOM rendering, normalized state, and existing `signal` / `emit` lifecycle. Integration adds explicit resources and Material Studio options only.

**Tech Stack:** Native JavaScript DOM/Keyboard APIs, CSS, CandyUI registry, Node.js contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-material-light-sequencer-controls-design.md`

## Global constraints

- New registrations: `materialeditor`, `lightstudio`, `sequencer`.
- No external dependencies and no new control uses `innerHTML`.
- Registry becomes 59 components / 1007 variants.
- Work stays on `main`, as explicitly requested for this project.

## Review focus

- Material and light numbers clamp to their valid ranges; malformed writes preserve the last valid value.
- Sequencer unknown track IDs do not emit invalid changes; time stays inside the configured duration; play / pause state is deterministic.
- All three disabled states block user changes while preserving readable state.

---

### Task 1: Implement the three independent controls

**Files:**
- Create: `components/materialeditor/materialeditor.js`
- Create: `components/lightstudio/lightstudio.js`
- Create: `components/sequencer/sequencer.js`
- Create: `tests/material_light_sequencer_controls_test.cjs`

**Steps:**

1. Write the failing source contract test for registration, APIs, events, accessibility, and no `innerHTML`.
2. Run it and confirm failure because the source files do not exist.
3. Implement Materialeditor, Lightstudio, and Sequencer with normalized state, native rendering, disabled behavior, and public APIs.
4. Run the focused contract and syntax checks; all must pass.

### Task 2: Add 3D styles, library references, Studio demos, and registry expectations

**Files:**
- Create: `components/materialeditor/materialeditor.css`
- Create: `components/lightstudio/lightstudio.css`
- Create: `components/sequencer/sequencer.css`
- Create: `tests/material_light_sequencer_integration_test.cjs`
- Modify: `index.html`
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Modify: `tests/material_studio_registry_test.cjs`

**Steps:**

1. Write integration assertions and update registry expectations to 59 / 1007.
2. Run integration and registry tests and confirm they fail before wiring.
3. Add styles, resource references, three Material Studio panels/options, and registry counts.
4. Run focused integration tests and `git diff --check`.

### Task 3: Full regression and commit

1. Run the existing table, scene, flagship, preset, style, and syntax checks plus the new tests.
2. Review changed files for scope, accessibility, no new `innerHTML`, and correct `main` status.
3. Commit with message `feat: add material light and sequencer controls`.
