import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Procedural station texture for the active preparation stage
const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_station;

  void main() {
    vec2 p = v_uv;
    vec2 sample_pos = p - vec2(0.5, 0.48);
    float halo = exp(-dot(sample_pos * vec2(3.0, 2.4), sample_pos * vec2(3.0, 2.4)));
    vec3 rose = vec3(0.918, 0.855, 0.776);
    vec3 warm = vec3(0.992, 0.973, 0.937);
    vec3 pigment = mix(vec3(0.478, 0.231, 0.141), vec3(0.333, 0.184, 0.114), u_station * 0.5);
    float motif;
    if (u_station < 0.5) {
      motif = pow(1.0 - abs(sin((p.x + p.y * 0.65) * 41.0)), 16.0);
    } else if (u_station < 1.5) {
      vec2 grid = fract(p * vec2(21.0, 12.0)) - 0.5;
      motif = 1.0 - smoothstep(0.05, 0.13, length(grid));
    } else {
      motif = pow(1.0 - abs(sin(length(sample_pos * vec2(1.4, 1.0)) * 44.0)), 22.0);
    }
    vec3 tint = mix(rose, warm, halo);
    float strength = motif * (1.0 - halo) * 0.13;
    vec2 corner = max(abs(p - 0.5) - vec2(0.475, 0.448), vec2(0.0)) / vec2(0.025, 0.052);
    float alpha = 1.0 - smoothstep(0.9, 1.0, length(corner));
    gl_FragColor = vec4(mix(tint, pigment, strength), alpha);
  }
`;

export function StationBackdrop({ station }: { station: 0 | 1 | 2 }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const stationLoc = gl.getUniformLocation(program, 'u_station');

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(stationLoc, station);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);

    return () => {
      ro.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [station]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        borderRadius: '18px',
        background: 'radial-gradient(circle at 50% 48%, #FFF9F8, #F8E9EC)',
      }}
    />
  );
}
