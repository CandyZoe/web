# CandyUI V0.19 · Deep 3D 强化

- 不升级 V0.20。保留原有41类控件、17套主题及按组件/按主题两种目录。
- 6类组件各4款独立形态，共24款新增变体，总计720款。新增文件为各组件 `deep3d.css`。
- Card 的 machined-panel/glass-vitrine/floating-island 支持细指针悬停引导的透视与移动高光；触屏不追踪指针；键盘可正常使用查看按钮。
- Dial 在 WebGL 可用时按照设备 DPR 动态调整缓冲区，并在 context restored 后尝试重建网格；实际 GPU 效果需在真实设备验收。
- Lever 增加可选 `orientation: 'vertical'`，纵向滑动时从底部向顶部增加档位。
- 降级：三维视觉主要通过 CSS; WebGL 仍仅用于原有 `mesh-live` 旋钮，其他控件不是 WebGL 实体。
- 本版本不改变任何原组件默认 variant，兼容已有调用。
- 移动端：320/390/820px 视口执行基本溢出检查，仍需真实 iOS Safari 和 Android Chrome 验收。
