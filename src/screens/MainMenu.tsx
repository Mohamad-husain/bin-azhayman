import { useState } from 'react';
import { CoffeeArt } from '../components/CoffeeArt';
import {
  CoffeeButton,
  IzheimanLogo,
  ModalSheet,
  SettingsSheet,
} from '../components/CoffeePrimitives';
import { HeroPorcelainCanvas } from '../components/HeroPorcelainCanvas';
import { IconBook, IconInfo, IconPlay, IconSliders, IconSparkles } from '../components/Icons';
import { ScreenShell } from '../components/ScreenShell';
import { COLORS, toArabicNumbers } from '../state/gameLogic';
import { useLanguage } from '../state/LanguageContext';

type MenuSheet = 'instructions' | 'settings' | 'about' | null;

const INSTRUCTIONS = [
  ['اختيار البن', 'اسحب البطاقة إلى صينية التحضير أو اضغط عليها.'],
  ['التحميص', 'اضبط الحرارة والوقت حتى تصل إلى درجة التحميص المناسبة.'],
  ['الطحن', 'اختر درجة الطحن، واضغط مطوّلاً حتى تكتمل الحلقة.'],
  ['التحضير', 'اختر الأداة، ثم اترك زر الصبّ عند المنطقة الحمراء.'],
] as const;

