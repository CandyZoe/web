const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const core=fs.readFileSync(path.join(root,'core/table14.js'),'utf8');
const table=fs.readFileSync(path.join(root,'components/table/table.js'),'utf8');
const css=fs.readFileSync(path.join(root,'components/table/v15.css'),'utf8');
const studio=fs.readFileSync(path.join(root,'docs/material-studio.js'),'utf8');

for(const marker of ['getViewConfig','setViewConfig','resetViewConfig','ctable14-viewbar','column.hidden','comfortable','compact','candy:style','至少保留一列'])assert(core.includes(marker),`core must expose ${marker}`);
for(const variant of ['holo-viewbar','ceramic-viewbar','neon-viewbar']){
  assert(table.includes(variant),`${variant} must be registered`);
  assert(css.includes(variant),`${variant} must have styles`);
}
for(const marker of ['列视图','紧凑模式','getViewConfig','resetViewConfig','candy:style'])assert(studio.includes(marker),`studio must include ${marker}`);
console.log('PASS table view configuration contract');
