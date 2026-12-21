# Material Studio V3 — 三套主题 41 类全量完善

## 版本与范围

在 CandyUI Next 0.19 Material Studio 样板上继续迭代，不升级 API 主版本。
保留全部已有变体、17 套主题和原始默认样式，新注册 75 款变体，
原有 16 类控件继续强化。最终共 41 类、819 个注册变体。
三个主题各独立覆盖 41 类，共 123 个主题/控件组合，均直接选择自身 variant。

## 材质与运动

| 主题 | 造型与材质 | 操作动作 |
| --- | --- | --- |
| 曜石仪表 `obsidian` | 深石墨、硬边框、车削旋钮、机械刻度、凹陷槽、金属键帽 | 机械下压、短行程回位、精确档位、铰链开合、水平滑入 |
| 浮雕陶瓷 `porcelain-3d` | 白釉曲面、青瓷、圆润浮雕、嵌入式槽、珠状滑块 | 软弹形变、小幅回弹、卷曲切换、圆润弹出 |
| 磁悬浮舱 `levitation` | 深海玻璃、透明边缘、分层导轨、光学环、冷光焦点 | 悬浮位移、光轨反馈、透视展开、空间切换 |

三套主题使用统一各自的颜色、边缘、圆角、阴影、焦点及运动曲线。
动画不阻塞状态更新；被选中或改变的实际组件触发反馈；指针动态高光
通过 requestAnimationFrame 合并；销毁实例时终止动画和事件处理。
用户设置减少动态效果时关闭动态效果。较高数据密度的组件以选中行、
层级、刻度及状态变化为主，避免整个表格过度转动。

## 覆盖清单

| 类别 | 控件 | 核心完善 |
| --- | --- | --- |
| 基础操控（13） | Button、Input、Checkbox、Radio、Switch、Slider、Dial、Lever、Gauge、Segmented、Rating、Select、ColorPicker | 实体键帽行程、凹槽、仪表刻度、精细数值轨、档位、半星、色样与焦点 |
| 导航与层级（10） | Tabs、Accordion、Breadcrumb、Dropdown、Menu、Pagination、Steps、Tree、Cascader、Transfer | 真正选中反馈、展开/切换动画、层级导轨、移入移出、分页 |
| 数据与输入（9） | DatePicker、DateRange、TimePicker、Form、Login、Upload、Table、Descriptions、Timeline | 日历按键、双日期区、时间读数、校验反馈、拖放/文件项、固定列、属性铭牌、活动节点 |
| 反馈与展示（9） | Progress、Label、Loading、Skeleton、Toast、Tooltip、Modal、Card、Carousel | 机械/液态/能量进度、主题专用加载运动、骨架扫描、消息弹出、浮层、空间翻转与轮播 |

## 如何查看与接入

1. 解压完整包，浏览器直接打开 `material-studio.html`；无需安装依赖或服务器。
2. 上方切换主题，实际控件的数值保留；重置按钮恢复样例。分类筛选不销毁组件。
3. 在原 `index.html` 中也可按主题查找新增变体，组件 API 保持原样。
4. 在自有页面接入时保留原 CSS/JS 依赖顺序，在原 `core/premium-material-v2.css`
   后引入 `core/premium-material-v3.css`，并在原核心及质量模块、组件脚本加载后、
   创建实例之前引入 `core/material-motion.js`。
5. 示例：`CandyUI.dial.render({elem:'#dial',variant:'obsidian',min:0,max:100,step:0.1,value:37.5,fineDrag:true})`。
   另外两个风格使用 `porcelain-3d`、`levitation`。
   相同的三个 variant 可用于本库全部 41 类组件。

## 验证方法与限制

- Node：`node tests/material_studio_registry_test.cjs`，验证注册信息、123 个专属映射、
  17×41=697 个主题映射以及入口资源加载路径。
- 实际 Chromium：`python tests/material_studio_test.py`（需 Python Playwright、
  Chromium，可选设置 CHROMIUM_PATH）。测试每个主题的每类控件的一种实际行为；
  Label 属于展示组件，采用实际 API 更新值。文件上传仅测试本地文件，登录仅本地表单。
  同时检查事件驱动动画、键盘步进、真实指针旋转及 Shift 微调、禁用、重置、
  动画降级、主题切换保留数据及桌面/移动视口边界。
- 本轮实际浏览器检查 154/154 通过，页面 JavaScript 异常为 0；原入口 index.html 加载烟测通过。测试清单、实际执行结果与桌面/390px 截图分别保存在 tests 下。
- 三维质感主要由 CSS 物理外观、透视、光泽及状态驱动动画构建，不意味着全部控件
  都采用真实 WebGL 网格。已有 WebGL 可选实现未移除。实际移动设备触控、GPU、
  Safari/Firefox 以及 Windows 原生嵌入宿主尚未全面验证。
- 原有其他 14 套主题及旧变体保留；本轮不全面重做或回归验证这些旧样式。
