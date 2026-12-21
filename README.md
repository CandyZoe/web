# CandyUI Next 0.19 · Parameter Studio（可配置三维控件）

本轮增加实例级样式 API 和可编辑调试代码，41 类控件、三套主打主题全部接入参数编辑。
`material-studio.html` 每个控件新增「参数 / 代码」入口；`index.html` 既有试用区也支持直接修改调用代码。
支持 20 项通用参数及按控件分配的专属尺寸/状态颜色等参数。样式修改即时生效、保留实例业务状态；
功能参数的修改可重新构建预览，代码可复制到开发项目。

快速示例：`CandyUI.button.render({elem:'#target',variant:'obsidian',text:'应用设置',style:{backgroundColor:'#356780',fontSize:18,buttonHeight:52,depth:6}})`。
运行时使用 `setStyle`、`getStyle`、`resetStyle`；完整说明见 [docs/style-options-guide.md](docs/style-options-guide.md)。
本轮不新增 variant，仍然是 41 类、819 款样式、17 套主题。

---

# CandyUI Next 0.19 · Material Studio（41 类全量材质版）

打开 **`material-studio.html`**，查看曜石仪表、浮雕陶瓷、磁悬浮舱三个主题的全部 41 类真实控件，并按用途筛选、切换主题、测试禁用和重置。保留 `index.html` 全组件/主题目录。

本轮补齐剩余 25 类控件的 75 款主题专属注册变体，并强化原有 16 类，合计 41 类、819 款注册样式、17 套主题；三个主题共有 123 个完整控件/风格组合，不再使用普通变体回退。原来的 720/744 款版本审查记录为历史基线。

新增真实状态驱动的主题化材质、结构与动画（CSS 3D + Web Animations API）、键盘精细操控和减少动画支持。实际 Chromium 浏览器验证与截图在 `tests/material-studio-results.json` 和 `tests/material-studio-visual/`。详细规范、兼容说明、集成路径与覆盖清单见 [docs/material-v3-review.md](docs/material-v3-review.md)。

---

# CandyUI Next 0.19 · UX Refresh — 组件 / 主题双入口设计中心

**本轮不进入 V0.20**。组件库保留原始38类正式组件，并把首页重构为两套清晰导航；累计 **590款注册样式**（原558 + 新增32），**11套主题**（原7 + 新增4）。

## 使用入口
1. 解压完整 ZIP，双击 `index.html`。选择左侧 **按控件查找** 或 **按主题查找**。
2. 目录使用中文名称与英文标识；全局搜索能匹配控件与变体。
3. 点击组件/主题，进入分页预览；点「试用 / 代码」实时操作并复制 API 示例。
4. 平板和手机点击顶部「分类与主题」，以抽屉方式选择入口。

新增主题：`nocturne` 深海夜幕、`botanical` 自然森屿、`sunset` 暖霞陶土、`blueprint` 工程蓝图。新增32款独立 variant 覆盖 Button / Input / Switch / Slider / Tabs / Progress / Card / Label。其他组件仍使用已验证的样式回退。API 保持 `CandyUI.<name>.render({...})`。

### 本轮测试
- 组件与主题目录/手机抽屉：15/15 项通过；页面错误 0。
- 32/32新增变体生命周期通过；418/418主题映射合法。
- **未**声明590款全量视觉测试通过；真实平板/手机、Safari 与 GPU 渲染还需验收。

完整变更与文件清单：[docs/explorer-guide.md](docs/explorer-guide.md)。

---

## 既有版本文档

> 当前版本 V0.17：37类组件、543款样式，桌面/平板/手机适配。见 docs/round17.md。

# CandyUI Next 0.17 — Expressive Motion & Touch

本轮将**平板和移动端兼容**纳入正式交付验收条件，而不仅是工作台的手机预览。

## 新增内容

