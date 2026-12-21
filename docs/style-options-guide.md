# CandyUI Next 0.19 · 可配置三维控件 / 参数调试

本轮不是新增主题，而是在曜石仪表、浮雕陶瓷、磁悬浮舱的全部 41 类控件之上增加实例级参数配置。
原 819 个注册样式、17 套主题与默认外观保持不变。

## 1. 在界面中调整

- 打开 `material-studio.html`，每个真实控件右上角新增「参数 / 代码」。
- 颜色可通过拾色器或输入 CSS 颜色直接编辑；数字参数支持滑条和精确数值输入。
- 调试面板显示通用外观、文字与尺寸、三维材质/动画、控件独有参数。
- 右侧代码是可编辑的调用代码。每个支持的样式键都会显示；`null` 表示沿用当前主题。
  将其改为实际数值即可，点击「应用代码」重新显示。支持严格 JSON 格式的参数对象或代码区生成的整条 render 调用，不执行任意 JS。
- 调整样式实时更新预览；点击「应用到当前控件」显式同步。工作台的主题不会被单个调试窗口改变。
- `index.html` 原有「试用 / 代码」区也接入相同编辑工具。功能配置（如 text、value、min/max/step、items）可在代码中修改。
- 单项 ↺ 恢复默认；「恢复主题默认」清空当前实例的样式覆盖。工作台的「重置样例」恢复所有初始参数。
- 样式参数实时更新，不需要重新创建控件；修改组件的初始化功能参数（例如 min/max、items）时会重建预览，因此功能状态以新配置为准。预览内的修改不自动保存到磁盘，复制调用代码即可复用。

## 2. 开发接口

在原组件依赖都加载完毕之后、调用 render 之前引入：
```html
<link rel="stylesheet" href="core/premium-material-v3.css">
<link rel="stylesheet" href="core/style-options.css">
<script src="core/material-motion.js"></script>
<script src="core/style-options.js"></script>
```
这里是增量依赖示例，并非独立完整 HTML。原本的核心、主题、组件 JS/CSS 仍需加载。
两份内置 HTML 已接入，不需要手动配置。

```js
const button = CandyUI.button.render({
  elem: '#target',
  variant: 'obsidian',
  text: '应用设置',
  style: {
    backgroundColor: '#284f64',
    hoverColor: '#3c8393',
    pressedColor: '#1d3546',
    disabledColor: '#66727d',
    textColor: '#ffffff',
    accentColor: '#79e1de',
    fontSize: 18,
    fontWeight: 600,
    width: 200,
    buttonHeight: 52,
    borderRadius: 8,
    borderWidth: 2,
    depth: 6,
    pressDepth: 4,
    glow: 25,
    motionDuration: 220
  }
});

button.setStyle({ fontSize: 20, depth: 8 }); // 合并局部配置，状态与实例不变
button.setStyle({ backgroundColor: null }); // 单项恢复主题默认
console.log(button.getStyle());              // 当前显式覆盖项的副本
button.resetStyle();                         // 清空全部样式覆盖
button.setVariant('porcelain-3d');           // 保留显式覆盖，其余使用新主题
console.log(CandyUI.styles.schema('button')); // 字段、类型、取值范围、建议值
```

```js
const dial = CandyUI.dial.render({
  elem: '#dial',
  variant: 'levitation',
  min: 0, max: 100, step: 0.1, value: 37.5,
  fineDrag: true,
  style: { diameter: 180, knobColor: '#345b72', needleWidth: 5,
           needleColor: '#79e1de', fontSize: 17, motionDuration: 260 }
});
```

`style` 与组件已有的功能配置分离。所有字段都是可选；未配置或设置为 null 时沿用主题默认值。
`setStyle` 先完整校验数据，再合并，非法参数不会部分应用。数值单位除特别注明外为 px；
颜色使用合法 CSS 颜色字符串（如十六进制、rgb）。不接受任意 CSS 表达式或脚本。
用户可以以相同参数改多个实例，但没有自动修改全局主题的副作用。

## 3. 通用参数（20 项）

