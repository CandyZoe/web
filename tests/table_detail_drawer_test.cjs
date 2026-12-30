const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const core=fs.readFileSync(path.join(root,'core/table14.js'),'utf8');
const table=fs.readFileSync(path.join(root,'components/table/table.js'),'utf8');
const css=fs.readFileSync(path.join(root,'components/table/v15.css'),'utf8');
const studio=fs.readFileSync(path.join(root,'docs/material-studio.js'),'utf8');

for(const marker of ['detailView','openDetail','closeDetail','isDetailOpen','detailOpen','detailClose','ctable14-detail-dialog','detailAction'])assert(core.includes(marker),`core must expose ${marker}`);
assert(core.includes("detailAction||'inspect'"),'inspect must be the default detail action');
assert(core.includes('textContent'),'detail content must be assigned as text');
for(const variant of ['holo-drawer','ceramic-drawer','neon-drawer']){
  assert(table.includes(variant),`${variant} must be registered`);
  assert(css.includes(variant),`${variant} must have styles`);
}
for(const marker of ['设备详情','detailView','candy:detailOpen','candy:detailClose'])assert(studio.includes(marker),`studio must include ${marker}`);
console.log('PASS table detail drawer contract');
