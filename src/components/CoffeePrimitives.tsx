import React, { useEffect, useRef, useState } from 'react';
import { soundscape, type AudioPreferences } from '../audio/coffeeAudio';
import { PRODUCTS, type ProductId } from '../data/coffeeCatalog';
import { ADVENTURE_LANGUAGES, type AdventureLanguage } from '../data/adventureTranslations';
import { COLORS, toArabicNumbers } from '../state/gameLogic';
import { useLanguage } from '../state/LanguageContext';
import { CoffeeArt } from './CoffeeArt';
import { IconCheck, IconInfo } from './Icons';

export function CoffeeButton({
  children,
  primary = false,
  holding = false,
  className = '',
  style,
  onPointerDown,
  onClick,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  primary?: boolean;
  holding?: boolean;
}) {
  return (
    <button
      type="button"
      className={`coffee-btn ${primary ? 'coffee-btn-primary' : ''} ${holding ? 'is-holding' : ''} ${className}`}
      style={style}
      onPointerDown={(e) => {
        if (!rest.disabled) {
          soundscape.interaction();
        }
        onPointerDown?.(e);
      }}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}

export function IzheimanLogo({
  width = 112,
  animate = false,
  elevated = false,
}: {
  width?: number;
  animate?: boolean;
  elevated?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <img
      src="./assets/izheiman-logo.png"
      alt={t('بن ازحيمان')}
      className={animate ? 'anim-logo' : undefined}
      draggable={false}
      style={{
        width: `${width}px`,
        maxWidth: '100%',
        height: 'auto',
        display: 'block',
        objectFit: 'contain',
        userSelect: 'none',
        pointerEvents: 'none',
        filter: elevated
          ? 'drop-shadow(0 8px 18px rgba(116, 18, 39, 0.16))'
          : 'drop-shadow(0 2px 6px rgba(116, 18, 39, 0.10))',
      }}
    />
  );
}

export function CoffeeProgressBar({
  value,
  max,
  height = 8,
}: {
  value: number;
  max: number;
  height?: number;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className="coffee-progress-track"
      style={{ height: `${height}px` }}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div className="coffee-progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function CoffeeSlider({
  title,
  unit,
  min,
  max,
  step = 1,
  value,
  onChange,
  onCommit,
}: {
  title: string;
  unit: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (val: number) => void;
  onCommit?: () => void;
}) {
  const { language, t, direction } = useLanguage();
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const nudge = (delta: number) => {
    soundscape.interaction();
    onChange(Math.min(max, Math.max(min, value + delta)));
    onCommit?.();
  };
  return (
    <div
      className="coffee-panel"
      dir={direction}
      style={{
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <span style={{ fontSize: '17px', fontWeight: 700, color: COLORS.INK }}>{t(title)}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            className="coffee-step-adj"
            aria-label={`${t('إنقاص')} ${t(title)}`}
            disabled={value <= min}
            onClick={() => nudge(-step)}
          >
            −
          </button>
          <span
            className="coffee-pill"
            style={{
              backgroundColor: COLORS.TINT,
              color: COLORS.RED_DARK,
              fontSize: '14.5px',
              whiteSpace: 'nowrap',
              minWidth: '72px',
              justifyContent: 'center',
            }}
          >
            {language === 'ar' ? toArabicNumbers(Math.round(value)) : Math.round(value)} {t(unit)}
          </span>
          <button
            type="button"
            className="coffee-step-adj"
            aria-label={`${t('زيادة')} ${t(title)}`}
            disabled={value >= max}
            onClick={() => nudge(step)}
          >
            +
          </button>
        </div>
      </div>
      <input
        type="range"
        className="coffee-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={title}
        style={{ '--slider-pct': `${pct}%` } as React.CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={() => onCommit?.()}
        onKeyUp={() => onCommit?.()}
      />
    </div>
  );
}

export function InfoPopupCard({
  title,
  body,
  warn = false,
}: {
  title: string;
  body: string;
  warn?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <div
      className="coffee-panel coffee-panel-tint anim-reveal"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
        padding: '13px 14px',
        borderColor: warn ? 'rgba(166, 18, 38, 0.35)' : undefined,
      }}
    >
      <div
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '9px',
          backgroundColor: warn ? 'rgba(166, 18, 38, 0.14)' : 'rgba(181, 31, 59, 0.12)',
          color: warn ? COLORS.ALERT : COLORS.RED,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '1px',
        }}
      >
        <IconInfo size={16} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1 }}>
        <div
          style={{
            fontSize: '16.5px',
            fontWeight: 700,
            color: warn ? COLORS.ALERT : COLORS.RED,
          }}
        >
          {t(title)}
        </div>
        <div style={{ fontSize: '14.5px', lineHeight: 1.5, color: COLORS.INK }}>{t(body)}</div>
      </div>
    </div>
  );
}

