const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'material-studio.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'docs', 'material-studio.js'), 'utf8');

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
  assert.match(script, /scene\.setTheme\(id\)/);
  assert.match(script, /candy:/);
  assert.match(script, /scene\.pulse\(/);
  assert.match(script, /CandyUI\.quality\.setPreferences\(/);
  assert.match(script, /scene\.setMotion\(/);
  assert.match(script, /scene\.setGraphics\(/);
  assert.match(script, /sceneControls/);
  assert.match(script, /materialStudio.*scene|scene.*materialStudio/s);
}

testLoadsSceneBeforeStudioBridge();
testContainsAccessibleSceneSurface();
testBridgeCreatesSceneAndForwardsThemeAndEvents();
console.log('material scene integration tests: 3 passed');
