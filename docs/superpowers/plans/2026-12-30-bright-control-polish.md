# Bright Workbench and Control Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Brighten the main explorer and polish the existing controls without changing behavior or registry contracts.

**Architecture:** Load a bright explorer-shell override after `docs/explorer-cockpit.css`, and load a shared material-polish override after the existing component/theme styles in both entry pages.

**Tech Stack:** Native CSS, existing HTML shell, Node.js source contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-bright-control-polish-design.md`

## Global constraints

- Work stays on `main` as requested.
- No JavaScript or component registration changes.
- Registry remains 59 components / 1007 variants.
- Keep theme-specific preview variables and responsive behavior intact.

### Task 1: Define the visual contract

**Files:**
- Create: `tests/bright_control_polish_test.cjs`

1. Assert both entry pages load the shared material polish.
2. Assert the explorer loads the bright shell after the cockpit layer.
3. Assert bright shell tokens, common control selectors, focus treatment, and reduced motion are present.
4. Run the test and confirm it fails before the new styles are wired.

### Task 2: Implement bright shell and control polish

**Files:**
- Create: `docs/explorer-bright.css`
- Create: `core/bright-material-polish.css`
- Modify: `index.html`
- Modify: `material-studio.html`

1. Add the bright explorer shell with readable text, frost panels, cyan/violet accents, and preserved grid depth.
2. Add shared control polish for buttons, inputs, toggles, tabs, cards, tables, feedback surfaces, hover/active states, and brighter dark-material tokens.
3. Keep decorative layers pointer-transparent and add reduced-motion fallbacks.
4. Run focused contract, syntax, and diff checks.

### Task 3: Full regression and commit

1. Run registry, scene, workbench, table, style, preset, and syntax checks.
2. Inspect the explorer render and console logs.
3. Review for CSS leakage, contrast, responsive safety, and preserved theme identity.
4. Commit with message `feat: brighten explorer and polish controls`.
