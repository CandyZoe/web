const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const sourcePath = require('node:path').join(__dirname, '..', 'core', 'scene.js');

function makeEnvironment({ webgl = true, reducedMotion = false, allowWebGL = true } = {}) {
  const rafQueue = new Map();
  const observers = [];
  const glCalls = { viewport: [], drawArrays: 0, deleted: 0 };
  const canvasListeners = new Map();
  let nextFrame = 1;

  const gl = webgl ? {
    VERTEX_SHADER: 1, FRAGMENT_SHADER: 2, COMPILE_STATUS: 3, LINK_STATUS: 4,
    ARRAY_BUFFER: 5, STATIC_DRAW: 6, FLOAT: 7, TRIANGLE_STRIP: 8, COLOR_BUFFER_BIT: 9,
    BLEND: 10, SRC_ALPHA: 11, ONE_MINUS_SRC_ALPHA: 12,
    createShader: () => ({}), shaderSource() {}, compileShader() {},
    getShaderParameter: () => true, getShaderInfoLog: () => '', deleteShader() { glCalls.deleted++; },
    createProgram: () => ({}), attachShader() {}, linkProgram() {},
    getProgramParameter: () => true, getProgramInfoLog: () => '', deleteProgram() { glCalls.deleted++; },
    createBuffer: () => ({}), bindBuffer() {}, bufferData() {}, deleteBuffer() { glCalls.deleted++; },
    getAttribLocation: () => 0, enableVertexAttribArray() {}, vertexAttribPointer() {},
    getUniformLocation: (_program, name) => name, uniform1f() {}, uniform2f() {}, uniform3f() {},
    uniform4f() {}, useProgram() {}, viewport(...args) { glCalls.viewport.push(args); },
    clearColor() {}, clear() {}, enable() {}, blendFunc() {},
    drawArrays() { glCalls.drawArrays++; }
  } : null;

  let currentGl = gl;
  const canvas = {
    width: 0, height: 0, hidden: false, style: {}, dataset: {}, parentElement: { classList: { add() {}, remove() {} } },
    getBoundingClientRect: () => ({ width: 320, height: 180 }),
    getContext: () => currentGl,
    addEventListener(type, handler) { canvasListeners.set(type, handler); },
    removeEventListener(type, handler) { if (canvasListeners.get(type) === handler) canvasListeners.delete(type); }
  };
  const listeners = new Map();
  const document = {
    hidden: false,
    addEventListener(type, handler) { listeners.set(type, handler); },
    removeEventListener(type, handler) { if (listeners.get(type) === handler) listeners.delete(type); },
    dispatchEvent(event) { listeners.get(event.type)?.(event); }
  };
  const window = {
    devicePixelRatio: 2,
    addEventListener(type, handler) { listeners.set(type, handler); },
    removeEventListener(type, handler) { if (listeners.get(type) === handler) listeners.delete(type); },
    matchMedia: query => ({ matches: query.includes('prefers-reduced-motion') && reducedMotion })
  };
  class ResizeObserver {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() { this.observing = true; }
    disconnect() { this.disconnected = true; }
  }
  const context = {
    console, document, window, ResizeObserver, devicePixelRatio: 2,
    requestAnimationFrame(callback) { const id = nextFrame++; rafQueue.set(id, callback); return id; },
    cancelAnimationFrame(id) { rafQueue.delete(id); },
    CandyUI: {
      quality: {
        allowWebGL: () => allowWebGL,
        capabilities: () => ({ devicePixelRatio: 2 })
      }
    }
  };
  context.window.window = context.window;
  context.window.document = document;
  context.window.CandyUI = context.CandyUI;
  context.window.ResizeObserver = ResizeObserver;
  context.window.requestAnimationFrame = context.requestAnimationFrame;
  context.window.cancelAnimationFrame = context.cancelAnimationFrame;
  vm.createContext(context);
  return {
    canvas, context, glCalls, observers, listeners, canvasListeners,
    emitCanvas(type, event = {}) { canvasListeners.get(type)?.({ type, ...event }); },
    emitDocument(type, event = {}) { document.dispatchEvent({ type, ...event }); },
    disableWebGL() { currentGl = null; },
    flushFrame() { const [id, callback] = rafQueue.entries().next().value || []; if (id) { rafQueue.delete(id); callback(1000); } },
    queuedFrames() { return rafQueue.size; }
  };
}

function loadScene(env) {
  vm.runInContext(fs.readFileSync(sourcePath, 'utf8'), env.context, { filename: sourcePath });
  return env.context.window.CandyScene;
}

function testCreatesSceneAndResizesCanvas() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'obsidian' });
  assert.equal(scene.status.available, true);
  assert.equal(scene.status.theme, 'obsidian');
  assert.equal(env.canvas.width, 640);
  assert.equal(env.canvas.height, 360);
  assert.equal(env.glCalls.viewport.at(-1)[2], 640);
  scene.destroy();
}

function testSwitchesThemeAndRejectsUnknownTheme() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'obsidian' });
  scene.setTheme('levitation');
  assert.equal(scene.status.theme, 'levitation');
  for (const theme of ['holographic', 'titanium', 'pearl', 'liquid-glass', 'mechanical-glow']) {
    assert.ok(loadScene(env).themes.includes(theme), theme + ' must be registered');
    scene.setTheme(theme);
    assert.equal(scene.status.theme, theme);
  }
  assert.throws(() => scene.setTheme('unknown'), /Unknown scene theme/);
  scene.destroy();
}

