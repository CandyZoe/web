# V0.12 新功能与兼容性

## Tree
`CandyUI.tree.render({elem, multiple:true, items, value:['a']})`。提供 `search(text)`、`setItems(items)`、`expandAll()`、`collapseAll()`、`getVisibleCount()`、`setMultiple(bool)`。多选模式 `getValue()` 返回 ID 数组；单选返回 ID 或 null。节点点击触发 `onChange`，搜索不修改选中项。

## Select 级联
`CandyUI.select.render({elem,variant:'cascade',items:[{value:'a',label:'A',children:[{value:'b',label:'B'}]}],value:['a','b']})`。支持 `getValue()` 获取路径数组、`setValue(['a','b'])`、`setItems()`。非级联模式继续使用 V0.11 单选/多选 API。

## ColorPicker
`variant:'alpha'` 或 `{alpha:true}` 展示不透明度滑块，HEX8 值如 `#5268b080`。`variant:'gradient'` 或 `{gradient:true}` 提供双端颜色及角度，`getValue()` 为 CSS `linear-gradient(90deg, #5268b0, #49b9a1)`；`setGradient(['#112233','#445566'],135)` 更新。

## 其他
Card/Timeline/Login 各增加三种结构样式。此版本不含服务端身份认证，也未新增 GPU 三维渲染；视觉测试仍需人工验收。
