import { useEffect, useRef } from 'react';
import { BURN_POINT, COLORS, clamp } from '../state/gameLogic';
import { useLanguage } from '../state/LanguageContext';

export function RoastSpectrumGauge({
  roastLevel,
  targetRoast,
}: {
  roastLevel: number;
  targetRoast: number;
}) {
  const { t } = useLanguage();
  const pct = clamp(roastLevel * 100, 0, 100);
  const targetPct = clamp(targetRoast * 100, 0, 100);
  const burnPct = BURN_POINT * 100;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        padding: '0 14px',
      }}
    >
      <div
        style={{
          position: 'relative',
          height: '12px',
          borderRadius: '999px',
          background:
            'linear-gradient(to left, #A3A063 0%, #D48742 26%, #94471E 54%, #451B0D 82%, #180E0B 100%)',
          boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.25)',
        }}
      >
        {/* Target sweet-spot indicator */}
        <div
          title={t('الدرجة المثالية')}
          style={{
            position: 'absolute',
            top: '-3px',
            bottom: '-3px',
            right: `calc(${targetPct}% - 10px)`,
            width: '20px',
            borderRadius: '999px',
            border: '2px solid #FFFFFF',
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
            boxShadow: '0 0 0 1.5px rgba(181, 31, 59, 0.45)',
            pointerEvents: 'none',
          }}
        />
        {/* Burn threshold line */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '-2px',
            bottom: '-2px',
            right: `${burnPct}%`,
            width: '2px',
            backgroundColor: 'rgba(255, 90, 110, 0.9)',
            pointerEvents: 'none',
          }}
        />
        {/* Live pointer */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '50%',
            right: `${pct}%`,
            transform: 'translate(50%, -50%)',
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            border: `3px solid ${roastLevel >= BURN_POINT ? COLORS.ALERT : COLORS.RED}`,
            boxShadow: '0 2px 8px rgba(42, 16, 22, 0.35)',
            transition: 'right 0.16s ease-out',
            pointerEvents: 'none',
          }}
        />
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '11.5px',
          fontWeight: 700,
          color: COLORS.MUTED,
        }}
      >
        <span>{t('أخضر')}</span>
        <span>{t('فاتح')}</span>
        <span>{t('متوسط')}</span>
        <span>{t('غامق')}</span>
        <span style={{ color: COLORS.ALERT }}>{t('احتراق')}</span>
      </div>
    </div>
  );
}

interface BurstPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  color: string;
  alpha: number;
  shape: 'circle' | 'diamond' | 'pill';
}

const BURST_COLORS = ['#A36440', '#C28A59', '#FFF8EF', '#E8D2B9', '#55301E'];

export function CelebrationBurst({ triggerKey }: { triggerKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, rect.width);
    const h = Math.max(160, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const pieces: BurstPiece[] = [];
    const shapes: BurstPiece['shape'][] = ['circle', 'diamond', 'pill'];
    for (let i = 0; i < 34; i += 1) {
      const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.25;
      const speed = 75 + Math.random() * 170;
      pieces.push({
        x: w * 0.5,
        y: h * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 45,
        size: 3.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        color: BURST_COLORS[i % BURST_COLORS.length],
        alpha: 1,
        shape: shapes[i % shapes.length],
      });
    }

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      let alive = false;
      for (const p of pieces) {
        p.vy += 260 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.alpha = Math.max(0, 1 - elapsed / 1.15);
        if (p.alpha <= 0) continue;
        alive = true;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.7, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.7, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size, -p.size * 0.38, p.size * 2, p.size * 0.76);
        }
        ctx.restore();
      }

      if (alive) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [triggerKey]);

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
        zIndex: 4,
      }}
    />
  );
}
