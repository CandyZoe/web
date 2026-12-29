const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const table = fs.readFileSync(path.join(root, 'core', 'table14.js'), 'utf8');
const tableDefinition = fs.readFileSync(path.join(root, 'components', 'table', 'table.js'), 'utf8');
const studio = fs.readFileSync(path.join(root, 'docs', 'material-studio.js'), 'utf8');
const studioHtml = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');
const tableCss = fs.readFileSync(path.join(root, 'components', 'table', 'v15.css'), 'utf8');

for (const api of ['getSelectedRows', 'clearSelection', 'selectAll']) {
  assert.match(table, new RegExp(api), `table ${api} API`);
}
for (const marker of ['rowActions', 'rowAction', 'indeterminate', 'ctable14-actions-head']) {
  assert.match(table, new RegExp(marker), `table ${marker} support`);
}
for (const variant of ['holo-sheet', 'ceramic-grid', 'neon-rails']) {
  assert.match(tableDefinition, new RegExp(variant), `table ${variant} variant`);
  assert.match(tableCss, new RegExp(variant), `table ${variant} CSS`);
}
for (const marker of ['查看', '标记', 'getSelectedRows']) {
  assert.match(studio, new RegExp(marker), `studio ${marker} flow`);
}
assert.match(studioHtml, /studioDataLinkStatus/, 'studio data link status host');
console.log('table actions contract: selection, row actions, and 3D table variants');