- `core/responsive.css`: 供实际集成项目复用的组件级响应式布局。手机宽度 ≤680px，平板 ≤1024px，触控设备使用粗指针媒体查询；Steps 在手机上自动纵向显示，Transfer 自动单栏堆叠，Table 在组件内部横向滚动，Cascader 支持横向滑动层级，日期、表单等控件调整为单列。
- `docs/mobile.css` + `docs/mobile.js`: 展示工作台的手机导航抽屉、遮罩点击关闭、Escape 关闭、点击组件条目关闭、ARIA 状态管理。断点 760px，平板收紧工作区。
- 触控点击区域约44px或以上、字体≥16px 的编辑输入避免 iOS 聚焦放大、`prefers-reduced-motion` 动画降级。
- `Form`: `validate()`, `getErrors()`, `setFields(fields)`, `reset()`；支持原生必填、邮箱、正则、数值范围和自定义 `validate(value, values)` 回调，失败时 `onInvalid` 事件，输入行内错误文本。
- `Upload`: `maxFiles`, `maxSize`, `accept` 同时适用于文件拖放与文件选择；`addFiles(files)`, `getFileStatuses()`, `uploadAll()`，用户显式提供 `uploadFile(file,{onProgress})` 才会传输文件，不模拟上传成功，按文件返回 done/error，并提供开始/成功/失败/进度事件。
- `DateRange`: 支持 `min`, `max`, `disabledDate(isoDate)` 约束，`setLimits(min,max)` 接口；不接受越界的范围值。

## 兼容断点和工作方式

| 环境 | 视口 | 行为 |
|---|---|---|
| 桌面 | ≥1025px | 多列组件和固定侧边导航 |
| 平板 | 761–1024px | 紧凑的双栏/自适应展示，表格内部滚动 |
| 手机 | ≤760px | 工作台抽屉导航；组件本身在 ≤680px 转单列/纵向，避免页面级水平溢出 |
| 窄屏手机 | 320px | 同样测试页面不横向溢出，保留点击功能 |

**集成时**必须加载 `core/responsive.css`（放在所有组件样式之后）。`docs/mobile.css` 和 `docs/mobile.js` 仅属于工作台，不需要在业务系统中使用。移动端测试采用 Chromium 手机/平板模拟，不等于真实 iOS Safari、Android Chrome 硬件验收。

### Form

```js
const form = CandyUI.form.render({
  elem: '#form',
  fields: [
    {name:'email', label:'邮箱', type:'email', required:true},
    {name:'name', label:'名称', validate:value=>value.length>=3 || '至少3个字符'}
  ],
  onSubmit:e=>console.log(e.value),
  onInvalid:e=>console.log(e.errors)
});
if(form.validate()) console.log(form.getValue());
form.getErrors(); form.reset();
```

### Upload

```js
const upload = CandyUI.upload.render({
  elem: '#upload', accept:'image/*,.pdf', maxSize:20*1024*1024, maxFiles:5,
  uploadFile: async (file,{onProgress}) => {
    // 由业务层负责 HTTP 请求；真正收到服务端进度后再调用 onProgress(percent)
    return myUploadService(file,onProgress);
  },
  onReject:e=>console.warn(e.files),
  onUploadSuccess:e=>console.log(e.file.name)
});
await upload.uploadAll();
```

## 测试

运行 `python tests/round16_test.py` (需 Chromium + Playwright)，四个视口 1440×900、820×1180、390×844、320×680 的布局、工作台导航、Form/Upload 和触控区域测试，记录于 `tests/round16-results.json`。仍可运行 `round15_test.py` 和 `round14_compat_test.py` 进行历史功能回归。

## 已知限制

- 虚拟行固定高度；iOS Safari 与 Android 实机未验收。
- 上传依赖调用方的真实 HTTP 上传函数，不自动联网上传、不模拟上传进度。
- 本轮没有增加样式数量，继续保持36类组件、517款样式；重点是跨设备可用性和功能质量。

---

# CandyUI Next 0.15

**37 类正式组件 · 543 款注册样式 · 7 套主题。** 本项目为模块化浏览器端控件库，所有组件可通过 `CandyUI.<type>.render({elem,...})` 初始化。支持本地打开 `index.html`。

## 本轮新增

- **Cascader / 级联面板**：8 个样式，基于 `items.children` 的多列选择、搜索当前层、获取完整路径、动态更新数据。
- **DateRange / 日期范围**：8 个样式、原生起止日期控件、日期顺序规范化、近7天/30天快捷范围。
- **TimePicker / 时间选择**：8 个样式，24 小时时分秒输入、上下界限制、动态数值设置。
- **Descriptions / 属性描述列表**：8 个样式，字段显示、文本编辑、动态更新、事件。
- **Table**：在 V0.14 虚拟行和编辑功能上增加客户端分页（`pagination:true`）、`pageSize`、`setPage`、`getPage`、`getPageCount`、`setPageSize`、`getColumns`、`setColumnWidth`，并添加固定表头/选择列样式。
- 7 套全局主题对 36 类组件提供合法变体映射。新增4类 × 8款 = **32款**，V0.14 的485款变为517款。

