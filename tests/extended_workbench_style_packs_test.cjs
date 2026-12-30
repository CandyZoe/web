const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'core', 'extension-workbench-style-packs.css');
const packCss = fs.existsSync(packPath) ? fs.readFileSync(packPath, 'utf8') : '';
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const studio = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');

assert.ok(fs.existsSync(packPath), 'extended workbench style pack CSS should exist');
for (const html of [index, studio]) {
  assert.ok(html.includes('core/extension-style-packs.css'), 'base extension style packs should remain loaded');
  assert.ok(html.includes('core/extension-workbench-style-packs.css'), 'both entry points should load extended workbench style packs');
}

for (const control of [
  'gantt',
  'radar',
  'contextmenu',
  'virtual',
  'viewport',
  'inspector',
  'notification',
  'transform',
  'assetbrowser',
  'materialeditor',
  'lightstudio',
]) {
  assert.ok(packCss.includes(`.candy-${control}[data-variant="hologram"]`), `industrial pack should cover ${control}`);
  assert.ok(packCss.includes(`.candy-${control}[data-variant="ceramic"]`), `editorial pack should cover ${control}`);
  assert.ok(packCss.includes(`.candy-${control}[data-variant="neon"]`), `cyber pack should cover ${control}`);
}

for (const marker of ['industrial', 'editorial', 'cyber', 'focus-visible', 'prefers-reduced-motion']) {
  assert.ok(packCss.includes(marker), `extended style pack should include ${marker} treatment`);
}

assert.ok(packCss.includes('pointer-events:none'), 'decorative layers must not block controls');
assert.ok(packCss.includes('content-visibility: auto'), 'dense workbench lists should support content visibility');
console.log('extended workbench style pack contracts: ok');
