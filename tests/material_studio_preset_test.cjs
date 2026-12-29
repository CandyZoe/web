const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'docs', 'material-studio.js'), 'utf8');

for (const id of [
  'studioPresetName',
  'studioPresetSave',
  'studioPresetSelect',
  'studioPresetLoad',
  'studioPresetDelete',
  'studioPresetJson',
  'studioPresetCode'
]) {
  assert.match(html, new RegExp(`id="${id}"`), `${id} control`);
}

assert.match(script, /candyui\.material-studio\.presets\.v1/, 'stable local preset storage key');
for (const fn of ['snapshotPreset', 'savePreset', 'applyPreset', 'deletePreset', 'exportPreset']) {
  assert.match(script, new RegExp(`function ${fn}\\(`), `${fn} manager function`);
}
assert.match(script, /localStorage\.getItem\(/, 'presets must read browser-local storage');
assert.match(script, /JSON\.parse\(/, 'presets must parse saved JSON');
assert.match(script, /JSON\.stringify\(/, 'presets must serialize saved JSON');
assert.match(script, /components:/, 'preset must contain component snapshots');
assert.match(script, /theme:\s*current/, 'preset must contain the active theme');
assert.match(script, /style:/, 'preset must retain component style overrides');
assert.match(script, /#\$\{name\}-target/, 'code export must provide component target placeholders');
assert.match(script, /exportPreset\(.*['"]json['"]/, 'JSON export action');
assert.match(script, /exportPreset\(.*['"]code['"]/, 'CandyUI code export action');
assert.match(script, /for\(const instance of Object\.values\(instances\)\)instance\.destroy\(\)/, 'restore must destroy current instances before rebuilding');
assert.match(script, /setTheme\(preset\.theme\)/, 'restore must reapply the saved theme');
assert.match(script, /component\.variant/, 'code export must retain the saved component variant');
assert.match(script, /component\.style/, 'code export must retain the saved component style');
assert.doesNotMatch(script, /exportPreset\([^)]*onAction/, 'code export must not include callbacks');

console.log('material studio preset contract: controls, local storage, snapshot, restore, JSON/code export');
