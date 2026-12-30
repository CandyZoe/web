const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'core', 'extension-style-packs.css');
const packCss = fs.existsSync(packPath) ? fs.readFileSync(packPath, 'utf8') : '';
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const studio = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');

assert.ok(fs.existsSync(packPath), 'extension style pack CSS should exist');
for (const html of [index, studio]) {
  assert.ok(html.includes('core/extension-style-packs.css'), 'both entry points should load extension style packs');
}

for (const selector of [
  '.candy-kanban[data-variant="hologram"]',
  '.candy-heatmap[data-variant="ceramic"]',
  '.candy-splitter[data-variant="neon"]',
  '.candy-command[data-variant="hologram"]',
  '.candy-workflow[data-variant="ceramic"]',
  '.candy-scenegraph[data-variant="neon"]',
  '.candy-sequencer[data-variant="hologram"]',
  '.candy-kanban[data-variant="obsidian"]',
  '.candy-heatmap[data-variant="porcelain-3d"]',
  '.candy-splitter[data-variant="levitation"]',
]) {
  assert.ok(packCss.includes(selector), `style pack should cover ${selector}`);
}

for (const marker of ['industrial', 'editorial', 'cyber', 'focus-visible', 'prefers-reduced-motion']) {
  assert.ok(packCss.includes(marker), `style pack should include ${marker} treatment`);
}

assert.ok(packCss.includes('pointer-events:none'), 'decorative layers must not block controls');
console.log('extension style pack contracts: ok');
