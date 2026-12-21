# CandyUI Next 0.17

新增正式 `dial` 旋钮组件（6款），支持鼠标、触控、方向键、Home/End、PageUp/PageDown、数值量程、禁用、销毁和 ARIA Slider。

原有 button/switch/slider/progress/loading 各新增 4 款具有独立形状/交互/材质的样式（总计20款）。样式分别放在 `components/<name>/v17.css`，旋钮独立 `components/dial/dial.js` + `.css`。

## API

```js
const dial = CandyUI.dial.render({elem:'#dial',variant:'machined',text:'速度',min:0,max:3000,step:10,value:1000,unit:'rpm',onChange:e=>console.log(e.value)});
dial.setValue(1500);
dial.getValue();
dial.disable(true);
dial.destroy();
```

- 所有动画支持 `prefers-reduced-motion`。
- 移动端旋钮采用 Pointer Events 与 `touch-action:none`；同时保留原生 range 控件作为可访问降级输入。
- 新增的视觉效果来自 CSS/SVG 等浏览器原生能力，**本轮没有开发新 WebGL 算法或真正的墨水流体模拟**。
- 自动 UI 回归覆盖 Chromium 视口及可点击区域，但并不代替实机 Safari/Android 触控与 GPU 验收。
