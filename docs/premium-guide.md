# CandyUI V0.19 Premium Studio

## 浏览模式
保留「按控件查找 / 按主题查找」双入口。新增 10 类低样式控件的 4 种独立结构样式，和 3 套主题各 8 类正式组件变体。

### 设计系列
- `vault`：机械舱体，厚底金属压边、凹凸体积。
- `origami`：折纸空间，折面、边缘厚度、折页布局。
- `holo3d`：全息投影，透视轻倾角和发光双层边框。
- `soft3d`：软陶浮雕，软质材质、厚度和阴影。
- `obsidian`：曜石仪表主题。
- `porcelain-3d`：浮雕陶瓷主题。
- `levitation`：磁悬浮舱主题。

### 调用
```javascript
CandyUI.theme.set('levitation');
const control = CandyUI.button.render({elem:'#target',variant:'levitation',text:'启动检测'});
const steps = CandyUI.steps.render({elem:'#steps',variant:'origami',items:[{id:'a',label:'连接'},{id:'b',label:'检测'}],value:0});
```

### 设备适配
添加了 600px 宽以下的透视降级样式及 `prefers-reduced-motion` 适配。3D 视觉使用 CSS 阴影/透视，不需要 GPU WebGL。控件触摸行为沿用既有实现。真实 Safari/iPad/Android 实机验收仍未完成。

## 已有样式视觉修复
`core/premium-polish.css` 改善经典分段选择、星级评分、档案骨架、工业拨杆、双栏穿梭、横向步骤、级联列、双日期、数字时钟及标准描述列表等 10 种旧有样式。新增材质层次、阴影与焦点反馈，保留原 variant ID 与默认顺序。

## 数量与验收口径
- 保留原有 41 类组件及 632 款注册样式。
- 新增 10 类组件各 4 个变体：40 款；8 类常用组件各 3 个变体：24 款。
- 累计 **696 款**，主题从 14 套扩为 **17 套**。
- 只有 8 类常用组件配有三套新主题的独立 CSS 变体，其他 33 类沿用已注册样式；不代表全覆盖独立设计。
- 浏览器测试属于 Chromium 模拟视口，不是 iOS Safari / Android 真机测试。3D 质感使用 CSS 透视与多层阴影，不是三维实体网格或 WebGL。

## 运行和测试
解压后打开 `index.html`；通过首页两种探索模式查找组件和主题。

```bash
python tests/catalog_smoke_test.py
python tests/premium_test.py
python tests/premium_interactions.py
```

主要结果保存在 `tests/catalog-smoke-results.json`、`tests/premium-results.json`、`tests/premium-interactions.json`。
