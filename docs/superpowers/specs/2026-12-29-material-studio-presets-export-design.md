# Material Studio 材质方案保存与代码导出设计

## 意图

把 Material Studio 中已经调好的主题、控件参数和局部 style overrides 变成可复用的设计资产。用户可以保存整套工作台方案，之后恢复、复制 JSON，或获得可直接放进业务代码的 `CandyUI.<component>.render()` 初始化片段。

## 目标

- 在 Material Studio 提供方案名称、保存、加载和删除入口。
- 方案保存当前工作台主题，以及每个控件的初始化 options、resolved variant 和 instance-local style overrides。
- 使用浏览器 `localStorage` 持久化，版本化存储键，解析失败时安全忽略损坏数据并显示状态。
- 支持复制完整 JSON 配置和复制当前方案的 CandyUI 初始化代码。
- 加载方案时重建控件、恢复主题与局部样式，并让场景同步到保存的主题。
- 保持现有参数编辑器和全局 `CandyUI.theme` API 不变。

## 非目标

- 不上传方案，不引入后端、账号或云同步。
- 不改变 41 个控件的注册 variant，不把本地 Material Studio 主题加入全局主题注册表。
- 不重做 `CandyStyleEditor` 的 schema、代码解析和单控件复制功能。

## 方案

在 `docs/material-studio.js` 中增加一个 Material Studio 专用 preset manager，使用版本化键 `candyui.material-studio.presets.v1`。每个方案采用如下结构：

```js
{
  name: '现场检测 / 冷光机械',
  theme: 'mechanical-glow',
  components: {
    button: { options: { text: '应用设置' }, variant: 'mechanical-glow', style: { accentColor: '#38e3ff' } }
  }
}
```

保存前从 `options`、`customOptions` 和实例 `getStyle()` 生成可 JSON 化快照，过滤函数、DOM 引用和事件回调。加载时先销毁当前实例，恢复 `customOptions`，调用现有 `setTheme()`，再执行 `mountAll()`；因此旗舰与 fallback variant 仍由现有 `resolveVariant()` 决定。场景不新增 API，只复用主题切换桥接。

导出 JSON 使用格式化快照；代码导出按控件生成注释分段的 `CandyUI.<name>.render({ ... })` 片段，使用 `elem: '#<name>-target'` 占位符，并排除内部回调。复制失败时沿用项目已有的“选中后 Ctrl+C”降级提示。

## 验证

- 增加静态契约测试，锁定存储键、快照字段、保存/加载/删除入口、JSON/代码导出和安全解析路径。
- 运行现有场景、Material Studio、注册表、旗舰 variant 和参数预览测试。
- 运行 Node 语法检查与 `git diff --check`；若环境仍无 Playwright，明确记录浏览器级验证未执行。