## 快速接入

解压后运行 `index.html` 即可浏览控件和工作台。生产部署可以按该文件中的链接顺序引入所需 `core/`、`components/` 文件；当前版本尚未提供打包器和 npm 发布。

```js
const cascader = CandyUI.cascader.render({
  elem: '#cascader', variant: 'columns',
  items: [{value:'project',label:'项目',children:[{value:'pipe',label:'管段'}]}],
  value: ['project'], onChange: e => console.log(e.value)
});
const dates = CandyUI.daterange.render({elem:'#range',value:['2026-12-01','2026-12-18']});
const time = CandyUI.timepicker.render({elem:'#time',value:'09:30:00'});
const details = CandyUI.descriptions.render({elem:'#details',editable:true,items:[{key:'code',label:'编号',value:'P-001'}]});
const table = CandyUI.table.render({elem:'#table',pagination:true,pageSize:20,items:rows});
```

## 测试

- `python tests/round15_test.py`：新增功能9项及首页入口。
- `python tests/edition_test.py`：所有517款注册样式的基础挂载、禁用、销毁。
- `python tests/round14_compat_test.py`：上一轮功能兼容性（测试中的版本断言已更新）。

浏览器使用 Playwright Chromium 内联加载工程 CSS/JS；**并非逐款视觉、跨浏览器、GPU 实测**。结果在 `tests/` 文件夹。详见 `docs/round15.md`。

## 当前限制

详见 `docs/round15.md`；特别是 Table 目前只有客户端分页，**没有服务端远程分页、持久化列宽、完整行编辑事务或可变行高虚拟化**；级联面板尚不支持异步加载。样式注册数是 CSS 变体数量，不等于独立功能数量。

# CandyUI Next 0.14

**32 类正式组件、485 款注册样式、7 套主题**，基于上一轮 0.13 的模块化项目继续开发。

打开 `index.html` 查看分类画廊与可交互 Playground。代码仍采用浏览器原生 JS/CSS，无旧版 iframe 和静态展示页依赖。

## 0.14 新增

- Transfer：8 种样式，左右列表、过滤、批量勾选、全选、向左/右移动、值读取、事件、禁用。
- Steps：8 种样式，水平/竖向、已完成/当前/待处理状态、跳转及 next/previous、事件。
- Table：虚拟行滚动（默认阈值 200）、可编辑单元格、数据更新、列宽拖动和方向键步进调整。
- Tree：方向键上下移动焦点、左右展开/收起、Home/End、Enter/Space 选择，保持原有虚拟树功能。
- Select：增强可读的 ARIA 标签与快捷键提示，保留前版筛选/多选/级联功能。
- Label、Pagination、Gauge、Loading 分别增加 3 种样式，共 12 种。

## 简要使用示例

```javascript
const transfer = CandyUI.transfer.render({
    elem: '#transfer',
    variant: 'industrial',
    items: [{ id: 'a', label: '雷达' }, { id: 'b', label: '摄像头' }],
    value: ['a'],
    onChange: e => console.log(e.value)
});
transfer.moveRight(['b']);

const steps = CandyUI.steps.render({
    elem: '#steps',
    variant: 'horizontal',
    items: [{ id: 'create', label: '创建' }, { id: 'inspect', label: '检测' }, { id: 'report', label: '报告' }],
    value: 0
});
steps.next();

const table = CandyUI.table.render({
    elem: '#table',
    items: [{ id: 'p1', label: 'Pipe 001', content: 'Ready' }],
    columns: [{ key: 'label', label: '管段编号', editable: true }, { key: 'content', label: '状态' }],
    virtualThreshold: 200,
    viewportHeight: 320,
    onCellChange: e => console.log(e.rowId, e.key, e.value)
});
```

## 验证

运行 `python tests/round14_test.py`、`python tests/round14_compatibility_test.py`、`python tests/edition_test.py`（需要 Playwright 与 Chromium）。

