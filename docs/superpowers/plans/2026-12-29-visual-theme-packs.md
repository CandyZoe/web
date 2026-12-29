# Material Studio Visual Theme Packs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add three complete 3D visual theme packs to Material Studio while preserving existing component APIs, registered variants, and runtime behavior.

**Architecture:** Keep visual theme IDs separate from component variant IDs. `docs/material-studio.js` will map each visual theme to an existing base variant and a WebGL scene theme; `core/themes/visual-packs.css` will scope new surface/state styling under `data-candy-theme`; `core/scene.js` will add the three new scene palettes to the existing lifecycle.

**Tech Stack:** Vanilla JavaScript, WebGL shader runtime, scoped CSS custom properties, static Node.js CommonJS tests.

**Spec:** `docs/superpowers/specs/2026-12-29-visual-theme-packs-design.md`

## Global Constraints

- Preserve `obsidian`, `porcelain-3d`, and `levitation`.
- Do not change the existing component API or register new variants for all components.
- Keep the registry at 41 components and 819 registered component variants.
- Load the new theme CSS after `core/premium-material-v3.css`.
- Keep WebGL fallback, motion preferences, context recovery, and reduced-motion behavior on the existing runtime path.
- Do not add external dependencies or image/texture assets.

## Review Focus

- Visual theme IDs must never be passed directly to `instance.setVariant`; test the explicit base-variant mapping in the Material Studio integration test.
- A missing/disabled WebGL context must not prevent CSS theme switching; test the scene bridge’s fallback path and keep CSS scoped to the shell.
- Existing theme IDs must keep their current scene and component mappings; test all six scene themes and the three legacy base variants.
- Reduced-motion must remove animation without removing visual material tokens; test the theme CSS includes scoped reduced-motion rules.
- The six-button selector must remain accessible and responsive; test button count, `aria-pressed` wiring, CSS loading, and responsive selectors statically.

---

### Task 1: Lock the six-theme contract with failing tests

**Files:**
- Modify: `tests/scene_test.cjs`
- Modify: `tests/material_scene_test.cjs`
- Modify: `tests/material_studio_registry_test.cjs`

**Interfaces:**
- Consumes: existing `CandyScene.themes`, Material Studio HTML/script text, and existing registry counts.
- Produces: executable assertions for the six scene themes, visual-to-base variant mapping, CSS resource reference, and preserved registry counts.

- [ ] **Step 1: Write the failing scene-theme test**

Extend the scene test to create and switch to `holographic`, `titanium`, and `pearl`; assert each appears in `CandyScene.themes` and in `scene.status.theme`; keep the unknown-theme assertion.

- [ ] **Step 2: Run the scene test and verify it fails**

Run: `node tests/scene_test.cjs`

Expected: FAIL because the three new scene themes are not present in `core/scene.js`.

- [ ] **Step 3: Write the failing Material Studio mapping assertions**

Extend `tests/material_scene_test.cjs` to assert:

  - `core/themes/visual-packs.css` is linked after `core/premium-material-v3.css`.
  - The HTML contains six `[data-style]` buttons, including `holographic`, `titanium`, and `pearl`.
  - The script contains `variant` and `scene` definitions for the new themes.
  - `setTheme` calls `scene.setTheme(themes[id].scene)` and `instance.setVariant(themes[id].variant)` rather than passing the visual ID directly.

- [ ] **Step 4: Run the integration test and verify it fails**

Run: `node tests/material_scene_test.cjs`

Expected: FAIL because the new stylesheet, buttons, and mapping contract do not exist yet.

- [ ] **Step 5: Pin registry preservation**

Keep the existing assertions in `tests/material_studio_registry_test.cjs` and add an assertion that the preview does not require `holographic`, `titanium`, or `pearl` as component variants. This protects the 819-variant boundary.

- [ ] **Step 6: Commit the failing contract tests**

