/* Shared WebGL scene layer for Material Studio. It is intentionally independent
   from the existing per-control renderers in webgl.js and mesh.js. */
(function (g) {
  'use strict';

  const THEMES = {
    obsidian: { colors: ['#09131d', '#202c39', '#e4bd71'], speed: 0.45, grid: 10, glow: 0.82 },
    'porcelain-3d': { colors: ['#d8e2e0', '#7faaa8', '#f6fbeb'], speed: 0.28, grid: 8, glow: 0.58 },
    levitation: { colors: ['#07152a', '#183c62', '#67e4e2'], speed: 0.72, grid: 12, glow: 1.05 },
    holographic: { colors: ['#080718', '#2a1852', '#63f5ff'], speed: 0.9, grid: 14, glow: 1.2 },
    titanium: { colors: ['#12171d', '#394550', '#b9e8ff'], speed: 0.36, grid: 11, glow: 0.62 },
    pearl: { colors: ['#eef4f4', '#b9cfe2', '#f5b7d9'], speed: 0.22, grid: 7, glow: 0.44 },
    'liquid-glass': { colors: ['#d8f3ff', '#6fabc8', '#dffbff'], speed: 0.34, grid: 16, glow: 0.9 },
    'mechanical-glow': { colors: ['#07111a', '#1f3c4d', '#38e3ff'], speed: 0.68, grid: 13, glow: 1.15 }
  };
  const MOTIONS = ['system', 'reduce', 'full'];
  const GRAPHICS = ['auto', 'fallback', 'webgl'];

  const VERTEX = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  const FRAGMENT = `
    precision mediump float;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform float uPulse;
    uniform float uGrid;
    uniform float uGlow;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uAccent;
    void main(){
      vec2 uv=(gl_FragCoord.xy/uResolution)*2.0-1.0;
      uv.x*=uResolution.x/max(uResolution.y,1.0);
      float horizon=clamp((uv.y+1.0)*0.5,0.0,1.0);
      vec3 color=mix(uColorA,uColorB,horizon*0.82);
      float gx=1.0-smoothstep(0.0,0.026,abs(fract(uv.x*uGrid)-0.5));
      float gy=1.0-smoothstep(0.0,0.026,abs(fract((uv.y+0.12)*uGrid)-0.5));
      float grid=(gx+gy)*0.12*(0.25+0.75*horizon);
      float radius=length(uv*vec2(0.78,1.0));
      float ring=1.0-smoothstep(0.0,0.022,abs(radius-(0.38+uPulse*0.10)));
      float ring2=1.0-smoothstep(0.0,0.016,abs(radius-(0.58+sin(uTime)*0.015)));
      vec2 orbUv=uv-vec2(sin(uTime*0.55)*0.12,cos(uTime*0.42)*0.06);
      float orb=1.0-smoothstep(0.0,0.34,length(orbUv*vec2(0.82,1.12)));
      float beam=1.0-smoothstep(0.0,0.018,abs(uv.x+sin(uTime*0.3)*0.18));
      color+=uAccent*(grid*0.45+ring*uGlow*0.75+ring2*0.22+orb*uGlow*0.24+beam*0.025);
      color+=uAccent*(uPulse*0.42)*orb;
      gl_FragColor=vec4(color,0.96);
    }
  `;

  function hexColor(hex) {
    const value = Number.parseInt(hex.slice(1), 16);
    return [(value >> 16 & 255) / 255, (value >> 8 & 255) / 255, (value & 255) / 255];
  }

  function create(options = {}) {
    const canvas = typeof options.elem === 'string' ? document.querySelector(options.elem) : options.elem;
    const initialTheme = THEMES[options.theme] ? options.theme : 'obsidian';
    const preferences = g.CandyUI?.quality?.getPreferences?.() || {};
    const initialMotion = MOTIONS.includes(preferences.motion) ? preferences.motion : 'system';
    const initialGraphics = GRAPHICS.includes(preferences.graphics) ? preferences.graphics : 'auto';
    const status = { available: false, active: false, theme: initialTheme, fpsEstimate: null, lastPulse: null, motion: initialMotion, graphics: initialGraphics, reason: null, contextLost: false };
    let gl = null, program = null, buffer = null, vertexShader = null, fragmentShader = null, raf = 0, destroyed = false, enabled = options.enabled !== false;
    let observer = null, pulse = 0, pulseUntil = 0, lastFrame = 0, fpsFrames = 0, fpsStarted = 0;
    let resizeFallback = null, visibilityFallback = null, qualityListener = null, contextLostListener = null, contextRestoredListener = null;

    const report = reason => options.onStatus?.({ ...status, reason });
    const reducedMotion = () => {
      return status.motion === 'reduce' || status.motion === 'system' && !!g.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    };
    const canUseWebGL = () => status.graphics !== 'fallback' && g.CandyUI?.quality?.allowWebGL?.() !== false && typeof canvas?.getContext === 'function';

    function disposeResources(releaseGpu = true) {
      if (releaseGpu && gl) {
        if (buffer) gl.deleteBuffer?.(buffer);
        if (program) gl.deleteProgram?.(program);
        if (vertexShader) gl.deleteShader?.(vertexShader);
        if (fragmentShader) gl.deleteShader?.(fragmentShader);
      }
      gl = null; program = null; buffer = null; vertexShader = null; fragmentShader = null;
    }

    function stopLoop() {
      if (raf) { g.cancelAnimationFrame(raf); raf = 0; }
    }

    function markFallback(reason = 'fallback') {
      stopLoop();
      disposeResources();
      status.available = false;
      status.active = false;
      status.contextLost = false;
      status.reason = reason;
      if (canvas) {
        canvas.hidden = true;
        canvas.dataset.sceneFallback = 'true';
        canvas.parentElement?.classList?.add('studio-scene--fallback');
      }
      report('fallback');
    }

    function shader(type, source) {
      const shaderObject = gl.createShader(type);
      gl.shaderSource(shaderObject, source);
      gl.compileShader(shaderObject);
      if (!gl.getShaderParameter(shaderObject, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shaderObject) || 'scene shader compile failed');
      return shaderObject;
    }

    function setup() {
      if (!canvas || !canUseWebGL()) return false;
      try {
        disposeResources();
        gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
        if (!gl) return false;
        vertexShader = shader(gl.VERTEX_SHADER, VERTEX);
        fragmentShader = shader(gl.FRAGMENT_SHADER, FRAGMENT);
        program = gl.createProgram();
        gl.attachShader(program, vertexShader); gl.attachShader(program, fragmentShader); gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) || 'scene program link failed');
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        gl.useProgram(program);
        const position = gl.getAttribLocation(program, 'p');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        gl.enable?.(gl.BLEND);
        gl.blendFunc?.(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        status.available = true;
        status.contextLost = false;
        canvas.hidden = false;
        canvas.dataset.sceneFallback = 'false';
        canvas.parentElement?.classList?.remove('studio-scene--fallback');
        return true;
      } catch {
        disposeResources();
        return false;
      }
    }

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect?.() || { width: 1, height: 1 };
      const dpr = Math.min(g.CandyUI?.quality?.capabilities?.()?.devicePixelRatio || g.devicePixelRatio || 1, 3);
      canvas.width = Math.max(1, Math.round((rect.width || 0) * dpr));
      canvas.height = Math.max(1, Math.round((rect.height || 0) * dpr));
      if (gl && status.available) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        draw(lastFrame || 0);
      }
    }

    function setTheme(next) {
      if (!THEMES[next]) throw Error('Unknown scene theme: ' + next);
      status.theme = next;
      report('theme');
      if (status.available) draw(lastFrame || 0);
      return next;
    }

    function setMotion(next) {
      if (!MOTIONS.includes(next)) throw Error('Unknown motion setting: ' + next);
      status.motion = next;
      if (reducedMotion()) stopLoop();
      else if (enabled && status.available && !status.contextLost) schedule();
      report('motion');
      return next;
    }

    function setGraphics(next) {
      if (!GRAPHICS.includes(next)) throw Error('Unknown graphics setting: ' + next);
      status.graphics = next;
      if (next === 'fallback') {
        markFallback('graphics-fallback');
        report('graphics-fallback');
        return next;
      }
      if (!status.available || !gl) {
        if (!setup()) {
          markFallback('graphics-restore-failed');
          report('graphics-restore-failed');
          return next;
        }
        resize();
      }
      status.active = enabled && !status.contextLost;
      status.reason = 'graphics';
      report('graphics');
      schedule();
      return next;
    }

    function draw(now) {
      if (!gl || !program || destroyed || !enabled || !status.available || status.contextLost) return;
      const theme = THEMES[status.theme];
      const elapsed = Math.max(0, now - (lastFrame || now));
      lastFrame = now;
      if (pulseUntil && now >= pulseUntil) pulse = 0;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform2f(gl.getUniformLocation(program, 'uResolution'), canvas.width, canvas.height);
      gl.uniform1f(gl.getUniformLocation(program, 'uTime'), now / 1000 * theme.speed);
      gl.uniform1f(gl.getUniformLocation(program, 'uPulse'), pulse);
      gl.uniform1f(gl.getUniformLocation(program, 'uGrid'), theme.grid);
      gl.uniform1f(gl.getUniformLocation(program, 'uGlow'), theme.glow);
      const colors = theme.colors.map(hexColor);
      gl.uniform3f(gl.getUniformLocation(program, 'uColorA'), ...colors[0]);
      gl.uniform3f(gl.getUniformLocation(program, 'uColorB'), ...colors[1]);
      gl.uniform3f(gl.getUniformLocation(program, 'uAccent'), ...colors[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (elapsed >= 0) {
        fpsFrames++;
        if (!fpsStarted) fpsStarted = now;
        if (now - fpsStarted >= 700) { status.fpsEstimate = Math.round(fpsFrames * 1000 / (now - fpsStarted)); fpsFrames = 0; fpsStarted = now; report('frame'); }
      }
    }

    function schedule() {
      if (raf || destroyed || !status.available || !enabled || status.contextLost || reducedMotion() || document.hidden) return;
      raf = g.requestAnimationFrame(now => { raf = 0; draw(now); schedule(); });
    }

    function pulseScene(event = {}) {
      status.lastPulse = { type: event.type || 'event', component: event.component || 'studio', value: event.value };
      pulse = 1;
      pulseUntil = (lastFrame || 0) + (THEMES[status.theme].speed > 0.6 ? 420 : 600);
      report('pulse');
      if (!reducedMotion()) schedule(); else draw(lastFrame || 0);
      return true;
    }

    function reset() {
      pulse = 0;
      pulseUntil = 0;
      status.lastPulse = null;
      status.reason = 'reset';
      if (status.available) draw(lastFrame || 0);
      report('reset');
      return { ...status };
    }

    function setEnabled(next) {
      enabled = !!next;
      status.active = status.available && enabled && !status.contextLost;
      if (!enabled) stopLoop();
      if (enabled) schedule();
      report('enabled');
      return enabled;
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      observer?.disconnect?.();
      if (resizeFallback) g.removeEventListener?.('resize', resizeFallback);
      if (visibilityFallback) document.removeEventListener?.('visibilitychange', visibilityFallback);
      if (qualityListener) document.removeEventListener?.('candy:qualitychange', qualityListener);
      if (contextLostListener) canvas?.removeEventListener?.('webglcontextlost', contextLostListener);
      if (contextRestoredListener) canvas?.removeEventListener?.('webglcontextrestored', contextRestoredListener);
      disposeResources();
      status.active = false;
      report('destroy');
    }

    qualityListener = event => {
      const next = event?.detail || {};
      if (MOTIONS.includes(next.motion)) setMotion(next.motion);
      if (GRAPHICS.includes(next.graphics) && next.graphics !== status.graphics) setGraphics(next.graphics);
    };
    contextLostListener = event => {
      event?.preventDefault?.();
      if (destroyed) return;
      stopLoop();
      disposeResources(false);
      status.available = false;
      status.active = false;
      status.contextLost = true;
      status.reason = 'context-lost';
      report('context-lost');
    };
    contextRestoredListener = () => {
      if (destroyed || status.graphics === 'fallback') return;
      status.contextLost = false;
      if (!setup()) {
        markFallback('context-restore-failed');
        report('context-restore-failed');
        return;
      }
      status.active = enabled;
      status.reason = 'context-restored';
      resize();
      schedule();
      report('context-restored');
    };

    document.addEventListener?.('candy:qualitychange', qualityListener);
    canvas?.addEventListener?.('webglcontextlost', contextLostListener);
    canvas?.addEventListener?.('webglcontextrestored', contextRestoredListener);

    if (!setup()) {
      markFallback('fallback');
      return { setTheme, setMotion, setGraphics, pulse: pulseScene, reset, setEnabled, resize, destroy, get status() { return { ...status }; } };
    }

    status.active = enabled;
    resize();
    if (typeof g.ResizeObserver === 'function') { observer = new g.ResizeObserver(resize); observer.observe(canvas); }
    else { resizeFallback = resize; g.addEventListener?.('resize', resizeFallback); }
    visibilityFallback = () => { if (document.hidden && raf) { g.cancelAnimationFrame(raf); raf = 0; } else schedule(); };
    document.addEventListener?.('visibilitychange', visibilityFallback);
    schedule();
    report('ready');
    return { setTheme, setMotion, setGraphics, pulse: pulseScene, reset, setEnabled, resize, destroy, get status() { return { ...status, lastPulse: status.lastPulse && { ...status.lastPulse } }; } };
  }

  g.CandyScene = { themes: Object.keys(THEMES), create };
})(window);