function testUnknownInitialThemeUsesSafeDefault() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'unknown' });
  assert.equal(scene.status.theme, 'obsidian');
  scene.destroy();
}

function testPulseSchedulesBoundedVisualFeedback() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'porcelain-3d' });
  const before = env.glCalls.drawArrays;
  scene.pulse({ type: 'change', component: 'slider', value: 56 });
  assert.equal(scene.status.lastPulse.component, 'slider');
  env.flushFrame();
  assert.ok(env.glCalls.drawArrays > before);
  scene.destroy();
}

function testFallsBackWithoutWebGLOrWhenPolicyDisablesIt() {
  for (const options of [{ webgl: false }, { allowWebGL: false }]) {
    const env = makeEnvironment(options);
    const scene = loadScene(env).create({ elem: env.canvas, theme: 'obsidian' });
    assert.equal(scene.status.available, false);
    assert.equal(scene.status.active, false);
    assert.equal(env.canvas.hidden, true);
    assert.equal(env.queuedFrames(), 0);
    scene.destroy();
  }
}

function testReducedMotionKeepsStaticSceneWithoutLoop() {
  const env = makeEnvironment({ reducedMotion: true });
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'levitation' });
  assert.equal(scene.status.available, true);
  assert.equal(env.queuedFrames(), 0);
  scene.pulse({ type: 'click', component: 'button' });
  assert.equal(env.queuedFrames(), 0);
  scene.destroy();
}

function testQualityControlsSynchronizeMotionAndGraphics() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'obsidian' });
  assert.equal(scene.status.motion, 'system');
  assert.equal(scene.status.graphics, 'auto');
  scene.setMotion('reduce');
  assert.equal(scene.status.motion, 'reduce');
  assert.equal(env.queuedFrames(), 0);
  assert.throws(() => scene.setMotion('turbo'), /Unknown motion setting/);
  scene.setGraphics('fallback');
  assert.equal(scene.status.graphics, 'fallback');
  assert.equal(scene.status.available, false);
  assert.throws(() => scene.setGraphics('canvas'), /Unknown graphics setting/);
  scene.destroy();
}

function testQualityEventUpdatesScenePolicy() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'obsidian' });
  env.emitDocument('candy:qualitychange', { detail: { motion: 'reduce', graphics: 'fallback' } });
  assert.equal(scene.status.motion, 'reduce');
  assert.equal(scene.status.graphics, 'fallback');
  assert.equal(scene.status.available, false);
  scene.destroy();
}

function testContextLossStopsAndContextRestoreResumesScene() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'levitation' });
  let prevented = false;
  env.emitCanvas('webglcontextlost', { preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(scene.status.contextLost, true);
  assert.equal(scene.status.active, false);
  assert.equal(scene.status.reason, 'context-lost');
  env.emitCanvas('webglcontextrestored');
  assert.equal(scene.status.contextLost, false);
  assert.equal(scene.status.available, true);
  assert.equal(scene.status.active, true);
  assert.equal(scene.status.reason, 'context-restored');
  env.flushFrame();
  assert.ok(env.glCalls.drawArrays > 0);
  scene.destroy();
}

function testContextRestoreFailureFallsBackSafely() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'porcelain-3d' });
  env.emitCanvas('webglcontextlost', { preventDefault() {} });
  env.disableWebGL();
  env.emitCanvas('webglcontextrestored');
  assert.equal(scene.status.available, false);
  assert.equal(scene.status.active, false);
  assert.equal(scene.status.contextLost, false);
  assert.equal(scene.status.reason, 'context-restore-failed');
  assert.equal(env.canvas.hidden, true);
  scene.destroy();
}

function testGraphicsFallbackReportsSpecificReason() {
  const env = makeEnvironment();
  const reports = [];
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'obsidian', onStatus: state => reports.push(state) });
  scene.setGraphics('fallback');
  assert.equal(reports.at(-1).reason, 'graphics-fallback');
  scene.destroy();
}

function testDestroyDisconnectsResourcesAndHandlesZeroSizeResize() {
  const env = makeEnvironment();
  const scene = loadScene(env).create({ elem: env.canvas, theme: 'obsidian' });
  env.canvas.getBoundingClientRect = () => ({ width: 0, height: 0 });
  scene.resize();
  assert.equal(env.canvas.width, 1);
  assert.equal(env.canvas.height, 1);
  scene.destroy();
  assert.equal(env.observers[0].disconnected, true);
  assert.ok(env.glCalls.deleted >= 3);
}

testCreatesSceneAndResizesCanvas();
testSwitchesThemeAndRejectsUnknownTheme();
testUnknownInitialThemeUsesSafeDefault();
testPulseSchedulesBoundedVisualFeedback();
testFallsBackWithoutWebGLOrWhenPolicyDisablesIt();
testReducedMotionKeepsStaticSceneWithoutLoop();
testQualityControlsSynchronizeMotionAndGraphics();
testQualityEventUpdatesScenePolicy();
testContextLossStopsAndContextRestoreResumesScene();
testContextRestoreFailureFallsBackSafely();
testGraphicsFallbackReportsSpecificReason();
testDestroyDisconnectsResourcesAndHandlesZeroSizeResize();
console.log('scene runtime tests: 12 passed');
