# Table View Configuration Design

## Intent

给三维风格表格增加可操作的视图配置，让业务用户在同一张表上快速切换字段密度和列显示范围，而不必修改初始化代码。

## Goals

- 提供可见列菜单：逐列显示/隐藏，至少保留一列可见。
- 提供舒适/紧凑两种行密度，并触发已有 `candy:style` 机制重新测量虚拟列表。
- 提供“重置视图”，恢复初始化列显隐和舒适密度。
- 暴露 `getViewConfig()`、`setViewConfig()` 和 `resetViewConfig()`，便于宿主应用保存或恢复自己的视图状态。
- 保留现有搜索、排序、批量动作、详情抽屉和三维材质行为。

## Non-goals

- 本轮不做拖拽列排序、服务端保存或 localStorage 持久化。
- 本轮不改变列数据、列宽和排序规则。
- 未配置视图工具时，已有表格的渲染和 API 不受影响；默认会显示工具栏以提供新能力。

## Approaches

1. 只提供列显隐：实现简单，但不能应对大屏和密集业务表之间的快速切换。
2. 列显隐 + 密度切换 + 重置（采用）：覆盖最常见的业务表操作，状态边界清晰，复用现有材质工具栏和 `candy:style` 事件。
3. 完整列编排和本地持久化：体验更强，但会引入拖拽排序、版本迁移和持久化冲突，本轮不采用。

## Design

Table 创建时记录初始列配置和初始 `rowHeight`。视图工具栏使用原生按钮与复选框；列复选框变更后只更新 `column.hidden` 并重绘表头和行，隐藏列不参与排序按钮、单元格渲染和导出的列配置。密度按钮把行高切换为 36（舒适）或 28（紧凑），通过 `candy:style` 事件通知外层并重新测量虚拟列表。

`getViewConfig()` 返回 `{columns:[{key,hidden}],density:'comfortable'|'compact'}` 的副本；`setViewConfig()` 接受同样结构并忽略不存在的列，若配置会隐藏全部列则保留第一列可见；`resetViewConfig()` 恢复初始化状态。

工具栏使用现有表格材质映射：`holo-sheet -> holo-viewbar`、`ceramic-grid -> ceramic-viewbar`、`neon-rails -> neon-viewbar`。Material Studio 的设备表显示“列视图”和“紧凑模式”操作，并在状态栏反馈当前配置。

## Constraints and acceptance

- 所有用户可见文本使用 `textContent` 或原生控件属性写入。
- 详情抽屉和批量工具栏必须继续工作。
- 契约测试覆盖 API、最小可见列保护、密度值、工具栏材质标记和 Material Studio 接入。
- 现有回归测试、语法检查和 `git diff --check` 必须通过。