export function ProductCard({
  productId,
  compact = false,
  allowDrag = false,
  selected = false,
  onChoose,
}: {
  productId: ProductId;
  compact?: boolean;
  allowDrag?: boolean;
  selected?: boolean;
  onChoose?: (id: ProductId) => void;
}) {
  const { t } = useLanguage();
  const item = PRODUCTS[productId];
  const content = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: compact ? '10px' : '14px',
        width: '100%',
        textAlign: 'right',
        position: 'relative',
      }}
    >
      <div
        style={{
          width: compact ? '56px' : '82px',
          height: compact ? '76px' : '96px',
          borderRadius: '14px',
          background: 'linear-gradient(180deg, #FDF1F3 0%, #F7DDE2 100%)',
          border: '1px solid rgba(181, 31, 59, 0.10)',
          flexShrink: 0,
          overflow: 'hidden',
          padding: '4px',
        }}
      >
        <CoffeeArt kind="pack" accent={item.color} />
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '3px',
          flex: 1,
          minWidth: 0,
        }}
      >
        <div
          style={{
            fontSize: compact ? 'clamp(14.5px, 3.7vw, 16.5px)' : 'clamp(18px, 4.4vw, 21px)',
            fontWeight: 700,
            color: COLORS.INK,
            lineHeight: 1.25,
          }}
        >
          {t(item.name)}
        </div>
        {compact && (
          <div style={{ fontSize: '12.5px', fontWeight: 400, color: COLORS.MUTED, lineHeight: 1.35 }}>
            {t(item.notes)}
          </div>
        )}
        {!compact && (
          <div style={{ fontSize: '14px', fontWeight: 700, color: COLORS.RED, marginTop: '2px' }}>
            {t(item.notes)}
          </div>
        )}
      </div>
      {allowDrag && selected && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '-2px',
            left: '-2px',
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            backgroundColor: COLORS.RED,
            color: COLORS.SURFACE,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(181, 31, 59, 0.35)',
          }}
        >
          <IconCheck size={13} />
        </div>
      )}
    </div>
  );

  if (!allowDrag) {
    return (
      <div
        className="coffee-panel"
        style={{
          padding: '13px',
          borderRadius: '20px',
        }}
      >
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      draggable
      aria-pressed={selected}
      className={`coffee-btn ${selected ? 'is-selected' : ''}`}
      onPointerDown={() => soundscape.interaction()}
      onClick={() => onChoose?.(productId)}
      onDragStart={(e) => {
        e.dataTransfer.setData('application/x-izheiman-product', productId);
        e.dataTransfer.setData('text/plain', productId);
        e.dataTransfer.effectAllowed = 'copy';
      }}
      style={{
        width: '100%',
        padding: '10px',
        minHeight: compact ? '100px' : '114px',
        borderRadius: '18px',
        borderColor: selected ? COLORS.RED : undefined,
        background: selected
          ? 'linear-gradient(180deg, #FFFCF7 0%, #F3E9DD 100%)'
          : COLORS.SURFACE,
        boxShadow: selected
          ? `0 0 0 1.5px ${COLORS.RED}, 0 8px 20px rgba(181, 31, 59, 0.14)`
          : undefined,
        justifyContent: 'flex-start',
      }}
    >
      {content}
    </button>
  );
}

