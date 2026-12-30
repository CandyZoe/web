const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const studio = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');
const shellPath = path.join(root, 'docs', 'explorer-bright.css');
const polishPath = path.join(root, 'core', 'bright-material-polish.css');

assert.ok(fs.existsSync(shellPath), 'bright explorer shell should exist');
assert.ok(fs.existsSync(polishPath), 'bright material polish should exist');
assert.match(index, /docs\/explorer-cockpit\.css[^>]*>[^<]*<link[^>]+docs\/explorer-bright\.css/, 'bright shell should load after cockpit shell');
assert.match(index, /core\/bright-material-polish\.css/, 'explorer should load shared material polish');
assert.match(studio, /core\/bright-material-polish\.css/, 'material studio should load shared material polish');

const shell = fs.readFileSync(shellPath, 'utf8');
const polish = fs.readFileSync(polishPath, 'utf8');

for (const token of ['#eef7fc', '#fff', '--bright-ink', 'body.explorer-body', '.hero-slim', '.app-sidebar', '.comp-card']) {
  assert.match(shell, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `${token} should be part of the bright shell`);
}
for (const selector of ['.candy-button-face', '.candy-input', '.candy-tabs', '.candy-card', '.candy-table', ':focus-visible']) {
  assert.match(polish, new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `${selector} should have material polish`);
}
assert.match(polish, /data-variant=["']obsidian["']/, 'obsidian should receive brighter material tokens');
assert.match(polish, /prefers-reduced-motion\s*:\s*reduce/, 'polish should respect reduced motion');
assert.match(shell + polish, /pointer-events\s*:\s*none/, 'ambient decoration should not block interaction');
console.log('bright control polish contract passed');
