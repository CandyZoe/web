const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const stylesheetPath = path.join(root, 'docs', 'explorer-cockpit.css');

assert.ok(fs.existsSync(stylesheetPath), 'cockpit stylesheet should exist');
assert.match(index, /docs\/explorer-cockpit\.css/, 'index should load the cockpit stylesheet');

const css = fs.readFileSync(stylesheetPath, 'utf8');
for (const selector of [
  '.app-header',
  '.app-sidebar',
  '.hero-slim',
  '.query-panel',
  '.component-cards',
  '.comp-card',
  '.theme-card',
  '.sample-card',
  '.inspector',
  '.main-area',
]) {
  assert.match(css, new RegExp(selector.replace('.', '\\.'), 'i'), `${selector} should have cockpit styling`);
}

assert.match(css, /prefers-reduced-motion\s*:\s*reduce/, 'cockpit effects should respect reduced motion');
assert.match(css, /:focus-visible/, 'cockpit controls should retain visible keyboard focus');
assert.match(css, /pointer-events\s*:\s*none/, 'ambient decoration should not block interaction');
console.log('main interface visual contract passed');
