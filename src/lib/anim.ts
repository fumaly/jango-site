/**
 * The animation controller.
 *
 * Every animated component on this site renders only *static* data
 * attributes (`data-anim="blur" data-distance="120" …`). This module, loaded
 * only in the browser, finds those elements, applies their initial state and
 * animates them when they enter the viewport.
 *
 * Why attributes instead of ids or refs? Jango adopts server-rendered DOM
 * during hydration and event-driven components re-render freely — static
 * attributes are identical on both sides, so hydration never mismatches and
 * DOM lookups can never drift, no matter how many requests the server has
 * handled. It also keeps every animation declarative from the JSX.
 */

import { flushEffects } from 'jango-web';

type Init = { stop: () => void };

/**
 * Jango queues `onMount` hooks of the hydration pass and flushes them on the
 * next scheduled effect pass — a freshly hydrated page that writes no state
 * would otherwise never run its mount hooks. This site leans on mount hooks
 * for scroll effects, so the controller drains the queue after hydration and
 * after each async page render (observed via the MutationObserver below).
 */
function drainEffectQueue() {
  flushEffects();
}

const observers: IntersectionObserver[] = [];

/**
 * Fires `fn` once the element has entered the viewport, based on live scroll
 * position rather than IntersectionObserver entries alone — large jumps can
 * move an element from below the viewport to above it between two
 * intersection reports, and a reveal that silently never fires would leave
 * content invisible.
 */
const pendingViewport: {
  el: HTMLElement;
  fn: () => void;
  viewportFraction: number;
  rootMargin: number;
}[] = [];
let viewportTick = false;

function viewportCheck() {
  for (let i = pendingViewport.length - 1; i >= 0; i--) {
    const item = pendingViewport[i];
    if (!item.el.isConnected) {
      pendingViewport.splice(i, 1);
      continue;
    }
    const rect = item.el.getBoundingClientRect();
    if (rect.top < window.innerHeight * (1 - item.viewportFraction) + item.rootMargin) {
      pendingViewport.splice(i, 1);
      item.fn();
    }
  }
}

function scheduleViewportCheck() {
  if (viewportTick) return;
  viewportTick = true;
  requestAnimationFrame(() => {
    viewportTick = false;
    viewportCheck();
  });
}

function onViewportReached(
  el: HTMLElement,
  fn: () => void,
  options: { threshold?: number; rootMargin?: number } = {},
): Init {
  pendingViewport.push({
    el,
    fn,
    viewportFraction: options.threshold ?? 0,
    rootMargin: options.rootMargin ?? 0,
  });
  scheduleViewportCheck();
  return {
    stop: () => {
      const idx = pendingViewport.findIndex((p) => p.el === el);
      if (idx !== -1) pendingViewport.splice(idx, 1);
    },
  };
}

/** Visibility tracking for canvases (pause/resume off-screen). */
function observe(el: HTMLElement, fn: (visible: boolean) => void, options: IntersectionObserverInit): Init {
  if (typeof IntersectionObserver === 'undefined') {
    fn(true);
    return { stop: () => {} };
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) fn(entry.isIntersecting);
    },
    options,
  );
  io.observe(el);
  observers.push(io);
  return { stop: () => io.disconnect() };
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/* ------------------------------- handlers ------------------------------ */

function initBlur(el: HTMLElement) {
  const distance = Number(el.dataset.distance ?? 0);
  const duration = Number(el.dataset.duration ?? 1.8);
  const delay = Number(el.dataset.delay ?? 0);
  const axis = el.dataset.direction === 'horizontal' ? 'translateX' : 'translateY';
  const offset = el.dataset.reverse === '1' ? -distance : distance;
  const scale = Number(el.dataset.scale ?? 1);
  const opacity = Number(el.dataset.opacity ?? 0);
  const threshold = Number(el.dataset.threshold ?? 0.1);

  const apply = (visible: boolean) => {
    if (visible) {
      el.style.transition = `transform ${duration}s ${EASE} ${delay}s, opacity ${duration}s ${EASE} ${delay}s, filter ${duration}s ease ${delay}s`;
      el.style.transform = 'none';
      el.style.opacity = '1';
      el.style.filter = 'blur(0px)';
      el.style.visibility = 'visible';
    } else {
      el.style.transform = `${axis}(${offset}px) scale(${scale})`;
      el.style.opacity = String(opacity);
      el.style.filter = 'blur(10px)';
    }
  };
  apply(false);
  onViewportReached(el, () => apply(true), { threshold });
}

