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
]);
assert.equal(catalog.length, 14);
assert.ok(catalog.every(item => item.label && item.description));

for (const id of ['aurora-opal', 'midnight-chrome', 'citrus-signal', 'rose-quartz', 'sapphire-hologram', 'forest-glass', 'lava-forge', 'violet-pulse']) {
  assert.match(styleOptions, new RegExp(`data-style-preset="${id}"`), `${id} must have a material CSS hook`);
  assert.match(stylePresetsCss, new RegExp(`data-active="${id}"`), `${id} must have a workbench active state`);
  assert.ok(
    styleOptions.indexOf(`.candy[data-style-preset="${id}"]`) > styleOptions.indexOf('.candy[data-candy-style]{'),
    `${id} material hook must come after the generic material rule`,
  );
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

console.log(JSON.stringify({
  presets: catalog.length,
  components: components.length,
  combinations: catalog.length * components.length,
  result: 'PASS (style preset contract)',
}, null, 2));
