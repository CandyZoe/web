# CandyUI V0.19 quality review (阶段性视觉审查)

## 本轮证据
- 所有720个已注册样式均在 Chromium 中实际挂载并纳入41张按控件分类的接触表截图，完整清单：`tests/visual-audit.json`。
- 自动尺寸审查：720个均可挂载并完成截图，165个超出 **280×206审查卡片** 的小尺寸容器。这并不代表组件在正常容器中一定溢出，主要包括日历、弹窗、表格等天然较大的控件。
- 自动截图不是人工审美验收，不能由此宣布720款已获得人工视觉认可。
- 人工首轮对 `button-contact.png` 检查，标记 `wire`、`soft`、`glass` 为旧样式待淘汰候选；采用“默认精选隐藏、仍可搜索/显示全部”以防破坏旧项目。
- 本轮未删除旧 CSS 和 API。下一轮按接触表逐组件人工确认，才可以逐步淘汰更多低质量样式。

## 图像检查方式
查看 `tests/visual/<component>-contact.png`，按组件逐行比较材质、立体层级、文字对比、空间与溢出；优先检查 `visual-audit.json` 的 overflow_candidates。

## 真实机械 WebGL
`CandyUI.lever.render({elem:'#lever',variant:'hydraulic',render3d:true,...})` 可按设备支持情况渲染真实几何网格。
