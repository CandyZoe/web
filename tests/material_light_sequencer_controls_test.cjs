const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const controls=[
  {name:'materialeditor',apis:['setValue','getValue','reset','disable'],event:'change',markers:['aria-label','input','min','max']},
  {name:'lightstudio',apis:['setValue','getValue','reset','disable'],event:'change',markers:['aria-label','select','input','shadows']},
  {name:'sequencer',apis:['setTracks','setTime','getValue','play','pause','reset','disable'],events:['timeChange','playState'],markers:['aria-label','aria-pressed','keyframe']}
];
for(const control of controls){
  const file=path.join(root,'components',control.name,control.name+'.js');
  assert(fs.existsSync(file),`${control.name} source file must exist`);
  const source=fs.readFileSync(file,'utf8');
  assert(source.includes(`CandyUI.register('${control.name}'`),`${control.name} must register with CandyUI`);
  for(const api of control.apis)assert(source.includes(api),`${control.name} must expose ${api}`);
  for(const event of control.events||[control.event])assert(source.includes(`emit('${event}'`),`${control.name} must emit ${event}`);
  for(const marker of control.markers)assert(source.includes(marker),`${control.name} must include ${marker}`);
  assert(!source.includes('innerHTML'),`${control.name} must not use innerHTML`);
}
console.log('PASS material light sequencer controls contract');
