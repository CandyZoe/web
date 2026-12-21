# CandyUI Next V0.15

新增四类正式组件：Cascader（独立多列联动）、DateRange（开始/结束与快捷最近7/30天）、TimePicker（小时/分钟/秒）、Descriptions（属性表及可编辑模式）。每类8款样式。

- Cascader: getValue / getLabels / setValue / setItems / clear / disable / destroy。
- DateRange: getValue / setValue / clear / disable / destroy。使用 ISO 日期 YYYY-MM-DD，日期范围会自动按时间升序规范化。
- TimePicker: getValue / setValue / disable / destroy。默认24小时制，可配置 showSeconds。
- Descriptions: getValue / setValue / setItems / setField / disable / destroy，editable=true 允许编辑字段。

## 已知限制

- Cascader 当前是同步 children 数据，尚无异步节点加载或悬浮弹层智能定位。
- DateRange 快捷范围以浏览器本地时区的当前日期计算；未提供工作日历或节假日规则。
- TimePicker 当前是24小时数值输入，尚无12小时 AM/PM 与禁选时间规则。
- Descriptions 字段编辑为文本类型，不支持复杂字段校验。
- 视觉材质变体中部分以配色、边框和表面质感为主，逐款像素视觉验收未完成。
