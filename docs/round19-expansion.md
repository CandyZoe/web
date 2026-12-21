# CandyUI 0.19 · Theme Expansion / 主题与控件扩充

基于 **0.19 UX Refresh** 继续迭代，未升级到 0.20。

- 新增正式控件 `segmented`（分段选择）、`rating`（评分）、`skeleton`（骨架屏），每类 6 款。支持值设置、事件、禁用、销毁。
- 新增主题 `aurora` 极光光谱、`carbon` 碳纤机能、`sakura` 樱雾和风；每套主题为按钮、输入框、开关、滑块、标签页、进度条、卡片、标签提供独立样式。
- 双入口保留：按控件查找 / 按主题查找；主题目录、侧栏、筛选、即时预览、调用代码均已接入。
- 主题支持 `CandyUI.theme.set('aurora')`，也可按容器设置 `data-candy-theme="aurora"`。未提供独立变体的组件回退至合法的现代主题样式。
- 触控：交互目标至少 44px；手机保持抽屉导航、样式单列与容器内部滚动；遵循 `prefers-reduced-motion`。

## API 示例

```js
const segmented = CandyUI.segmented.render({elem:'#segment',variant:'industrial',items:[{value:'live',label:'实时'},{value:'playback',label:'回放'}],value:'live',onChange:e=>console.log(e.value)});
const rating = CandyUI.rating.render({elem:'#rating',variant:'crystal',max:5,step:0.5,value:3.5,onChange:e=>console.log(e.value)});
const loading = CandyUI.skeleton.render({elem:'#skeleton',variant:'profile',value:true,content:'数据已加载'});
loading.setValue(false);
CandyUI.theme.set('carbon');
```

## 质量说明

本轮回归测试覆盖注册、生命周期、主题合法映射、桌面/平板/手机的导航与预览；真实 iOS/Android 设备的视觉与触控性能验收、所有款式的视觉截图验收，以及 WebGL GPU 渲染验收尚未完成。
