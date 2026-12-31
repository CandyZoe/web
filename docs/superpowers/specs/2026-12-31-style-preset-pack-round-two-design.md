# Style Preset Pack Round Two Design

## Intent

继续扩展 Native 控件库的可复用视觉样式，为同一套控件提供更有辨识度的材质方向，而不是只改变基础颜色。新增样式必须继续通过现有 `CandyUI.stylePresets` 接口接入，工作台可以选择、应用和清除这些样式。

## Goals

- 新增四套差异明确的材质样式：冷光、金属、信号黄、玫瑰陶瓷。
- 让材质感体现在渐变、高光、边缘和阴影配方，而不仅是 `backgroundColor`。
- 保持现有控件 API、样式预设读取/应用流程和批量应用流程不变。
- 让工作台在选中新样式时有对应的轻量高亮状态，并保持明亮主界面。

## Non-goals

- 不新增第三方依赖。
- 不修改控件注册表、控件行为或数据存储格式。
- 不为单个控件创建新的 API 变体；新样式仍是全局可复用的样式预设。
- 不改变已有六套预设的视觉定义。

## Chosen approach

在 `core/style-presets.js` 增加四个完整预设定义，在 `core/style-options.css` 通过 `data-style-preset` 增加四组材质变量配方，在 `core/style-presets.css` 增加工作台选中态。这样可以复用已有的样式参数校验与所有控件的样式注入路径，同时把材质表现集中在 CSS 中维护。

新增预设 ID 与文案固定为：

| ID | 标签 | 描述 |
| --- | --- | --- |
| `aurora-opal` | 极光蛋白石 | 冷光渐变与柔和折射 |
| `midnight-chrome` | 午夜铬 | 深色金属与硬朗边缘 |
| `citrus-signal` | 柑橘信号 | 明亮黄橙与仪表感 |
| `rose-quartz` | 玫瑰石英 | 粉雾陶瓷与柔光 |

## Constraints

- 继续使用 `CandyUI.stylePresets.catalog()`、`get()` 和 `apply()`，不改接口签名。
- 预设必须提供现有校验器要求的完整 style 字段。
- CSS 选择器使用 `[data-style-preset="<id>"]`，与现有 apply 流程写入的 dataset 保持一致。
- 新增样式不覆盖旧预设的选择器或工作台状态。

## Acceptance criteria

- 预设目录包含原有六套和新增四套，共十套，顺序稳定。
- 四个新预设可以通过现有单控件选择器应用，并产生对应的 `data-style-preset` 与材质变量。
- 工作台选择四个新预设时，工具栏高亮状态与样式方向一致。
- 批量应用和清除流程仍可用。
- 现有测试、语法检查和浏览器工作台检查全部通过。
