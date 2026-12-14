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
  toast,
  isRouting,
  routingProgress,
}: {
  onStartJourney: () => void;
  onStartQuiz: () => void;
  toast: string | null;
  isRouting: boolean;
  routingProgress: number;
}) {
  const [sheet, setSheet] = useState<MenuSheet>(null);

  return (
    <ScreenShell toast={toast} isRouting={isRouting} routingProgress={routingProgress}>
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
            أهلاً بك في عالم بن ازحيمان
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
            رحلة من حبّة إلى فنجان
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
            <span>٤ مراحل تفاعلية</span>
            <span>·</span>
            <span>٤ خلطات أصلية</span>
            <span>·</span>
            <span>١٠٠ نقطة</span>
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
          <span style={{ fontSize: 'clamp(21px, 5.2vw, 24px)', lineHeight: 1.15 }}>ابدأ اللعب</span>
          <span style={{ fontSize: '13px', fontWeight: 400, color: 'rgba(255, 255, 255, 0.9)' }}>
            حضّر فنجانك من التحميص حتى الصبّ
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
            اكتشف قهوتك
          </span>
          <span style={{ fontSize: '13px', fontWeight: 400, color: COLORS.MUTED }}>
            ٥ أسئلة سريعة لاختيار خلطتك المناسبة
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
          <span>طريقة اللعب</span>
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
          <span>الإعدادات</span>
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
          <span>حول بن ازحيمان</span>
        </CoffeeButton>
      </div>

      {sheet === 'instructions' && (
        <ModalSheet
          title="طريقة اللعب"
          copy="حضّر فنجانك عبر أربع مراحل."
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
                    {stepTitle}
                  </div>
                  <div style={{ fontSize: '14.5px', color: COLORS.INK, lineHeight: 1.45 }}>
                    {stepBody}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <CoffeeButton primary onClick={() => setSheet(null)}>
            تم
          </CoffeeButton>
        </ModalSheet>
      )}

      {sheet === 'settings' && <SettingsSheet onDone={() => setSheet(null)} />}

      {sheet === 'about' && (
        <ModalSheet
          title="حول بن ازحيمان"
          copy="تقدّم لك هذه اللعبة رحلة تفاعلية للتعرّف على القهوة، من اختيار الحبوب إلى أول رشفة. وفي «اكتشف قهوتك» يمكنك معرفة أي خلطة تناسب ذوقك وطريقتك في التحضير."
          branded
          onClose={() => setSheet(null)}
        >
          <CoffeeButton primary onClick={() => setSheet(null)}>
            العودة
          </CoffeeButton>
        </ModalSheet>
      )}
    </ScreenShell>
  );
}
