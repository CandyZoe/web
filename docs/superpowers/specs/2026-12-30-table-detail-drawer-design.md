# 数据表详情抽屉设计

## 意图

把表格行级“查看”动作变成可复用的详情体验：用户在数据表中查看一条记录时，不离开当前查询上下文即可看到完整信息，并保留三维材质语言。

## 目标

- Table 支持配置 `detailView(row, context)`，返回标题、摘要和字段列表。
- 提供 `openDetail(rowId)`、`closeDetail()`、`isDetailOpen()` API。
- 当配置详情且行操作 id 为 `inspect`（可由 `detailAction` 覆盖）时，自动打开详情抽屉，同时继续发出 `rowAction` 事件。
- Material Studio 的设备表接入真实详情内容，并提供全息、陶瓷、霓虹三种抽屉材质样式。
- 支持 Escape、关闭按钮和无记录时的安全失败。

## 非目标

- 不做详情编辑、保存或后端写入。
- 不替代现有 Modal 组件，不改变普通 row action 的事件语义。
- 不引入富文本或 HTML 注入；标题、字段标签和值全部使用 textContent。

## 方案

候选方案包括列配置、独立详情页面和表内侧边抽屉。本轮选择表内侧边抽屉，因为它复用现有行操作、保持查询上下文、实现成本小，并能直接展示三维材质差异。

## 设计

- `detailView(row, context)` 返回 `{title, subtitle, fields:[{label,value}]}`；缺失字段按空值展示为 `—`。
- Table 创建原生 `<dialog>`，内部使用 `.ctable14-detail-panel`；详情状态由 `detailRowId` 管理。
- `openDetail` 读取 `rowCache`，调用 `detailView`，渲染文本内容并发出 `detailOpen`；`closeDetail` 发出 `detailClose`。
- 抽屉变体由当前 Table variant 映射：`holo-sheet → holo-drawer`、`ceramic-grid → ceramic-drawer`、`neon-rails → neon-drawer`。
- Material Studio 的 `inspect` 动作自动打开抽屉；详情内容包含设备编号、状态、读数、区域和动作提示。

## 约束

- 继续使用现有原生 DOM、CustomEvent 和 CSS。
- 详情必须安全地写入 textContent，不接受 HTML 字符串渲染。
- 未配置 `detailView` 时，现有 row action 只发事件，不改变行为。

## 验收

- 配置详情后，调用 `openDetail` 能打开正确记录；不存在的 id 返回 false。
- 点击 `inspect` 会同时触发行操作事件和详情打开事件。
- Escape/关闭按钮关闭抽屉并发出 `detailClose`。
- 主题切换后详情抽屉样式同步，现有表格和批量动作回归继续通过。