```bash
git add tests/scene_test.cjs tests/material_scene_test.cjs tests/material_studio_registry_test.cjs
git commit -m "test: define visual theme pack contract"
```

---

### Task 2: Add the three WebGL scene themes

**Files:**
- Modify: `core/scene.js`
- Test: `tests/scene_test.cjs`

**Interfaces:**
- Consumes: existing `THEMES` table and `setTheme(next)` validation.
- Produces: `CandyScene.themes` containing `obsidian`, `porcelain-3d`, `levitation`, `holographic`, `titanium`, and `pearl`; existing scene methods accept all six IDs.

- [ ] **Step 1: Implement the minimal scene theme entries**

Add the following entries to `THEMES` without changing shader uniforms or lifecycle code:

  - `holographic`: black/navy base, purple-blue middle, cyan accent, speed around `0.9`, grid around `14`, glow around `1.2`.
  - `titanium`: charcoal/cold-gray base, steel middle, blue-white accent, speed around `0.36`, grid around `11`, glow around `0.62`.
  - `pearl`: warm white/light-blue base, pearl middle, soft pink-blue accent, speed around `0.22`, grid around `7`, glow around `0.44`.

Keep values as hex colors and numeric values compatible with the existing shader path.

- [ ] **Step 2: Run the scene test to verify it passes**

Run: `node tests/scene_test.cjs`

Expected: `scene runtime tests: 12 passed` or the updated count if the new test adds cases.

- [ ] **Step 3: Run syntax validation**

Run: `node --check core/scene.js`

Expected: exit code 0.

- [ ] **Step 4: Commit the scene theme implementation**

```bash
git add core/scene.js tests/scene_test.cjs
git commit -m "feat: add visual theme pack scenes"
```

---

### Task 3: Wire visual theme metadata and the six-theme selector

**Files:**
- Modify: `docs/material-studio.js`
- Modify: `material-studio.html`
- Modify: `tests/material_scene_test.cjs`

**Interfaces:**
- Consumes: the six scene IDs from Task 2 and existing `instances`, `scene`, title, subtitle, and selector elements.
- Produces: a `themes` map where every entry has `{ title, subtitle, variant, scene, accent }`; `setTheme(id)` routes through that map; six accessible selector buttons.

- [ ] **Step 1: Add the explicit visual-to-base mapping**

Update the existing `themes` object so the legacy themes also have explicit mappings:

  - `obsidian`: `{ variant: 'obsidian', scene: 'obsidian' }`
  - `porcelain-3d`: `{ variant: 'porcelain-3d', scene: 'porcelain-3d' }`
  - `levitation`: `{ variant: 'levitation', scene: 'levitation' }`
  - `holographic`: base variant `levitation`, scene `holographic`
  - `titanium`: base variant `obsidian`, scene `titanium`
  - `pearl`: base variant `porcelain-3d`, scene `pearl`

Add Chinese display titles/subtitles and a visual `accent` token for the three new packs.

- [ ] **Step 2: Route theme changes through the definition**

Change `setTheme(id)` to use `const theme = themes[id]`, set the shell dataset and text from `theme`, call `scene.setTheme(theme.scene)`, and call `instance.setVariant(theme.variant)`. Update reset handling to restore the current theme through the same mapping rather than passing `current` directly to the scene or components.

- [ ] **Step 3: Extend the HTML selector**

Keep the three existing buttons in their current order and append buttons for `holographic`, `titanium`, and `pearl` with readable Chinese labels and correct initial `aria-pressed` state.

- [ ] **Step 4: Run the integration test to verify the bridge passes**

Run: `node tests/material_scene_test.cjs`

Expected: the mapping assertions pass except for the missing CSS resource, which is completed in Task 4.

- [ ] **Step 5: Run JavaScript syntax validation**

Run: `node --check docs/material-studio.js`

Expected: exit code 0.

- [ ] **Step 6: Commit the theme bridge**