专项测试、兼容性测试、全部变体基础生命周期测试的 JSON 结果分别写入 `round14-results.json`、`round14-compatibility.json`、`edition-results.json`。

## 当前限制

- Table 虚拟滚动采用固定 36px 行高，不支持动态高度；新增内联编辑为文本输入，不包括服务端提交、编辑冲突检测和撤销。
- Table 列宽拖动为浏览器 Pointer Events 实现，暂未做触屏端及跨浏览器专项测试；列宽未持久化。
- Tree 键盘操作为初步 roving-focus 行焦点实现，未完成全面无障碍验收。
- Select 仍基于原生 select，并非完整自定义 ARIA combobox。
- 新样式中的材质与光照多为 CSS 造型，不代表 WebGL GPU 验收。
- 485/485 表示初始化、启停、销毁等基础回归，不代表所有样式逐项视觉及业务验收。

# CandyUI Next 0.12

继承 V0.11 的全部正式组件，新增 Tree 搜索与多选、Select 级联、ColorPicker Alpha 与渐变，以及 Card/Timeline/Login 新样式。保留旧接口，新增方法参见 `docs/round12.md`。

# CandyUI Next 0.11

本版本在 V0.10 基础上继续开发：**30 类组件、415 款注册样式、7 套主题映射**。本轮新增 51 款样式（新组件 Card 9、Timeline 9、Login 8；Select 8、ColorPicker 7；Label / Tree / Pagination / Gauge / Loading 各 2）。全部样式可以由正式 API 创建，不依赖旧工程或 iframe。

## 运行

解压整个文件夹，打开 `index.html`。如浏览器的 `file://` 安全策略造成资源受限，可在工程目录运行 `python -m http.server 8080` 后访问 `http://localhost:8080`。原生组件目录和各模块 CSS/JS 保持独立。

## 接入

先加载 `core/candyui.js`，再按需加载各组件 JS 与 CSS；若使用全局主题，加载 `core/themes.js`。无需打包构建。统一接口：

```javascript
const card = CandyUI.card.render({elem:'#card',variant:'flip',title:'检测项目',content:'采集完成',backContent:'报告已生成'});
card.setValue(true);   // 翻转
card.setContent({content:'检测已完成'});
card.destroy();

const timeline = CandyUI.timeline.render({elem:'#timeline',variant:'cyber',items:[
  {id:'a',title:'开始检测',time:'09:00',content:'设备在线'},
  {id:'b',title:'生成报告',time:'09:35',content:'等待确认'}
],onChange:e=>console.log(e.value)});
timeline.setValue('b');
timeline.setItems([{id:'c',title:'重新检测'}]);

const login = CandyUI.login.render({elem:'#login',variant:'industrial',title:'用户登录',
  onSubmit:e=>console.log('提交给你的认证服务',e.value.username),
  onInvalid:e=>console.log('缺失字段',e.fields)});
login.clear();

CandyUI.select.render({elem:'#devices',variant:'cyber',multiple:true,
  items:[{value:'radar',label:'雷达',group:'传感器'}]});
CandyUI.colorpicker.render({elem:'#color',variant:'porcelain',value:'#285c99'});
```

## 本轮实现

- Card：9 款结构/材质变体、卡片翻转、内容更新、禁用、状态读取与事件。
- Timeline：9 款变体、时间线横向/纵向展示、节点点击、状态更新、替换数据、禁用及事件。
- Login：8 款变体、用户名密码输入、记住我、必填验证、提交/错误事件、清空及禁用。
- Select：从 3 款扩充至 11 款；原有搜索、多选、分组与状态处理继续复用基础实现。
- ColorPicker：从 3 款扩充至 10 款；原有 HEX 输入、原生颜色控件及色板交互继续保留。
- Label、Tree、Pagination、Gauge、Loading：每类增加 2 款，共 10 款。
- 主题管理：原有 7 套映射扩展到 30 类组件。

## 测试及限制

`python tests/edition_test.py` 执行全部 415 款注册变体的基础创建/禁用/销毁测试；`python tests/round11_test.py` 执行新组件功能、选择器扩展及主题映射专项测试。实际结果位于 `tests/edition-results.json` 和 `tests/round11-results.json`。Chrome / Chromium + Playwright 内联加载资源执行，非完整视觉验收。历史测试文件代表此前轮次。

