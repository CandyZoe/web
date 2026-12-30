# Explorer Visual Mode Design

## Intent

让 CandyUI 主浏览器既能保持当前更明亮、易浏览的工作台体验，也能在需要沉浸式三维控制感时切换回深色控制舱。用户不需要改变组件、主题或预览逻辑，只切换外壳视觉层，并在再次打开页面时保留选择。

## Goals

- 默认使用明亮工作台，降低长时间浏览控件时的视觉负担。
- 在头部提供可访问的单按钮切换，切换到深色控制舱后保留原有深色氛围。
- 通过 `localStorage` 记住用户选择；存储不可用时仍能正常使用页面。
- 让模式样式只作用于 Explorer 主界面，不改变独立的材质工作台。
- 保持现有搜索、组件渲染、主题筛选、检查器和移动抽屉行为不变。

## Non-goals

- 不重做三维组件本身的材质或交互。
- 不引入系统级自动跟随 `prefers-color-scheme` 的第三套状态。
- 不改变组件注册表、变体数量或现有主题映射。

## Approaches

1. **只使用系统深浅色偏好**：代码最少，但用户无法在产品内快速切换，也无法把工作场景固定在某种模式。
2. **为 Explorer 增加页面级切换并持久化**（采用）：新增一个头部按钮，用 `body[data-visual-mode]` 作为 CSS 契约，默认 `bright`、可切换 `cockpit`，并将选择保存到 `candyui-explorer-visual-mode`。模式样式单独文件维护，避免污染 Material Studio。
3. **把两套样式拆成主题包并重载页面**：结构更重，切换时会增加维护和刷新成本，不适合当前单页浏览器。

## Design

- `index.html` 增加 `#visualModeToggle`，用 `aria-pressed` 表示深色控制舱是否激活，按钮文案显示当前模式，`title` 描述下一步动作。
- `docs/explorer.js` 在现有初始化流程中读取并归一化保存值；切换时更新 `body.dataset.visualMode`、按钮无障碍属性和文案，并安全处理存储异常。
- `docs/explorer-visual-modes.css` 只包含 `[data-visual-mode="cockpit"]` 的深色覆盖规则，加载在 bright shell 之后，以更高选择器优先级恢复控制舱的背景、层次、文本、卡片、检查器和焦点样式。
- 对模式按钮提供明亮/深色两态的轻量视觉反馈，并保留 `prefers-reduced-motion` 下的无动画行为。

## Constraints

- 继续使用现有原生 HTML/CSS/JavaScript，不增加依赖。
- 不直接读取或写入 `innerHTML` 来实现切换状态。
- 现有回归测试必须保持通过。
