# 功能与三维样式扩展设计

## 意图

继续扩充 CandyUI 的可用控件能力，同时增加可直接在工作台体验的三维材质风格，避免只增加展示入口。

## 目标

- 为 Table 增加可选的远程数据源：查询、排序、分页、加载中、错误、空数据和过期请求保护。
- 为 Cascader 增加点击节点后的自动异步加载，并保留现有手动 `loadChildren(path)` API。
- 在 Material Studio 中增加 Form → Table 的真实联动示例。
- 为 10 个旗舰控件增加 `hologram-wire`、`ceramic-satin`、`neon-grid` 三套可注册、可渲染的三维风格，并加入工作台主题选择。

## 非目标

- 不引入框架、构建器、后端服务或网络请求实现。
- 不改变既有 `CandyUI.<name>.render()` 初始化方式。
- 不删除或重命名已有变体。

## 方案

1. 只继续增加 CSS 变体：视觉数量增加快，但不能解决真实业务使用缺口。
2. 只做数据能力：组件更实用，但用户无法直观看到三维风格扩展。
3. **并行做功能与样式（采用）**：先以稳定的公开方法扩展 Table/Cascader，再以注册变体和 Material Studio 主题提供可见的三维风格；两部分各自测试，互不耦合。

## 关键接口

- Table：`loadData(params)`, `reload()`, `setQuery(query)`, `getQuery()`；`loadData` 返回数组或 `{items|rows,total}`。
- Cascader：配置 `loadChildren(path,node,context)` 后，点击没有 `children` 的节点自动加载；`context.signal` 用于取消过期请求。
- 远程请求采用 `AbortController` + 请求序号双重保护，旧 Promise 即使不响应 abort 也不能覆盖新结果。
- 新样式只加入旗舰控件变体表及公共旗舰 CSS，不影响旧变体的回退逻辑。

## 验收

- 静态契约覆盖新增变体、公开 API、远程状态和异步加载保护。
- 既有场景、主题、参数预览和注册表回归继续通过。
