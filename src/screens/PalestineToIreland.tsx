import { useState } from 'react';
import { CoffeeButton, CoffeeProgressBar } from '../components/CoffeePrimitives';
import { ScreenShell } from '../components/ScreenShell';
import { COLORS, toArabicNumbers } from '../state/gameLogic';

const STOPS = [
  {
    place: 'فلسطين · نقطة الانطلاق', title: 'حكاية البنّ تبدأ من هنا',
    question: 'أي نكهة تُضاف تقليدياً إلى القهوة العربية في بلاد الشام؟',
    answers: ['الهيل', 'الفانيلا', 'النعناع'], correct: 0,
    fact: 'الهيل رفيق القهوة العربية؛ يضيف عطراً دافئاً ويرتبط بكرم الضيافة.' , icon: '🇵🇸',
  },
  {
    place: 'نابلس · استراحة القوافل', title: 'رائحة الهيل تسبقنا',
    question: 'ما اسم الحلوى النابلسية الشهيرة التي تُقدّم كثيراً مع القهوة؟',
    answers: ['الكنافة النابلسية', 'المعمول', 'القطايف'], correct: 0,
    fact: 'تشتهر نابلس بالكنافة النابلسية، وتُعرف بجبنتها البيضاء وقطرها العطِر.', icon: '🏘️',
  },
  {
    place: 'حيفا · نحو الساحل', title: 'الميناء يفتح الطريق',
    question: 'ما البحر الذي تعبره القافلة غرباً في طريقها إلى أيرلندا؟',
    answers: ['البحر المتوسط', 'بحر العرب', 'بحر قزوين'], correct: 0,
    fact: 'من ساحل فلسطين تبدأ الرحلة عبر المتوسط، ثم تواصل شمالاً نحو المحيط الأطلسي.', icon: '⛵',
  },
  {
    place: 'عرض المتوسط · تحدّي القهوة', title: 'حافظ على نكهة البن',
    question: 'ما أفضل طريقة لحفظ حبوب القهوة لتبقى نكهتها؟',
    answers: ['في وعاء محكم بعيداً عن الضوء والرطوبة', 'مكشوفة قرب النافذة', 'في وعاء مفتوح بجانب الفرن'], correct: 0,
    fact: 'الهواء والضوء والرطوبة تسرّع فقدان الرائحة؛ الوعاء المحكم يحمي البن.', icon: '🌊',
  },
  {
    place: 'أيرلندا · وصلنا!', title: 'حكاية وصلت إلى الضفة',
    question: 'أي وصف يعبّر عن القهوة العربية التي حملتها معك؟',
    answers: ['ضيافة تجمع الناس وحكاية تُروى', 'مشروب بلا ذاكرة', 'رحلة تنتهي عند الميناء'], correct: 0,
    fact: 'وصلت القهوة! شاركت نكهة البن وحكاية الضيافة الفلسطينية على الطريق.', icon: '🇮🇪',
  },
];

const ADVENTURE_SUPPORTING_TEXT = '#4D392C';

