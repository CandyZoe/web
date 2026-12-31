const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const studio = fs.readFileSync(path.join(root, 'docs', 'material-studio.js'), 'utf8');
const scene = fs.readFileSync(path.join(root, 'core', 'scene.js'), 'utf8');

assert.match(studio, /id:'preset\.save'/, 'command palette should expose a save-preset command');
assert.match(studio, /executeStudioCommand/, 'studio should route command execution through one handler');
assert.match(studio, /scene\.reset/, 'scene reset command should call the public scene reset API');
assert.match(studio, /theme\.obsidian/, 'theme command should switch to the obsidian theme');
assert.match(studio, /preset\.save/, 'preset command should save the current workspace snapshot');
assert.match(studio, /metaKey|ctrlKey/, 'studio should support Ctrl/Cmd + K');
assert.match(studio, /isContentEditable|INPUT|TEXTAREA|SELECT/, 'shortcut handler should guard editable controls');
assert.match(scene, /function reset\(/, 'scene should expose a reset operation');
assert.match(scene, /reason\s*=\s*['"]reset['"]/, 'scene reset should report a reset reason');
assert.match(scene, /pulse:\s*pulseScene,\s*reset,\s*setEnabled/, 'scene reset should be exposed in the public API');

console.log('material studio command center contract: commands, shortcut, scene reset');
