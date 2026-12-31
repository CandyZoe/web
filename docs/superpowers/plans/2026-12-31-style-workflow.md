# Material Studio 全局风格工作流 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a batch style workflow to Material Studio without changing control behavior.

**Architecture:** Keep batch behavior in `docs/material-studio.js`, beside the existing single-control style bridge. The workflow delegates style application to `CandyUI.stylePresets` and uses the existing `customOptions`, picker synchronization, and preset snapshot paths.

**Tech Stack:** Native JavaScript, DOM events, existing CandyUI style API, Node contract tests, CSS.

**Spec:** `docs/superpowers/specs/2026-12-31-style-workflow-design.md`

## Global Constraints

- Batch operations must affect all 59 Material Studio control instances.
- Clear must preserve control values, themes, and interaction state.
- No backend, network synchronization, or new framework dependency.
- Develop directly on `main`, per the user's explicit instruction from the conversation.

## Review Focus

- Missing batch preset: command and button must fail before applying any partial update; covered by the workflow contract.
- Clear after a batch apply: every picker and root marker must reset; covered by browser acceptance and contract assertions.
- Existing per-control override: batch apply must replace only style overrides, not control options; covered by snapshot and workflow assertions.
- Saved scheme round-trip: batch styles must remain in the existing snapshot path; covered by existing preset contract plus workflow assertions.

## Tasks

### Task 1: Define the batch style workflow contract

**Files:**
- Create: `tests/material_style_workflow_test.cjs`
- Modify: `docs/superpowers/specs/2026-12-31-style-workflow-design.md`

- [ ] Write the failing contract for toolbar IDs, command IDs, batch apply, clear, count reporting, and synchronization.
- [ ] Run `node tests/material_style_workflow_test.cjs` and verify it fails because the workflow is not present.

### Task 2: Add batch workflow controls and runtime bridge

**Files:**
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`

- [ ] Implement `setStylePreset(name,id)`, `applyStylePresetToAll(id)`, `clearAllStylePresets()`, and `syncStyleWorkflow()` using the existing style API.
- [ ] Populate the global selector from `CandyUI.stylePresets.catalog()` and wire accessible buttons/status output.
- [ ] Add `style.apply-all` and `style.clear-all` command routing.

### Task 3: Polish and verify the workflow

**Files:**
- Modify: `core/style-presets.css`

- [ ] Add a compact light toolbar treatment with responsive behavior and focus states.
- [ ] Run the workflow contract, all Node contracts, syntax checks, and `git diff --check`.
- [ ] Browser-check batch apply and clear on Material Studio.

### Task 4: Review and commit

- [ ] Perform final diff/status review and commit to `main`.

## Verification Commands

```powershell
node tests/material_style_workflow_test.cjs
node tests/material_studio_preset_test.cjs
node tests/style_presets_test.cjs
node --check docs/material-studio.js
git diff --check
```
