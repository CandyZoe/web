# Feedback API 0.4

```js
const modal = CandyUI.modal.render({elem:'#dialog',variant:'flip',title:'确认',content:'保存项目？',onConfirm:()=>console.log('confirmed')});
modal.open();
const toast = CandyUI.toast.render({elem:'#messages',variant:'stack'});
const id = toast.show('保存成功',{duration:2500});
const tooltip = CandyUI.tooltip.render({elem:'#help',variant:'ink',text:'帮助',content:'检测说明'});
const progress = CandyUI.progress.render({elem:'#progress',variant:'liquid',value:35,onChange:e=>console.log(e.value)});
progress.setValue(75);
```
Each module requires core/candyui.js, core/feedback.css and its own JS/CSS. All support setVariant and destroy. Modal uses native dialog; tooltip supports focus and Escape. Toast timers are cleared on destroy. Progress values are clamped to 0–100. No global toast portal or collision detection yet.
