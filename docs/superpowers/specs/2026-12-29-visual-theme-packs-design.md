# Material Studio 视觉主题包设计

## 背景

当前 Material Studio 已具备三套三维主题：`obsidian`、`porcelain-3d`、`levitation`。它们已经统一接入 WebGL 场景和现有控件，但整体差异主要集中在颜色、材质参数和少量阴影，控件结构与交互表现仍较接近，因此视觉选择还不够丰富。

本轮先完成方案 A：增加三套完整的三维视觉主题包，并让场景、控件、交互状态和主题选择器保持一致。方案 B（为重点控件增加更多高端组件变体）在 A 完成并验证后再实施。

## 目标

新增三套可直接切换的视觉主题：

- `holographic`：黑色基底、紫青霓虹、玻璃边缘和全息色带。
- `titanium`：深色钛金属、机械切角、冷白高光和工业阴影。
- `pearl`：珍珠白、柔和彩色折射、陶瓷圆角和轻盈悬浮层。

每个主题包需要覆盖：

1. Material Studio 顶部主题选择器。
2. 控件表面、边缘、高光、阴影、文字、强调色和交互状态。
3. WebGL 三维场景的背景、网格、发光色、运动参数和空间氛围。
4. 现有控件的通用状态，包括 hover、active、focus、disabled、checked 和 selected。
5. 窄屏布局和 reduced-motion 场景下的可用性。

## 非目标

- 不修改现有控件的公开 API、构造方式和交互语义。
- 不替换或删除 `obsidian`、`porcelain-3d`、`levitation`。
- 不为所有控件批量注册新的组件变体；方案 B 才处理旗舰控件的高端变体。
- 不引入新的 UI 框架、构建流程或外部图片/纹理资源。
- 不在本轮改变现有 41 个组件和 819 个已注册变体的数量关系。

## 方案比较

### 方案一：增加完整主题包并复用现有组件变体（采用）

增加视觉主题 ID，通过 `data-candy-theme` 的主题作用域覆盖已有控件的材质 token 和状态样式；同时为 WebGL 场景增加对应主题配置。Material Studio 只把新主题映射到一个现有的基础组件变体，例如：

- `holographic` 复用 `levitation` 作为基础结构。
- `titanium` 复用 `obsidian` 作为基础结构。
- `pearl` 复用 `porcelain-3d` 作为基础结构。

视觉主题 ID 和组件变体 ID 明确分离：

```js
{
  holographic: { variant: 'levitation', scene: 'holographic' },
  titanium: { variant: 'obsidian', scene: 'titanium' },
  pearl: { variant: 'porcelain-3d', scene: 'pearl' }
}
```

这样既能让主题包拥有完整的视觉差异，也不会迫使所有实例理解新的组件变体 ID，更不会扩大注册表或破坏现有调用方。

### 方案二：为每个组件注册三套新变体

可以得到更直接的组件级命名，但会显著扩大注册表、测试面和维护成本，并让主题切换与组件变体选择发生耦合。本轮暂不采用，留给方案 B 的旗舰控件精细变体。

### 方案三：只改 Material Studio 外壳

实现成本最低，但控件与场景仍然维持原有观感，无法解决“控件样式太简单”的核心问题。本轮不采用。

## 设计方案

### 1. 主题数据模型

在 `docs/material-studio.js` 中扩展主题定义，保留已有三套主题，并为每套主题声明：

- 展示标题和副标题。
- `variant`：实际传给控件实例的基础变体。
- `scene`：实际传给 `CandyScene` 的场景主题。
- 主题的视觉提示色，可用于选择器和状态反馈。

`setTheme(id)` 的职责变为：

1. 校验视觉主题 ID。
2. 更新 Material Studio 作用域的 `data-candy-theme`。
3. 通过主题定义中的 `scene` 更新 WebGL 场景。
4. 通过主题定义中的 `variant` 更新所有控件实例。
5. 更新按钮的 `aria-pressed`、当前标题和状态信息。

新主题不能直接作为 `instance.setVariant(id)` 的参数。

### 2. CSS 主题包

新增一个在 `premium-material-v3.css` 之后加载的主题包文件，例如 `core/themes/visual-packs.css`。文件只负责新增三套视觉主题的作用域覆盖，基础控件结构继续由现有 CSS 提供。

每套主题至少定义以下 token：

- 页面/场景背景和面板背景。
- 表面高光、压暗边、内凹槽和外部阴影。
- 主文字、弱文字、强调色、选中色和对比文字。
- 光晕、边缘光和控件深度。
- 圆角、按钮厚度、旋钮/滑块尺寸等结构相关参数。

通用规则覆盖现有 v3 已支持的控件族；对 Button、Input、Card、Tabs、Switch、Slider、Progress、Dialog、Toast 等高频控件补充更明显的边缘、悬浮和状态效果。选择器必须以主题作用域为前缀，避免影响旧主题和普通页面。

### 3. WebGL 场景主题

在 `core/scene.js` 的场景主题表中增加 `holographic`、`titanium`、`pearl`：

- `holographic` 使用紫青发光、较高的光带变化和轻微色彩偏移。
- `titanium` 使用冷灰金属、低饱和蓝白高光和更稳定的机械网格。
- `pearl` 使用暖白/粉蓝环境光、较柔的网格和低对比度悬浮光晕。

场景的运动开关、质量档位、上下文丢失恢复和 fallback 行为保持不变。主题参数必须复用现有 runtime 生命周期，不增加第二套渲染路径。

### 4. 主题选择器

Material Studio 顶部选择器从 3 个按钮扩展到 6 个按钮，保留原按钮顺序和可访问性行为，在其后增加三套主题包。按钮文案需能传达材质差异，避免只显示内部 ID。

### 5. 兼容与降级

- 旧的三个主题仍然使用自己的主题 ID 和基础变体。
- 新主题缺少某个组件的专用规则时，回退到其映射的基础变体规则。
- WebGL 不可用时，新主题仍需完整显示 CSS 控件风格；场景 fallback 不得阻止控件主题切换。
- reduced-motion 只关闭或降低动画，不移除主题的材质层次、边缘和交互反馈。

## 测试与验收

### 自动测试

- 场景测试确认六套 Material Studio 主题都能被解析，且新主题可切换、可销毁并正确处理 runtime 状态。
- Material Studio 静态集成测试确认存在六个主题按钮、主题包 CSS 被加载、主题定义包含 `variant`/`scene` 映射，切换时不会把视觉主题 ID 直接传给控件实例。
- 现有注册表测试继续确认 41 个组件、819 个组件变体和既有主题映射不发生意外变化。
- Node 语法检查、全量 `.cjs` 测试和 `git diff --check` 必须通过。

### 人工验收

- 六套主题都能在 Material Studio 中直接切换。
- 三个新增主题在 Button、Input、Card、Tabs、Switch、Slider 等控件上能明显区分材质语言，而不是只有颜色变化。
- hover、focus、active、disabled 和 selected 状态仍清晰可辨。
- 场景主题与控件主题同步，WebGL fallback 时控件仍可用。
- 窄屏下选择器不遮挡场景控制台，reduced-motion 下无明显闪烁或持续动画。

## 实施边界

本设计只覆盖方案 A。A 验收通过后，再单独为方案 B 建立设计和实现计划，优先选择 10 个旗舰控件并增加有限、可组合的高级变体。
