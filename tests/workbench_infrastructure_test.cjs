const assert=require('assert');
const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const controls=[
  {name:'contextmenu',apis:['open','close','setItems','disable'],markers:["setAttribute('role','menu')",'aria-label','tabIndex=0','右键打开快捷菜单']},
  {name:'virtual',apis:['setItems','scrollTo','getValue','disable'],markers:["setAttribute('role','listbox')",'aria-setsize','aria-posinset']},
  {name:'workflow',apis:['setData','getValue','selectNode','disable'],markers:["setAttribute('role','img')",'aria-label']}
];
for(const control of controls){
  const file=path.join(root,'components',control.name,control.name+'.js');
  assert(fs.existsSync(file),`${control.name} source file must exist`);
  const source=fs.readFileSync(file,'utf8');
  assert(source.includes(`CandyUI.register('${control.name}'`),`${control.name} must register with CandyUI`);
  for(const api of control.apis)assert(source.includes(api),`${control.name} must expose ${api}`);
  assert(source.includes("emit('select'"),`${control.name} must emit select`);
  for(const marker of control.markers)assert(source.includes(marker),`${control.name} must include ${marker}`);
  assert(!source.includes('innerHTML'),`${control.name} must not use innerHTML`);
}
console.log('PASS workbench infrastructure contract');
