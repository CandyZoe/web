const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const table = fs.readFileSync(path.join(root, 'core', 'table14.js'), 'utf8');
const tableDefinition = fs.readFileSync(path.join(root, 'components', 'table', 'table.js'), 'utf8');
const tableCss = fs.readFileSync(path.join(root, 'components', 'table', 'v15.css'), 'utf8');
const studio = fs.readFileSync(path.join(root, 'docs', 'material-studio.js'), 'utf8');

for (const marker of ['batchActions', 'runBatchAction', 'batchAction', 'batchActionError', 'ctable14-batchbar', 'Promise']) {
  assert.match(table, new RegExp(marker), `table ${marker} support`);
}
for (const variant of ['holo-toolbar', 'ceramic-toolbar', 'neon-toolbar']) {
  assert.match(tableDefinition, new RegExp(variant), `table ${variant} variant`);
  assert.match(tableCss, new RegExp(variant), `table ${variant} CSS`);
}
for (const marker of ['批量标记', '导出 CSV', 'batchActions']) {
  assert.match(studio, new RegExp(marker), `studio ${marker} flow`);
}
console.log('table batch actions contract: reusable async toolbar and studio workflow');
