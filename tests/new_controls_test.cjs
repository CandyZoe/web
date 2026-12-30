const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const sources={};
for(const name of ['kanban','heatmap','splitter']){const file=path.join(root,'components',name,`${name}.js`);assert(fs.existsSync(file),`${name} source file must exist`);sources[name]=fs.readFileSync(file,'utf8')}
for(const [name,source] of Object.entries(sources)){
  assert(source.includes(`CandyUI.register('${name}'`),`${name} must register with CandyUI`);
  assert(!source.includes('innerHTML'),`${name} must not use innerHTML`);
}
for(const marker of ['setItems','moveCard','getValue','disable','move','draggable','aria-label'])assert(sources.kanban.includes(marker),`kanban must include ${marker}`);
for(const marker of ['setData','getValue','selectCell','select','role','gridcell','aria-label'])assert(sources.heatmap.includes(marker),`heatmap must include ${marker}`);
for(const marker of ['setSizes','getSizes','collapse','disable','resize','role','separator','aria-valuenow'])assert(sources.splitter.includes(marker),`splitter must include ${marker}`);
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const studio=fs.readFileSync(path.join(root,'material-studio.html'),'utf8');
const docs=fs.readFileSync(path.join(root,'docs/material-studio.js'),'utf8');
for(const name of ['kanban','heatmap','splitter']){
  assert(index.includes(`components/${name}/${name}.js`),`index must load ${name}`);
  assert(studio.includes(`components/${name}/${name}.js`),`studio must load ${name}`);
  assert(studio.includes(`components/${name}/${name}.css`),`studio must style ${name}`);
  assert(docs.includes(`${name}:`),`studio options must include ${name}`);
  assert(studio.includes(`data-sample="${name}"`),`studio must render ${name}`);
}
console.log('PASS new controls contract');
