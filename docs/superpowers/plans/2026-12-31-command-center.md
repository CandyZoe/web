# Material Studio Command Center Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect the existing Material Studio command panel to real workspace actions and add a safe global `Ctrl/Cmd + K` focus shortcut.

**Architecture:** Keep command routing in `docs/material-studio.js`, where current theme, preset, scene, and status-bar state already live. Add a minimal `reset` method to `core/scene.js` so the page can request a real scene reset without reaching into renderer internals; leave `components/command/command.js` generic.

**Tech Stack:** Native JavaScript, DOM events, CandyUI custom events, localStorage-backed presets, existing Node contract tests.

**Spec:** `docs/superpowers/specs/2026-12-31-command-center-design.md`

## Global Constraints

- Do not add dependencies.
- Do not add or change component registry variants.
- Do not intercept shortcuts while the user is editing an input, select, textarea, or contenteditable element.
- Keep WebGL and CSS fallback behavior intact.

## Review Focus

- Shortcut focus: editable controls must keep their native `Ctrl/Cmd + K` behavior.
- Command routing: an unknown command must report failure without throwing out of the event handler.
- Scene reset: the public scene API must reset observable pulse state without destroying the renderer.
- Preset save: command save must use the current preset name or the active theme title and preserve localStorage semantics.
- Existing commands: theme switching and event logging must remain functional after routing is added.

### Task 1: Command center contracts

**Files:**
- Create: `tests/material_studio_command_center_test.cjs`
- Test: `tests/material_studio_command_center_test.cjs`

**Interfaces:**
- Consumes the source-level behavior exposed by `docs/material-studio.js` and `core/scene.js`.
- Produces a focused regression contract for command IDs, shortcut guard, scene reset API, and preset save wiring.

- [ ] **Step 1: Write the failing test** for command IDs, `Ctrl/Cmd + K`, editable-element guard, `scene.reset`, and `preset.save`.
- [ ] **Step 2: Run `node tests/material_studio_command_center_test.cjs`** and confirm it fails because the command routing and scene reset API are absent.

### Task 2: Scene reset API

**Files:**
- Modify: `core/scene.js`
- Test: `tests/material_studio_command_center_test.cjs`

**Interfaces:**
- Produces `scene.reset()` returning a copied status object, clearing the transient pulse and reporting reason `reset` without destroying the renderer.

- [ ] **Step 1: Implement the smallest `reset()` method next to `pulse()` and expose it in both fallback and WebGL return objects.
- [ ] **Step 2: Run the focused contract and scene regression tests; confirm the reset behavior passes without changing existing scene lifecycle behavior.**

### Task 3: Material Studio command routing

**Files:**
- Modify: `docs/material-studio.js`
- Test: `tests/material_studio_command_center_test.cjs`

**Interfaces:**
- Consumes `scene.reset()`, `setTheme()`, `savePreset()`, `presetName`, `log`, and the existing `command` instance.
- Produces `executeStudioCommand(event)` behavior wired through the command instance `onAction` callback and a document-level `keydown` handler.

- [ ] **Step 1: Route `scene.reset`, `theme.obsidian`, and `preset.save`; report unknown or failed commands in `studioLog`.
- [ ] **Step 2: Add `Ctrl/Cmd + K` focus behavior with editable-element guard and `preventDefault()` only for the accepted shortcut.
- [ ] **Step 3: Run the focused contract and Material Studio preset/scene tests; confirm all command side effects are observable.**

### Task 4: Full verification and commit

**Files:**
- No additional production files.

- [ ] **Step 1: Run the full existing Node contract suite, JavaScript syntax checks, and `git diff --check`.**
- [ ] **Step 2: Inspect the browser page for command execution, shortcut focus, theme switching, and status feedback.**
- [ ] **Step 3: Commit the complete change as `feat: connect material studio command center`.**
