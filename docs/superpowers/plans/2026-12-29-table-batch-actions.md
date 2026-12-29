# 数据表批量动作 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 为远程数据表增加可复用批量动作工具栏，并在 Material Studio 中提供批量标记和 CSV 导出演示。

**Architecture:** Table 在现有选中缓存之上增加 `batchActions` 配置和 `runBatchAction` API，工具栏由表格自身渲染并通过 CustomEvent 报告状态。Material Studio 仅提供本地异步 action handler，主题通过 Table 专用 variant 映射到工具栏样式。

**Tech Stack:** 原生 JavaScript、DOM、CustomEvent、CSS、Node.js 静态契约测试。

**Spec:** `docs/superpowers/specs/2026-12-29-table-batch-actions-design.md`

## Global Constraints

- 不引入第三方依赖。
- 保持本地/远程表既有选择、查询、分页、排序 API 兼容。
- 不连接真实后端，不伪造持久化成功。
- 所有新行为必须先写失败测试，再实现。

## Review Focus

- 没有选中行时执行批量动作：必须拒绝且不改变状态。
- action 返回 Promise 时：按钮必须进入忙碌态，并在结束后恢复。
- action 抛错时：必须发出错误事件且保留选择。
- 主题切换时：工具栏样式必须与表格样式同步。
- 远程分页选择后执行：动作必须读取跨页缓存的完整选中行。

### Task 1: Table batch action contract

**Files:**
- Create: `tests/table_batch_actions_test.cjs`
- Modify: `core/table14.js`

**Interfaces:**
- Consumes: existing `getSelectedRows()` and `rowActions` behavior.
- Produces: `batchActions` option, `runBatchAction(id)`, `batchAction`, `batchActionError` events, and `.ctable14-batchbar` DOM.

- [ ] Write the failing static contract test for the option, API, events, disabled state, and async markers.
- [ ] Run `node tests/table_batch_actions_test.cjs` and verify it fails because the contract is absent.
- [ ] Implement the minimal batch toolbar and `runBatchAction(id)` in `core/table14.js`; use the selected-row snapshot and restore button state in `finally`.
- [ ] Run the contract test and existing table/style contracts; verify all pass.
- [ ] Commit `feat: add reusable table batch actions`.

### Task 2: Material Studio batch workflow

**Files:**
- Modify: `material-studio.html`
- Modify: `docs/material-studio.js`
- Modify: `components/table/table.js`
- Modify: `components/table/v15.css`
- Modify: `tests/table_actions_test.cjs`
- Modify: `tests/material_studio_registry_test.cjs`

**Interfaces:**
- Consumes: Table `batchActions`, `runBatchAction`, and batch events from Task 1.
- Produces: two demo actions, three toolbar variants, and theme mappings.

- [ ] Extend the static contract for the two demo actions, CSV feedback, three toolbar variants, and status copy.
- [ ] Run the focused contract and verify it fails before the studio wiring exists.
- [ ] Add the toolbar styles and register `holo-toolbar`, `ceramic-toolbar`, and `neon-toolbar`; map the three flagship themes.
- [ ] Add `batchActions` to the device table, including local async marking and CSV generation feedback.
- [ ] Run focused, registry, scene, functional, syntax, and diff checks.
- [ ] Commit `feat: wire table batch workflow into material studio`.

## Verification

Run:

```text
node tests/table_batch_actions_test.cjs
node tests/table_actions_test.cjs
node tests/functional_style_expansion_test.cjs
node tests/scene_test.cjs
node tests/material_scene_test.cjs
node tests/material_studio_registry_test.cjs
node tests/flagship_variants_test.cjs
node tests/flagship_theme_integration_test.cjs
node --check core/table14.js
node --check docs/material-studio.js
git diff --check
```

Expected: all commands exit 0; registry total increases by 3 table variants and no existing component count changes.
