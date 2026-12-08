import { useEffect, useRef, type RefObject } from "react";

// Flame area inside the 1402x1122 scene image, in image pixels.
export const SCENE = { w: 1402, h: 1122 };
const FLAME = { x: 990, y: 290, w: 280, h: 360 };

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_tex;
uniform float u_time;
uniform vec4 u_region; // x, y, w, h in image uv (y down)

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  return 0.6 * noise(p) + 0.3 * noise(p * 2.1 + 7.3) + 0.1 * noise(p * 4.3 + 1.7);
}

void main() {
  vec2 p = v_uv;
  vec2 wick = vec2(0.5, 0.08);
  float h = clamp((p.y - wick.y) / (1.0 - wick.y), 0.0, 1.0);
  float side = 1.0 - smoothstep(0.14, 0.46, abs(p.x - wick.x));
  // Anchored at the wick, free at the tip, calm again at the frame edge.
  float w = side * smoothstep(0.0, 0.2, h) * (1.0 - smoothstep(0.8, 1.0, p.y));

  float t = u_time;
  float rise = t * 1.25;
  float n1 = fbm(vec2(p.x * 3.0, p.y * 2.6 - rise));
  float n2 = fbm(vec2(p.x * 3.0 + 9.0, p.y * 2.2 - rise * 0.8));
  float gust = noise(vec2(t * 0.55, 3.0)) - 0.5;
  float breathe = noise(vec2(t * 1.7, 11.0)) - 0.5;

  float dx = (n1 - 0.5) * 0.17 * w * (0.35 + h)
           + gust * 0.11 * w * h
           + sin(t * 2.3 + p.y * 6.0) * 0.012 * w * h;
  float dy = (n2 - 0.5) * 0.06 * w + (p.y - wick.y) * breathe * 0.09 * w;

  vec2 q = p + vec2(dx, dy);
  vec2 uv = vec2(u_region.x + q.x * u_region.z, u_region.y + (1.0 - q.y) * u_region.w);
  vec3 col = texture2D(u_tex, uv).rgb;

  float flick = 1.0 + (noise(vec2(t * 6.0, 0.5)) - 0.5) * 0.16 * side
                    + (noise(vec2(t * 1.3, 5.5)) - 0.5) * 0.10 * side;
  col *= flick;

  float edge = smoothstep(0.0, 0.1, p.x) * smoothstep(1.0, 0.9, p.x)
             * smoothstep(0.0, 0.03, p.y) * smoothstep(1.0, 0.9, p.y);
  gl_FragColor = vec4(col * edge, edge);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/**
 * Makes the painted candle flame waver by re-drawing its patch of the scene
 * image with a rising heat distortion, and pulses the glow element in step.
 */
export function CandleFlame({
  imageRef,
  clipRef,
  glowRef,
}: {
  imageRef: RefObject<HTMLImageElement | null>;
  /** The hand clip on screen right now, if any; the flame is redrawn from its frames. */
  clipRef: RefObject<HTMLVideoElement | null>;
  glowRef: RefObject<HTMLDivElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) return;

    let frame = 0;
    let stopped = false;

    const start = () => {
      if (stopped) return;
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      const program = gl.createProgram();
      if (!vs || !fs || !program) return;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      const pos = gl.getAttribLocation(program, "a_pos");
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      // Whatever is under the candle right now: the still, or the playing hand clip.
      let showing: "image" | "clip" | null = null;
      const upload = () => {
        const clip = clipRef.current;
        try {
          if (clip && clip.readyState >= 2) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, clip);
            showing = "clip";
          } else if (showing !== "image") {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
            showing = "image";
          }
          return true;
        } catch {
          return false;
        }
      };
      if (!upload()) return;

      gl.uniform4f(
        gl.getUniformLocation(program, "u_region"),
        FLAME.x / SCENE.w,
        FLAME.y / SCENE.h,
        FLAME.w / SCENE.w,
        FLAME.h / SCENE.h,
      );
      const timeLoc = gl.getUniformLocation(program, "u_time");
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const t0 = performance.now();
      const draw = (now: number) => {
        if (stopped) return;
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(rect.width * dpr));
        const height = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        const t = (now - t0) / 1000;
        upload();
        gl.viewport(0, 0, width, height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(timeLoc, t);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        canvas.dataset["ready"] = "true";

        const glow = glowRef.current;
        if (glow) {
          const pulse =
            0.55 +
            0.2 * Math.sin(t * 7.3) * Math.sin(t * 2.9) +
            0.15 * Math.sin(t * 13.1 + 1.3) +
            0.1 * Math.sin(t * 0.9);
          glow.style.opacity = String(Math.min(1, Math.max(0.15, pulse)));
        }
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    };

    if (image.complete && image.naturalWidth > 0) start();
    else image.addEventListener("load", start, { once: true });

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      image.removeEventListener("load", start);
    };
  }, [imageRef, clipRef, glowRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="candle-flame"
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: `${(FLAME.x / SCENE.w) * 100}%`,
        top: `${(FLAME.y / SCENE.h) * 100}%`,
        width: `${(FLAME.w / SCENE.w) * 100}%`,
        height: `${(FLAME.h / SCENE.h) * 100}%`,
      }}
    />
  );
}
