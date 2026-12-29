const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'docs', 'material-studio.js'), 'utf8');
const ids = ['obsidian', 'porcelain-3d', 'levitation', 'holographic', 'titanium', 'pearl', 'liquid-glass', 'mechanical-glow', 'hologram-wire', 'ceramic-satin', 'neon-grid'];

for (const id of ids) assert.match(script, new RegExp("['\"]?" + id + "['\"]?\\s*:"), id + ' theme metadata');
assert.match(script, /<select aria-label="预览主题">/);
assert.match(script, /Object\.entries\(themes\)|Object\.keys\(themes\)/, 'preview selector must derive from local themes');
assert.match(script, /previewThemeId/, 'preview theme id must stay separate from variant');
assert.match(script, /resolveVariant\(name,themes\[previewThemeId\]\)/, 'preview must use the shared resolver');
assert.match(script, /resolveVariant\(name,themes\[current\]\)/, 'apply must use the workbench theme');
assert.match(script, /stage\.dataset\.candyTheme=previewThemeId/, 'preview stage must expose the selected theme');
assert.match(script, /const hasOptionsChange=/, 'apply must distinguish option and style changes');
assert.match(script, /original\.resetStyle\(\);original\.setStyle\(newStyle\)/, 'style-only apply must keep the original instance');
assert.doesNotMatch(script, /setTheme\(previewThemeId\)/, 'preview theme must not be written to the workbench');
assert.doesNotMatch(script, /<option value="obsidian">/, 'preview options must not remain hard-coded');
assert.doesNotMatch(script, /CandyUI\.theme\.names\.push\(['"]liquid-glass|CandyUI\.theme\.names\.push\(['"]mechanical-glow/, 'local themes must not enter the global registry');
console.log('parameter preview theme contract: 11 local themes, resolver preview, current-theme apply');
