import { useEffect, useRef } from 'react';
import { BREW_MAX, BREW_WINDOW, COLORS } from '../state/gameLogic';
import { useLanguage } from '../state/LanguageContext';

interface BrewMeterProps {
  seconds: number;
  target: number;
  active?: boolean;
}

export function BrewMeter({ seconds, target, active = false }: BrewMeterProps) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(100, rect.width);
      const height = 38;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const span = width - 24;
      const center = height * 0.5;
      const from = width - 12;
      const inZone = seconds >= 0.2 && Math.abs(seconds - target) <= BREW_WINDOW;

      // Track line (RTL: starts on the right and moves left)
      ctx.lineCap = 'round';
      ctx.strokeStyle = COLORS.TRACK;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(12, center);
      ctx.lineTo(from, center);
      ctx.stroke();

      // Subtle tick marks
      ctx.strokeStyle = 'rgba(118, 82, 91, 0.25)';
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 5; i += 1) {
        const tx = from - (i / 5) * span;
        ctx.beginPath();
        ctx.moveTo(tx, center - 9);
        ctx.lineTo(tx, center - 13);
        ctx.stroke();
      }

      // Target red zone + glow when active inside sweet spot
      const zoneStart = from - ((target + BREW_WINDOW) / BREW_MAX) * span;
      const zoneEnd = from - ((target - BREW_WINDOW) / BREW_MAX) * span;
      if (inZone && active) {
        ctx.strokeStyle = 'rgba(181, 31, 59, 0.28)';
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(zoneStart, center);
        ctx.lineTo(zoneEnd, center);
        ctx.stroke();
      }

      ctx.strokeStyle = COLORS.RED;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(zoneStart, center);
      ctx.lineTo(zoneEnd, center);
      ctx.stroke();

      // Filled progress trail behind pointer
      const pointer = from - (seconds / BREW_MAX) * span;
      if (seconds > 0.02) {
        ctx.strokeStyle = inZone ? 'rgba(181, 31, 59, 0.55)' : 'rgba(114, 17, 37, 0.32)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(from, center);
        ctx.lineTo(pointer, center);
        ctx.stroke();
      }

      // Pointer halo + knob
      if (inZone) {
        ctx.fillStyle = 'rgba(181, 31, 59, 0.22)';
        ctx.beginPath();
        ctx.arc(pointer, center, 15, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = COLORS.SURFACE;
      ctx.beginPath();
      ctx.arc(pointer, center, 10.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = inZone ? COLORS.RED : COLORS.INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = inZone ? COLORS.RED : COLORS.INK;
      ctx.beginPath();
      ctx.arc(pointer, center, 4.8, 0, Math.PI * 2);
      ctx.fill();
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [seconds, target, active]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={t('مؤشر توقيت الصب')}
      style={{ width: '100%', height: '38px', display: 'block', pointerEvents: 'none' }}
    />
  );
}
