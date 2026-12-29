# 参数调试器主题全量接入设计

## 意图

让 Material Studio 的“参数 / 代码”弹窗与工作台的 8 个材质主题保持一致。用户可以在弹窗中比较当前控件在不同主题下的外观，同时不会因为非旗舰控件没有 `liquid-glass` 或 `mechanical-glow` variant 而预览失败。

## 目标

- 预览主题选择器展示 Material Studio 当前支持的 8 个主题。
- 旗舰控件 `button, card, input, select, slider, dial, lever, tabs, modal, toast` 在两个旗舰主题下使用对应 variant。
- 其他控件在两个旗舰主题下使用 `levitation` fallback，或使用该控件实际可用的第一个安全 variant。
- 预览切换只影响弹窗内的独立实例，不改变工作台当前主题、原控件实例和已编辑参数。
- 点击“应用到当前控件”后，仍以工作台当前主题重新解析 variant，并保留样式编辑结果。

## 非目标

- 不增加全局 `CandyUI.theme.names`，不改现有主题 API。
- 不为 31 个非旗舰控件新增 `liquid-glass` / `mechanical-glow` variant。
- 不在本轮实现预设保存、代码导出或持久化。

## 方案

保留现有 `resolveVariant(name, theme)` 作为唯一 variant 解析入口，在 Material Studio 脚本中新增弹窗可用的主题元数据列表。弹窗选择器保存主题 ID，而不是直接保存 variant ID；切换时调用同一 resolver 计算预览控件 variant，并同步预览容器的主题标识。应用时继续使用工作台 `current` 主题重新计算 variant，避免把临时预览主题写回工作台。

预览主题选项沿用工作台的标题与主题顺序，包含 `obsidian`、`porcelain-3d`、`levitation`、`holographic`、`titanium`、`pearl`、`liquid-glass`、`mechanical-glow`。旧主题的 variant 映射也通过 resolver 处理，以防主题 variant 与具体控件不匹配。

## 验证

- 增加静态契约测试，检查 8 个预览主题、主题 ID 到 resolver 的调用以及应用路径仍使用当前工作台主题。
- 运行现有场景、Material Studio、注册表、flagship variant 和新主题集成测试。
- 运行 `node --check docs/material-studio.js` 与 `git diff --check`。
