const assert=require('assert');
const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const controls=['viewport','inspector','notification'];
const pages=[fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(root,'material-studio.html'),'utf8'),fs.readFileSync(path.join(root,'docs/material-studio.js'),'utf8')].join('\n');
for(const control of controls){
  assert(pages.includes(`components/${control}/${control}.js`),`${control} script must be referenced`);
  assert(pages.includes(`components/${control}/${control}.css`),`${control} stylesheet must be referenced`);
  assert(pages.includes(`data-sample="${control}"`),`${control} demo must be present`);
}
assert(pages.includes('viewport:{'),'viewport demo options must be present');
assert(pages.includes('inspector:{'),'inspector demo options must be present');
assert(pages.includes('notification:{'),'notification demo options must be present');
console.log('PASS 3D workbench controls integration contract');
