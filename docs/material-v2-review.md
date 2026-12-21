# CandyUI V0.19 · 高级材质优化（一轮样板）

## 目标
以原版本的 41 类、720 注册样式、17 套主题为基准，先做可实际操作的三套相干样板，而不是追求样式数量。保留旧控件 ID、默认样式和原 API。当前版本号仍为 0.19。

## 原版本审查
基于随包的 contact sheet 与代码：
- Button 的线框、薄玻璃、低对比柔阴影与高阶实体按钮不在同一质量水平；原 curation 已将 3 款标记为归档。机械按钮存在较重、粗糙的边缘。
- Switch 多种变体保留同一个默认蓝色边框/绿色选中背景，风格切换时不够一致。
- Slider 多个高阶变体仍使用浏览器默认 range 轨道或 thumb；配套数值区域未与面板整合。
- Dial/Lever 已有明确空间结构，但很多版本只变更外壳；有的标题与底色对比不足，竖向拨杆的 CSS 表达也不完整。
- Select 的空 output 可显示为空条，Table 的基础搜索/选择列仍像未经过设计的原生控件。
- Card 现有三种 Premium 样式把前、后面设置为同一 transform，可能破坏正确翻转；已恢复背面旋转。

## 完成本轮范围
- 三套现有高级主题：obsidian 曜石仪表、porcelain-3d 浮雕陶瓷、levitation 磁悬浮舱。
- 16 类：button / input / checkbox / radio / switch / slider / dial / lever / gauge / segmented / tabs / select / progress / label / card / table。
- 新增 8 类 × 3 个正式 variant（checkbox、radio、segmented、select、dial、lever、gauge、table）。总计 744 个注册 variant，三套主题的上述 48 个组合不再回退到非配套样式。
- 在光照、边缘、材质、凹槽、升降层级、阴影、选中颜色、视觉反馈、焦点和数值可读性上使用一致的材质 token。
- 保留原生的输入键盘/触屏路径；增加 Dial 的 opt-in fineDrag，按住 Shift 相对拖动时以普通角度变化的 10% 计算，保持原 step 量化；未开启时保持原有操作。
- Card 高阶主题启用原有鼠标视差与高光，不在触屏和系统减少动态效果时启用。修复三种主题的前后面 transform。修复动态加载主题时 theme.mount 的名称检查。
- 新建 material-studio.html，用真实 CandyUI.render 初始化控件；可换主题、禁用控件、重置样例。index.html 保留原工作台并链接新工作台。
- 原生选择框的系统下拉部分仍可能受浏览器/操作系统控制；没有实现新的自定义选择器。真实 WebGL 几何未新增；本轮材质主要通过 CSS 构建，既有 WebGL API 保留。

### 接入
和原版本相同顺序加载组件 JS/CSS；在最后加载 core/premium-material-v2.css。
```js
CandyUI.theme.set('obsidian');
const dial = CandyUI.dial.render({
  elem: '#dial',
  variant: 'obsidian',
  min: 0, max: 100, step: 0.1,
  value: 37.5, unit: '%', fineDrag: true
});
```
也可使用原有 theme.mount(node, 'obsidian')。所有新增 variant 均可明确使用 variant 渲染，不依赖 demo。

## 验证状态
- Node 静态注册/主题映射：41 类、744 样式、17主题，48/48 样板映射、697 个主题×控件映射条目合法性检查及 462 个 CSS/JS/HTML/MD 资源路径检查通过。
- 当前执行环境内 Chromium 可执行文件缺失/替代 Chromium 页面启动失败，未取得本轮实时截图、未执行浏览器交互和移动端检查。随包 tests/visual 及 tests/visual-audit.json 为原 720 款基线，不是新版本的视觉证明。
- 本地复查：`node tests/material_studio_registry_test.cjs`；安装 Playwright Chromium 后运行 `python tests/material_studio_test.py`。如果使用本机浏览器，设置 CHROMIUM_PATH。
- Windows 用户直接打开 material-studio.html 即可初步试用；优先验收三套的美感、数值调整和触控反馈，再扩展剩余主题。

## 后续建议
1. 先在实际浏览器对三套样板定稿。把通用控件分为凸起按压、凹槽输入、机械操控、承载面板、数据密集展示五类，并逐一完善常态、悬停、按下、选中、禁用、焦点、错误、加载等状态。
2. 将三套模板覆盖未完成的 25 类控件，按统一标准做质感、可读性、交互、紧凑布局验证，而非简单换色。
3. 逐主题补齐剩余 14 套，明确每套独立材质和形态家族；只有独立造型或交互才增加 variant。
4. 针对旋钮、拨杆、仪表、3D 数据面板研究可选 WebGL 实体增强；常用输入、表格不应强制依赖 GPU。增加手势、步进、键盘、移动/降级、高 DPI 性能测试。
5. 在所有主题中处理历史低质量样式、重叠样式，先归档后清理，维护现有工程兼容性。
