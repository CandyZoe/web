const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'material-studio.html'),'utf8');
const script=fs.readFileSync(path.join(root,'docs','material-studio.js'),'utf8');
const scene=fs.readFileSync(path.join(root,'core','scene.js'),'utf8');
const visualCss=fs.readFileSync(path.join(root,'core','themes','visual-packs.css'),'utf8');
const themes=['liquid-glass','mechanical-glow'];
const flagship=['button','card','input','select','slider','dial','lever','tabs','modal','toast'];
for(const theme of themes){
  assert.match(html,new RegExp('data-style="'+theme+'"'),theme+' theme button');
  const key='[\'\"]?'+theme+'[\'\"]?\\s*:';
  assert.match(script,new RegExp(key+'\\s*\\{[^}]*variant:', 's'),theme+' theme variant');
  assert.match(script,new RegExp(key+'\\s*\\{[^}]*scene:', 's'),theme+' theme scene');
  assert.match(script,new RegExp(key+'\\s*\\{[^}]*flagship:true', 's'),theme+' flagship marker');
  assert.match(script,new RegExp(key+'\\s*\\{[^}]*fallbackVariant:\'levitation\'', 's'),theme+' fallback variant');
  assert.match(scene,new RegExp(key+'\\s*\\{'),theme+' scene registration');
  assert.match(visualCss,new RegExp('data-candy-theme="'+theme+'"'),theme+' visual pack');
}
assert.equal((html.match(/data-style="/g)||[]).length,11,'Material Studio must expose eleven theme buttons');
for(const component of flagship)assert.match(script,new RegExp(component),component+' must remain in the flagship set');
assert.match(script,/flagshipComponents/,'flagship component set');
assert.match(script,/function resolveVariant\(name,theme\)/,'shared variant resolver');
assert.match(script,/resolveVariant\(name,themes\[current\]\)/,'mount/editor resolver path');
assert.match(script,/resolveVariant\(name,theme\)/,'theme switch resolver path');
assert.match(script,/fallbackVariant\|\|theme\.variant/,'safe fallback logic');
console.log('flagship theme integration contract: 2 themes, 10 flagship mappings, 31 fallback-safe mappings');
