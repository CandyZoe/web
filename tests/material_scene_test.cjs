const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'docs', 'material-studio.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'docs', 'material-studio.css'), 'utf8');
const visualCss = fs.existsSync(path.join(root, 'core', 'themes', 'visual-packs.css'))
  ? fs.readFileSync(path.join(root, 'core', 'themes', 'visual-packs.css'), 'utf8')
  : '';

function testLoadsSceneBeforeStudioBridge() {
  const sceneIndex = html.indexOf('core/scene.js');
  const studioIndex = html.indexOf('docs/material-studio.js');
  assert.ok(sceneIndex >= 0, 'material studio must load core/scene.js');
  assert.ok(studioIndex > sceneIndex, 'scene runtime must load before material-studio.js');
}

function testContainsAccessibleSceneSurface() {
  assert.match(html, /class="studio-scene"/);
  assert.match(html, /id="studioSceneCanvas"/);
  assert.match(html, /id="studioSceneStatus"[^>]*aria-live="polite"/);
  assert.match(html, /id="studioSceneMotion"/);
  assert.match(html, /id="studioSceneGraphics"/);
  assert.match(html, /id="studioSceneFps"[^>]*aria-live="polite"/);
  assert.match(html, /id="studioSceneReason"[^>]*aria-live="polite"/);
  assert.match(html, /CSS fallback/);
}

function testBridgeCreatesSceneAndForwardsThemeAndEvents() {
  assert.match(script, /CandyScene\.create\(/);
  assert.match(script, /scene\.setTheme\(theme\.scene\)/);
  assert.match(script, /instance\.setVariant\(resolveVariant\(name,theme\)\)/);
  assert.match(script, /candy:/);
  assert.match(script, /scene\.pulse\(/);
  assert.match(script, /CandyUI\.quality\.setPreferences\(/);
  assert.match(script, /scene\.setMotion\(/);
  assert.match(script, /scene\.setGraphics\(/);
  assert.match(script, /sceneControls/);
  assert.match(script, /materialStudio.*scene|scene.*materialStudio/s);
}

function testVisualThemePacksAreRegisteredWithoutNewComponentVariants() {
  const stylesheetIndex = html.indexOf('core/themes/visual-packs.css');
  const v3Index = html.indexOf('core/premium-material-v3.css');
  assert.ok(stylesheetIndex > v3Index, 'visual theme CSS must load after premium v3');
  for (const theme of ['holographic', 'titanium', 'pearl', 'liquid-glass', 'mechanical-glow']) {
    assert.match(html, new RegExp('data-style="' + theme + '"'));
    const key = "['\"]?" + theme + "['\"]?\\s*:";
    assert.match(script, new RegExp(key + "\\s*\\{[^}]*variant:", 's'));
    assert.match(script, new RegExp(key + "\\s*\\{[^}]*scene:", 's'));
    assert.match(visualCss, new RegExp('data-candy-theme="' + theme + '"'));
  }
  assert.equal((html.match(/data-style="/g) || []).length, 8);
  assert.match(script, /scope\.dataset\.candyTheme=id/);
  assert.doesNotMatch(script, /instance\.setVariant\(id\)/);
}

function testStylesControlConsoleResponsively() {
  assert.match(css, /\.studio-scene-controls/);
  assert.match(css, /\.studio-scene-graphics/);
  assert.match(css, /\.studio-scene-runtime/);
  assert.match(css, /@media\(max-width:620px\)[\s\S]*\.studio-scene-controls/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)[\s\S]*\.studio-scene-controls/);
}

testLoadsSceneBeforeStudioBridge();
testContainsAccessibleSceneSurface();
testBridgeCreatesSceneAndForwardsThemeAndEvents();
testVisualThemePacksAreRegisteredWithoutNewComponentVariants();
testStylesControlConsoleResponsively();
console.log('material scene integration tests: 5 passed');
