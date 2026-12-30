# 数据表详情抽屉 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 为 Table 增加安全、可复用的三维详情抽屉，并接入 Material Studio 的设备查看流程。

**Architecture:** Table 在自身 root 内创建原生 dialog，使用 `rowCache` 查找当前或跨页选中的记录，调用 `detailView` 生成纯文本字段。行操作保持原事件语义，并在 `inspect` 动作下自动打开抽屉；材质由现有表格 variant 映射到抽屉 variant。

**Tech Stack:** 原生 JavaScript、DOM、CustomEvent、CSS、Node.js 静态契约测试。

**Spec:** `docs/superpowers/specs/2026-12-30-table-detail-drawer-design.md`

## Global Constraints

- 不引入第三方依赖。
- 未配置 `detailView` 时保持现有 Table 行操作兼容。
- 详情内容只用 textContent 写入，禁止 innerHTML。
- 所有新行为先写失败测试，再实现。

## Review Focus

- `openDetail` 传入不存在的 id：返回 false，不打开空抽屉。
- `detailView` 抛错或返回空对象：抽屉仍可关闭，页面不崩溃。
- 详情字段包含 HTML 字符串：必须作为文本显示，不能执行或解析。
- 远程分页后查看缓存记录：必须展示正确的跨页行数据。
- 主题切换后打开详情：抽屉 variant 必须跟随当前表格材质。

### Task 1: Table detail drawer contract

**Files:**
- Create: `tests/table_detail_drawer_test.cjs`
- Modify: `core/table14.js`

**Interfaces:**
- Consumes: existing `rowActions`, `rowCache`, `setVariant` lifecycle.
- Produces: `detailView`, `openDetail`, `closeDetail`, `isDetailOpen`, `detailOpen`, `detailClose`, and `.ctable14-detail-dialog`.

- [ ] Write the failing static contract test for the option, API, dialog, safe text rendering, events, and inspect mapping.
- [ ] Run `node tests/table_detail_drawer_test.cjs` and verify it fails because the detail contract is absent.
- [ ] Implement dialog creation, detail rendering, inspect auto-open, close lifecycle, and variant mapping in `core/table14.js`.
- [ ] Run focused detail, batch, table, and syntax checks; verify all pass.
- [ ] Commit `feat: add reusable table detail drawer`.

### Task 2: Material Studio detail workflow and styles

**Files:**
- Modify: `components/table/table.js`
- Modify: `components/table/v15.css`
- Modify: `docs/material-studio.js`
- Modify: `tests/table_detail_drawer_test.cjs`
- Modify: `tests/material_studio_registry_test.cjs`

**Interfaces:**
- Consumes: Table `detailView`, `openDetail`, `detailOpen`, and `detailClose` from Task 1.
- Produces: three drawer variants and device detail content.

- [ ] Extend the focused contract for `holo-drawer`, `ceramic-drawer`, `neon-drawer`, and device detail fields.
- [ ] Run the focused contract and verify it fails before style/Studio wiring exists.
- [ ] Register the three drawer variants and add matching 3D dialog CSS.
- [ ] Add `detailView` to the device table and update status on detail open/close.
- [ ] Run full Node regression, syntax checks, and diff checks.
- [ ] Commit `feat: wire table detail drawer into material studio`.

## Verification

Run:

```text
node tests/table_detail_drawer_test.cjs
node tests/table_batch_core_test.cjs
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

Expected: all commands exit 0; registry total increases by 3 Table variants and no component count changes.
