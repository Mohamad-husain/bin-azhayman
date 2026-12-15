import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../state/LanguageContext';

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Animated porcelain-inspired canvas with aspect-cover UV mapping
const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform sampler2D u_tex;
  uniform float u_time;
  uniform vec2 u_scale;

  void main() {
    vec2 uv = (v_uv - 0.5) * u_scale + 0.5;
    float steam_mask = smoothstep(0.34, 0.48, uv.x) * (1.0 - smoothstep(0.55, 0.64, uv.x));
    steam_mask *= smoothstep(0.01, 0.14, uv.y) * (1.0 - smoothstep(0.24, 0.40, uv.y));
    uv.x += steam_mask * (sin(u_time * 0.85 + uv.y * 18.0) * 0.017 + sin(u_time * 1.3) * 0.004);
    vec4 shade = texture2D(u_tex, clamp(uv, 0.0, 1.0));
    float glow = exp(-length((v_uv - vec2(0.49, 0.28)) * vec2(4.5, 5.0)));
    shade.rgb += glow * (0.5 + 0.5 * sin(u_time * 0.6)) * vec3(0.036, 0.012, 0.017);
    vec2 corner = max(abs(v_uv - 0.5) - vec2(0.464, 0.446), vec2(0.0)) / vec2(0.036, 0.054);
    shade.a *= 1.0 - smoothstep(0.92, 1.01, length(corner));
    gl_FragColor = shade;
  }
`;

export function HeroPorcelainCanvas() {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) {
      setFallback(true);
      return;
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let disposed = false;
    let imageLoaded = false;
    let imgAspect = 1.5;

    const img = new Image();
    img.src = './assets/coffee-hero.png';
    img.onload = () => {
      if (disposed) return;
      imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imageLoaded = true;
    };
    img.onerror = () => {
      if (!disposed) setFallback(true);
    };

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const scaleLoc = gl.getUniformLocation(program, 'u_scale');
    const texLoc = gl.getUniformLocation(program, 'u_tex');

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId = 0;
    const start = performance.now();
    const render = () => {
      if (imageLoaded) {
        const viewAspect = canvas.width / Math.max(1, canvas.height);
        // Emulate STRETCH_KEEP_ASPECT_COVERED
        const sx = viewAspect < imgAspect ? viewAspect / imgAspect : 1.0;
        const sy = viewAspect > imgAspect ? imgAspect / viewAspect : 1.0;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(texLoc, 0);
        gl.uniform1f(timeLoc, (performance.now() - start) / 1000);
        gl.uniform2f(scaleLoc, sx, sy);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  if (fallback) {
    return (
      <img
        src="./assets/coffee-hero.png"
        alt={t('فنجان قهوة بن ازحيمان')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: '16px',
          display: 'block',
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        borderRadius: '16px',
      }}
    />
  );
}
