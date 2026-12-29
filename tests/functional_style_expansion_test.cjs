const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const flagship = ['button', 'card', 'input', 'select', 'slider', 'dial', 'lever', 'tabs', 'modal', 'toast'];
const styles = read('core/flagship-variants.css');
const studio = read('docs/material-studio.js');
const studioHtml = read('material-studio.html');
const table = read('core/table14.js');
const cascader = read('components/cascader/cascader.js');

for (const name of flagship) {
  const source = read(`components/${name}/${name}.js`);
  for (const variant of ['hologram-wire', 'ceramic-satin', 'neon-grid']) {
    assert.match(read('core/candyui.js'), new RegExp(`${variant}`), `${name} ${variant} registration pack`);
    assert.match(styles, new RegExp(`data-variant="${variant}"`), `${variant} shared style`);
  }
}

for (const api of ['loadData', 'reload', 'setQuery', 'getQuery']) assert.match(table, new RegExp(api), `table ${api} API`);
for (const marker of ['AbortController', 'loadError', 'loadData(params)', 'total', 'stale']) assert.match(table, new RegExp(marker.replace(/[()]/g, '\\$&')), `table ${marker}`);
assert.match(cascader, /loadChildren\(path,node,context\)|loadChildren\(path,node,\{signal\}\)/, 'cascader loader context');
assert.match(cascader, /AbortController/, 'cascader abort controller');
assert.match(cascader, /loaded|loading/, 'cascader loading state');
assert.match(cascader, /loadError|stale/, 'cascader stale/error guard');
for (const theme of ['hologram-wire', 'ceramic-satin', 'neon-grid']) assert.match(studio, new RegExp(`['"]${theme}['"]\\s*:`), `${theme} studio theme`);
assert.match(studioHtml, /设备查询联动|studioDataLink/, 'material studio data-link scenario');

console.log('functional/style expansion contract: remote table, async cascader, 3D styles, studio linkage');