function RouteIllustration({ active }: { active: number }) {
  const points = [44, 96, 148, 203, 258];
  return (
    <div style={{ position: 'relative', overflow: 'hidden', height: 190, borderRadius: 25, background: 'radial-gradient(ellipse at 52% 48%,#39716b 0%,#214c49 48%,#163633 100%)', boxShadow: '0 16px 34px rgba(26,47,37,.2)', border: '1px solid rgba(255,255,255,.5)' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: .2, backgroundImage: 'radial-gradient(#e6d6b6 .8px,transparent .8px)', backgroundSize: '18px 18px' }} />
      <svg viewBox="0 0 300 172" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
        <path d="M0 0h79c-3 13 12 20 6 33s-14 19-7 32 9 18 1 30-11 21-3 35 4 21 10 42H0z" fill="#dfcba7" />
        <path d="M0 0h72c-1 9 5 14 11 18-8 7-10 14-6 22-11 7-13 15-5 25-9 8-11 15-4 25-7 8-9 17-3 26-5 8-3 17 1 24H0z" fill="#77906b" opacity=".65" />
        <path d="M300 0h-40c2 20-9 27-2 43s13 18 5 32-11 17-5 32 12 22 5 36-5 20-8 29h45z" fill="#dfcba7" />
        <path d="M300 0h-36c3 10-1 18-7 25 8 8 8 16 3 23 9 8 9 16 3 24 8 10 8 18 3 27 8 8 8 17 3 27 5 9 3 18-1 27h29z" fill="#77906b" opacity=".62" />
        <path d="M48 115 C83 79 107 122 142 87 S201 64 249 47" fill="none" stroke="#f4d89f" strokeWidth="2.5" strokeDasharray="4 5" />
        <path d="M48 115 C83 79 107 122 142 87 S201 64 249 47" fill="none" stroke="#fff3d8" strokeWidth=".8" opacity=".7" />
        {points.map((x, i) => <g key={x}><circle cx={x} cy={[115,96,105,70,47][i]} r={i === active ? 8 : 4.5} fill={i <= active ? '#f7d99f' : '#d2ded0'} stroke="#1c403b" strokeWidth="2" />{i === active && <circle cx={x} cy={[115,96,105,70,47][i]} r="14" fill="none" stroke="#ffe7b8" opacity=".65" />}</g>)}
      </svg>
      <div style={{ position: 'absolute', bottom: 12, right: 14, color: '#fdf3df', fontWeight: 700, fontSize: 12, textShadow: '0 1px 5px #183d38' }}>فلسطين</div>
      <div style={{ position: 'absolute', top: 12, left: 14, color: '#fdf3df', fontWeight: 700, fontSize: 12, textShadow: '0 1px 5px #183d38' }}>أيرلندا</div>
      <div className="anim-float" style={{ position: 'absolute', left: `${Math.min(82, 13 + active * 17)}%`, top: `${48 + (active % 2) * 11}%`, fontSize: 23, filter: 'drop-shadow(0 5px 4px rgba(12,32,29,.45))' }}>⛵</div>
      <div style={{ position: 'absolute', top: 12, right: 12, display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 9px', borderRadius: 99, color: '#fdf3df', fontSize: 11, fontWeight: 700, background: 'rgba(11,37,33,.38)', border: '1px solid rgba(255,255,255,.15)' }}>مسار القهوة <span style={{ color: '#f3d59d' }}>✦</span></div>
    </div>
  );
}

export function PalestineToIreland({ onGoHome, onReplay, toast, isRouting, routingProgress }: {
  onGoHome: () => void; onReplay: () => void; toast: string | null; isRouting: boolean; routingProgress: number;
}) {
  const [stage, setStage] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const stop = STOPS[stage];
  const finished = stage === STOPS.length;

  const advance = () => {
    if (choice === null) return;
    if (choice === stop.correct) setScore((value) => value + 1);
    setStage((value) => value + 1);
    setChoice(null);
  };

  return (
    <ScreenShell title="مغامرة القهوة" onHome={onGoHome} toast={toast} isRouting={isRouting} routingProgress={routingProgress}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <RouteIllustration active={Math.min(stage, STOPS.length - 1)} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '0 3px' }}>
          <span style={{ fontSize: 13, color: ADVENTURE_SUPPORTING_TEXT, fontWeight: 700 }}>مهمتك: أوصل القهوة إلى أيرلندا</span>
          <span style={{ flexShrink: 0, fontSize: 12, color: COLORS.DEEP, background: '#efe4d4', borderRadius: 99, padding: '5px 10px', fontWeight: 700 }}>★ {toArabicNumbers(score)} نقاط</span>
        </div>
      </div>
      {!finished ? <>
        <div className="coffee-panel" style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="coffee-pill" style={{ background: '#efe4d4', color: COLORS.DEEP }}>{stop.icon}　{stop.place}</span>
            <span style={{ color: ADVENTURE_SUPPORTING_TEXT, fontWeight: 700, fontSize: 13 }}>{toArabicNumbers(stage + 1)} / {toArabicNumbers(STOPS.length)}</span>
          </div>
          <CoffeeProgressBar value={stage + (choice !== null ? 1 : 0)} max={STOPS.length} height={7} />
          <div>
            <h2 style={{ margin: '2px 0 5px', color: COLORS.DEEP, fontSize: 24 }}>{stop.title}</h2>
            <div style={{ fontSize: 13, fontWeight: 500, color: ADVENTURE_SUPPORTING_TEXT, marginBottom: 7 }}>اقرأ السؤال، اختر إجابة، واكتشف حكاية المحطة</div>
            <p style={{ margin: 0, color: COLORS.INK, fontSize: 17, lineHeight: 1.55 }}>{stop.question}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {stop.answers.map((answer, index) => {
              const selected = choice === index;
              const revealed = choice !== null;
              const correct = index === stop.correct;
              return <CoffeeButton key={answer} aria-pressed={selected} onClick={() => !revealed && setChoice(index)} style={{ justifyContent: 'space-between', textAlign: 'right', minHeight: 50, padding: '10px 13px', borderColor: revealed && correct ? '#6d8c64' : selected ? COLORS.RED : undefined, background: revealed && correct ? '#edf2e8' : selected ? '#f1e5d8' : undefined }}>
                <span>{answer}</span><span aria-hidden="true" style={{ color: revealed && correct ? '#54744a' : ADVENTURE_SUPPORTING_TEXT }}>{revealed && correct ? '✓' : selected ? '●' : '○'}</span>
              </CoffeeButton>;
            })}
          </div>
          {choice !== null && <div className="coffee-panel coffee-panel-tint anim-reveal" role="status" style={{ padding: '11px 13px', color: COLORS.DEEP, lineHeight: 1.5 }}>
            <strong>{choice === stop.correct ? 'إجابة موفّقة!' : 'واصل الرحلة!'}</strong> {stop.fact}
          </div>}
          <CoffeeButton primary disabled={choice === null} onClick={advance} style={{ minHeight: 54 }}>
            {stage === STOPS.length - 1 ? 'أوصل القهوة إلى أيرلندا' : 'تابع الرحلة'} <span aria-hidden="true">←</span>
          </CoffeeButton>
        </div>
        <div style={{ textAlign: 'center', color: ADVENTURE_SUPPORTING_TEXT, fontSize: 13, fontWeight: 500 }}>كل محطة حكاية، وكل إجابة تقرّب القهوة من وجهتها</div>
      </> : <section className="coffee-feature anim-pop" style={{ textAlign: 'center', padding: 22 }}>
        <div style={{ fontSize: 52, marginBottom: 6 }}>☕ ✨</div>
        <span className="coffee-pill" style={{ background: 'rgba(255,255,255,.14)', color: '#f9e9d7' }}>من فلسطين إلى أيرلندا</span>
        <h2 style={{ color: '#fff8ef', fontSize: 29, margin: '12px 0 5px' }}>وصلت الحكاية!</h2>
        <p style={{ color: '#f9e9d7', fontSize: 17, lineHeight: 1.55, margin: '0 0 12px' }}>أوصلت القهوة، وحملت معك نكهة الضيافة والثقافة الفلسطينية.</p>
          <div style={{ color: '#fff8ef', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>إجابات صحيحة: {toArabicNumbers(score)} من {toArabicNumbers(STOPS.length)}</div>
        <CoffeeButton onClick={onReplay} style={{ width: '100%', marginBottom: 9 }}>أعد المغامرة</CoffeeButton>
        <CoffeeButton primary onClick={onGoHome} style={{ width: '100%' }}>العودة إلى الرئيسية</CoffeeButton>
      </section>}
    </ScreenShell>
  );
}