export function PreparationTray({
  selectedProduct,
  scatterKey,
  onDropProduct,
}: {
  selectedProduct: ProductId | '';
  scatterKey: number;
  onDropProduct: (id: ProductId) => void;
}) {
  const { t } = useLanguage();
  const [dragOver, setDragOver] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);
  const prevProduct = useRef(selectedProduct);

  useEffect(() => {
    if (selectedProduct && selectedProduct !== prevProduct.current) {
      setBounceKey((k) => k + 1);
    }
    prevProduct.current = selectedProduct;
  }, [selectedProduct]);

  const item = selectedProduct ? PRODUCTS[selectedProduct] : null;

  return (
    <div
      key={bounceKey}
      className={`coffee-feature ${bounceKey > 0 ? 'anim-bounce' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        if (!dragOver) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const raw =
          e.dataTransfer.getData('application/x-izheiman-product') ||
          e.dataTransfer.getData('text/plain');
        if (raw && raw in PRODUCTS) {
          onDropProduct(raw as ProductId);
        }
      }}
      style={{
        padding: '12px 14px',
        border: dragOver ? '2px dashed #FFE6EA' : '1px solid rgba(255, 255, 255, 0.18)',
        transition: 'border-color 0.15s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: '50%', height: '154px', flexShrink: 0 }}>
          <CoffeeArt
            kind="tray"
            onDark
            accent={item ? item.color : COLORS.RED}
            selected={Boolean(item)}
            scatterKey={scatterKey}
          />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span
            className="coffee-pill"
            style={{
              alignSelf: 'flex-start',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              color: COLORS.ON_RED,
              fontSize: '12px',
            }}
          >
            {item ? t('تم الاختيار') : t('منطقة التحضير')}
          </span>
          <div
            style={{
              color: COLORS.SURFACE,
              fontSize: 'clamp(19px, 4.8vw, 23px)',
              fontWeight: 700,
              lineHeight: 1.25,
            }}
          >
            {item ? t(item.name) : t('صينية التحضير')}
          </div>
          {!item && (
            <div style={{ fontSize: '13px', color: 'rgba(255, 230, 234, 0.85)', lineHeight: 1.35 }}>
              {t('اسحب العبوة إلى هنا أو اضغط عليها')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ModalSheet({
  title,
  copy,
  branded = false,
  onClose,
  children,
}: {
  title: string;
  copy?: string;
  branded?: boolean;
  onClose?: () => void;
  children: React.ReactNode;
}) {
  const { direction, t } = useLanguage();
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="coffee-sheet-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t(title)}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) {
          onClose();
        }
      }}
    >
      <div className="coffee-sheet-card anim-reveal" dir={direction}>
        {branded && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2px' }}>
            <IzheimanLogo width={96} elevated />
          </div>
        )}
        <h2
          style={{
            margin: 0,
            fontSize: 'clamp(23px, 5.5vw, 27px)',
            fontWeight: 700,
            color: COLORS.DEEP,
            lineHeight: 1.25,
            textAlign: branded ? 'center' : direction === 'rtl' ? 'right' : 'left',
          }}
        >
          {t(title)}
        </h2>
        {copy && (
          <p
            style={{
              margin: 0,
              fontSize: '15.5px',
              lineHeight: 1.6,
              color: COLORS.MUTED,
              textAlign: branded ? 'center' : direction === 'rtl' ? 'right' : 'left',
            }}
          >
          {t(copy)}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

export function SettingsSheet({ onDone }: { onDone: () => void }) {
  const [prefs, setPrefs] = useState<AudioPreferences>(() => soundscape.getPreferences());
  const { language: adventureLanguage, setLanguage, t } = useLanguage();

  useEffect(() => soundscape.subscribe(setPrefs), []);

  const languageLabels: Record<AdventureLanguage, string> = {
    ar: t('العربية'),
    en: t('الإنجليزية'),
    ga: t('الأيرلندية'),
  };

  return (
    <ModalSheet title={t('الإعدادات')} onClose={onDone}>
      <CoffeeSlider
        title={t('الموسيقى')}
        unit={adventureLanguage === 'ar' ? '٪' : '%'}
        min={0}
        max={100}
        value={Math.round(prefs.musicVolume * 100)}
        onChange={(val) => soundscape.updateAudio(val / 100, prefs.effectsVolume, prefs.muted)}
      />
      <CoffeeSlider
        title={t('المؤثرات الصوتية')}
        unit={adventureLanguage === 'ar' ? '٪' : '%'}
        min={0}
        max={100}
        value={Math.round(prefs.effectsVolume * 100)}
        onChange={(val) => soundscape.updateAudio(prefs.musicVolume, val / 100, prefs.muted)}
        onCommit={() => soundscape.interaction()}
      />
      <div className="coffee-panel" style={{ padding: '12px 13px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <strong style={{ color: COLORS.DEEP, fontSize: 16 }}>{t('لغة التطبيق')}</strong>
          <span style={{ color: COLORS.MUTED, fontSize: 12.5 }}>{t('اختر لغة جميع الصفحات')}</span>
        </div>
        <div role="group" aria-label={t('لغة التطبيق')} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 7 }}>
          {ADVENTURE_LANGUAGES.map((language) => (
            <CoffeeButton
              key={language}
              aria-pressed={adventureLanguage === language}
              onClick={() => setLanguage(language)}
              style={{
                minHeight: 40,
                padding: '7px 5px',
                borderRadius: 12,
                fontSize: 13.5,
                borderColor: adventureLanguage === language ? COLORS.RED : undefined,
                background: adventureLanguage === language ? '#efe4d4' : undefined,
                color: adventureLanguage === language ? COLORS.DEEP : COLORS.INK,
              }}
            >
              {languageLabels[language]}
            </CoffeeButton>
          ))}
        </div>
      </div>
      <CoffeeButton onClick={() => soundscape.setMuted(!prefs.muted)}>
        {prefs.muted ? t('تشغيل الصوت') : t('كتم الصوت')}
      </CoffeeButton>
      <CoffeeButton primary onClick={onDone}>
        {t('تم')}
      </CoffeeButton>
    </ModalSheet>
  );
}

export function AnimatedNumber({
  target,
  duration = 550,
  format,
}: {
  target: number;
  duration?: number;
  format: (value: number) => string;
}) {
  const [display, setDisplay] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    const startVal = currentRef.current;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (target - startVal) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return <>{format(display)}</>;
}

export function ToastBanner({ message }: { message: string | null }) {
  const { t, direction } = useLanguage();
  if (!message) return null;
  return (
    <div className="coffee-toast" dir={direction} role="status" aria-live="polite">
      {t(message)}
    </div>
  );
}
