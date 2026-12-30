const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const explorer = fs.readFileSync(path.join(root, 'docs', 'explorer.js'), 'utf8');
const modesPath = path.join(root, 'docs', 'explorer-visual-modes.css');

assert.ok(fs.existsSync(modesPath), 'explorer visual mode stylesheet should exist');
assert.match(index, /id="visualModeToggle"/, 'Explorer header should expose a visual mode toggle');
assert.ok(index.indexOf('docs/explorer-bright.css') < index.indexOf('docs/explorer-visual-modes.css'), 'visual mode overrides should load after the bright shell');

for (const token of ['candyui-explorer-visual-mode', 'localStorage', 'visualModeToggle', 'visualMode', 'aria-pressed', 'bright', 'cockpit', 'textContent']) {
  assert.match(explorer, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `${token} should be part of the visual mode logic`);
}
assert.match(explorer, /try\s*\{[\s\S]*localStorage[\s\S]*\}\s*catch/, 'storage access should be guarded');
assert.match(explorer, /setAttribute\(['"]aria-pressed['"]/, 'toggle state should be announced to assistive technology');
assert.match(explorer, /dataset\.visualMode/, 'body dataset should expose the current visual mode');

const modes = fs.readFileSync(modesPath, 'utf8');
for (const selector of ['[data-visual-mode="cockpit"]', '.app-header', '.app-sidebar', '.hero-slim', '.comp-card', '.sample-card', '.inspector', '.app-footer']) {
  assert.match(modes, new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `${selector} should have cockpit coverage`);
}
assert.match(modes, /prefers-reduced-motion\s*:\s*reduce/, 'visual mode transitions should respect reduced motion');
assert.match(modes, /pointer-events\s*:\s*none/, 'ambient cockpit decoration should not block interaction');
assert.doesNotMatch(explorer, /visualModeToggle[\s\S]*innerHTML/, 'mode state should not be updated through innerHTML');

console.log('explorer visual mode contract passed');