| 组 | 键 | 范围/含义 |
|---|---|---|
| 色彩 | backgroundColor / textColor / accentColor / borderColor | 主体材质、文字、选中/高亮、边框 |
| 文字 | fontSize / fontWeight / fontFamily | 10–40 px、400/500/600/700/800、字体列表 |
| 文字 | lineHeight / letterSpacing | 1–2.5 倍、−1–5 px |
| 布局 | width / minHeight | 40–1200 px（受父容器 max-width 限制）、20–800 px |
| 结构 | borderRadius / borderWidth | 0–48 px、0–8 px |
| 布局 | paddingX / paddingY | 0–48 px |
| 材质 | depth / glow / opacity | 0–16 px、0–100%、10–100% |
| 动效 | motionDuration / motionEnabled | 40–1500 ms、布尔开关 |

参数针对控件结构映射。例如 backgroundColor 对按钮是主体材质色，对进度条是槽色、实际进度填充由 accentColor 控制；width 是组件外部宽度，buttonHeight 是按钮主体最小高度。圆形仪表和单选标记保留圆形，直径/标记尺寸用其专属参数调整。禁用和选中状态仍有区别。实际显示大小受布局、字体和控件固有结构限制。

## 4. 专属参数

以下均可通过 `CandyUI.styles.schema(name)` 获取建议值和精确范围；样式键及功能键有意分开（例如 pagination 的 style.pageSize 调整分页键尺寸，table 的顶层 pageSize 是分页数据量）。

| 控件 | 样式专属键 |
|---|---|
| button | hoverColor, pressedColor, disabledColor, pressDepth, buttonHeight |
| input / select | fieldHeight |
| checkbox / radio | selectedColor, markSize |
| switch | selectedColor, thumbColor, switchWidth, switchHeight |
| slider | trackColor, thumbColor, trackHeight, thumbSize |
| dial | knobColor, needleColor, diameter, needleWidth |
| lever | handleColor, handleSize |
| gauge | needleColor, diameter, needleWidth |
| segmented / tabs / menu / accordion / breadcrumb | itemHeight, itemGap |
| progress | trackHeight |
| label | badgeHeight |
| card | cardHeight |
| table | headerColor, rowColor, selectedColor, rowHeight, headerHeight |
| carousel | slideHeight |
| cascader | itemHeight, columnWidth |
| colorpicker | swatchSize, sampleHeight |
| datepicker | dayHeight, itemGap |
| daterange | fieldHeight |
| descriptions | rowHeight, labelWidth（百分比） |
| dropdown | itemHeight |
| form | fieldHeight, itemGap |
| loading | spinnerSize, cycleDuration |
| login | fieldHeight, buttonHeight |
| modal | dialogWidth |
| pagination | pageSize, itemGap |
| rating | starSize, itemGap |
| skeleton | lineHeightPx, cycleDuration |
| steps | nodeSize |
| timeline | itemGap |
| timepicker | fieldHeight, readoutSize |
| toast | messageWidth |
| tooltip | tipWidth |
| transfer | listHeight, itemHeight |
| tree | indent |
| upload | dropHeight |

加载器和骨架屏的 cycleDuration 为独立的循环动画速度，而 motionDuration 用于交互反馈。
motionEnabled=false 关闭本实例动画；系统的减少运动设置优先。旧的专用 WebGL 网格主题没有在本轮重新参数化，CSS 材质和三套主打风格为本轮验证范围。

## 5. 验证情况

- `tests/style_options_test.py`：真实 Chromium 验证全部 123 个主打风格/控件组合的参数应用、值保留、隔离及重置；还验证代表性专属 CSS 计算结果、状态颜色、交互时长、功能代码编辑、非法值处理、虚拟表格行高/滚动与移动端调试界面。
- `tests/style-options-results.json`：本轮参数验证 164/164 通过，页面 JS 异常 0。
- `tests/parameter-visual/`：实际桌面和手机尺寸调试面板截图。
- 上一版 `tests/material_studio_test.py` 全量交互回归 154/154 通过。旧主题/旧 variant 仍可使用，未逐一验证其全部参数组合及不同浏览器的视觉表现。
