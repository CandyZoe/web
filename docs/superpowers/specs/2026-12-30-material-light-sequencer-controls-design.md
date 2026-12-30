# Material, Light, and Sequencer Controls Design

## Intent

把 CandyUI 三维工作台从“对象可编辑”继续推进到“对象如何呈现、如何打光、如何播放”。本轮增加材质、灯光和动画时间轴三个可复用控件，为 WebGL 场景提供清晰的参数入口和运行时反馈。

## New controls

### Materialeditor

PBR 材质编辑器，提供基础色、金属度、粗糙度、自发光、透明度和混合模式。公开 `setValue()`、`getValue()`、`reset()`、`disable()`，发出 `change` 事件。

### Lightstudio

灯光控制面板，提供点光 / 平行光 / 聚光灯类型、颜色、强度、距离、角度、阴影开关。公开 `setValue()`、`getValue()`、`reset()`、`disable()`，发出 `change` 事件。

### Sequencer

动画时间轴，显示轨道和关键帧，支持时间跳转、播放 / 暂停、循环和复位。公开 `setTracks()`、`setTime()`、`getValue()`、`play()`、`pause()`、`reset()`、`disable()`，发出 `timeChange` 和 `playState` 事件。

## Goals

- 三个控件都是独立的 `CandyUI.register()` 模块，使用原生 DOM 和现有主题机制。
- 数值输入统一限幅，播放状态可读，时间轴在无轨道时仍提供可用空状态。
- Material Studio 提供可操作示例，控件总数从 56 增加到 59，注册样式从 986 增加到 1007。
- 所有用户可见文本使用 `textContent` 或原生属性，新控件不使用 `innerHTML`。

## Non-goals

- 本轮不绑定真实材质、灯光或动画引擎对象，不引入 WebGL 状态管理器。
- 不实现曲线编辑、关键帧拖拽、文件导入或物理灯光计算；这些属于后续场景运行时层。

## Approaches

1. 只增加静态参数卡：开发快，但无法形成可复用的运行时控制。
2. 三个轻量原生控件分别维护规范化状态并通过事件对接：采用，能覆盖材质、灯光、动画三个工作流环节且保持低耦合。
3. 绑定某个第三方 3D 编辑器：交互更完整，但会引入依赖和渲染状态耦合，本轮不采用。

## Constraints and acceptance

- Materialeditor 和 Lightstudio 的数值字段必须有 `aria-label`、`min`、`max` 和可读当前值。
- Sequencer 的时间滑轨必须有 `aria-label`，播放按钮必须暴露 `aria-pressed`，轨道关键帧必须有可访问名称。
- 禁用状态必须阻断用户变更但保留当前可读值。
- 新增契约测试覆盖注册、公开 API、事件、无障碍标记、资源引用和演示配置。