```bash
git add docs/material-studio.js material-studio.html tests/material_scene_test.cjs
git commit -m "feat: map visual theme packs in material studio"
```

---

### Task 4: Add scoped high-fidelity CSS theme packs

**Files:**
- Create: `core/themes/visual-packs.css`
- Modify: `material-studio.html`
- Modify: `tests/material_scene_test.cjs`

**Interfaces:**
- Consumes: `data-candy-theme` on the Material Studio shell and the existing `data-variant` base styles from `premium-material-v3.css`.
- Produces: scoped CSS tokens and state rules for `holographic`, `titanium`, and `pearl` without affecting legacy themes or registry counts.

- [ ] **Step 1: Create the scoped token blocks**

Define per-theme token blocks under `.studio-shell[data-candy-theme="..."]` for page background, panel/surface, high/low edges, well, text/muted text, accent/active/on colors, glow, depth, radius, and shadow. Use the three material languages from the spec rather than only changing hue.

- [ ] **Step 2: Add shared high-fidelity control rules**

Scope rules to `.studio-shell[data-candy-theme="..."] .candy` and reuse existing component classes to emphasize Button, Input, Card, Tabs, Switch, Slider, Progress, Dialog/Modal, and Toast. Add coherent hover, active, focus-visible, disabled, checked, and selected states. Use pseudo-elements, gradients, inset/outset shadows, border highlights, and restrained transforms; do not create new component APIs.

- [ ] **Step 3: Add fallback and reduced-motion rules**

Ensure the CSS rules remain active when `.studio-scene--fallback` is present. Add scoped `@media (prefers-reduced-motion: reduce)` and `[data-candy-motion="reduce"]` rules that disable animation/transition while retaining the material tokens and focus states.

- [ ] **Step 4: Load the stylesheet after v3**

Add `<link rel="stylesheet" href="core/themes/visual-packs.css">` immediately after `core/premium-material-v3.css` in `material-studio.html`.

- [ ] **Step 5: Run the integration and registry tests**

Run: `node tests/material_scene_test.cjs; node tests/material_studio_registry_test.cjs`

Expected: both pass; the registry remains at 41 components, 819 variants, and 17 legacy CandyUI themes.

- [ ] **Step 6: Commit the CSS theme packs**

```bash
git add core/themes/visual-packs.css material-studio.html tests/material_scene_test.cjs
git commit -m "style: add holographic titanium and pearl theme packs"
```

---

### Task 5: Full verification and handoff

**Files:**
- Verify: `core/scene.js`
- Verify: `docs/material-studio.js`
- Verify: `material-studio.html`
- Verify: `core/themes/visual-packs.css`
- Verify: `tests/*.cjs`

**Interfaces:**
- Consumes: all completed tasks.
- Produces: verified A-scope implementation ready for review before planning B.

- [ ] **Step 1: Run all static/runtime tests**

Run:

```powershell
node tests/scene_test.cjs
node tests/material_scene_test.cjs
node tests/material_studio_registry_test.cjs
node --check core/scene.js
node --check docs/material-studio.js
git diff --check
```

Expected: all commands pass, with no whitespace errors and no change to the component registry counts.

- [ ] **Step 2: Attempt the browser smoke test when the local dependency is available**

Run: `python tests/material_studio_test.py`

Expected: the Material Studio page loads, all six themes can be clicked, the scene status stays usable in WebGL or CSS fallback, and no console error blocks control mounting. If Playwright is unavailable, record that limitation rather than claiming browser validation.

- [ ] **Step 3: Review the diff against the spec**

Check that new CSS is shell-scoped, the visual IDs never become component variant IDs, legacy themes remain unchanged, and reduced-motion/fallback behavior remains available.

- [ ] **Step 4: Commit final verification adjustments if needed**

```bash
git status --short
```

Only commit if verification required a tracked adjustment; otherwise leave the working tree clean after the task commits.

