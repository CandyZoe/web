const assert=require('assert');
const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const controls=[
  {name:'viewport',apis:['setCamera','getCamera','reset','disable'],event:'cameraChange',markers:['aria-label','button']},
  {name:'inspector',apis:['setData','getValue','setValue','disable'],event:'change',markers:['aria-label','input']},
  {name:'notification',apis:['setItems','markRead','markAllRead','remove','getValue'],event:'change',markers:["setAttribute('role','status')",'aria-label']}
];
for(const control of controls){
  const file=path.join(root,'components',control.name,control.name+'.js');
  assert(fs.existsSync(file),`${control.name} source file must exist`);
  const source=fs.readFileSync(file,'utf8');
  assert(source.includes(`CandyUI.register('${control.name}'`),`${control.name} must register with CandyUI`);
  for(const api of control.apis)assert(source.includes(api),`${control.name} must expose ${api}`);
  assert(source.includes(`emit('${control.event}'`),`${control.name} must emit ${control.event}`);
  for(const marker of control.markers)assert(source.includes(marker),`${control.name} must include ${marker}`);
  assert(!source.includes('innerHTML'),`${control.name} must not use innerHTML`);
}
console.log('PASS 3D workbench controls contract');
