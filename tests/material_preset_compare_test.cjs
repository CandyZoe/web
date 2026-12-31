const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('material-studio.html', 'utf8');
const script = fs.readFileSync('docs/material-studio.js', 'utf8');

for (const id of ['studioPresetCompare', 'studioComparePresetA', 'studioComparePresetB', 'studioCompareSummary', 'studioCompareLoadA', 'studioCompareLoadB']) {
  assert.match(html, new RegExp(`id="${id}"`), `Material Studio must expose ${id}`);
}

assert.match(script, /function comparePresets\(nameA,nameB\)/, 'preset comparison must expose a comparison function');
assert.match(script, /function renderPresetComparison\(\)/, 'preset comparison must expose a renderer');
assert.match(script, /readPresets\(\)/, 'comparison must read saved presets');
assert.match(script, /styleCount|style/, 'comparison must summarize saved styles');
assert.match(script, /slice\(0,8\)/, 'comparison must cap the component diff list');
assert.match(script, /applyPreset\(preset\)/, 'comparison loading must reuse the existing preset loader');
assert.match(script, /studioCompareLoadA|loadComparedPreset/, 'comparison must provide load routes for both sides');

console.log('material preset compare contract: selectors, summary, capped diff, and load routes');
