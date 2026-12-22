"use client";

import { useEffect, useRef } from "react";

export type AuraMood = "safe" | "over" | "full";

type Colour = [number, number, number];
type Aura = { height: number; deep: Colour; bright: Colour };

// The aura is drawn small and stretched: soft flames hide it, and a phone that
// is open for a whole shift does a fraction of the work.
const PIXELS_PER_CSS_PIXEL = 0.5;
const FRAME_MILLISECONDS = 1_000 / 24;

const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform float height;
uniform vec3 deep;
uniform vec3 bright;

// Whole numbers only, which every graphics chip rounds the same way. Neighbouring
// cells must agree on the corners they share, or the flames break into blocks.
float wrap(float x) {
  return x - floor((x + 0.5) / 289.0) * 289.0;
}

float shuffle(float x) {
  return wrap((x * 34.0 + 1.0) * x);
}

float hash(vec2 p) {
  p = floor(p + 0.5);
  return shuffle(shuffle(wrap(p.x)) + wrap(p.y)) / 289.0;
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float layers(vec2 p) {
  float sum = 0.0;
  float weight = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += weight * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    weight *= 0.5;
  }
  return sum;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  // Measure in heights, so flames look the same on a phone and a desktop.
  vec2 p = vec2((uv.x - 0.5) * size.x / size.y, uv.y);

  // Tall, thin flames: stretched upwards, bent by a second slower flow.
  vec2 flow = vec2(p.x * 3.4, p.y * 1.5 - time * 0.62);
  vec2 bend = vec2(layers(flow + 4.0), layers(flow * 0.8 - time * 0.13));
  float flame = layers(flow + bend * 1.9);

  // Strongest behind the people in the middle, fading to the sides and top.
  float side = 1.0 - smoothstep(0.15, 1.35, abs(uv.x - 0.5) * 1.9);
  float reach = height * (0.5 + 0.5 * side);
  float rise = 1.0 - smoothstep(0.0, reach, uv.y);
  float power = clamp(flame * 2.1 - 1.02 + rise * 1.0, 0.0, 1.6) * smoothstep(0.0, 0.25, rise);

  vec3 colour = deep * 0.10 * (1.0 - uv.y);
  colour = mix(colour, deep, smoothstep(0.08, 0.55, power));
  colour = mix(colour, bright, smoothstep(0.42, 0.88, power));
  colour = mix(colour, vec3(1.0, 0.97, 1.0), smoothstep(0.78, 1.2, power) * 0.92);

  // Dark smoke cuts through the light.
  float smoke = layers(vec2(p.x * 5.0 - 8.0, p.y * 1.9 - time * 0.8) + bend * 2.6);
  colour *= 1.0 - 0.88 * smoothstep(0.5, 0.68, smoke);

  // Darker at the top, where the count sits.
  colour *= 1.0 - 0.72 * smoothstep(0.66, 1.0, uv.y);

  // Embers drift up on their own paths.
  vec2 grid = vec2(p.x * 11.0, p.y * 8.0 - time * 1.25);
  vec2 cell = floor(grid);
  float seed = hash(cell);
  vec2 spot = fract(grid) - 0.5 - 0.32 * vec2(sin(time * 1.7 + seed * 40.0), cos(seed * 70.0));
  float ember = smoothstep(0.13, 0.0, length(spot)) * step(0.84, seed) * smoothstep(0.4, 0.7, height);
  colour += bright * ember * (1.0 - uv.y) * 1.3;

  gl_FragColor = vec4(colour, 1.0);
}
`;

function mix(from: Colour, to: Colour, amount: number): Colour {
  return [0, 1, 2].map((i) => from[i] + (to[i] - from[i]) * amount) as Colour;
}

// A low, dim glow: what is left when nobody is inside.
const RESTING: Aura = { height: 0.34, deep: [0.04, 0.08, 0.42], bright: [0.16, 0.3, 0.72] };

/** Blue when quiet, violet as it fills, gold above 15 and crimson at the stop. */
function auraFor(mood: AuraMood, fill: number, resting: boolean): Aura {
  if (resting) return RESTING;
  const height = 0.95 + 0.45 * Math.min(1, fill);
  if (mood === "full") return { height, deep: [0.6, 0.02, 0.1], bright: [1, 0.3, 0.33] };
  if (mood === "over") return { height, deep: [0.62, 0.27, 0.01], bright: [1, 0.74, 0.22] };
  const violet = Math.min(1, fill / 0.7);
  return {
    height,
    deep: mix([0.05, 0.17, 0.85], [0.33, 0.06, 0.78], violet),
    bright: mix([0.33, 0.68, 1], [0.8, 0.5, 1], violet),
  };
}

function settled(shown: Aura, target: Aura) {
  return (
    Math.abs(shown.height - target.height) < 0.004 &&
    [0, 1, 2].every(
      (i) =>
        Math.abs(shown.deep[i] - target.deep[i]) < 0.004 &&
        Math.abs(shown.bright[i] - target.bright[i]) < 0.004,
    )
  );
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/**
 * Decoration only. Without WebGL the CSS glow behind it shows instead.
 * While resting, the flames die down and drawing stops until someone enters.
 */
export function AuraField({
  mood = "safe",
  fill,
  resting = false,
}: {
  mood?: AuraMood;
  fill: number;
  resting?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetRef = useRef<Aura>(auraFor(mood, fill, resting));
  const wakeRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    targetRef.current = auraFor(mood, fill, resting);
    wakeRef.current();
  }, [mood, fill, resting]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    if (!program || !vertex || !fragment) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      size: at("size"), time: at("time"), height: at("height"),
      deep: at("deep"), bright: at("bright"),
    };

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let shown = targetRef.current;
    let frame = 0;
    let drawnAt = 0;
    // Starts part-way in, so the first frame is already a full flame.
    let seconds = 20;

    const draw = () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, seconds);
      gl.uniform1f(uniforms.height, shown.height);
      gl.uniform3fv(uniforms.deep, shown.deep);
      gl.uniform3fv(uniforms.bright, shown.bright);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.live = "true";
    };
    const tick = (at: number) => {
      frame = window.requestAnimationFrame(tick);
      const passed = at - drawnAt;
      if (passed < FRAME_MILLISECONDS - 4) return;
      drawnAt = at;
      seconds += Math.min(passed, 100) / 1_000;
      const target = targetRef.current;
      shown = {
        height: shown.height + (target.height - shown.height) * 0.08,
        deep: mix(shown.deep, target.deep, 0.08),
        bright: mix(shown.bright, target.bright, 0.08),
      };
      draw();
      if (target === RESTING && settled(shown, target)) window.cancelAnimationFrame(frame);
    };
    const start = () => {
      window.cancelAnimationFrame(frame);
      if (document.hidden) return;
      if (calm.matches) {
        shown = targetRef.current;
        draw();
      } else frame = window.requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * PIXELS_PER_CSS_PIXEL));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * PIXELS_PER_CSS_PIXEL));
      draw();
    });
    const lost = () => {
      window.cancelAnimationFrame(frame);
      delete canvas.dataset.live;
    };

    wakeRef.current = start;
    resize.observe(canvas);
    document.addEventListener("visibilitychange", start);
    calm.addEventListener("change", start);
    canvas.addEventListener("webglcontextlost", lost);
    start();
    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
      document.removeEventListener("visibilitychange", start);
      calm.removeEventListener("change", start);
      canvas.removeEventListener("webglcontextlost", lost);
      wakeRef.current = () => undefined;
    };
  }, []);

  return <canvas ref={canvasRef} className="aura-field" aria-hidden="true" />;
}