**重要限制：** Login 只负责前端表单与事件，不包含服务端认证、密码存储或令牌管理；应用方必须实现后端认证、安全通信、错误处理及会话管理。Card 翻转是 CSS 3D 而非 WebGL 实体网格；Select 和 ColorPicker 的新增款式多数为外观变体，未实现级联选择、渐变编辑及透明通道。Tree 仍不具备搜索和多选功能。复杂的视觉、跨浏览器、无障碍、GPU 测试尚未完成。


## V0.13
Tree 大数据虚拟列表 / 递归多选 / 半选状态；Select 键盘交互；六类控件新增18款样式。详见 docs/round13.md。

### Cascader asynchronous children

```js
const cascade = CandyUI.cascader.render({
  elem: '#cascade', items: [{id:'project',label:'项目'}],
  loadChildren: async (path,node) => {
    const response = await fetch('/api/children?path='+encodeURIComponent(path.join('/')));
    return await response.json(); // [{id:'section',label:'管段'}]
  }
});
await cascade.loadChildren(['project']);
```

接口显式执行加载，尚未实现点击节点时自动发起请求或自动取消过期请求。真实请求需要业务侧服务端支持。

`tests/functional16_test.py` 验证 Form/Upload/DateRange/Cascader 的5项功能边界，测试结果保存在 `tests/functional16-results.json`。


## V0.17 变更
新增 Dial 旋钮组件（6款样式），对 Button/Switch/Slider/Progress/Loading 各新增4款独立视觉变体。新增移动端指针/键盘交互与专项测试。详情见 `docs/round17.md`。


## V0.18

新增 `lever` 机械拨杆及 `dial` 的 `mesh-live` 实体 WebGL 样式；新增空间透视卡片、轮播和轨道样式。参见 `docs/round18.md`。桌面、平板、手机均按响应式与触控开发；WebGL 不可用自动 CSS 降级。


## V0.19 主题质量与移动适配
参见 [docs/round19.md](docs/round19.md)。新增局部主题 API、七套设计 Token、可选低动画和 WebGL 降级策略、响应式工作台的设备宽度预览和越界检查。未新增样式数量：保持 38 类、558 个注册变体。


## 0.19 主题与控件扩充（本轮）
参见 `docs/round19-expansion.md`：3 种正式组件（分段选择、评分、骨架屏），3 套新主题（极光光谱、碳纤机能、樱雾和风），并保留双模式浏览和移动端适配。


## V0.19 Premium Studio 美化扩展
新增 64 款正式样式（10类少样式控件各4款、8类通用组件各3款）和3套主题；累计 41 类、696 款样式、17套主题。详见 `docs/premium-guide.md`。


## Premium Deep 3D 强化迭代（仍属 V0.19）
新增24款组件专属变体：Card、Dial、Lever、Carousel、Gauge、Button 各4款；累计41类组件、720款注册样式、17套主题。Card 新增仅鼠标驱动的节制视差/动态高光（触屏和减少动画环境自动关闭）；Dial 的网格画布按设备像素比适配和 WebGL Context 恢复；Lever 允许 `orientation: "vertical"`；保留双入口浏览与旧版 API 默认样式。详见 docs/deep3d-guide.md。


## Quality / WebGL / Curation pass (still V0.19)

- `core/mechanical3d.js`: indexed-by-triangle WebGL geometry for a mechanical lever, with depth testing, directional diffuse/specular lighting, pixel-density limit, buffer/shader disposal; `render3d: true` opt-in on `CandyUI.lever.render()`. `getRenderer()` reports `webgl`, `fallback`, or `css`. Requires actual GPU validation on target devices.
- `core/material-system.css`: common material tokens per theme (depth, shine, roughness, edge and shadow), scoped to themed regions.
- `tests/visual-audit.json`: 720 / 720 registered variants captured in 41 contact sheets in `tests/visual/`. Geometry flags are review candidates, **not** automatically defects. Contact sheets crop intentionally tall controls; examine at intended sizes before rejecting.
- `core/curation.js`: first 3 visually reviewed, lower-priority button variants (`wire`, `soft`, `glass`) hidden by default in catalog, searchable or recoverable via “显示已归档样式”. APIs and names remain unchanged.
- Mobile fallback: renderer is optional and pointer/keyboard interaction continues without WebGL. Real-device iOS/Android GPU compatibility not claimed.
