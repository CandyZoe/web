# Main Interface Cockpit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Give the CandyUI explorer a premium 3D-control-cabin visual identity without changing its behavior.

**Architecture:** Add one final CSS override layer for the explorer shell and verify its wiring with a small source contract test. Existing component styles and preview variables remain the source of truth inside preview stages.

**Tech Stack:** Native CSS, existing HTML shell, Node.js contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-main-interface-cockpit-design.md`

## Global constraints

- Work stays on `main`, as explicitly requested for this project.
- No new runtime dependency, image asset, or JavaScript behavior.
- Existing registry remains 59 components / 1007 variants.
- The new stylesheet is loaded after `docs/curation.css`.

### Task 1: Define the visual contract

**Files:**
- Create: `tests/main_interface_visual_test.cjs`

1. Assert the dedicated cockpit stylesheet exists and is linked by `index.html`.
2. Assert the major shell selectors, focus treatment, and reduced-motion rule are present.
3. Run the test and confirm it fails before the stylesheet is wired.

### Task 2: Implement the cockpit shell

**Files:**
- Create: `docs/explorer-cockpit.css`
- Modify: `index.html`

1. Add dark ambient lighting, technical grid, glass panels, neon accents, hero depth, card hover depth, responsive-safe controls, and accessible focus states.
2. Keep preview content readable and do not override component-specific theme variables.
3. Run the focused contract, syntax, and diff checks.

### Task 3: Full regression and commit

1. Run the existing registry, scene, control, style, and syntax checks plus the new visual contract.
2. Review the stylesheet for pointer-event safety, contrast, responsive behavior, and reduced motion.
3. Commit with message `feat: upgrade main interface cockpit visuals`.
