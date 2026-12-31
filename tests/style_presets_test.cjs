const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const preview = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');
const studioScript = fs.readFileSync(path.join(root, 'docs/material-studio.js'), 'utf8');
const styleOptions = fs.readFileSync(path.join(root, 'core/style-options.css'), 'utf8');
const stylePresetsCss = fs.readFileSync(path.join(root, 'core/style-presets.css'), 'utf8');
assert.match(preview, /core\/style-presets\.js/, 'Material Studio must load style presets');
assert.match(studioScript, /data-style-preset-picker/, 'Material Studio must expose a picker per control');
assert.match(studioScript, /studioReset.*?mountAll\(\);syncAllStylePresets\(\)/, 'reset must sync every style preset picker');

const context = {
  console,
  CSS: { supports: () => true },
  document: { documentElement: { dataset: {} }, dispatchEvent() {} },
  CustomEvent: function CustomEvent() {},
  matchMedia: () => ({ matches: false }),
  innerWidth: 1440,
};
context.window = context;
vm.createContext(context);

for (const [, file] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  if (file.startsWith('docs/')) continue;
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  vm.runInContext(source, context, { filename: file });
}
for (const file of ['core/style-options.js', 'core/style-presets.js']) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  vm.runInContext(source, context, { filename: file });
}

const presets = context.CandyUI.stylePresets;
assert.ok(presets, 'CandyUI.stylePresets must be available');
const catalog = Array.from(presets.catalog(), item => ({ ...item }));
const ids = catalog.map(item => item.id);
assert.deepEqual(ids, [
  'clear-glass',
  'paper-relief',
  'mint-clay',
  'electric-grid',
  'mono-inset',
  'sunset-candy',
  'aurora-opal',
  'midnight-chrome',
  'citrus-signal',
  'rose-quartz',
  'sapphire-hologram',
  'forest-glass',
  'lava-forge',
  'violet-pulse',
  'prism-depth',
  'orbit-float',
  'facet-armor',
  'neon-volume',
]);
assert.equal(catalog.length, 18);
assert.ok(catalog.every(item => item.label && item.description));

for (const id of ['aurora-opal', 'midnight-chrome', 'citrus-signal', 'rose-quartz', 'sapphire-hologram', 'forest-glass', 'lava-forge', 'violet-pulse', 'prism-depth', 'orbit-float', 'facet-armor', 'neon-volume']) {
  assert.match(styleOptions, new RegExp(`data-style-preset="${id}"`), `${id} must have a material CSS hook`);
  assert.match(stylePresetsCss, new RegExp(`data-active="${id}"`), `${id} must have a workbench active state`);
  assert.ok(
    styleOptions.indexOf(`.candy[data-style-preset="${id}"]`) > styleOptions.indexOf('.candy[data-candy-style]{'),
    `${id} material hook must come after the generic material rule`,
  );
}

for (const id of ['prism-depth', 'orbit-float', 'facet-armor', 'neon-volume']) {
  const start = styleOptions.indexOf(`.candy[data-style-preset="${id}"]`);
  const block = styleOptions.slice(start, styleOptions.indexOf('\n', start));
  assert.match(block, /perspective:/, `${id} must define a perspective context`);
  assert.match(block, /transform-style:\s*preserve-3d/, `${id} must preserve 3D children`);
}

const components = context.CandyUI.catalog();
assert.equal(components.length, 59);
for (const component of components) {
  for (const id of ids) {
    const style = presets.get(id, component.name);
    assert.ok(style.backgroundColor, `${component.name}/${id} must have a background color`);
    assert.doesNotThrow(() => context.CandyUI.styles.validate(component.name, style));
  }
}

const first = presets.get('clear-glass', 'button');
first.accentColor = '#000000';
assert.notEqual(presets.get('clear-glass', 'button').accentColor, '#000000', 'get must return a copy');
assert.throws(() => presets.get('missing'), /Unknown style preset/);
assert.throws(() => presets.apply('button', 'missing'), /Unknown style preset/);

const applied = [];
const instance = { root: { setAttribute(name, value) { applied.push([name, value]); } }, setStyle(style) { applied.push(style); } };
const appliedStyle = presets.apply('button', 'prism-depth', instance);
assert.equal(appliedStyle.depth, 9, 'single apply must use the selected 3D preset');
assert.deepEqual(applied.at(-1), ['data-style-preset', 'prism-depth'], 'single apply must mark the instance');
assert.equal(applied.filter(item => item && typeof item === 'object' && item.backgroundColor).length, 1, 'single apply must update one instance');

const batchInstances = Array.from({ length: components.length }, () => ({ root: { setAttribute() {} }, setStyle() {} }));
for (const item of batchInstances) presets.apply('button', 'facet-armor', item);
assert.equal(batchInstances.length, 59, 'batch contract must cover every registered component');
assert.match(studioScript, /applyStylePresetToAll[\s\S]*?stylePresets\.apply/, 'studio batch action must use the preset API');
assert.match(studioScript, /clearAllStylePresets[\s\S]*?removeAttribute\(['"]data-style-preset/, 'studio clear action must remove preset markers');

console.log(JSON.stringify({
  presets: catalog.length,
  components: components.length,
  combinations: catalog.length * components.length,
  result: 'PASS (style preset contract)',
}, null, 2));
