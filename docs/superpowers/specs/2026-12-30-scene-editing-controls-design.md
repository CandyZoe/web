# Scene Editing Controls Design

## Intent

补齐 CandyUI 三维工作台中从场景层级到对象变换、再到资源选择的连续操作链。新控件服务于 WebGL 场景编辑和运行时调试，不替代已有表格、表单或视口工具条。

## New controls

### Scenegraph

场景树显示嵌套对象，支持选中节点、切换显隐、切换锁定和整体禁用。公开 `setNodes()`、`select()`、`toggleVisibility()`、`toggleLock()`、`getValue()` 和 `disable()`，发出 `select` / `change` 事件。

### Transform

三维对象变换面板，提供位置、旋转、缩放九个数值字段，以及 Local / World 坐标模式和复位。公开 `setValue()`、`getValue()`、`setMode()`、`reset()` 和 `disable()`，发出 `change` 事件。

### Assetbrowser

资源浏览器显示模型、材质、纹理等资源，支持类型筛选、关键词搜索和选中。公开 `setItems()`、`select()`、`filter()`、`getValue()` 和 `disable()`，发出 `select` / `change` 事件。

## Goals

- 三个控件都是独立的 `CandyUI.register()` 模块，使用原生 DOM 和现有主题机制。
- 场景树能表达嵌套层级，变换字段能限幅并保留可读状态，资源浏览器能在空结果时给出明确反馈。
- Material Studio 提供可操作示例，控件总数从 53 增加到 56，注册样式从 965 增加到 986。
- 所有用户可见文本使用 `textContent` 或原生属性，不在新控件中使用 `innerHTML`。

## Non-goals

- 本轮不连接真实 WebGL 场景对象、文件系统或远程资源服务。
- 不实现完整拖拽层级排序、三维 gizmo 拖拽或资源上传；这些需要更大的场景状态协议。

## Approaches

1. 只增加静态场景树和参数卡：实现快，但无法形成可复用的编辑交互。
2. 三个轻量原生控件各自维护最小状态并通过事件对接：采用，能覆盖编辑工作流且保持低耦合。
3. 引入统一场景状态管理器：暂不采用，本轮控件可通过公开 API 组合，新增依赖会扩大 WebGL 层耦合面。

## Constraints and acceptance

- Scenegraph 节点按钮必须有可访问名称，显隐和锁定操作必须是独立按钮。
- Transform 数值输入必须带 `aria-label`，数值变更必须限幅并返回完整变换值。
- Assetbrowser 必须有搜索输入、筛选按钮、选中语义和空状态提示。
- 禁用状态必须阻断用户变更但保留当前可读值。
- 新增契约测试覆盖注册、公开 API、事件、无障碍标记、资源引用和演示配置。
