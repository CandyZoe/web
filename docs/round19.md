# CandyUI Next V0.19 — 主题及移动端质量体系

## 本轮实际开发
1. `core/theme-scope.js` 为任意容器提供 `CandyUI.theme.mount(elem, theme)`，局部切换不改变全局默认值。`setTheme(name, instances)` 同步调用现有组件 `setVariant()`。
2. `core/theme-tokens.css` 提供现代、机械、水墨、纸张、青花、切面玻璃、街机七套 CSS 设计变量，供未来组件逐步统一消费。**目前不是全部旧组件都使用变量。**
3. `core/quality.js` 提供动画和渲染偏好（`reduce/full/system`、`fallback/auto/webgl`），组件越界检查和能力检测。
4. Dial 的 `mesh-live` 遵循质量偏好的 `fallback` 设置。WebGL 不可用时按旧逻辑降级。
5. 首页工作台增加主题隔离、平板/手机/窄屏排版预览、动画/渲染配置及越界诊断。**容器模拟不等同于实际媒体查询设备测试。**
6. `tests/round19_test.py` 包含主题隔离、输入状态、降级策略、移动端模拟视口及截图输出。

## 新接口
```js
const scope = CandyUI.theme.mount(document.querySelector('#panel'), 'industrial');
scope.setTheme('ink', { button, slider });
scope.destroy();
CandyUI.quality.setPreferences({motion:'reduce',graphics:'fallback'});
console.log(CandyUI.quality.capabilities());
console.log(CandyUI.quality.audit());
```

## 边界
- 不声称全部 558 个设计变体都已逐款人工视觉验收；截屏仅覆盖典型页面及视口。
- WebGL GPU 验证取决于浏览器提供真实上下文；若不可用，记录降级而非声明 GPU 通过。
- 三套设备规格在 Chromium 模拟环境检测，真实 Safari/Android 设备需要实测。
- 设备预览仅模拟容器宽度；触控、viewport 和媒体查询仍需真实移动浏览器或浏览器模拟器。
