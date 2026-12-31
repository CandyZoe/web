# 3D Style Preset Pack Design

## Intent

在现有 Native 样式预设库上增加更明确的空间效果，让控件在切换预设时不仅改变材质颜色，还能获得透视、保留 3D、深层阴影和悬浮/切面质感。

## Goals

- 新增四套 3D 方向预设：棱镜深域、轨道悬浮、切面装甲、霓虹体积。
- 每套预设都包含独立材质渐变和阴影，并通过 CSS 明确启用 `perspective` / `transform-style: preserve-3d`。
- 保持现有单控件 picker、批量应用、清除和样式校验流程不变。
- 在深色预设的工作台状态中保持文字和选择器可读。

## Non-goals

- 不修改控件注册表、控件 API 或已有 14 套预设。
- 不把现有控件 variant 迁移到新的预设机制中。
- 不引入动画库或第三方 3D 引擎；效果继续由 CSS 和现有样式变量实现。

## Approaches

1. 只增加更深的阴影：兼容性最好，但空间感仍然接近平面卡片。
2. 为每个控件创建新的 3D variant：效果最细，但需要大量重复 CSS 和 API 选项。
3. **采用：新增 3D 样式预设 + 通用空间 CSS 钩子。** 通过预设 ID 复用全控件接入路径，给常见表面增加透视/3D 上下文和可控的悬浮效果，同时不改变已有 variant。

## Preset catalog additions

| ID | 标签 | 描述 |
| --- | --- | --- |
| `prism-depth` | 棱镜深域 | 切面折射与纵深高光 |
| `orbit-float` | 轨道悬浮 | 空间透视与漂浮阴影 |
| `facet-armor` | 切面装甲 | 硬朗斜切与厚重层次 |
| `neon-volume` | 霓虹体积 | 立体光晕与能量边缘 |

## Constraints

- 继续使用 `CandyUI.stylePresets.catalog()`、`get()` 和 `apply()`，不改接口签名。
- 每个预设提供完整的现有 style 字段。
- 3D CSS 钩子使用 `[data-style-preset="<id>"]`，并位于通用材质规则之后。
- 尊重 `prefers-reduced-motion: reduce`，不为降低动效的用户强制持续悬浮动画。

## Acceptance criteria

- 预设目录从 14 套扩展到 18 套，新增 ID 顺序稳定。
- 四个新预设的 CSS 同时包含材质配方和 `perspective` / `transform-style` 3D 钩子。
- 浏览器中单控件应用后能观察到对应 `data-style-preset`、材质变量和 3D CSS 属性。
- 批量应用与清除仍覆盖 59 个控件并恢复为无覆盖状态。
