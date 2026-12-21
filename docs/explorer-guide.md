# CandyUI Next — 0.19 UX Refresh (保留 V0.19，不升级 V0.20)

## 目标
将原有按开发批次排列的侧栏改成设计探索器：按控件浏览 / 按主题浏览。工作台本身保持纯 HTML/CSS/JavaScript，无框架、无 iframe、无旧展示文件。基础注册 API `CandyUI.<type>.render()` 不变。

## 导航与检索
1. **按控件查找**：从 4 个语义分组进入38类组件，也可在目录中输入中文、英文、变体名称搜索。进入组件详情后按8/16/32分页，查看所有注册变体的真实组件预览，并点击「试用 / 代码」生成调用代码。
2. **按主题查找**：浏览11张主题卡片，从整体色彩和设计语言进入。每个主题展示38类正式控件对应的有效 variant（不等于每个组件都拥有该主题的独立变体）。支持搜索控件与分页。
3. **试用工作台**：基于当前控件重新挂载正式组件实例，支持切换变体、修改文字、禁用、事件反馈、复制调用代码。不会把上一个组件遗留在页面。
4. **响应式**：桌面固定分类栏，平板/手机（≤850px）使用侧滑抽屉；手机卡片两列，样式预览单列；输入与按钮适合触控。使用 `prefers-reduced-motion` 避免额外动画。

## 四套全新主题
- `nocturne` 深海夜幕：深蓝/冷光、仪表式层次。
- `botanical` 自然森屿：叶形轮廓、柔和纸浆与植物绿。
- `sunset` 暖霞陶土：陶土厚度、暖色玻璃釉质与实体阴影。
- `blueprint` 工程蓝图：规则网格、蓝图刻线与切角。

与现有 `modern`, `industrial`, `ink`, `paper`, `porcelain`, `glass-cut`, `arcade` 合计11套。新增32款正式变体：每套主题分别为 Button、Input、Switch、Slider、Tabs、Progress、Card、Label 提供一个独立 variant。其余30类在四个新主题中使用 Modern 合法变体作为回退（UI令牌可能改变整体背景）。**不得将主题映射数418当作418款独立新设计**。

```javascript
CandyUI.theme.set('blueprint');
const button = CandyUI.button.render({elem:'#save', text:'保存', variant:'blueprint'});
button.setVariant('botanical');
button.destroy();
```

主题局部容器如果需要，请使用原有 `CandyUI.theme.mount()`。主题选择与工作台展示不会永久污染页面的默认主题。

## 工程位置
- `index.html`: 新工作台的结构，同时保留所有正式组件JS/CSS加载。
- `docs/explorer.js` / `docs/explorer.css`: **全新**双入口、目录、主题浏览、筛选、分页、预览、代码生成、响应式导航。
- `core/curated-variants.css`: 新增四套风格在8个组件上的正式 CSS。
- `core/themes.js`: 追加四套主题及合法variant回退逻辑。
- `components/{button,input,switch,slider,tabs,progress,card,label}/*.js`: 各新增4个注册变体。

## 测试与限制
实际基于 Chromium 进行内联资源加载（运行环境阻止访问 localhost HTTP）。
- `tests/explorer-results.json`: 15/15 通过，覆盖桌面和手机目录、主题详情、实时试用、横向溢出、移动菜单。
- `tests/variant-results.json`: 新增32/32款生命周期通过；11×38=418项主题映射合法。
- 全部590个注册变体尚未逐款进行视觉快照检查；真实iOS/Android浏览器以及WebGL GPU验收未完成。
- 此轮重构的是文档/探索主页；底层旧组件实现仍保留，以维持兼容，不等于已统一重构全部组件内部结构。