function initScale(el: HTMLElement) {
  el.style.transform = 'scale(0.88)';
  el.style.transformOrigin = 'top center';
  el.style.transition = `transform 1.4s ${EASE}`;
  onViewportReached(
    el,
    () => {
      el.style.transform = 'scale(1)';
    },
    { threshold: 0.05 },
  );
}

function initWords(el: HTMLElement) {
  const words = el.querySelectorAll<HTMLElement>('.word');
  const stagger = Number(el.dataset.stagger ?? 0.15);
  const duration = Number(el.dataset.duration ?? 0.85);
  const baseOpacity = Number(el.dataset.opacity ?? 0);
  const blur = Number(el.dataset.blur ?? 10);
  words.forEach((w, i) => {
    w.style.opacity = String(baseOpacity);
    w.style.filter = `blur(${blur}px)`;
    w.style.transition = `opacity ${duration}s ${EASE} ${i * stagger}s, filter ${duration}s ease ${i * stagger}s`;
  });
  onViewportReached(
    el,
    () => {
      words.forEach((w) => {
        w.style.opacity = '1';
        w.style.filter = 'blur(0px)';
      });
    },
    { threshold: 0.05 },
  );
}

function initScrollWords(el: HTMLElement) {
  const words = el.querySelectorAll<HTMLElement>('.word');
  const blur = el.dataset.blur === '1';
  const blurStrength = Number(el.dataset.blurStrength ?? 4);
  words.forEach((w, i) => {
    w.style.opacity = '0.1';
    if (blur) w.style.filter = `blur(${blurStrength}px)`;
    w.style.transition = `opacity 0.7s ease ${(i - words.length * 0.4) * 0.05}s, filter 0.7s ease ${(i - words.length * 0.4) * 0.05}s`;
  });
  onViewportReached(
    el,
    () => {
      words.forEach((w) => {
        w.style.opacity = '1';
        if (blur) w.style.filter = 'blur(0px)';
      });
    },
    { threshold: 0.2 },
  );
}

function initCount(el: HTMLElement) {
  const to = Number(el.dataset.to ?? 0);
  const from = Number(el.dataset.from ?? 0);
  const duration = Number(el.dataset.duration ?? 2);
  const delay = Number(el.dataset.delay ?? 0);
  const separator = el.dataset.separator ?? '';
  const decimalsAttr = el.dataset.decimals;

  const dec = (n: number) => {
    const s = String(n);
    if (s.includes('.')) {
      const d = s.split('.')[1];
      if (parseInt(d, 10) !== 0) return d.length;
    }
    return 0;
  };
  const maxDecimals = decimalsAttr !== undefined ? Number(decimalsAttr) : Math.max(dec(from), dec(to));

  const format = (v: number) => {
    const formatted = Number(v.toFixed(maxDecimals)).toLocaleString('en-US', {
      useGrouping: !!separator,
      minimumFractionDigits: maxDecimals,
      maximumFractionDigits: maxDecimals,
    });
    return separator ? formatted.replace(/,/g, separator) : formatted;
  };

  el.textContent = format(from);
  onViewportReached(
    el,
    () => {
      setTimeout(() => {
        const start = performance.now();
        const stiffness = 100 * (1 / duration);
        const damping = 20 + 40 * (1 / duration);
        const omega = Math.sqrt(stiffness);
        const decay = (damping / 2) * 0.05;
        const step = (now: number) => {
          if (!el.isConnected) return;
          const t = Math.min((now - start) / (duration * 1000), 1);
          const envelope = Math.exp(-decay * t * 6);
          const value = from + (to - from) * (1 - envelope * Math.cos(omega * t * 2.2));
          el.textContent = format(value);
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = format(to);
        };
        requestAnimationFrame(step);
      }, delay * 1000);
    },
    { threshold: 0 },
  );
}

