const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const studio = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');
const polishPath = path.join(root, 'core', 'control-state-polish.css');

assert.ok(fs.existsSync(polishPath), 'control state polish stylesheet should exist');
assert.ok(index.indexOf('core/bright-material-polish.css') < index.indexOf('core/control-state-polish.css'), 'Explorer should load control state polish after material polish');
assert.ok(studio.indexOf('core/bright-material-polish.css') < studio.indexOf('core/control-state-polish.css'), 'Material Studio should load control state polish after material polish');

const polish = fs.readFileSync(polishPath, 'utf8');
for (const selector of [
  '.candy-button-control:not(:disabled):hover .candy-button-face',
  '.candy-button-control:not(:disabled):active .candy-button-face',
  ':focus-visible',
  '.candy :is(button, input, select, textarea):disabled',
  '.candy.cc-disabled',
  '.candy-tabs .cn-item:hover',
  '.candy-card .cc-action:hover'
]) {
  assert.match(polish, new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `${selector} should have a polished state`);
}
assert.match(polish, /color-mix\(/, 'state polish should use the active material accent');
assert.match(polish, /box-shadow\s*:/, 'state polish should add depth feedback');
assert.match(polish, /prefers-reduced-motion\s*:\s*reduce/, 'state polish should respect reduced motion');
assert.match(polish, /pointer\s*:\s*coarse/, 'state polish should preserve touch-friendly controls');

console.log('control state polish contract passed');
