import { useCallback, useEffect, useRef, useState } from 'react';
import { soundscape } from '../audio/coffeeAudio';
import { BrewMeter } from '../components/BrewMeter';
import { CoffeeArt } from '../components/CoffeeArt';
import { CelebrationBurst, RoastSpectrumGauge } from '../components/CoffeeEffects';
import {
  AnimatedNumber,
  CoffeeButton,
  CoffeeProgressBar,
  CoffeeSlider,
  InfoPopupCard,
  ModalSheet,
  PreparationTray,
  ProductCard,
  SettingsSheet,
} from '../components/CoffeePrimitives';
import { IconCheck, IconPause, IconSparkles, IconVolumeOff, IconVolumeOn } from '../components/Icons';
import { ScreenShell } from '../components/ScreenShell';
import { StationBackdrop } from '../components/StationBackdrop';
import { GRINDS, IDS, PRODUCTS, TOOLS, PAIRINGS, RATIOS, type ProductId } from '../data/coffeeCatalog';
import {
  BREW_MAX,
  BREW_WINDOW,
  BURN_POINT,
  COLORS,
  inverseLerp,
  journeyPoints,
  lerp,
  targetBrewTime,
  toArabicNumbers,
} from '../state/gameLogic';
import { ResultScreen } from './ResultScreen';
import { useLanguage } from '../state/LanguageContext';

const STAGES = ['اختيار المنتج', 'التحميص', 'الطحن', 'التحضير'] as const;

type JourneyOverlay =
  | null
  | 'pause'
  | 'settings'
  | 'confirm-restart'
  | 'confirm-home'
  | { kind: 'checkpoint'; completedIndex: number };

const GRIND_TIPS = [
  'الناعم جداً يمتزج مع الماء في الكنكة ويمنح القهوة التركية قوامها.',
  'الطحن الناعم يساعد على استخلاص النكهة في الدلة.',
  'الطحن المتوسط إلى الناعم يتيح مرور الماء تحت ضغط في ماكينة الإسبريسو.',
] as const;

