const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'docs/material-studio.js'), 'utf8');

assert.match(html, /id="studioStyleWorkflow"/, 'Material Studio must expose a style workflow region');
assert.match(html, /id="studioBatchStylePreset"/, 'workflow must expose a batch style selector');
assert.match(html, /id="studioApplyStylePresetAll"/, 'workflow must expose an apply-all button');
assert.match(html, /id="studioClearStylePresets"/, 'workflow must expose a clear-all button');
assert.match(html, /id="studioStyleWorkflowStatus"/, 'workflow must expose an aria-live status');
assert.match(script, /function setStylePreset\(name,id\)/, 'single and batch styling must share one setter');
assert.match(script, /function applyStylePresetToAll\(id\)/, 'batch apply function must exist');
assert.match(script, /function clearAllStylePresets\(\)/, 'batch clear function must exist');
assert.match(script, /Object\.keys\(instances\)/, 'batch workflow must cover every mounted instance');
assert.match(script, /CandyUI\.stylePresets\.apply\(name,id,instance\)/, 'batch workflow must use the style preset API');
assert.match(script, /syncAllStylePresets\(\)/, 'batch workflow must synchronize every card picker');
assert.match(script, /style\.apply-all/, 'command palette must expose apply-all styling');
assert.match(script, /style\.clear-all/, 'command palette must expose clear-all styling');
assert.match(script, /applyStylePresetToAll\(batchStylePreset\?\.value\)/, 'command apply-all must use the selected style');
assert.match(script, /clearAllStylePresets\(\)/, 'command clear-all must reuse the clear workflow');

console.log('material style workflow contract: toolbar, batch apply, clear, and command routing');
