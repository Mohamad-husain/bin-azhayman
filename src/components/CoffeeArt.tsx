import { useEffect, useRef } from 'react';
import { COLORS, clamp, lerp } from '../state/gameLogic';

export type CoffeeArtKind =
  | 'drift'
  | 'hero'
  | 'pack'
  | 'chocolate'
  | 'tea'
  | 'tray'
  | 'roast'
  | 'grind'
  | 'brew'
  | 'cup';

export interface CoffeeArtProps {
  kind: CoffeeArtKind;
  onDark?: boolean;
  celebrate?: boolean;
  milk?: boolean;
  milkProgress?: number;
  accent?: string;
  tool?: number;
  progress?: number;
  heat?: number;
  working?: boolean;
  selected?: boolean;
  grind?: number;
  scatterKey?: number;
  style?: React.CSSProperties;
  className?: string;
}

const DESIGN_W = 700;
const DESIGN_H = 400;
const TAU = Math.PI * 2;
const PORCELAIN = '#fff7f8';
const CASING = '#a22032';
const SHADOW = '#421521';

interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

function parseHex(hex: string): RGB {
  const clean = hex.replace('#', '');
  if (clean.length === 8) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
      a: parseInt(clean.slice(6, 8), 16) / 255,
    };
  }
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
    a: 1,
  };
}

function toRgba(c: RGB, alphaOverride?: number): string {
  const a = alphaOverride !== undefined ? alphaOverride : c.a;
  return `rgba(${Math.round(clamp(c.r, 0, 255))}, ${Math.round(clamp(c.g, 0, 255))}, ${Math.round(clamp(c.b, 0, 255))}, ${clamp(a, 0, 1)})`;
}

function darkened(hex: string, amount: number): string {
  const c = parseHex(hex);
  const f = 1 - amount;
  return toRgba({ r: c.r * f, g: c.g * f, b: c.b * f, a: c.a });
}

function lightened(hex: string, amount: number): string {
  const c = parseHex(hex);
  return toRgba({
    r: c.r + (255 - c.r) * amount,
    g: c.g + (255 - c.g) * amount,
    b: c.b + (255 - c.b) * amount,
    a: c.a,
  });
}

function lerpHex(from: string, to: string, t: number): string {
  const a = parseHex(from);
  const b = parseHex(to);
  return toRgba({
    r: lerp(a.r, b.r, t),
    g: lerp(a.g, b.g, t),
    b: lerp(a.b, b.b, t),
    a: lerp(a.a, b.a, t),
  });
}