export function MainMenu({
  onStartJourney,
  onStartQuiz,
  onStartAdventure,
  toast,
  isRouting,
  routingProgress,
}: {
  onStartJourney: () => void;
  onStartQuiz: () => void;
  onStartAdventure: () => void;
  toast: string | null;
  isRouting: boolean;
  routingProgress: number;
}) {
  const [sheet, setSheet] = useState<MenuSheet>(null);
  const { language, direction, t } = useLanguage();
  const number = (value: number) => language === 'ar' ? toArabicNumbers(value) : String(value);

  return (
    <ScreenShell toast={toast} direction={direction} isRouting={isRouting} routingProgress={routingProgress}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          marginBottom: '2px',
        }}
      >
        <IzheimanLogo width={128} animate elevated />
      </div>

      <section
        className="coffee-feature anim-pop"
        style={{
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          animationDelay: '0.04s',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 'clamp(182px, 28dvh, 250px)',
            borderRadius: '18px',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.16)',
          }}
        >
          <HeroPorcelainCanvas />
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <CoffeeArt kind="drift" onDark />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
            textAlign: 'center',
            padding: '2px 6px 6px',
          }}
        >
          <span
            className="coffee-pill"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.20)',
              color: COLORS.ON_RED,
              fontSize: 'clamp(12.5px, 3.3vw, 14px)',
            }}
          >
            {t('أهلاً بك في عالم بن ازحيمان')}
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(28px, 7.6vw, 36px)',
              fontWeight: 700,
              color: COLORS.SURFACE,
              lineHeight: 1.18,
              letterSpacing: '-0.01em',
            }}
          >
            {t('رحلة من حبّة إلى فنجان')}
          </h1>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '2px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: 'rgba(255, 230, 234, 0.9)',
            }}
          >
            <span>{number(4)} {t('مراحل تفاعلية')}</span>
            <span>·</span>
            <span>{number(4)} {t('خلطات أصلية')}</span>
            <span>·</span>
            <span>{number(100)} {t('نقطة')}</span>
          </div>
        </div>
      </section>

      <CoffeeButton
        primary
        onClick={onStartJourney}
        className="anim-reveal"
        style={{
          minHeight: '66px',
          padding: '12px 18px',
          justifyContent: 'space-between',
          animationDelay: '0.1s',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1px' }}>
          <span style={{ fontSize: 'clamp(21px, 5.2vw, 24px)', lineHeight: 1.15 }}>{t('ابدأ اللعب')}</span>
          <span style={{ fontSize: '13px', fontWeight: 400, color: 'rgba(255, 255, 255, 0.9)' }}>
            {t('حضّر فنجانك من التحميص حتى الصبّ')}
          </span>
        </div>
        <div
          className="anim-float"
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '13px',
            backgroundColor: 'rgba(255, 255, 255, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <IconPlay size={20} color="#FFFFFF" />
        </div>
      </CoffeeButton>

      <CoffeeButton
        onClick={onStartQuiz}
        className="anim-reveal"
        style={{
          minHeight: '60px',
          padding: '11px 18px',
          justifyContent: 'space-between',
          animationDelay: '0.16s',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1px' }}>
          <span style={{ fontSize: 'clamp(18.5px, 4.6vw, 21px)', color: COLORS.INK, lineHeight: 1.15 }}>
            {t('اكتشف قهوتك')}
          </span>
          <span style={{ fontSize: '13px', fontWeight: 400, color: COLORS.MUTED }}>
            {t('٥ أسئلة سريعة لاختيار خلطتك المناسبة')}
          </span>
        </div>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '13px',
            backgroundColor: COLORS.TINT,
            color: COLORS.RED,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <IconSparkles size={19} color={COLORS.RED} />
        </div>
      </CoffeeButton>

      <CoffeeButton
        onClick={onStartAdventure}
        className="anim-reveal"
        style={{
          minHeight: '76px',
          padding: '12px 16px',
          justifyContent: 'space-between',
          background: 'linear-gradient(120deg, #f4ead8 0%, #e6d1b2 100%)',
          borderColor: 'rgba(91, 56, 35, .22)',
          animationDelay: '0.19s',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '3px' }}>
          <span style={{ fontSize: 'clamp(18.5px, 4.6vw, 21px)', color: COLORS.DEEP, lineHeight: 1.15 }}>
            {t('مغامرة القهوة إلى أيرلندا')}
          </span>
          <span style={{ fontSize: '13px', fontWeight: 500, color: '#4D392C' }}>
            {t('احمل حكاية فلسطين عبر البحر واجتز التحديات')}
          </span>
        </div>
        <span aria-hidden="true" style={{ width: 46, height: 46, display: 'grid', placeItems: 'center', flexShrink: 0, borderRadius: 16, background: 'linear-gradient(145deg, #315b50, #1e4039)', boxShadow: '0 5px 12px rgba(31,65,56,.22)', border: '1px solid rgba(255,255,255,.45)' }}>
          <svg width="29" height="29" viewBox="0 0 32 32" fill="none">
            <path d="M5 19h21l-3.1 5.4a2 2 0 0 1-1.7 1H10a2 2 0 0 1-1.7-1L5 19Z" fill="#E9C991" />
            <path d="M13 7.5c-2 2 .9 2.7-1 4.7M19 6.5c-2 2 .9 2.7-1 4.7" stroke="#F7E8C8" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M3.5 28c2.2-1.5 4.2-1.5 6.4 0 2.2-1.5 4.2-1.5 6.4 0 2.2-1.5 4.2-1.5 6.4 0 2.2-1.5 4.2-1.5 6.4 0" stroke="#DCE8D8" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M5 17.5h22" stroke="#F7E8C8" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      </CoffeeButton>

      <div
        className="anim-reveal"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '8px',
          animationDelay: '0.22s',
        }}
      >
        <CoffeeButton
          onClick={() => setSheet('instructions')}
          style={{
            minHeight: '52px',
            fontSize: 'clamp(12px, 3.1vw, 14px)',
            padding: '8px 6px',
            borderRadius: '14px',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          <IconBook size={17} color={COLORS.RED} />
          <span>{t('طريقة اللعب')}</span>
        </CoffeeButton>
        <CoffeeButton
          onClick={() => setSheet('settings')}
          style={{
            minHeight: '52px',
            fontSize: 'clamp(12px, 3.1vw, 14px)',
            padding: '8px 6px',
            borderRadius: '14px',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          <IconSliders size={17} color={COLORS.RED} />
          <span>{t('الإعدادات')}</span>
        </CoffeeButton>
        <CoffeeButton
          onClick={() => setSheet('about')}
          style={{
            minHeight: '52px',
            fontSize: 'clamp(12px, 3.1vw, 14px)',
            padding: '8px 6px',
            borderRadius: '14px',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          <IconInfo size={17} color={COLORS.RED} />
          <span>{t('حول بن ازحيمان')}</span>
        </CoffeeButton>
      </div>

      {sheet === 'instructions' && (
        <ModalSheet
          title={t('طريقة اللعب')}
          copy={t('حضّر فنجانك عبر أربع مراحل.')}
          onClose={() => setSheet(null)}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {INSTRUCTIONS.map(([stepTitle, stepBody], idx) => (
              <div
                key={stepTitle}
                className="coffee-panel anim-reveal"
                style={{
                  padding: '11px 13px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  animationDelay: `${idx * 0.05}s`,
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '9px',
                    backgroundColor: COLORS.TINT,
                    color: COLORS.RED,
                    fontWeight: 700,
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {toArabicNumbers(idx + 1)}
                </div>
                <div>
                  <div style={{ fontSize: '16.5px', fontWeight: 700, color: COLORS.RED }}>
                    {t(stepTitle)}
                  </div>
                  <div style={{ fontSize: '14.5px', color: COLORS.INK, lineHeight: 1.45 }}>
                    {t(stepBody)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <CoffeeButton primary onClick={() => setSheet(null)}>
            {t('تم')}
          </CoffeeButton>
        </ModalSheet>
      )}

      {sheet === 'settings' && <SettingsSheet onDone={() => setSheet(null)} />}

      {sheet === 'about' && (
        <ModalSheet
          title={t('حول بن ازحيمان')}
          copy={t('تقدّم لك هذه اللعبة رحلة تفاعلية للتعرّف على القهوة، من اختيار الحبوب إلى أول رشفة. وفي «اكتشف قهوتك» يمكنك معرفة أي خلطة تناسب ذوقك وطريقتك في التحضير.')}
          branded
          onClose={() => setSheet(null)}
        >
          <CoffeeButton primary onClick={() => setSheet(null)}>
            {t('العودة')}
          </CoffeeButton>
        </ModalSheet>
      )}
    </ScreenShell>
  );
}
