const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const controls=['materialeditor','lightstudio','sequencer'];
const pages=[fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(root,'material-studio.html'),'utf8'),fs.readFileSync(path.join(root,'docs/material-studio.js'),'utf8')].join('\n');
for(const control of controls){
  assert(pages.includes(`components/${control}/${control}.js`),`${control} script must be referenced`);
  assert(pages.includes(`components/${control}/${control}.css`),`${control} stylesheet must be referenced`);
  assert(pages.includes(`data-sample="${control}"`),`${control} demo must be present`);
}
assert(pages.includes('materialeditor:{'),'materialeditor demo options must be present');
assert(pages.includes('lightstudio:{'),'lightstudio demo options must be present');
assert(pages.includes('sequencer:{'),'sequencer demo options must be present');
console.log('PASS material light sequencer integration contract');