function withAlpha(hex: string, alpha: number): string {
  return toRgba(parseHex(hex), alpha);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function roastBeanColor(roast: number): string {
  const raw = [0.64, 0.63, 0.39];
  const light = [0.83, 0.53, 0.26];
  const medium = [0.58, 0.28, 0.12];
  const dark = [0.27, 0.105, 0.053];
  const charred = [0.065, 0.047, 0.039];

  const mixRgb = (a: number[], b: number[], t: number) => [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
  ];

  let c = mixRgb(raw, light, smoothstep(0.0, 0.32, roast));
  c = mixRgb(c, medium, smoothstep(0.32, 0.59, roast));
  c = mixRgb(c, dark, smoothstep(0.59, 0.84, roast));
  c = mixRgb(c, charred, smoothstep(0.84, 1.0, roast));
  return `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  lifetime: number;
  scale: number;
}

export function CoffeeArt({
  kind,
  onDark = false,
  celebrate = false,
  milk = false,
  milkProgress = 0,
  accent = COLORS.RED,
  tool = 1,
  progress = 0,
  heat = 0,
  working = false,
  selected = false,
  grind = 1,
  scatterKey = 0,
  style,
  className,
}: CoffeeArtProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    kind,
    onDark,
    celebrate,
    milk,
    milkProgress,
    accent,
    tool,
    progress,
    heat,
    working,
    selected,
    grind,
  });
  propsRef.current = {
    kind,
    onDark,
    celebrate,
    milk,
    milkProgress,
    accent,
    tool,
    progress,
    heat,
    working,
    selected,
    grind,
  };

  const particlesRef = useRef<Particle[]>([]);
  const lastScatterRef = useRef(scatterKey);

  useEffect(() => {
    if (scatterKey !== lastScatterRef.current) {
      lastScatterRef.current = scatterKey;
      if (kind === 'tray') {
        const burst: Particle[] = [];
        for (let i = 0; i < 20; i += 1) {
          const angle = -Math.PI / 2 + ((Math.random() - 0.5) * 148 * Math.PI) / 180;
          const speed = 54 + Math.random() * 90;
          burst.push({
            x: 350,
            y: 219,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            age: 0,
            lifetime: 0.65,
            scale: 1,
          });
        }
        particlesRef.current = burst;
      }
    }
  }, [scatterKey, kind]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    let handle = 0;
    let emitAccum = 0;
    let lastTime = performance.now();
    const isStatic = kind === 'pack' || kind === 'chocolate' || kind === 'tea';
    let rafId = 0;

    const drawEllipse = (cx: number, cy: number, rx: number, ry: number, fillStyle: string) => {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
      ctx.fill();
    };

    const drawBean = (x: number, y: number, angle: number, magnify: number, color: string) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const alongX = cos * magnify;
      const alongY = sin * magnify;
      const acrossX = -sin * magnify;
      const acrossY = cos * magnify;

      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 36; i += 1) {
        const a = (TAU * i) / 36;
        const px = x + alongX * Math.cos(a) * 18 + acrossX * Math.sin(a) * 11;
        const py = y + alongY * Math.cos(a) * 18 + acrossY * Math.sin(a) * 11;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = darkened(color.startsWith('#') ? color : '#7a343b', 0.54);
      ctx.lineWidth = Math.max(1, magnify * 1.5);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x - alongX * 13, y - alongY * 13);
      ctx.lineTo(x - alongX * 5 + acrossX * 2, y - alongY * 5 + acrossY * 2);
      ctx.lineTo(x + alongX * 5 - acrossX * 3, y + alongY * 5 - acrossY * 3);
      ctx.lineTo(x + alongX * 13, y + alongY * 13);
      ctx.stroke();
    };

    const drawHalo = (radius: number, darkBg: boolean) => {
      const cx = 350;
      const cy = 192;
      const light = darkBg ? COLORS.ON_RED : COLORS.RED;
      for (let ring = 12; ring >= 1; ring -= 1) {
        ctx.fillStyle = withAlpha(light, 0.018);
        ctx.beginPath();
        ctx.arc(cx, cy, radius * (0.85 + ring * 0.045), 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = withAlpha(light, 0.46);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = withAlpha(light, 0.22);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 10, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = withAlpha(light, 0.49);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 24; i += 1) {
        const a = (TAU * i) / 24;
        const rx = Math.cos(a);
        const ry = Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(cx + rx * (radius + 15), cy + ry * (radius + 15));
        ctx.lineTo(cx + rx * (radius + 22), cy + ry * (radius + 22));
        ctx.stroke();
      }
    };

    const drawStationFloor = (radius: number) => {
      const cx = 350;
      const cy = 324;
      drawEllipse(cx, cy + 16, radius * 1.2, 23, withAlpha(COLORS.DEEP, 0.09));
      drawEllipse(cx, cy + 4, radius, 19, withAlpha(COLORS.DEEP, 0.15));
      ctx.strokeStyle = withAlpha(COLORS.RED, 0.27);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 5; i += 1) {
        const x = cx + (i - 2) * 54;
        const y = cy + 31;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 12, y);
        ctx.stroke();
      }
    };

    const drawSteam = (ox: number, oy: number, darkBg: boolean) => {
      const steamInk = darkBg ? COLORS.ON_RED : COLORS.RED;
      ctx.lineCap = 'round';
      for (let strand = 0; strand < 3; strand += 1) {
        for (let i = 0; i < 17; i += 1) {
          const p0 = i / 17;
          const p1 = (i + 1) / 17;
          const x0 = ox + (strand - 1) * 24 + Math.sin(p0 * 6 - phase * 1.2 + strand) * 17;
          const y0 = oy - p0 * 126;
          const x1 = ox + (strand - 1) * 24 + Math.sin(p1 * 6 - phase * 1.2 + strand) * 17;
          const y1 = oy - p1 * 126;
          ctx.strokeStyle = withAlpha(steamInk, Math.sin(p0 * Math.PI) * 0.48);
          ctx.lineWidth = 3.2 - p0 * 1.7;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
    };

    const drawCup = (method: number, hero: boolean, darkBg: boolean, milkProg: number) => {
      const cx = 350;
      const cy = 229;
      const width = method === 0 ? 94 : method === 2 ? 77 : 86;
      const bodyColor = method === 0 ? '#f3aeb7' : method === 2 ? '#d65265' : PORCELAIN;
      const rimColor = method === 2 ? '#be7650' : '#623620';

      drawEllipse(350, 333, 166, 23, '#ecc7cf');
      drawEllipse(350, 327, 148, 18, darkened(COLORS.RED, 0.22));

      if (method !== 1 || hero) {
        ctx.strokeStyle = bodyColor;
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx + width - 4, cy + 35, 32, -Math.PI * 0.62, Math.PI * 0.65);
        ctx.stroke();
        if (!darkBg && method === 1) {
          ctx.strokeStyle = withAlpha(COLORS.RED, 0.52);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx + width - 4, cy + 35, 38, -Math.PI * 0.62, Math.PI * 0.65);
          ctx.stroke();
        }
      }

      const cupPts = [
        [cx - width, cy],
        [cx - width * 0.81, cy + 56],
        [cx - 46, cy + 84],
        [cx + 47, cy + 84],
        [cx + width * 0.81, cy + 56],
        [cx + width, cy],
      ];
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      cupPts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLORS.RED;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.strokeStyle = darkened(COLORS.RED, 0.24);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 64, cy + 45);
      ctx.lineTo(cx + 64, cy + 45);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 55, cy + 58);
      ctx.lineTo(cx + 55, cy + 58);
      ctx.stroke();

      drawEllipse(cx, cy, width, 27, lightened(bodyColor, 0.14));
      drawEllipse(cx, cy, width - 10, 20, lerpHex(rimColor, '#d6a78d', milkProg));
      if (method === 2 || hero) {
        drawEllipse(cx + 7, cy - 2, 45, 8, lerpHex('#bd7e69', PORCELAIN, milkProg));
      }
      drawSteam(cx, cy - 30, darkBg);
    };

    const drawPackage = (artKind: CoffeeArtKind, acc: string) => {
      const p = [
        [246, 46],
        [454, 46],
        [466, 350],
        [430, 371],
        [262, 371],
        [231, 350],
      ];
      ctx.fillStyle = darkened(acc, 0.69);
      ctx.beginPath();
      p.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();

      const front = [p[0], p[1], p[2], [436, 342], [257, 342], p[5]];
      ctx.fillStyle = darkened(acc, 0.36);
      ctx.beginPath();
      front.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = SHADOW;
      ctx.fillRect(253, 59, 194, 27);
      ctx.fillStyle = PORCELAIN;
      ctx.fillRect(264, 126, 169, 158);
      ctx.strokeStyle = darkened(acc, 0.6);
      ctx.lineWidth = 2;
      ctx.strokeRect(275, 138, 147, 134);

      ctx.fillStyle = darkened(acc, 0.64);
      ctx.beginPath();
      ctx.arc(348, 203, 48, 0, TAU);
      ctx.fill();

      if (artKind === 'chocolate') {
        ctx.strokeStyle = acc;
        ctx.lineWidth = 4;
        ctx.strokeRect(327, 182, 42, 42);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(348, 182);
        ctx.lineTo(348, 224);
        ctx.moveTo(327, 203);
        ctx.lineTo(369, 203);
        ctx.stroke();
      } else if (artKind === 'tea') {
        drawBean(348, 204, -0.83, 2.0, '#f299a2');
      } else {
        drawBean(348, 204, 0.75, 1.9, lightened(acc, 0.23));
      }

      ctx.strokeStyle = withAlpha(PORCELAIN, 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(284, 312);
      ctx.lineTo(417, 312);
      ctx.stroke();
    };

    const drawParticles = (dt: number) => {
      const p = propsRef.current;
      const list = particlesRef.current;
      const shouldEmit =
        p.kind !== 'tray' &&
        ((p.working && !p.milk) || p.kind === 'cup' || (p.kind === 'roast' && p.heat > 0.31));

      const powder = p.kind === 'grind';
      const scatterBeans = p.kind === 'tray';
      const rising = !powder && !scatterBeans;
      const speedScale = p.kind === 'roast' ? lerp(0.45, 1.8, p.heat) : 1.0;

      if (shouldEmit && (p.kind === 'roast' || p.kind === 'grind' || p.kind === 'brew' || p.kind === 'cup')) {
        emitAccum += dt * 11 * speedScale;
        while (emitAccum >= 1) {
          emitAccum -= 1;
          const dirAngle = (rising ? -Math.PI / 2 : Math.PI / 2) + ((Math.random() - 0.5) * 44 * Math.PI) / 180;
          const speed = (0.6 + Math.random()) * 33;
          const grainScale = powder ? [0.65, 1.0, 1.55][p.grind] ?? 1.0 : 1.0;
          list.push({
            x: 350 + (Math.random() - 0.5) * 8,
            y: powder ? 281 : 160,
            vx: Math.cos(dirAngle) * speed,
            vy: Math.sin(dirAngle) * speed,
            age: 0,
            lifetime: rising ? 1.8 : 0.65,
            scale: grainScale * (0.5 + Math.random() * 0.5),
          });
        }
      }

      const gravityY = rising ? -13 : 195;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const pt = list[i];
        pt.age += dt * speedScale;
        if (pt.age >= pt.lifetime) {
          list.splice(i, 1);
          continue;
        }
        pt.vy += gravityY * dt * speedScale;
        pt.x += pt.vx * dt * speedScale;
        pt.y += pt.vy * dt * speedScale;

        const lifeRatio = 1 - pt.age / pt.lifetime;
        if (rising) {
          const r = 14 * pt.scale;
          const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r);
          grad.addColorStop(0, `rgba(188, 77, 103, ${0.5 * lifeRatio})`);
          grad.addColorStop(1, 'rgba(188, 77, 103, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, TAU);
          ctx.fill();
        } else {
          const r = (scatterBeans ? 7.5 : 4.5) * pt.scale;
          ctx.fillStyle = `rgba(155, 67, 83, ${lifeRatio})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, TAU);
          ctx.fill();
        }
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const p = propsRef.current;

      phase += dt;
      if (p.kind === 'grind' && p.working) {
        handle += dt * 15.0;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const cssW = Math.max(1, rect.width);
      const cssH = Math.max(1, rect.height);
      const artWidth = p.kind === 'pack' || p.kind === 'chocolate' || p.kind === 'tea' ? 270 : DESIGN_W;
      const factor = Math.min(cssW / artWidth, cssH / DESIGN_H);
      const offsetX = (cssW - DESIGN_W * factor) * 0.5;
      const offsetY = (cssH - DESIGN_H * factor) * 0.5;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(factor, factor);

      switch (p.kind) {
        case 'drift': {
          for (let i = 0; i < 6; i += 1) {
            const side = i % 2 === 0 ? 1 : -1;
            const ph = phase * 0.6 + i * 1.65;
            const x = 350 + side * (252 + Math.sin(ph) * 29);
            const y = 74 + i * 44 + Math.cos(ph) * 12;
            drawBean(x, y, ph * 0.38, 0.65 + i * 0.07, '#dea0ab60');
          }
          break;
        }
        case 'hero': {
          drawHalo(154, p.onDark);
          drawCup(1, true, p.onDark, 0);
          for (let i = 0; i < 12; i += 1) {
            const side = i % 2 === 0 ? -1 : 1;
            const drift = Math.sin(phase * 0.8 + i * 1.72);
            const x = 350 + side * (150 + (i % 4) * 42) + drift * 8;
            const y = 48 + i * 25 + drift * 14;
            const tones = (i % 3) * 0.17;
            const tone = p.onDark
              ? lerpHex(COLORS.ON_RED, COLORS.RED, 0.23 + tones)
              : darkened(COLORS.RED, 0.48 - tones);
            drawBean(x, y, i * 0.69 + drift * 0.11, 0.6 + (i % 3) * 0.35, tone);
          }
          break;
        }
        case 'pack':
        case 'chocolate':
        case 'tea': {
          drawPackage(p.kind, p.accent);
          break;
        }
        case 'tray': {
          drawHalo(125, p.onDark);
          ctx.fillStyle = '#fff9fa';
          ctx.beginPath();
          ctx.arc(350, 220, 126, 0, TAU);
          ctx.fill();

          ctx.strokeStyle = p.accent;
          ctx.lineWidth = 4 + Math.sin(phase * 2.5);
          ctx.beginPath();
          ctx.arc(350, 220, 125, 0, TAU);
          ctx.stroke();

          ctx.strokeStyle = withAlpha(p.accent, 0.46);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(350, 220, 105, 0, TAU);
          ctx.stroke();

          if (p.selected) {
            for (let i = 0; i < 8; i += 1) {
              const a = i * 2.4;
              const r = 18 + i * 8;
              drawBean(
                350 + Math.cos(a) * r,
                220 + Math.sin(a) * r,
                i * 0.62,
                1.06,
                lerpHex(p.accent, COLORS.RED, 0.45),
              );
            }
          } else {
            ctx.strokeStyle = COLORS.RED;
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(350, 165);
            ctx.lineTo(350, 242);
            ctx.moveTo(324, 217);
            ctx.lineTo(350, 244);
            ctx.lineTo(376, 217);
            ctx.stroke();

            ctx.strokeStyle = withAlpha(COLORS.RED, 0.48);
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(303, 265);
            ctx.lineTo(397, 265);
            ctx.stroke();
          }
          break;
        }
        case 'roast': {
          drawStationFloor(162);
          drawHalo(142, p.onDark);
          const hot = lerpHex(COLORS.RED, '#e34752', p.heat);
          ctx.fillStyle = CASING;
          ctx.fillRect(226, 291, 248, 34);
          ctx.beginPath();
          ctx.arc(350, 194, 120, 0, TAU);
          ctx.fill();

          ctx.fillStyle = '#ce5169';
          ctx.beginPath();
          ctx.arc(350, 198, 111, 0, TAU);
          ctx.fill();

          ctx.fillStyle = SHADOW;
          ctx.beginPath();
          ctx.arc(350, 194, 102, 0, TAU);
          ctx.fill();

          ctx.strokeStyle = hot;
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(350, 194, 117, -Math.PI, 0);
          ctx.stroke();

          ctx.strokeStyle = withAlpha(PORCELAIN, 0.5);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(350, 194, 112, -Math.PI * 0.94, -Math.PI * 0.18);
          ctx.stroke();

          ctx.strokeStyle = withAlpha(hot.startsWith('#') ? hot : '#d63348', 0.47);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(350, 194, 100, 0, TAU);
          ctx.stroke();

          ctx.strokeStyle = hot;
          ctx.lineWidth = 5;
          for (let i = 0; i < 5; i += 1) {
            const x = 280 + i * 35;
            const tips = 10 + p.heat * (14 + Math.sin(phase * 13 + i) * 7);
            ctx.beginPath();
            ctx.moveTo(x, 320);
            ctx.lineTo(x, 320 - tips);
            ctx.stroke();
          }

          // Rotating coffee beans with a warm roast color ramp and heat shimmer
          const beanTone = roastBeanColor(p.heat);
          for (let i = 0; i < 10; i += 1) {
            const angle = i * 2.39 + phase * (0.25 + p.heat * 0.6);
            const r = 18 + i * 6.1;
            const bx = 350 + Math.cos(angle) * r;
            const by = 194 + Math.sin(angle) * r;
            const alongX = Math.cos(angle) * 17;
            const alongY = Math.sin(angle) * 17;
            const acrossX = -alongY * 0.57;
            const acrossY = alongX * 0.57;

            ctx.fillStyle = beanTone;
            ctx.beginPath();
            for (let pt = 0; pt < 22; pt += 1) {
              const ph = (TAU * pt) / 22;
              const vx = bx + alongX * Math.cos(ph) + acrossX * Math.sin(ph);
              const vy = by + alongY * Math.cos(ph) + acrossY * Math.sin(ph);
              const wobble = Math.sin(vy * 0.12 - phase * 11) * p.heat * p.heat * 1.2;
              if (pt === 0) ctx.moveTo(vx + wobble, vy);
              else ctx.lineTo(vx + wobble, vy);
            }
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = 'rgba(20, 12, 10, 0.52)';
            ctx.lineWidth = 2.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(bx - alongX * 0.75, by - alongY * 0.75);
            ctx.lineTo(bx + acrossX * 0.18, by + acrossY * 0.18);
            ctx.lineTo(bx + alongX * 0.75, by + alongY * 0.75);
            ctx.stroke();
          }
          break;
        }
        case 'grind': {
          drawStationFloor(124);
          const cx = 350;
          const cy = 194;
          const shake = p.working ? Math.sin(phase * 95) * 2.4 : 0;

          ctx.strokeStyle = withAlpha(COLORS.RED, 0.22);
          ctx.lineWidth = 8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx, cy, 146, -Math.PI * 0.5, Math.PI * 1.5);
          ctx.stroke();

          if (p.progress > 0) {
            ctx.strokeStyle = COLORS.RED;
            ctx.beginPath();
            ctx.arc(cx, cy, 146, -Math.PI * 0.5, -Math.PI * 0.5 + p.progress * TAU);
            ctx.stroke();
          }

          ctx.fillStyle = '#af2c3f';
          ctx.fillRect(274 + shake, 146, 152, 102);
          ctx.fillStyle = withAlpha(PORCELAIN, 0.19);
          ctx.fillRect(276 + shake, 146, 31, 102);
          ctx.fillStyle = withAlpha(COLORS.DEEP, 0.46);
          ctx.fillRect(397 + shake, 146, 28, 102);
          ctx.strokeStyle = '#f3aab4';
          ctx.lineWidth = 3;
          ctx.strokeRect(283 + shake, 154, 134, 87);
          ctx.fillStyle = SHADOW;
          ctx.fillRect(299 + shake, 248, 102, 26);
          ctx.fillStyle = '#801f33';
          ctx.fillRect(300 + shake, 274, 100, 35);

          drawBean(cx + shake, cy + 4, 0.64, 1.25, COLORS.RED);

          const hubX = 350 + shake;
          const hubY = 139;
          const knobX = hubX + Math.cos(handle) * 84;
          const knobY = hubY + Math.sin(handle) * 33 - 20;
          ctx.strokeStyle = COLORS.RED;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(hubX, hubY);
          ctx.lineTo(knobX, knobY);
          ctx.stroke();

          ctx.fillStyle = PORCELAIN;
          ctx.beginPath();
          ctx.arc(knobX, knobY, 12, 0, TAU);
          ctx.fill();
          break;
        }
        case 'brew': {
          drawStationFloor(186);
          drawHalo(148, p.onDark);
          if (p.tool === 2) {
            ctx.fillStyle = '#a02135';
            ctx.fillRect(230, 87, 240, 198);
            ctx.fillStyle = withAlpha(PORCELAIN, 0.19);
            ctx.fillRect(233, 90, 24, 192);
            ctx.fillStyle = SHADOW;
            ctx.fillRect(252, 121, 196, 142);
            ctx.fillStyle = darkened(COLORS.RED, 0.25);
            ctx.fillRect(242, 94, 216, 34);
            ctx.fillStyle = COLORS.RED;
            ctx.beginPath();
            ctx.arc(425, 112, 6, 0, TAU);
            ctx.fill();
            ctx.fillRect(318, 127, 64, 22);
            ctx.fillStyle = PORCELAIN;
            ctx.fillRect(312, 241, 76, 33);
            drawEllipse(350, 240, 39, 8, lerpHex('#6f3a2c', PORCELAIN, p.milkProgress * 0.85));

            if (p.milk) {
              const jug = [
                [408, 150],
                [468, 110],
                [502, 161],
                [459, 186],
              ];
              ctx.fillStyle = PORCELAIN;
              ctx.beginPath();
              jug.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = '#dd8396';
              ctx.lineWidth = 3;
              ctx.stroke();
            }
          } else {
            let body = [
              [271, 306],
              [283, 257],
              [315, 218],
              [320, 166],
              [382, 166],
              [389, 224],
              [424, 268],
              [426, 306],
            ];
            if (p.tool === 0) {
              body = [
                [282, 235],
                [413, 235],
                [391, 307],
                [303, 307],
              ];
              ctx.strokeStyle = COLORS.RED;
              ctx.lineWidth = 13;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(398, 249);
              ctx.lineTo(497, 203);
              ctx.stroke();
            } else {
              ctx.strokeStyle = COLORS.RED;
              ctx.lineWidth = 9;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(400, 242, 56, -Math.PI * 0.58, Math.PI * 0.45);
              ctx.stroke();

              ctx.lineWidth = 10;
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(300, 244);
              ctx.lineTo(260, 223);
              ctx.lineTo(222, 169);
              ctx.lineTo(267, 183);
              ctx.lineTo(303, 207);
              ctx.stroke();

              ctx.fillStyle = PORCELAIN;
              ctx.beginPath();
              ctx.arc(351, 149, 13, 0, TAU);
              ctx.fill();
            }

            ctx.fillStyle = darkened(COLORS.RED, 0.28);
            ctx.beginPath();
            body.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = withAlpha(PORCELAIN, 0.6);
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(304, 279);
            ctx.lineTo(396, 279);
            ctx.stroke();

            if (p.working) {
              ctx.strokeStyle = COLORS.RED;
              ctx.lineWidth = 10;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(513, 58);
              ctx.lineTo(463, 80);
              ctx.stroke();
            }
          }

          if (p.working || p.milk) {
            const endY = p.tool === 0 ? 224 : p.tool === 1 ? 170 : 237;
            const ripple = (phase * 2.2) % 1;
            drawEllipse(
              350,
              endY + 2,
              8 + ripple * 26,
              2 + ripple * 5,
              withAlpha(PORCELAIN, 0.68 * (1 - ripple)),
            );

            const spoutX = p.milk ? 415 : p.tool !== 2 ? 463 : 350;
            const spoutY = p.milk ? 153 : p.tool !== 2 ? 80 : 143;
            ctx.strokeStyle = p.milk ? PORCELAIN : '#e27e93e8';
            ctx.lineWidth = 9 + 1.6 * Math.sin(phase * 16);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            for (let i = 0; i < 9; i += 1) {
              const portion = i / 8;
              const px =
                lerp(spoutX, 350, portion) +
                Math.sin(phase * 20 - portion * 12) * Math.sin(portion * Math.PI) * 6;
              const py = lerp(spoutY, endY, portion);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          break;
        }
        case 'cup': {
          drawHalo(144, p.onDark);
          drawCup(p.tool, false, p.onDark, p.milkProgress);
          if (p.celebrate) {
            const pace = Math.min(1, phase / 2.2);
            if (pace < 1) {
              const shineAlpha = Math.sin(pace * Math.PI) * 0.82;
              const shine = withAlpha(PORCELAIN, shineAlpha);
              ctx.strokeStyle = shine;
              ctx.fillStyle = shine;
              ctx.lineWidth = 3;
              ctx.lineCap = 'round';
              for (let i = 0; i < 18; i += 1) {
                const a = i * 2.4;
                const rx = Math.cos(a);
                const ry = Math.sin(a);
                const dist = 85 + pace * (120 + (i % 4) * 11);
                const atX = 350 + rx * dist;
                const atY = 185 + ry * dist;
                ctx.beginPath();
                ctx.moveTo(atX - rx * 4, atY - ry * 4);
                ctx.lineTo(atX + rx * 4, atY + ry * 4);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(atX, atY, 2 + (i % 2), 0, TAU);
                ctx.fill();
              }
            }
          }
          break;
        }
      }

      drawParticles(dt);
      ctx.restore();

      if (!isStatic) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    const ro = new ResizeObserver(() => {
      if (isStatic) requestAnimationFrame(render);
    });
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [kind, accent]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
}
