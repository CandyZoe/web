# New Controls Expansion Design

## Intent

扩充 CandyUI 的控件类型边界，新增流程、数据可视化和布局容器三类不同于现有表单/反馈/表格的控件，让 UI 系统更适合真实业务工作台。

## New controls

### Kanban

多泳道任务板，支持任务卡拖拽到其他泳道、键盘移动、任务计数和 `move` 事件。公开 `setItems()`、`moveCard(cardId,laneId)`、`getValue()` 和 `disable()`。

### Heatmap

二维指标热力图，把 `rows`、`columns` 和 `{row,column,value,label}` 数据渲染为可访问的网格。支持 hover/focus 详情、`setData()`、`getValue()` 和 `selectCell(row,column)`，发出 `select` 事件。

### Splitter

可拖拽双面板布局，支持水平/垂直方向、最小尺寸、键盘方向键调整和 `resize` 事件。公开 `setSizes()`、`getSizes()`、`collapse(side)`、`disable()`。

## Goals

- 三个控件都能独立注册、渲染、销毁和响应 `variantChanged`。
- 默认样式体现三维层次，并提供全息、陶瓷、霓虹变体。
- Material Studio 增加真实可操作样例和事件反馈。
- 控件保持原生 DOM、可访问标签和无外部依赖。

## Non-goals

- 本轮不接后端、持久化或复杂图表引擎。
- Kanban 不做多选批处理；Heatmap 不做连续色阶编辑器；Splitter 不做多于两个面板的嵌套布局。

## Approaches

1. 只增加静态展示卡：接入快，但没有真正的新交互，不能体现控件库能力。
2. 三个轻量原生控件各自实现核心交互（采用）：覆盖流程、分析、布局三种使用场景，API 小而稳定，适配现有注册体系。
3. 引入第三方拖拽/图表库：能力更全，但会增加依赖、包体积和与现有 WebGL 材质系统的耦合，本轮不采用。

## Constraints and acceptance

- 所有用户可见文本使用 `textContent` 或原生属性写入。
- 拖拽必须有键盘替代路径；Heatmap 单元格必须有 `aria-label`；Splitter 分隔条必须有 `role="separator"` 和 `aria-valuenow`。
- 旧有 41 类控件回归不受影响；目录与 Material Studio 组件数增加到 44。
- 契约测试覆盖注册、核心 API、事件、脚本/样式引用和演示配置。
