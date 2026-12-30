# 3D Workbench Controls Design

## Intent

继续扩充 CandyUI 的三维工作台能力，补齐视口操作、参数调试和运行状态反馈三类控件。它们服务于 WebGL 场景周边的实际操作，不与现有表单、表格、看板、流程图控件重复。

## New controls

### Viewport

三维视口工具条，提供相机预设、缩放、旋转模式和复位操作。公开 `setCamera()`、`getCamera()`、`reset()` 和 `disable()`，发出 `cameraChange` 事件。

### Inspector

属性检查器，按分组显示 number、text、select、toggle 属性，支持键盘编辑和 `change` 事件。公开 `setData()`、`getValue()`、`setValue()` 和 `disable()`。

### Notification

通知中心，显示未读计数和通知列表，支持按类型筛选、标记已读、全部已读和删除。公开 `setItems()`、`markRead()`、`markAllRead()`、`remove()` 和 `getValue()`，发出 `change` 事件。

## Goals

- 三个控件都能独立注册、渲染、销毁并响应 `variantChanged`。
- 默认样式体现三维层次，并提供全息、陶瓷、霓虹变体及现有高级主题变体。
- Material Studio 提供可操作样例和事件反馈。
- 保持原生 DOM、可访问标签和无外部依赖。

## Non-goals

- 本轮不接真实 WebGL 相机对象、后端通知推送或持久化。
- Viewport 不做完整轨道相机；Inspector 不做递归对象编辑器；Notification 不做消息中心路由。

## Approaches

1. 只增加场景截图和静态属性卡：开发快，但不能提升三维工作台的操作能力。
2. 三个轻量原生控件各自实现核心交互（采用）：覆盖视口、调试、反馈三类常用场景，API 小而稳定，适配现有 CandyUI 注册体系。
3. 引入第三方面板/状态管理库：功能更重，会增加依赖和与现有 WebGL 场景层的耦合，本轮不采用。

## Constraints and acceptance

- 所有用户可见文本使用 `textContent` 或原生属性写入，不使用 `innerHTML`。
- Viewport 操作按钮必须有 `aria-label` 和键盘路径。
- Inspector 字段必须有 `aria-label`，数值输入必须限幅。
- Notification 必须有 `role="status"` 或等价 live region、未读语义和可访问操作按钮。
- 旧有 50 类控件回归不受影响；目录与 Material Studio 组件数增加到 53。
- 契约测试覆盖注册、核心 API、事件、无障碍标记、脚本/样式引用和演示配置。