export function CoffeeJourney({
  onGoHome,
  onReplay,
  toast,
  onNotice,
  isRouting,
  routingProgress,
}: {
  onGoHome: () => void;
  onReplay: () => void;
  toast: string | null;
  onNotice: (message: string) => void;
  isRouting: boolean;
  routingProgress: number;
}) {
  const { language, direction, t } = useLanguage();
  const number = (value: string | number) => language === 'ar' ? toArabicNumbers(value) : String(value);
  const renderStage = (index: number, productName?: string) => `${t('المرحلة')} ${number(index + 1)} ${t('من')} ${number(4)}${productName ? ` · ${t(productName)}` : ''}`;
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [stage, setStage] = useState(0);
  const [overlay, setOverlay] = useState<JourneyOverlay>(null);
  const [checkpointProgress, setCheckpointProgress] = useState(0);

  const [selectedProduct, setSelectedProduct] = useState<ProductId | ''>('');
  const [scatterKey, setScatterKey] = useState(0);

  const [temperature, setTemperature] = useState(165);
  const [roastTime, setRoastTime] = useState(3);
  const [burned, setBurned] = useState(false);
  const [burnFlash, setBurnFlash] = useState(false);

  const [grindFineness, setGrindFineness] = useState(1);
  const [ground, setGround] = useState(0);
  const [grindBurstKey, setGrindBurstKey] = useState(0);

  const [brewTool, setBrewTool] = useState(1);
  const [brewSeconds, setBrewSeconds] = useState(0);
  const [brewNoticeShort, setBrewNoticeShort] = useState(false);
  const [brewBurstKey, setBrewBurstKey] = useState(0);
  const [milkAdded, setMilkAdded] = useState(false);
  const [milkTime, setMilkTime] = useState(0);

  const [working, setWorking] = useState(false);

  const roastLevel =
    inverseLerp(155, 250, temperature) * 0.61 + inverseLerp(2, 16, roastTime) * 0.39;
  const isBurnt = roastLevel >= BURN_POINT;

  const computeScore = () => {
    if (stage === 0 || !selectedProduct) return 0;
    const pts = journeyPoints(selectedProduct, roastLevel, grindFineness, brewTool, brewSeconds);
    let total = pts.roast;
    if (stage > 2 || (stage === 2 && ground >= 1)) {
      total += pts.grind;
    }
    if (stage >= 3) {
      total += pts.tool;
      if (brewSeconds >= 0.2) {
        total += pts.timing;
      }
    }
    return total;
  };
  const liveScore = computeScore();

  // Score delta badge animation
  const prevScoreRef = useRef(0);
  const [scoreDelta, setScoreDelta] = useState<{ key: number; val: number } | null>(null);
  useEffect(() => {
    const diff = liveScore - prevScoreRef.current;
    prevScoreRef.current = liveScore;
    if (diff > 0) {
      setScoreDelta({ key: Date.now(), val: diff });
      const timer = window.setTimeout(() => setScoreDelta(null), 1200);
      return () => window.clearTimeout(timer);
    }
  }, [liveScore]);

  const [soundPrefs, setSoundPrefs] = useState(() => soundscape.getPreferences());
  useEffect(() => soundscape.subscribe(setSoundPrefs), []);

  useEffect(() => {
    if (stage !== 1) return;
    if (isBurnt && !burned) {
      setBurned(true);
      setBurnFlash(true);
      soundscape.cue('crackle');
      const timer = window.setTimeout(() => setBurnFlash(false), 550);
      return () => window.clearTimeout(timer);
    }
    if (!isBurnt && burned) {
      setBurned(false);
    }
  }, [stage, isBurnt, burned]);

  useEffect(() => {
    if (stage !== 1 || overlay !== null || roastLevel <= 0.38) return;
    const delayMs = lerp(2900, 750, roastLevel);
    const timer = window.setTimeout(() => {
      soundscape.cue('crackle');
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [stage, overlay, roastLevel]);

  const stopWork = useCallback(() => {
    setWorking(false);
    soundscape.stopLoop();
  }, []);

  useEffect(() => () => soundscape.stopLoop(), []);

  useEffect(() => {
    const onBlur = () => {
      if (working) {
        stopWork();
        if (stage === 3) {
          setBrewSeconds(0);
          setBrewNoticeShort(false);
        }
      }
    };
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [working, stage, stopWork]);

  useEffect(() => {
    if (!working || overlay !== null) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (stage === 2) {
        setGround((prev) => {
          const next = Math.min(1, prev + dt / 2.4);
          soundscape.setLoopPitch(lerp(0.86, 1.35, next));
          if (next >= 1) {
            setWorking(false);
            soundscape.stopLoop();
            soundscape.cue('chime');
            setGrindBurstKey((k) => k + 1);
          }
          return next;
        });
      } else if (stage === 3) {
        setBrewSeconds((prev) => {
          const next = Math.min(BREW_MAX, prev + dt);
          if (next >= BREW_MAX) {
            setWorking(false);
            soundscape.stopLoop();
          }
          return next;
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [working, stage, overlay]);

  useEffect(() => {
    if (milkTime <= 0 || overlay !== null) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setMilkTime((prev) => {
        if (prev <= 0) return 0;
        const next = prev + dt;
        if (next >= 1.25) {
          soundscape.stopLoop();
          soundscape.cue('stage');
          setMilkAdded(true);
          setBrewBurstKey((k) => k + 1);
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [milkTime > 0, overlay]);

  const chooseProduct = (id: ProductId) => {
    setSelectedProduct(id);
    setScatterKey((k) => k + 1);
    soundscape.cue('bean');
  };

  const chooseGrind = (choice: number) => {
    if (working) stopWork();
    setGrindFineness(choice);
    setGround(0);
  };

  const chooseTool = (choice: number) => {
    stopWork();
    if (milkTime > 0) soundscape.stopLoop();
    setMilkTime(0);
    setMilkAdded(false);
    setBrewTool(choice);
    setBrewSeconds(0);
    setBrewNoticeShort(false);
  };

  const startHold = () => {
    if (overlay !== null) return;
    if (stage === 2) {
      if (ground >= 1) return;
      setWorking(true);
      soundscape.startLoop('grinder');
    } else if (stage === 3) {
      if (milkTime > 0) return;
      setMilkTime(0);
      setMilkAdded(false);
      setBrewSeconds(0);
      setBrewNoticeShort(false);
      setWorking(true);
      soundscape.startLoop('water');
    }
  };

  const endHold = () => {
    if (!working) return;
    stopWork();
    if (stage === 3) {
      if (brewSeconds < 0.2) {
        setBrewNoticeShort(true);
      } else if (Math.abs(brewSeconds - targetBrewTime(selectedProduct, brewTool)) <= BREW_WINDOW) {
        soundscape.cue('chime');
        setBrewBurstKey((k) => k + 1);
      }
    }
  };

  const startMilkPour = () => {
    if (working || milkTime > 0 || milkAdded || brewSeconds < 0.2) return;
    setMilkTime(0.001);
    soundscape.startLoop('milk');
  };

  const openOverlay = (next: JourneyOverlay) => {
    if (working) {
      stopWork();
      if (stage === 3 && brewSeconds < 0.2) {
        setBrewNoticeShort(true);
      }
    }
    if (milkTime > 0) {
      soundscape.stopLoop();
    }
    setOverlay(next);
  };

  const closeOverlay = () => {
    setOverlay(null);
    if (milkTime > 0) {
      soundscape.startLoop('milk');
    }
  };

  const advanceStage = () => {
    stopWork();
    const nextStage = stage + 1;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    if (nextStage < STAGES.length) {
      soundscape.cue('stage');
      setCheckpointProgress(stage);
      setOverlay({ kind: 'checkpoint', completedIndex: stage });
      window.setTimeout(() => setCheckpointProgress(nextStage), 30);
      window.setTimeout(() => {
        setOverlay(null);
        setStage(nextStage);
      }, 540);
    } else {
      soundscape.cue('chime');
      setStage(nextStage);
    }
  };

  const handleRequestHome = () => {
    if (stage < STAGES.length && selectedProduct !== '') {
      openOverlay('confirm-home');
    } else {
      onGoHome();
    }
  };

  const roastLabel = (() => {
    if (isBurnt) return t('محروق');
    if (roastLevel >= 0.72) return t('غامق');
    if (roastLevel >= 0.6) return t('متوسط مائل للغامق');
    if (roastLevel >= 0.4) return t('متوسط');
    if (roastLevel >= 0.19) return t('فاتح');
    return t('حبوب خضراء');
  })();

  const selectedItem = selectedProduct ? PRODUCTS[selectedProduct] : null;
  const targetBrew = targetBrewTime(selectedProduct, brewTool);
  const pourDone = brewSeconds >= 0.2 && !working;
  const pourClose = Math.abs(brewSeconds - targetBrew) <= BREW_WINDOW;
  const isMilkPouring = milkTime > 0;
  const milkProgress = isMilkPouring ? Math.min(1, milkTime / 1.25) : milkAdded ? 1 : 0;

  const hudHeader =
    stage < STAGES.length ? (
      <div
        className="coffee-panel anim-reveal"
        style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
          <div
            style={{
              position: 'relative',
              marginInlineEnd: 'auto',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <div
              className="coffee-pill"
              style={{
                backgroundColor: COLORS.TINT,
                color: COLORS.DEEP,
                padding: '6px 10px',
                fontSize: 'clamp(12.5px, 3.3vw, 14px)',
                whiteSpace: 'nowrap',
              }}
            >
              <span>{t('النقاط')}</span>
              <span dir="ltr" style={{ whiteSpace: 'nowrap', color: COLORS.RED }}>
                <AnimatedNumber
                  target={liveScore}
                  duration={300}
                  format={(v) => `${number(Math.round(v))} / ${number(100)}`}
                />
              </span>
            </div>
            {scoreDelta && (
              <span
                key={scoreDelta.key}
                className="anim-delta"
                style={{
                  position: 'absolute',
                  top: '-14px',
                  left: '4px',
                  backgroundColor: COLORS.RED,
                  color: '#FFFFFF',
                  borderRadius: '999px',
                  padding: '2px 7px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  pointerEvents: 'none',
                  boxShadow: '0 4px 10px rgba(181, 31, 59, 0.3)',
                }}
              >
                +{number(scoreDelta.val)}
              </span>
            )}
          </div>

          <CoffeeButton
            onClick={() => soundscape.setMuted(!soundPrefs.muted)}
            aria-label={t(soundPrefs.muted ? 'الصوت مكتوم' : 'الصوت مفعّل')}
            style={{
              minHeight: '36px',
              padding: '5px 10px',
              fontSize: 'clamp(12px, 3.1vw, 13.5px)',
              borderRadius: '999px',
              gap: '5px',
              whiteSpace: 'nowrap',
            }}
          >
            {soundPrefs.muted ? (
              <IconVolumeOff size={14} color={COLORS.RED} />
            ) : (
              <IconVolumeOn size={14} color={COLORS.RED} />
            )}
            <span>{t(soundPrefs.muted ? 'الصوت مكتوم' : 'الصوت مفعّل')}</span>
          </CoffeeButton>

          <CoffeeButton
            onClick={() => openOverlay('pause')}
            style={{
              minHeight: '36px',
              padding: '5px 10px',
              fontSize: 'clamp(12px, 3.1vw, 13.5px)',
              borderRadius: '999px',
              gap: '5px',
              whiteSpace: 'nowrap',
            }}
          >
            <IconPause size={14} color={COLORS.RED} />
            <span>{t('إيقاف مؤقت')}</span>
          </CoffeeButton>
        </div>

        <CoffeeProgressBar value={stage} max={STAGES.length} height={6} />

        <div className="coffee-stepper">
          {STAGES.map((label, index) => {
            const active = index === stage;
            const completed = index < stage;
            return (
              <div
                key={label}
                className={`coffee-step-item ${active ? 'is-active' : ''} ${completed ? 'is-done' : ''}`}
              >
                <div className="coffee-step-dot">
                  {completed ? <IconCheck size={14} /> : number(index + 1)}
                </div>
                <span className="coffee-step-label">{t(label)}</span>
              </div>
            );
          })}
        </div>
      </div>
    ) : null;

  return (
    <ScreenShell
      title={t('اصنع قهوتك')}
      direction={direction}
      onHome={handleRequestHome}
      toast={toast}
      isRouting={isRouting}
      routingProgress={routingProgress}
      scrollRef={scrollRef}
      headerExtra={hudHeader}
    >
      {stage === 0 && (
        <div key="stage-0" className="anim-reveal" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <span
              className="coffee-pill"
              style={{
                backgroundColor: COLORS.TINT,
                color: COLORS.RED,
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              {renderStage(0)}
            </span>
            <h2 style={{ margin: '0 0 2px', fontSize: 'clamp(25px, 6.6vw, 31px)', fontWeight: 700 }}>
              {t('اختر البن')}
            </h2>
            <p style={{ margin: 0, fontSize: '15px', color: COLORS.MUTED }}>
              {t('اسحب القهوة إلى صينية التحضير، أو اضغط على بطاقتها.')}
            </p>
          </div>

          <PreparationTray
            selectedProduct={selectedProduct}
            scatterKey={scatterKey}
            onDropProduct={chooseProduct}
          />

          <div className="coffee-product-grid">
            {IDS.map((id, idx) => (
              <div
                key={id}
                className="anim-pop"
                style={{ animationDelay: `${0.04 + idx * 0.05}s` }}
              >
                <ProductCard
                  productId={id}
                  compact
                  allowDrag
                  selected={selectedProduct === id}
                  onChoose={chooseProduct}
                />
              </div>
            ))}
          </div>

          {selectedItem && (
            <InfoPopupCard
              title={selectedItem.name}
              body={`${t(selectedItem.origin)}. ${t(selectedItem.notes)}. ${t('المكوّنات')}: ${t(selectedItem.ingredients)}.`}
            />
          )}

          <CoffeeButton
            primary
            disabled={!selectedProduct}
            onClick={advanceStage}
            style={{ minHeight: '54px' }}
          >
            {t('إلى التحميص')}
          </CoffeeButton>
        </div>
      )}

      {stage === 1 && selectedItem && (
        <div key="stage-1" className="anim-reveal" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <span
              className="coffee-pill"
              style={{
                backgroundColor: COLORS.TINT,
                color: COLORS.RED,
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              {renderStage(1, selectedItem.name)}
            </span>
            <h2 style={{ margin: '0 0 2px', fontSize: 'clamp(25px, 6.6vw, 31px)', fontWeight: 700 }}>
              {t('حمّص الحبوب')}
            </h2>
            <p style={{ margin: 0, fontSize: '15px', color: COLORS.MUTED }}>
              {t('اضبط الحرارة والوقت. راقب لون الحبوب حتى تصل للتحميص المطلوب.')}
            </p>
          </div>

          <div
            className={`coffee-panel ${burnFlash ? 'anim-shake' : ''}`}
            style={{
              position: 'relative',
              padding: '0 0 14px 0',
              overflow: 'hidden',
              borderColor: isBurnt ? COLORS.ALERT : undefined,
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <StationBackdrop station={0} />
            {burnFlash && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(255, 156, 166, 0.35)',
                  pointerEvents: 'none',
                  zIndex: 2,
                }}
              />
            )}
            <div style={{ position: 'relative', zIndex: 1, height: 'clamp(180px, 27dvh, 224px)' }}>
              <CoffeeArt kind="roast" heat={roastLevel} />
            </div>
            <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'center' }}>
              <span
                className="coffee-pill"
                style={{
                  backgroundColor: isBurnt ? 'rgba(166, 18, 38, 0.14)' : 'rgba(255, 255, 255, 0.94)',
                  color: isBurnt ? COLORS.ALERT : COLORS.RED,
                  fontSize: '16.5px',
                  padding: '6px 16px',
                  boxShadow: '0 4px 12px rgba(114, 17, 37, 0.08)',
                }}
              >
                {roastLabel}
              </span>
            </div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <RoastSpectrumGauge roastLevel={roastLevel} targetRoast={selectedItem.roast} />
            </div>
          </div>

          <CoffeeSlider
            title={t('الحرارة')}
            unit={language === 'ar' ? '°م' : '°C'}
            min={155}
            max={250}
            step={5}
            value={temperature}
            onChange={setTemperature}
          />
          <CoffeeSlider
            title={t('الوقت')}
            unit={t('دقائق')}
            min={2}
            max={16}
            step={1}
            value={roastTime}
            onChange={setRoastTime}
          />

          <InfoPopupCard
            title={t(isBurnt ? 'تحذير: التحميص الزائد يحرق الحبة ويفقدها نكهتها!' : 'أثر التحميص')}
            body={`${t('الفاتح يُبرز الحموضة، والغامق يعطي نكهة أجرأ.')}${t(' الخلطة المتوارثة تتوازن عند التحميص المتوسط.')}${t(' الدرجة الأنسب لهذا البن:')} ${t(selectedItem.phase)}.`}
            warn={isBurnt}
          />

          <CoffeeButton
            primary
            disabled={roastLevel < 0.19}
            onClick={advanceStage}
            style={{ minHeight: '54px' }}
          >
            {t('إلى الطحن')}
          </CoffeeButton>
        </div>
      )}

      {stage === 2 && selectedItem && (
        <div key="stage-2" className="anim-reveal" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <span
              className="coffee-pill"
              style={{
                backgroundColor: COLORS.TINT,
                color: COLORS.RED,
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              {renderStage(2, selectedItem.name)}
            </span>
            <h2 style={{ margin: '0 0 2px', fontSize: 'clamp(25px, 6.6vw, 31px)', fontWeight: 700 }}>
              {t('اطحن البن')}
            </h2>
            <p style={{ margin: 0, fontSize: '15px', color: COLORS.MUTED }}>
              {t('اختر درجة الطحن، ثم اضغط مطوّلاً زر الطحن حتى تكتمل الحلقة.')}
            </p>
          </div>

          <div
            className="coffee-panel"
            style={{
              position: 'relative',
              padding: '0 0 12px 0',
              overflow: 'hidden',
            }}
          >
            <StationBackdrop station={1} />
            <CelebrationBurst triggerKey={grindBurstKey} />
            <div style={{ position: 'relative', zIndex: 1, height: 'clamp(185px, 28dvh, 228px)' }}>
              <CoffeeArt
                kind="grind"
                grind={grindFineness}
                progress={ground}
                working={working}
              />
            </div>
            <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'center' }}>
              <span
                className={`coffee-pill ${ground >= 1 ? 'anim-pop' : ''}`}
                style={{
                  backgroundColor: ground >= 1 ? COLORS.RED : 'rgba(255, 255, 255, 0.94)',
                  color: ground >= 1 ? COLORS.SURFACE : COLORS.RED,
                  fontSize: '16.5px',
                  padding: '6px 18px',
                  boxShadow: '0 4px 12px rgba(114, 17, 37, 0.10)',
                }}
              >
                {ground >= 1 && <IconCheck size={15} color="#FFFFFF" />}
                <span>
                  {ground >= 1
                    ? t('اكتمل الطحن')
                    : `${t('الطحن')} ${number(Math.round(ground * 100))}${language === 'ar' ? '٪' : '%'}`}
                </span>
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '8px',
            }}
          >
            {GRINDS.map((label, idx) => {
              const active = grindFineness === idx;
              const dotSize = idx === 0 ? 4 : idx === 1 ? 6 : 8;
              return (
                <CoffeeButton
                  key={label}
                  aria-pressed={active}
                  onClick={() => chooseGrind(idx)}
                  style={{
                    minHeight: '54px',
                    fontSize: 'clamp(13px, 3.4vw, 15px)',
                    padding: '8px 6px',
                    flexDirection: 'column',
                    gap: '4px',
                    borderColor: active ? COLORS.RED : undefined,
                    background: active
                      ? 'linear-gradient(180deg, #FFFFFF 0%, #FDF0F3 100%)'
                      : undefined,
                    color: active ? COLORS.RED_DARK : COLORS.INK,
                    boxShadow: active ? `0 0 0 1px ${COLORS.RED}` : undefined,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '10px' }} aria-hidden="true">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        style={{
                          width: `${dotSize}px`,
                          height: `${dotSize}px`,
                          borderRadius: '50%',
                          backgroundColor: active ? COLORS.RED : COLORS.MUTED,
                          opacity: 0.75,
                        }}
                      />
                    ))}
                  </span>
                  <span>{t(label)}</span>
                </CoffeeButton>
              );
            })}
          </div>

          <CoffeeButton
            primary
            holding={working}
            disabled={ground >= 1}
            className="coffee-hold-btn"
            style={{ minHeight: '58px' }}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              startHold();
            }}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onKeyDown={(e) => {
              if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                e.preventDefault();
                startHold();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                endHold();
              }
            }}
          >
            {ground > 0 && ground < 1 && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  right: 0,
                  width: `${Math.round(ground * 100)}%`,
                  background: 'rgba(255, 255, 255, 0.18)',
                  pointerEvents: 'none',
                  transition: 'width 0.05s linear',
                }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>
              {t(ground >= 1 ? 'تم الطحن بنجاح' : 'اضغط مطوّلاً للطحن')}
            </span>
          </CoffeeButton>

          <InfoPopupCard
            title={t(grindFineness === selectedItem.grind ? 'طحن مناسب للبن' : 'جرّب درجة أنسب')}
            body={
              grindFineness === selectedItem.grind
                ? GRIND_TIPS[grindFineness]
                : `${t(GRIND_TIPS[grindFineness])} ${t('لهذا البن جرّب الطحن')} ${t(GRINDS[selectedItem.grind])}.`
            }
            warn={grindFineness !== selectedItem.grind}
          />

          <CoffeeButton
            primary
            disabled={ground < 1}
            onClick={advanceStage}
            style={{ minHeight: '54px' }}
          >
            {t('إلى التحضير')}
          </CoffeeButton>
        </div>
      )}

      {stage === 3 && selectedItem && (
        <div key="stage-3" className="anim-reveal" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <span
              className="coffee-pill"
              style={{
                backgroundColor: COLORS.TINT,
                color: COLORS.RED,
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              {renderStage(3, selectedItem.name)}
            </span>
            <h2 style={{ margin: '0 0 2px', fontSize: 'clamp(25px, 6.6vw, 31px)', fontWeight: 700 }}>
              {t('حضّر فنجانك')}
            </h2>
            <p style={{ margin: 0, fontSize: '15px', color: COLORS.MUTED }}>
              {t('اختر الأداة. استمر بالصب ثم اترك الزر داخل المنطقة الحمراء.')}
            </p>
          </div>

          <div
            className="coffee-panel"
            style={{
              position: 'relative',
              padding: '0 0 8px 0',
              overflow: 'hidden',
            }}
          >
            <StationBackdrop station={2} />
            <CelebrationBurst triggerKey={brewBurstKey} />
            <div style={{ position: 'relative', zIndex: 1, height: 'clamp(180px, 27dvh, 224px)' }}>
              <CoffeeArt
                kind="brew"
                tool={brewTool}
                working={working}
                milk={isMilkPouring}
                milkProgress={milkProgress}
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1.45fr',
              gap: '8px',
            }}
          >
            {TOOLS.map((label, idx) => {
              const active = brewTool === idx;
              return (
                <CoffeeButton
                  key={label}
                  aria-pressed={active}
                  onClick={() => chooseTool(idx)}
                  style={{
                    minHeight: '48px',
                    fontSize: 'clamp(12.5px, 3.2vw, 15px)',
                    padding: '8px 6px',
                    borderColor: active ? COLORS.RED : undefined,
                    background: active
                      ? 'linear-gradient(180deg, #FFFFFF 0%, #FDF0F3 100%)'
                      : undefined,
                    color: active ? COLORS.RED_DARK : COLORS.INK,
                    boxShadow: active ? `0 0 0 1px ${COLORS.RED}` : undefined,
                  }}
                >
                  {t(label)}
                </CoffeeButton>
              );
            })}
          </div>

          <div
            className="coffee-panel"
            style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}
          >
            <BrewMeter seconds={brewSeconds} target={targetBrew} active={working} />
            <div
              style={{
                textAlign: 'center',
                fontSize: '16px',
                fontWeight: 700,
                color: pourDone && pourClose ? COLORS.RED : COLORS.INK,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              {pourDone && pourClose && <IconSparkles size={16} color={COLORS.RED} />}
              <span>
                {brewNoticeShort
                  ? t('استمر بالضغط لبدء الصبّ')
                  : pourDone
                    ? `${number(brewSeconds.toFixed(1))} ${t('ث')}  ·  ${
                        t(pourClose ? 'توقيت مثالي' : 'يمكنك إعادة الصبّ')
                      }`
                    : `${number(brewSeconds.toFixed(1))} ${t('ث')}  ·  ${t('اترك الزر عند المنطقة الحمراء')}`}
              </span>
            </div>
          </div>

          <CoffeeButton
            primary
            holding={working}
            disabled={isMilkPouring}
            className="coffee-hold-btn"
            style={{ minHeight: '58px' }}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              startHold();
            }}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onKeyDown={(e) => {
              if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                e.preventDefault();
                startHold();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                endHold();
              }
            }}
          >
            {t(pourDone ? 'اضغط مطوّلاً لإعادة الصبّ' : 'اضغط مطوّلاً للصبّ')}
          </CoffeeButton>

          {pourDone && brewTool === 2 && (
            <CoffeeButton
              disabled={isMilkPouring || milkAdded}
              onClick={startMilkPour}
              className="anim-pop"
              style={{ minHeight: '50px' }}
            >
              {isMilkPouring && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    right: 0,
                    width: `${Math.round(milkProgress * 100)}%`,
                    background: 'rgba(181, 31, 59, 0.14)',
                    pointerEvents: 'none',
                  }}
                />
              )}
              <span style={{ position: 'relative', zIndex: 1 }}>
                {milkAdded
                  ? t('تمت إضافة الحليب')
                  : isMilkPouring
                    ? t('جارٍ سكب الحليب...')
                    : t('أضف الحليب')}
              </span>
            </CoffeeButton>
          )}

          <InfoPopupCard
            title={t('نسبة التحضير والتقديم')}
            body={
              brewTool === selectedItem.tool
                ? `${t(RATIOS[brewTool])}. ${t('قدّمها')} ${t(PAIRINGS[brewTool])}`
                : `${t(RATIOS[brewTool])}. ${t('قدّمها')} ${t(PAIRINGS[brewTool])}. ${t('الأداة الأنسب للبن المختار:')} ${t(TOOLS[selectedItem.tool])}.`
            }
          />

          <CoffeeButton
            primary
            disabled={!pourDone || isMilkPouring}
            onClick={advanceStage}
            style={{ minHeight: '54px' }}
          >
            {t('اعرض النتيجة')}
          </CoffeeButton>
        </div>
      )}

      {stage >= STAGES.length && selectedProduct && (
        <ResultScreen
          journey
          selectedProduct={selectedProduct}
          roastLevel={roastLevel}
          grindFineness={grindFineness}
          brewTool={brewTool}
          brewSeconds={brewSeconds}
          milkAdded={milkAdded}
          onReplay={onReplay}
          onNotice={onNotice}
        />
      )}

      {overlay === 'pause' && (
        <ModalSheet title={t('اللعبة متوقفة مؤقتاً')} onClose={closeOverlay}>
          <CoffeeButton primary onClick={closeOverlay} style={{ minHeight: '52px' }}>
            {t('متابعة اللعب')}
          </CoffeeButton>
          <CoffeeButton onClick={() => setOverlay('settings')}>{t('الإعدادات')}</CoffeeButton>
          <CoffeeButton onClick={() => setOverlay('confirm-restart')}>{t('إعادة الجولة')}</CoffeeButton>
          <CoffeeButton onClick={handleRequestHome}>{t('العودة إلى الرئيسية')}</CoffeeButton>
        </ModalSheet>
      )}

      {overlay === 'settings' && <SettingsSheet onDone={() => setOverlay('pause')} />}

      {overlay === 'confirm-restart' && (
        <ModalSheet
          title={t('إعادة الجولة؟')}
          copy={t('ستعود إلى مرحلة اختيار البن.')}
          onClose={() => setOverlay('pause')}
        >
          <CoffeeButton primary onClick={onReplay} style={{ minHeight: '52px' }}>
            {t('ابدأ من جديد')}
          </CoffeeButton>
          <CoffeeButton onClick={() => setOverlay('pause')}>{t('إلغاء')}</CoffeeButton>
        </ModalSheet>
      )}

      {overlay === 'confirm-home' && (
        <ModalSheet
          title={t('العودة إلى الرئيسية؟')}
          copy={t('ستنتهي الجولة الحالية.')}
          onClose={closeOverlay}
        >
          <CoffeeButton primary onClick={onGoHome} style={{ minHeight: '52px' }}>
            {t('العودة إلى الرئيسية')}
          </CoffeeButton>
          <CoffeeButton onClick={closeOverlay}>{t('إلغاء')}</CoffeeButton>
        </ModalSheet>
      )}

      {overlay && typeof overlay === 'object' && overlay.kind === 'checkpoint' && (
        <ModalSheet
          title={t('أحسنت!')}
          copy={`${t('اكتملت مرحلة')} ${t(STAGES[overlay.completedIndex])}`}
        >
          <div style={{ display: 'flex', justifyContent: 'center', margin: '2px 0 4px' }}>
            <div
              className="anim-pop"
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: COLORS.TINT,
                border: `2px solid ${COLORS.RED}`,
                color: COLORS.RED,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconCheck size={24} color={COLORS.RED} />
            </div>
          </div>
          <CoffeeProgressBar value={checkpointProgress} max={STAGES.length} height={10} />
        </ModalSheet>
      )}
    </ScreenShell>
  );
}
