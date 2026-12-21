# CandyUI Next V0.13

## Tree
大于 `virtualThreshold` (默认 250) 个可见节点时启用固定高度虚拟窗口。`viewportHeight` 默认 320px，固定行高 32px。新增 `isVirtual()`、`getRenderedCount()`；`getVisibleCount()` 返回逻辑可见节点数。支持 `cascadeChecks`，默认父节点勾选会递归勾选子节点；部分子节点选中时父节点 checkbox 显示 indeterminate。

## Select
搜索框内 ArrowDown/ArrowUp 聚焦列表；Enter 选择首个搜索结果；Escape 清除搜索。原有 Select API 保持兼容。

## 样式
为 Tree/Select/ColorPicker/Card/Timeline/Login 各新增三个变体，共 18 款，单独维护在组件内 v13.css。

## 限制
虚拟树使用固定 32px 行高，不适用于动态多行节点。只渲染可视窗口，因此若使用 DOM 统计总节点应调用 `getVisibleCount()`，不是 `querySelectorAll()`。未做 GPU 视觉验收。
