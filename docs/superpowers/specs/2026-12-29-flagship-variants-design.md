# 旗舰控件高级变体设计

## 背景与意图

A 方案已经为 Material Studio 增加了六套完整视觉主题，但控件本身仍主要依赖三套主题基础变体。B 方案把“好看的样式”下沉为可复用的控件变体，让使用方可以直接通过 `variant` 选择高级材质，而不必依赖 Material Studio 的外层主题。

本轮聚焦 10 个最常用、最能体现三维材质差异的旗舰控件：Button、Card、Input、Select、Slider、Dial、Lever、Tabs、Modal、Toast。

## 目标

每个旗舰控件增加两套真实注册变体，共 20 个新变体：

- `liquid-glass`：液态玻璃。半透明层、折射高光、柔和 blur、悬浮边缘和流动光泽。
- `mechanical-glow`：发光机械。深色金属、机械切角、压下行程、冷色边缘光和工业阴影。

示例：

```js
CandyUI.button.render({ elem: '#save', text: '保存', variant: 'liquid-glass' });
CandyUI.card.render({ elem: '#status', title: '设备状态', variant: 'mechanical-glow' });
```

新变体必须被 `CandyUI.catalog()` 和 Explorer 自动发现，并能直接被业务代码使用。

## 非目标与约束

- 不新增第三种材质族；陶瓷/珍珠风格已经由 A 方案和现有 `porcelain-3d` 覆盖。
- 不给剩余 31 个组件批量增加变体。
- 不修改现有变体 ID、默认变体、事件语义和公开控制器方法。
- 不引入依赖、图片或纹理资源。
- 不改变 WebGL 场景 runtime；这些变体只负责控件材质和状态。
- 现有 41 个组件保持不变，新注册变体总数从 819 增加到 839。

## 方案比较

### 方案一：旗舰控件真实变体（采用）

在 10 个组件自己的 `variants` 注册表中增加同名的 `liquid-glass` 和 `mechanical-glow`，再用一个共享 CSS 文件实现 20 个变体的组件级样式。这样可以直接复用当前 `CandyUI.<component>.render({ variant })` API，Explorer 也会自动显示它们。

### 方案二：跨控件三套材质族

为 10 个控件统一增加 `liquid-glass`、`mechanical-glow`、`frosted-ceramic`，共约 30 个变体。统一性更强，但注册表、视觉回归和维护成本都会扩大；陶瓷族与现有主题重复，本轮不采用。

### 方案三：只做 Material Studio 预设

只在 Studio 外壳中覆盖 10 个控件，不增加真实变体。实现快，但外部项目无法复用，且 Explorer 的“正式变体”列表无法展示，本轮不采用。

## 设计方案

### 1. 变体注册

修改以下组件脚本的 `variants` 对象，加入两个稳定 ID 和可读中文标签：

```text
components/button/button.js
components/card/card.js
components/input/input.js
components/select/select.js
components/slider/slider.js
components/dial/dial.js
components/lever/lever.js
components/tabs/tabs.js
components/modal/modal.js
components/toast/toast.js
```

标签格式为“液态玻璃 · COMPONENT”和“发光机械 · COMPONENT”。组件渲染函数继续读取 `root.dataset.variant`，不新增 variant-specific controller API。

Card 的现有鼠标透视逻辑需要把两个新 ID 纳入可倾斜列表；其余组件只通过 CSS 改变材质，不改变交互算法。

### 2. 共享样式文件

新增 `core/flagship-variants.css`，并在 `index.html` 和 `material-studio.html` 中加载。文件放在现有 premium/curated 样式之后，确保新变体覆盖基础样式，同时不覆盖 A 方案的主题作用域。

所有规则必须以组件和变体为前缀，例如 `.candy-button[data-variant="liquid-glass"]`，不能使用裸 `.candy-button` 覆盖旧样式。

#### 液态玻璃

- Button：半透明渐变按钮、细亮边、hover 玻璃光带、active 轻微下沉。
- Card：透明前后面、`backdrop-filter`、柔和内光、保留翻转和鼠标透视。
- Input/Select：半透明输入槽、折射边框、focus 光环；Select 的输出和下拉触发器保持键盘可见。
- Slider/Dial：玻璃轨道、透明刻度层、带高光的旋钮/指针。
- Lever：透明舱体、玻璃手柄和冷色轨道。
- Tabs：透明轨道、活动页签玻璃浮层、面板的浅色折射边。
- Modal/Toast：半透明浮层、背景 blur、清晰的关闭/确认控件。

#### 发光机械

- Button：深金属表面、切角、冷色描边、按下行程和局部 glow。
- Card：机械面板边框、层级阴影、保留翻转内容的可读性。
- Input/Select：凹槽输入框、金属触发器、focus/invalid 状态清晰区分。
- Slider/Dial：机械导轨、刻度/旋钮高光和数值读数面板。
- Lever：金属插槽、杆体高光、手柄发光和状态档位强化。
- Tabs：模块化导轨、活动页签发光锁定、面板边缘线。
- Modal/Toast：工业浮层、标题边缘光、确认/关闭按钮的压下反馈。

### 3. 可访问性与响应式

- 两套变体复用现有 focus-visible、disabled、checked、selected 语义，不以颜色作为唯一状态提示。
- `prefers-reduced-motion: reduce` 下关闭动画、transition 和悬浮位移，但保留边框、对比度和 focus ring。
- 移动端不依赖 hover；Card 的透视逻辑继续遵循现有 touch/reduced-motion 规则。
- 高亮和阴影不能遮挡文字，Modal/Toast 的文本和操作按钮保持可读、可点击。

## 测试与验收

### 自动测试

- 新增旗舰变体测试确认 10 个组件各自包含 `liquid-glass` 和 `mechanical-glow`，总注册变体数为 839。
- 测试确认新 CSS 同时被 `index.html` 和 `material-studio.html` 加载，并为每个组件/材质族提供作用域规则。
- 测试确认现有 41 个组件、旧主题数量和旧变体均未被删除。
- 运行所有 `.cjs` 测试、受影响组件的 `node --check` 和 `git diff --check`。

### 人工验收

- Explorer 能发现并渲染 20 个正式变体。
- Button、Card、Input、Select、Slider、Dial、Lever、Tabs、Modal、Toast 的两种材质语言明显不同，不只是换色。
- hover/active/focus/disabled/selected 状态可辨，Card 仍可翻转，Dial/Slider/Lever 仍可操作，Modal/Toast 仍可关闭或确认。
- 窄屏、触屏和 reduced-motion 下没有横向溢出、持续动画或失焦状态。
