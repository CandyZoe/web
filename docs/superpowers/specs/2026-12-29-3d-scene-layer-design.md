# 三维场景层与现有控件接入设计

## 意图

在现有 CandyUI Material Studio 的基础上建立一层可复用的 WebGL 场景运行时，让三套 3D 主题不只改变控件外观，也能统一驱动环境光、空间背景和交互反馈。首版优先验证“场景层是否能成为所有控件的共同底座”，不重新实现 41 类控件。

## 目标

- 在 `material-studio.html` 增加一个独立的三维场景展示区，作为控件工作台的空间入口。
- 提供独立的 `CandyScene` 运行时：初始化、主题切换、交互脉冲、尺寸响应、销毁和降级均有明确接口。
- 将现有控件冒泡的 `candy:*` 事件接入场景，至少让点击、值变化、展开/选择等状态变化产生可见的场景反馈。
- `obsidian`、`porcelain-3d`、`levitation` 三个主题使用不同的环境色、光晕、网格和运动节奏，并与顶部主题切换同步。
- 遵守现有 `CandyUI.quality`：系统减少动态效果时停用动画；用户选择 `graphics: 'fallback'` 或浏览器无法创建 WebGL 时显示静态 CSS 降级层。
- 保持现有组件 API、组件注册表、主题数量和 `material-studio` 的交互行为不变。

## 非目标

- 不把 41 类控件全部改写为 WebGL 网格。
- 不引入 Three.js、打包器、框架或新的网络资源。
- 不修改旧主题的视觉语义，不升级主版本，不将展示区变成新的业务仪表盘。
- 不在首版加入持久化设置、远程数据、3D 模型导入或 GPU 级性能基准。

## 约束

- 项目是原生 HTML/CSS/JS，需兼容本地直接打开的静态入口和现有脚本加载顺序。
- 现有 `core/webgl.js`、`core/mesh.js` 继续服务已有控件；场景运行时不得改变它们的接口或生命周期。
- 场景 canvas 需跟随设备像素比设置并在容器尺寸变化时重设 viewport；动画循环在页面不可见或场景销毁后停止。
- 场景事件桥接必须使用冒泡事件或显式接口，不得扫描每个组件内部实现。
- 无 WebGL 时首屏仍需可读、可操作；降级视觉由 CSS 提供，不依赖截图或图片资源。
- 控件工作台在 320px、390px、820px 和桌面宽度上不得因为场景层产生横向溢出。

## 方案

### 方案 A：全量 WebGL 化

逐个把 Button、Card、Slider 等控件迁移到真实 WebGL 网格。三维一致性最高，但需要复制大量交互、焦点、键盘和无障碍逻辑，也会增加移动端和降级复杂度。暂不采用。

### 方案 B：三维场景层 + 现有控件接入（采用）

新增独立场景运行时和少量工作台桥接代码。控件继续使用现有 DOM/CSS/JS，场景只消费主题和 `candy:*` 状态事件，展示环境光、空间网格、悬浮光体和事件脉冲。该方案能在不破坏现有 API 的前提下建立可扩展的三维底座。

### 方案 C：只做旗舰展示页

单独打造一个沉浸式三维首页，控件系统暂不接入。视觉反馈快，但会形成展示页与组件运行时脱节的两套实现。暂不采用。

## 设计

### 1. 运行时边界

新增 `core/scene.js`，暴露 `window.CandyScene.create(options)`。实例提供：

- `setTheme(themeName)`：切换场景配色、网格密度、光晕强度和运动参数。
- `pulse(event)`：接收 `{type, component, value}`，将控件交互转成一次短促的光环/粒子反馈。
- `setEnabled(enabled)`：关闭时停止渲染循环并保留静态降级背景。
- `resize()`：按容器尺寸和 `CandyUI.quality.capabilities().devicePixelRatio` 更新 canvas。
- `destroy()`：移除观察器、事件循环和 WebGL 资源。
- `status`：返回 `{available, active, theme, fpsEstimate}`，供工作台状态文本使用。

运行时使用单个 WebGL canvas 和固定数量的几何/着色数据：背景渐变、透视网格、中心光体、主题光环和短时脉冲。首版不创建每个控件对应的独立 canvas，避免 41 个组件各自占用 GPU 资源。

### 2. 工作台接入

在 `material-studio.html` 的顶部标题区之后加入 `.studio-scene`：左侧显示场景标题、当前主题和渲染状态，右侧或背景为 canvas。工作台保留现有主题按钮、禁用控件、重置和分类筛选。

在 `docs/material-studio.js` 中创建一个场景实例，并在以下路径同步：

- `setTheme()` 调用 `scene.setTheme(id)`。
- 工作台根节点监听冒泡的 `candy:*` 事件，提取组件名和事件类型后调用 `scene.pulse()`。
- 禁用工作台或重置时，场景只改变反馈状态，不销毁；页面关闭或显式 teardown 时调用 `scene.destroy()`。
- 初始化失败时将状态标记为 `CSS fallback`，不阻塞 `mountAll()`。

### 3. 主题表现

- `obsidian`：深石墨背景、香槟金刻度、低频短脉冲、硬边透视网格。
- `porcelain-3d`：温白/青瓷环境光、柔和扩散光环、较慢的软弹反馈。
- `levitation`：深海蓝背景、冷青光轨、漂浮粒子和更明显的空间偏移。

主题色由运行时配置表集中管理，避免把主题判断散落在 shader 和工作台逻辑中。

### 4. 降级与可访问性

WebGL context 创建失败、shader 编译失败或 `CandyUI.quality.allowWebGL()` 返回 false 时，场景 canvas 隐藏并启用 `.studio-scene--fallback`。该状态必须显示文本“CSS fallback”，且不影响键盘、焦点和控件操作。`prefers-reduced-motion` 或 `motion: 'reduce'` 时保留静态光照和渐变，关闭持续动画及脉冲动画。

## 预期验收

- 三个主题均可在工作台切换，场景颜色和运动参数随主题更新。
- 任意已有控件触发 `candy:*` 事件时，场景产生一次可见但不阻塞的反馈；控件原有 `onAction` 记录继续工作。
- 关闭 WebGL 或模拟创建失败时，页面无异常，工作台仍可正常初始化、筛选、禁用和重置。
- 场景尺寸随窗口/容器变化更新，移动端没有横向溢出。
- 场景资源可销毁，重复重置工作台不会累积 animation loop、ResizeObserver 或 WebGL context。
- 现有 Material Studio 注册表测试、工作台回归测试和新增场景测试均通过。

## 实现者待决定

- shader 内部的几何表达可以采用少量顶点几何叠加或单通道程序化着色，只要满足上述可见效果、性能和降级契约。
- fps 状态使用轻量估算值，不作为硬性性能基准；若浏览器不提供稳定时间源则显示“active”而不是伪造数值。
