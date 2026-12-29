# 三维场景控制台与运行时恢复设计

## 意图

在首轮三维场景层的基础上，把场景从“被动背景效果”推进为可配置、可观测、可恢复的 UI 系统能力。Material Studio 仍然展示现有控件，但用户可以直接控制场景动效与图形策略，并看到当前运行状态。

## 目标

- 在空间材质场内提供轻量控制台：动画开关、图形策略和场景状态。
- 让控制台设置复用 `CandyUI.quality`，不另造一套互相冲突的质量配置。
- 扩展 `CandyScene` 的运行时状态，使 WebGL context 丢失、恢复、页面隐藏和恢复都可控且可回报。
- 保持主题切换、控件事件脉冲、CSS fallback、键盘操作和现有组件 API 不变。
- 为后续控件到空间的映射保留稳定接口，但本轮不做空间定位效果。

## 非目标

- 不引入 Three.js、打包器、外部资源或新的持久化层。
- 不将控制台设置写入 localStorage；刷新后恢复默认策略。
- 不把 FPS 变成硬性性能评分，也不在本轮改造 41 类控件。
- 不新增独立业务面板，不改变 Material Studio 现有主题语义。

## 方案

### 方案 A：控制台与恢复能力合并（采用）

控制面板负责暴露最少但有用的配置，运行时负责把配置安全地应用到渲染循环。这样视觉入口和底层契约同步推进，用户可以看到设置变化，测试也能验证恢复路径。

### 方案 B：只增加控制台

实现更快，但 WebGL context 丢失和恢复仍然没有统一处理，控制台的“WebGL”选项会暴露底层不稳定性。暂不采用。

### 方案 C：只做底层恢复

工程风险更低，但用户无法感知和控制场景策略，无法体现三维 UI 系统的可用性。暂不采用。

## 设计

### 1. 控制台界面

在 `.studio-scene` 内增加 `.studio-scene-controls`，包含：

- “场景动画”复选框：切换 `CandyUI.quality` 的 `motion`，默认跟随系统；关闭时使用 `reduce`。
- “图形策略”分段按钮：`auto`、`webgl`、`fallback`，对应现有 `CandyUI.quality.setPreferences({graphics})`。
- 状态读数：`WebGL active`、`WebGL paused` 或 `CSS fallback`，在可用时显示轻量 FPS 估算，在恢复/降级时显示原因。

控件使用原生表单元素与按钮，具备可见焦点、标签和 `aria-live` 状态；移动端改为纵向排列，不影响场景标题和主题信息。

### 2. CandyScene 运行时契约

保持现有方法不变，并新增：

- `setMotion(mode)`：接受 `system`、`reduce`、`full`，更新当前实例的动画策略。
- `setGraphics(mode)`：接受 `auto`、`webgl`、`fallback`；切换到 fallback 时释放 WebGL 资源并保留 CSS 背景，切回允许策略时尝试重新初始化。
- `status` 增加 `reason` 和 `contextLost`，仍返回副本，避免外部修改内部状态。

运行时监听 canvas 的 `webglcontextlost` 和 `webglcontextrestored`：

1. context lost 时调用 `preventDefault()`，停止 RAF，标记为暂停并回报 `context-lost`。
2. context restored 时释放旧引用，重新创建 shader/program/buffer，重新尺寸计算并恢复调度；失败则转为 CSS fallback 并回报 `context-restore-failed`。
3. `visibilitychange` 继续暂停隐藏页面；页面重新可见时仅在启用、允许动画且 context 可用时恢复。

初始化和恢复共用同一套 setup/teardown 函数，确保重置和销毁不会留下旧的 observer、RAF 或 WebGL 资源。

### 3. Quality 同步

控制台不直接修改 shader 参数，而是调用 `CandyUI.quality.setPreferences()`。场景监听 `candy:qualitychange`：

- `motion` 改变时立即停止或恢复循环。
- `graphics: 'fallback'` 时转 CSS fallback。
- `graphics: 'auto'` 或 `'webgl'` 时尝试恢复 WebGL；若浏览器不支持，则保持 fallback 并报告原因。

初始值从 `CandyUI.quality.getPreferences()` 读取，避免控制台显示与系统状态不一致。

### 4. 测试

在现有 Node VM 测试环境中补充：

- motion/graphics 设置的合法值、同步和非法值拒绝。
- context lost 停止渲染并回报，context restored 重新初始化并绘制。
- fallback → WebGL 的恢复失败安全降级。
- `destroy()` 移除 quality、visibility 和 WebGL context 监听器。

静态集成测试验证控制台元素、脚本加载顺序和 `CandyScene`/`CandyUI.quality` 桥接；现有注册表测试继续通过。

## 预期验收

- 用户可在空间材质场内切换动画和图形策略，状态文本立即同步。
- `fallback` 策略下无 RAF、无 WebGL 绘制，现有控件仍可操作。
- 模拟 context 丢失/恢复时无未捕获异常，恢复成功后继续绘制，恢复失败显示 CSS fallback。
- 页面隐藏、恢复、禁用、重置和销毁不产生重复 animation loop 或监听器。
- 桌面、平板和窄屏场景无横向溢出；减少动态环境下无持续动画。

