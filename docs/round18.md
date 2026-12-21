# CandyUI Next 0.18

本轮新增 Lever 拨杆组件（8种样式），Dial 增加 `mesh-live` 实体 WebGL 渲染（1种样式），Card 增加 2种空间立体卡片，Carousel 2种景深样式，Slider 2种轨道样式。合计15款，38类组件，558款样式。

## 正式功能
- Lever 使用 Pointer Events 支持鼠标与触屏拖动，提供方向键、Home/End、空格、回车，并正确处理 disable/destroy；支持多档 `states`。
- Dial 的 `mesh-live` 在 GPU WebGL Context 可用时使用 `CandyMesh` 真正的三角形实体网格、深度测试和定向光照；失败时回退到 CSS，保持完整数值交互。`getRenderer()` 返回 `webgl`/`fallback`。
- 新增 Carousel/Card 等样式属于 CSS 透视，不应误认作新的 WebGL 实体。
- 适配 320px 手机上层容器，尊重 reduced-motion；无鼠标悬停设备不会依赖 hover 操作。

## 注意
- WebGL GPU 真实渲染是否成功必须由具备 WebGL Context 的浏览器实测，浏览器基础功能测试无法代替视觉验收。
- Lever 不是电气安全控制器，不提供设备故障停机保障；业务系统需自行确认命令执行结果。