function initType(el: HTMLElement) {
  const target = el.querySelector<HTMLElement>('.ttype-text');
  const text = el.dataset.text ?? '';
  const speed = Number(el.dataset.speed ?? 50);
  if (!target) return;

  const start = () => {
    let index = 0;
    target.textContent = '';
    const typeNext = () => {
      if (!el.isConnected) return;
      if (index < text.length) {
        target.textContent = text.slice(0, index + 1);
        index += 1;
        setTimeout(typeNext, speed);
      }
    };
    setTimeout(typeNext, 400);
  };

  if (el.dataset.visible === '1') {
    onViewportReached(el, start, { threshold: Number(el.dataset.threshold ?? 0.5) });
  } else {
    start();
  }
}

/* ------------------------------ canvases ------------------------------ */

const FRAG = `#version 300 es
precision highp float;
uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStopsA[3];
uniform vec3 uColorStopsB[3];
uniform float uPaletteMix;
uniform vec2 uResolution;
uniform float uBlend;
uniform vec2 uMouse;
uniform vec3 uGlowColor;
out vec4 fragColor;
vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
struct ColorStop { vec3 color; float position; };
#define COLOR_RAMP(colors, factor, finalColor) { \\
  int index = 0; \\
  for (int i = 0; i < 2; i++) { \\
     ColorStop currentColor = colors[i]; \\
     bool isInBetween = currentColor.position <= factor; \\
     index = int(mix(float(index), float(i), float(isInBetween))); \\
  } \\
  ColorStop currentColor = colors[index]; \\
  ColorStop nextColor = colors[index + 1]; \\
  float range = nextColor.position - currentColor.position; \\
  float lerpFactor = (factor - currentColor.position) / range; \\
  finalColor = mix(currentColor.color, nextColor.color, lerpFactor); \\
}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 c0 = mix(uColorStopsA[0], uColorStopsB[0], uPaletteMix);
  vec3 c1 = mix(uColorStopsA[1], uColorStopsB[1], uPaletteMix);
  vec3 c2 = mix(uColorStopsA[2], uColorStopsB[2], uPaletteMix);
  ColorStop colors[3];
  colors[0] = ColorStop(c0, 0.0);
  colors[1] = ColorStop(c1, 0.5);
  colors[2] = ColorStop(c2, 1.0);
  vec3 rampColor;
  COLOR_RAMP(colors, uv.x, rampColor);
  float height = snoise(vec2(uv.x * 2.0 + uTime * 0.1, uTime * 0.25)) * 0.5 * uAmplitude;
  height = exp(height);
  height = (uv.y * 3.5 - height + 0.2);
  float intensity = 0.6 * height;
  float midPoint = 0.20;
  float auroraAlpha = smoothstep(midPoint - uBlend * 0.5, midPoint + uBlend * 0.5, intensity);
  vec3 auroraColor = intensity * rampColor;
  vec2 mouseUV = uMouse / uResolution;
  float dist = distance(uv, mouseUV);
  float cursorEffect = smoothstep(0.6, 0.0, dist);
  vec3 finalColor = mix(auroraColor, uGlowColor, cursorEffect * 0.3);
  float finalAlpha = max(auroraAlpha, cursorEffect * 0.5);
  fragColor = vec4(finalColor, finalAlpha);
}`;

const VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  const num = parseInt(
    value.length === 3 ? value.split('').map((c) => c + c).join('') : value,
    16,
  );
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function initAurora(el: HTMLElement) {
  const stops = el.dataset.stops ?? 'default';
  const glow = el.dataset.glow ?? '#dc1f3a';
  const amplitude = Number(el.dataset.amplitude ?? 1);
  const blend = Number(el.dataset.blend ?? 0.5);

  const start = () => {
    const isDesktop = window.innerWidth > 1024;
    const defaultA: [string, string, string] = isDesktop
      ? ['#8a2222', '#050303', '#5f1313']
      : ['#8a2222', '#541010', '#5f1313'];
    const stopsB =
      stops === 'gray'
        ? isDesktop
          ? (['#333', '#000', '#444'] as [string, string, string])
          : (['#333', '#000', '#444'] as [string, string, string])
        : defaultA;

    // The canvas is rendered by the component itself; appending one here
    // would corrupt the DOM patcher's child matching during navigation.
    const canvas = el.querySelector('canvas');
    if (!canvas) {
      el.style.opacity = '1';
      return;
    }
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl) {
      el.style.opacity = '1';
      return;
    }
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    gl.useProgram(program);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const u = {
      time: gl.getUniformLocation(program, 'uTime'),
      amplitude: gl.getUniformLocation(program, 'uAmplitude'),
      stopsA: gl.getUniformLocation(program, 'uColorStopsA'),
      stopsB: gl.getUniformLocation(program, 'uColorStopsB'),
      paletteMix: gl.getUniformLocation(program, 'uPaletteMix'),
      resolution: gl.getUniformLocation(program, 'uResolution'),
      blend: gl.getUniformLocation(program, 'uBlend'),
      mouse: gl.getUniformLocation(program, 'uMouse'),
      glow: gl.getUniformLocation(program, 'uGlowColor'),
    };

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      const width = Math.max(el.offsetWidth, 800);
      const height = el.offsetHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.resolution, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      mouse.x = (e.clientX - rect.left) * dpr;
      mouse.y = (rect.height - (e.clientY - rect.top)) * dpr;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let visible = true;
    let raf = 0;
    let paletteStart: number | null = null;
    let disposed = false;

    const stopObserve = observe(el, (v) => (visible = v), {
      threshold: 0.05,
      rootMargin: '0px 0px 100px 0px',
    });

    const frame = (t: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (paletteStart === null) paletteStart = t;
      const paletteMix = Math.min((t - paletteStart) / 3000, 1);

      gl.uniform1f(u.time, t * 0.01 * 0.1);
      gl.uniform1f(u.amplitude, amplitude);
      gl.uniform1f(u.blend, blend);
      gl.uniform1f(u.paletteMix, paletteMix);
      gl.uniform3fv(u.stopsA, new Float32Array(defaultA.map(hexToRgb).flat()));
      gl.uniform3fv(u.stopsB, new Float32Array(stopsB.map(hexToRgb).flat()));
      gl.uniform3f(u.glow, ...hexToRgb(glow));
      gl.uniform2f(u.mouse, mouse.x, mouse.y);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (el.style.opacity !== '1') el.style.opacity = '1';
    };
    raf = requestAnimationFrame(frame);

    // Fade the layer in after the first frame settles.
    el.style.transition = 'opacity 0.6s ease';
    el.style.opacity = '1';

    disposals.set(el, () => {
      disposed = true;
      cancelAnimationFrame(raf);
      stopObserve.stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    });
  };

  // Keep the canvas away until the section is near the viewport.
  onViewportReached(el, start, { rootMargin: 600 });
}

function initNoise(el: HTMLElement) {
  const TILE = 200;
  const tile = el.querySelector<HTMLElement>('.noise-tile');
  if (!tile) return;
  const canvas = document.createElement('canvas');
  canvas.width = TILE;
  canvas.height = TILE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const imageData = ctx.createImageData(TILE, TILE);
  const buffer = new Uint32Array(imageData.data.buffer);
  for (let p = 0; p < buffer.length; p++) {
    const shade = (Math.random() * 20) | 0;
    const alpha = Math.random() < 0.7 ? 255 : 0;
    buffer[p] = (alpha << 24) | (shade << 16) | (shade << 8) | shade;
  }
  ctx.putImageData(imageData, 0, 0);
  tile.style.backgroundImage = `url(${canvas.toDataURL('image/png')})`;
}

function initParticles(el: HTMLElement) {
  const canvas = el.querySelector('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const count = Number(el.dataset.count ?? 140);
  const speed = Number(el.dataset.speed ?? 0.05);
  const alpha = el.dataset.alpha === '1';

  let width = 0;
  let height = 0;
  let raf = 0;
  let disposed = false;
  let visible = true;

  const particles: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  const resize = () => {
    width = el.offsetWidth;
    height = el.offsetHeight;
    canvas.width = width;
    canvas.height = height;
    if (particles.length === 0) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          r: Math.random() * 1.6 + 0.4,
        });
      }
    }
  };
  resize();
  window.addEventListener('resize', resize);

  const stopObserve = observe(el, (v) => (visible = v), {
    threshold: 0.02,
    rootMargin: '100px',
  });

  const draw = () => {
    if (disposed) return;
    raf = requestAnimationFrame(draw);
    if (!visible) return;
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = alpha ? 'rgba(255, 255, 255, 0.35)' : '#ffffff';
      ctx.fill();
    }
  };
  raf = requestAnimationFrame(draw);

  disposals.set(el, () => {
    disposed = true;
    cancelAnimationFrame(raf);
    stopObserve.stop();
    window.removeEventListener('resize', resize);
  });
}

