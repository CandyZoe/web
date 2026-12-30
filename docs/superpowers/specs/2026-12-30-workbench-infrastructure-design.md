# Workbench Infrastructure Controls Design

## Intent

继续扩充 CandyUI 的工作台基础设施能力，补齐局部操作菜单、大数据量列表和节点关系画布三类控件。目标是让 UI 系统更适合真实设备控制、数据浏览和流程编排场景，而不是只增加外观变体。

## New controls

### Context Menu

可绑定到任意区域的右键/键盘菜单，支持菜单项禁用、快捷键提示、上下键选择、Enter 执行和 Escape 关闭。公开 `open(x,y)`、`close()`、`setItems()` 和 `disable()`，发出 `select` 事件。

### Virtual List

面向大数据量的窗口化列表，只渲染可视区域附近的条目，支持滚动、上下键选择、动态更新和选中事件。公开 `setItems()`、`scrollTo(index)`、`getValue()` 和 `disable()`。

### Workflow

原生 SVG 节点连线画布，支持节点选择、方向键移动焦点、边关系渲染和 `select` 事件。公开 `setData()`、`getValue()`、`selectNode(id)` 和 `disable()`。

## Goals

- 三个控件都能独立注册、渲染、销毁并响应 `variantChanged`。
- 默认样式体现三维层次，并提供全息、陶瓷、霓虹变体及现有高级主题变体。
- Material Studio 提供可操作样例和事件反馈。
- 保持原生 DOM/SVG、可访问标签和无外部依赖。

## Non-goals

- 本轮不接后端、持久化或第三方虚拟滚动/流程图库。
- Context Menu 不做多级嵌套菜单；Virtual List 不做可变高度测量；Workflow 不做拖拽连线或自动布局引擎。

## Approaches

1. 只增加静态容器：接入快，但没有真正的操作、性能或关系表达能力。
2. 三个轻量原生控件各自实现核心交互（采用）：覆盖局部操作、窗口化渲染和流程节点三类能力，API 小而稳定，适配现有 CandyUI 注册体系。
3. 引入第三方菜单/虚拟列表/流程图库：能力更全，但增加依赖和包体积，也会削弱现有原生 WebGL UI 系统的可控性，本轮不采用。

## Constraints and acceptance

- 所有用户可见文本使用 `textContent`、原生属性或 SVG 属性写入，不使用 `innerHTML`。
- Context Menu 必须有 `role="menu"` 和键盘路径。
- Virtual List 必须有 `role="listbox"`、可视窗口渲染和 `aria-setsize`/`aria-posinset`。
- Workflow 必须使用 `role="img"` 或等价语义，节点有可访问标签和键盘选择路径。
- 旧有 47 类控件回归不受影响；目录与 Material Studio 组件数增加到 50。
- 契约测试覆盖注册、核心 API、事件、无障碍标记、脚本/样式引用和演示配置。
