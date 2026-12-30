# Explorer Visual Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a persistent bright/cockpit visual mode switch to the Explorer shell without changing component behavior.

**Architecture:** Keep the existing bright shell as the default. Add a small stateful toggle in `docs/explorer.js`, expose the current mode through `body[data-visual-mode]`, and layer scoped cockpit overrides in a standalone stylesheet loaded last by `index.html`.

**Tech Stack:** Native HTML, CSS, browser JavaScript, Node.js source-contract tests.

**Spec:** `docs/superpowers/specs/2026-12-30-explorer-visual-mode-design.md`

## Global Constraints

- “默认使用明亮工作台，降低长时间浏览控件时的视觉负担。”
- “通过 `localStorage` 记住用户选择；存储不可用时仍能正常使用页面。”
- “模式样式单独文件维护，避免污染 Material Studio。”
- “不直接读取或写入 `innerHTML` 来实现切换状态。”
- “现有回归测试必须保持通过。”

## Review Focus

- Missing or malformed saved values must fall back to bright mode; covered by source-contract assertions for normalization and default state.
- `localStorage` access errors must not break Explorer startup; covered by the guarded persistence contract.
- The toggle must remain keyboard-visible and expose its state; covered by `aria-pressed`, focus styling, and button assertions.
- Cockpit overrides must not leak into Material Studio; covered by the page-local stylesheet link and scoped selector assertions.
- Reduced-motion users must not receive forced transitions; covered by the visual mode stylesheet contract.

---

### Task 1: Add the visual mode contract test

**Files:**
- Create: `tests/explorer_visual_mode_test.cjs`

**Interfaces:**
- Produces the source-level contract for `#visualModeToggle`, `docs/explorer.js`, and `docs/explorer-visual-modes.css`.

- [ ] **Step 1: Write the failing test**

  Assert the new toggle markup, stylesheet order, persistence key, `data-visual-mode` state, `aria-pressed` updates, both mode names, scoped cockpit selectors, and reduced-motion handling.

- [ ] **Step 2: Run the test to verify it fails**

  Run: `node tests/explorer_visual_mode_test.cjs`

  Expected: FAIL because the toggle, visual mode stylesheet, and state logic do not exist yet.

### Task 2: Implement the persistent toggle and scoped cockpit overrides

**Files:**
- Modify: `index.html`
- Modify: `docs/explorer.js`
- Create: `docs/explorer-visual-modes.css`

**Interfaces:**
- Consumes: the existing Explorer initialization flow and `body.explorer-body` shell.
- Produces: `body.dataset.visualMode`, `#visualModeToggle`, and the `candyui-explorer-visual-mode` persistence key.

- [ ] **Step 1: Add the header toggle markup and load the mode stylesheet after the bright shell styles.**
- [ ] **Step 2: Add guarded read/apply/toggle logic in `docs/explorer.js` using `textContent` and attributes for state updates.**
- [ ] **Step 3: Add scoped cockpit overrides for the shell, navigation, hero, search, cards, gallery, inspector, footer, focus, and reduced motion.**
- [ ] **Step 4: Run `node tests/explorer_visual_mode_test.cjs` and verify PASS.**

### Task 3: Run regression, inspect the page, and commit

**Files:**
- Modify: `.superpowers/sdd/2026-12-30-explorer-visual-mode/progress.md` (ignored ledger only)

- [ ] **Step 1: Run the complete existing regression list plus `node --check docs/explorer.js` and `git diff --check`.**
- [ ] **Step 2: Start the static server and inspect default bright mode, toggle state, reload persistence, and cockpit mode in the browser; verify no console errors.**
- [ ] **Step 3: Stage the feature files and commit with `feat: add explorer visual mode switch`.**
- [ ] **Step 4: Re-run the regression list against the commit and inspect `git diff HEAD^ HEAD --check`.**
