# Navigation API (0.3)

```html
<link rel="stylesheet" href="core/navigation.css">
<link rel="stylesheet" href="components/tabs/tabs.css">
<script src="core/candyui.js"></script>
<script src="core/navigation.js"></script>
<script src="components/tabs/tabs.js"></script>
<div id="target"></div>
<script>
const tabs = CandyUI.tabs.render({elem:'#target',variant:'raised',items:[{id:'a',label:'Project',content:'Details'},{id:'b',label:'Device',content:'Online'}],onChange:e=>console.log(e.value)});
</script>
```
Replace tabs with menu, dropdown or breadcrumb to use the corresponding module. `items` accepts id, label, icon, disabled, content (tabs, plain text), children (menu). Dropdown supports `multiple:true` with array values; chips is a visual variant, not a requirement for multiple mode. All support getValue, setValue, setItems, setVariant, disable, destroy; menu supports expand/collapse; dropdown supports open/close. onChange fires for changed user selections, onSelect for every valid selection. Programmatic updates are silent. Breadcrumb reports selection; application routing is the caller's responsibility. Dropdown is an inline expanding list, not a viewport-positioned popup. Tab content is plain text, not arbitrary HTML. Styles are newly written, informed by old navigation categories; not a one-to-one migration.
