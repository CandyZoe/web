# Workbench Controls Expansion Design

## Intent

继续扩充 CandyUI 控件库的功能边界，面向高密度工作台补齐快速操作、计划排程和多维指标分析三类能力。控件要有真实交互和稳定 API，而不是仅增加静态样式卡片。

## New controls

### Command

命令面板，接收分组命令列表，支持输入过滤、上下键选择、Enter 执行、Escape 清空/关闭，并发出 `execute` 事件。公开 `setItems()`、`focus()`、`clear()` 和 `disable()`。

### Gantt

任务排程时间轴，按日期范围绘制任务条、进度和里程碑，支持点击任务选中、左右键切换任务和 `select` 事件。公开 `setItems()`、`setRange()`、`getValue()` 和 `disable()`。

### Radar

多维指标雷达图，使用原生 SVG 绘制网格、数据多边形和维度标签，支持点击/键盘选择指标维度并发出 `select` 事件。公开 `setData()`、`getValue()`、`selectDimension()` 和 `disable()`。

## Goals

- 三个控件都能独立注册、渲染、销毁并响应 `variantChanged`。
- 默认样式体现三维层次，并提供全息、陶瓷、霓虹变体及现有高级主题变体。
- Material Studio 提供可操作样例和事件反馈。
- 保持原生 DOM/SVG、可访问标签和无外部依赖。

## Non-goals

- 本轮不接后端、持久化或第三方命令/图表库。
- Command 不做权限系统；Gantt 不做拖拽排程；Radar 不做连续时间动画和复杂图表配置。

## Approaches

1. 只增加静态展示卡：开发快，但不增加真实控件能力，无法满足“功能”扩展目标。
2. 三个轻量原生控件各自实现核心交互（采用）：覆盖操作、排程、分析三类工作台场景，API 小而稳定，适配现有 CandyUI 注册体系。
3. 引入第三方命令面板/图表库：能力完整，但会增加依赖、包体积和与现有三维视觉系统的耦合，本轮不采用。

## Constraints and acceptance

- 所有用户可见文本使用 `textContent`、原生属性或 SVG 属性写入，不使用 `innerHTML`。
- Command 的过滤结果必须有键盘路径和 `aria-activedescendant` 或等价选中语义。
- Gantt 任务条必须有 `aria-label`，键盘可切换任务。
- Radar 使用 `role="img"` 或等价可访问语义，并为可选维度提供按钮/键盘路径。
- 旧有 44 类控件回归不受影响；目录与 Material Studio 组件数增加到 47。
- 契约测试覆盖注册、核心 API、事件、无障碍标记、脚本/样式引用和演示配置。