function initWaves(el: HTMLElement) {
  const canvas = el.querySelector('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const lines = Number(el.dataset.lines ?? 12);
  const speed = Number(el.dataset.speed ?? 0.1);

  let width = 0;
  let height = 0;
  let raf = 0;
  let t = 0;
  let disposed = false;

  const resize = () => {
    width = el.offsetWidth;
    height = el.offsetHeight;
    canvas.width = width;
    canvas.height = height;
  };
  resize();
  window.addEventListener('resize', resize);

  const draw = () => {
    if (disposed) return;
    raf = requestAnimationFrame(draw);
    t += speed * 0.05;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < lines; i++) {
      ctx.beginPath();
      const yBase = height * (0.15 + (i / lines) * 0.8);
      const amp = 14 + i * 2;
      const freq = 0.006 + i * 0.0008;
      for (let x = 0; x <= width; x += 6) {
        const y =
          yBase +
          Math.sin(x * freq + t * (1 + i * 0.12)) * amp +
          Math.sin(x * freq * 0.37 + t * 0.7) * amp * 0.4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.05 + (i / lines) * 0.12})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };
  raf = requestAnimationFrame(draw);

  disposals.set(el, () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
  });
}

function initFlashlight(el: HTMLElement) {
  const glow = el.querySelector<HTMLElement>('.flashlight-glow');
  if (!glow) return;
  const move = (e: MouseEvent) => {
    const rect = el.getBoundingClientRect();
    glow.style.left = `${e.clientX - rect.left}px`;
    glow.style.top = `${e.clientY - rect.top}px`;
    glow.style.opacity = '0.9';
  };
  const leave = () => {
    glow.style.opacity = '0';
  };
  el.addEventListener('mousemove', move);
  el.addEventListener('mouseleave', leave);
  disposals.set(el, () => {
    el.removeEventListener('mousemove', move);
    el.removeEventListener('mouseleave', leave);
  });
}

/* ------------------------------- engine ------------------------------ */

const disposals = new WeakMap<Element, () => void>();

const HANDLERS: Record<string, (el: HTMLElement) => void> = {
  blur: initBlur,
  scale: initScale,
  words: initWords,
  'scroll-words': initScrollWords,
  count: initCount,
  type: initType,
  aurora: initAurora,
  noise: initNoise,
  particles: initParticles,
  waves: initWaves,
  flashlight: initFlashlight,
};

const initialized = new WeakSet<Element>();

export function initAnimElements(root: ParentNode) {
  const els = root.querySelectorAll<HTMLElement>('[data-anim]');
  for (const el of els) {
    if (initialized.has(el)) continue;
    initialized.add(el);
    const handler = HANDLERS[el.dataset.anim ?? ''];
    if (handler) handler(el);
  }
}

export function startAnimController() {
  if (typeof window === 'undefined' || (window as never as { __jangoAnim?: boolean }).__jangoAnim) {
    return;
  }
  (window as never as { __jangoAnim?: boolean }).__jangoAnim = true;

  initAnimElements(document);
  drainEffectQueue();
  // Async page chunks render after hydration; drain again once they settle.
  setTimeout(drainEffectQueue, 0);
  setTimeout(drainEffectQueue, 60);

  window.addEventListener('scroll', scheduleViewportCheck, { passive: true });
  window.addEventListener('resize', scheduleViewportCheck);

  // Client navigation writes router state, which schedules the framework's
  // own effect flushes — so newly mounted components get their mount hooks
  // run without our help. (Draining from inside a MutationObserver callback
  // instead would interleave with the router's DOM patching and corrupt it.)
  const mo = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLElement) {
          if (node.hasAttribute('data-anim')) {
            initAnimElements(node.parentElement ?? document);
          } else {
            initAnimElements(node);
          }
        }
      }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

// The controller boots as soon as the module loads in a browser.
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => startAnimController());
  } else {
    startAnimController();
  }
}
