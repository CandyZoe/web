# Functional and 3D Style Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Add useful remote-data and async-loading behavior while shipping three visible 3D style families across the flagship controls.

**Architecture:** Extend the existing native-JS `CandyTable14` and Cascader implementations without changing the render contract. Register three style IDs in the existing component maps and style them in the loaded flagship stylesheet; wire a small real Form→Table scenario in Material Studio.

**Tech Stack:** Browser-native JavaScript, CSS, CustomEvent, AbortController, Node static contract tests.

**Spec:** `docs/superpowers/specs/2026-12-29-functional-style-expansion-design.md`

## Global Constraints

- Preserve existing `CandyUI.<name>.render({...})` APIs and old variant IDs.
- No dependency or backend changes.
- Remote loaders remain opt-in; local Table behavior stays unchanged when `loadData` is absent.
- Async Cascader loading must guard both abort-aware and abort-ignorant callbacks.

## Review Focus

- A remote loader returning `{rows,total}` must paginate from the server total, not only the current page.
- A failed remote request must leave a visible error state and allow `reload()`.
- A stale request resolving after a newer request must not replace current rows.
- A Cascader loader resolving after cancellation must not mutate the tree.
- Existing component variants and local table filtering must remain intact.

---

### Task 1: Contracts for functional and style expansion

**Files:**
- Create: `tests/functional_style_expansion_test.cjs`

- [ ] Assert the three new style IDs are registered in all 10 flagship component files and loaded by `core/flagship-variants.css`.
- [ ] Assert Table exposes `loadData`, `reload`, `setQuery`, `getQuery`, remote state text, `{items|rows,total}` handling, and abort/request-token guards.
- [ ] Assert Cascader exposes automatic `loadChildren` click flow, `AbortController`, `loaded`/loading state, and stale-result protection.
- [ ] Assert Material Studio contains a Form→Table scenario hook and the new local theme metadata.
- [ ] Run the test and confirm it fails because the new contracts are absent.
- [ ] Commit the red contract test.

### Task 2: Remote Table data source

**Files:**
- Modify: `core/table14.js`
- Modify: `components/table/table.js` only if registration metadata needs adjustment
- Test: `tests/functional_style_expansion_test.cjs`

- [ ] Add opt-in remote state, query, total, request controller, and request sequence variables.
- [ ] Implement `loadData(params)`, accepting an array or `{items|rows,total}`, with loading/error/empty rendering and `loaded`/`loadError` events.
- [ ] Route remote search, sort, page, and page-size changes through the loader while preserving local behavior when no loader is configured.
- [ ] Expose `reload`, `setQuery`, and `getQuery`; abort the previous request and ignore stale resolutions.
- [ ] Run the contract and syntax checks; commit the green Table feature.

### Task 3: Cascader automatic async loading

**Files:**
- Modify: `components/cascader/cascader.js`
- Test: `tests/functional_style_expansion_test.cjs`

- [ ] Add per-path loaded/loading state and an AbortController for the active load.
- [ ] On clicking a node without a children array, call `loadChildren(path,node,{signal})`, show loading, attach returned children, then select the path.
- [ ] Emit `loaded` and `loadError`; ignore stale/aborted results and preserve manual `loadChildren(path)` compatibility.
- [ ] Run the contract and syntax checks; commit the green Cascader feature.

### Task 4: Three new 3D style families

**Files:**
- Modify: 10 flagship component registration files under `components/`
- Modify: `core/flagship-variants.css`
- Modify: `docs/material-studio.js`
- Modify: `material-studio.html`
- Modify: `tests/parameter_preview_theme_test.cjs`
- Test: `tests/functional_style_expansion_test.cjs`

- [ ] Register `hologram-wire`, `ceramic-satin`, and `neon-grid` on Button, Card, Input, Select, Slider, Dial, Lever, Tabs, Modal, and Toast.
- [ ] Add shared 3D depth, edge, glow, reduced-motion, focus, and coarse-pointer CSS rules for the new families.
- [ ] Add three local Material Studio theme entries and theme buttons using the shared resolver.
- [ ] Extend the preview-theme contract to include all 11 local themes.
- [ ] Run the contract and registry/theme regressions; commit the style families.

### Task 5: Form→Table scenario and final verification

**Files:**
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Modify: `docs/material-studio.css`
- Test: `tests/functional_style_expansion_test.cjs`

- [ ] Add a compact “设备查询联动” panel with a query Form, status output, and Table host.
- [ ] Wire form submit to `table.reload/setQuery`, show loading/error/empty states, and use deterministic local demo data through the new loader API.
- [ ] Run all targeted Node tests, syntax checks, and `git diff --check`.
- [ ] Commit the scenario and update the spec/plan ledger.
