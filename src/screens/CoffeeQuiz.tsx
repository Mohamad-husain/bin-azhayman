import { useRef, useState } from 'react';
import { soundscape } from '../audio/coffeeAudio';
import { CoffeeArt } from '../components/CoffeeArt';
import {
  CoffeeButton,
  CoffeeProgressBar,
  ModalSheet,
} from '../components/CoffeePrimitives';
import { IconArrowRight, IconCheck, IconSparkles } from '../components/Icons';
import { ScreenShell } from '../components/ScreenShell';
import { QUESTIONS, TOOLS, quizMatch } from '../data/coffeeCatalog';
import { COLORS, toArabicNumbers } from '../state/gameLogic';
import { ResultScreen } from './ResultScreen';
import { useLanguage } from '../state/LanguageContext';

export function CoffeeQuiz({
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
  const { language, direction: appDirection, t } = useLanguage();
  const number = (value: number) => language === 'ar' ? toArabicNumbers(value) : String(value);
  const answerLetters = language === 'ar' ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [confirmHome, setConfirmHome] = useState(false);

  const hasUnfinishedSession = !finished && answers.length > 0;

  const handleRequestHome = () => {
    if (hasUnfinishedSession) {
      setConfirmHome(true);
    } else {
      onGoHome();
    }
  };

  const beginQuiz = () => {
    if (busy) return;
    setStarted(true);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  const handleAnswer = (choice: number) => {
    if (busy) return;
    setBusy(true);
    setSelectedChoice(choice);
    soundscape.cue('answer');

    const nextAnswers = [...answers];
    if (index === nextAnswers.length) {
      nextAnswers.push(choice);
    } else {
      nextAnswers[index] = choice;
    }
    setAnswers(nextAnswers);

    window.setTimeout(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      const nextIndex = index + 1;
      setSelectedChoice(null);
      setDirection(1);
      if (nextIndex < QUESTIONS.length) {
        setIndex(nextIndex);
      } else {
        setFinished(true);
        soundscape.cue('chime');
      }
      setBusy(false);
    }, 280);
  };

  const handleBack = () => {
    if (busy || index === 0) return;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setDirection(-1);
    setIndex((prev) => prev - 1);
  };

  const quizHeader = started ? (
    <div
      className="coffee-panel anim-reveal"
      style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '7px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '15.5px', fontWeight: 700, color: COLORS.RED_DARK }}>
          {finished
            ? t('نتيجتك')
            : `${t('السؤال')} ${number(index + 1)} ${t('من')} ${number(QUESTIONS.length)}`}
        </span>
        {!finished && (
          <span
            className="coffee-pill"
            style={{
              backgroundColor: COLORS.TINT,
              color: COLORS.RED,
              fontSize: '12.5px',
              padding: '3px 10px',
            }}
          >
            {number(Math.round(((index + 1) / QUESTIONS.length) * 100))}%
          </span>
        )}
      </div>
      <CoffeeProgressBar
        value={finished ? QUESTIONS.length : index + 1}
        max={QUESTIONS.length}
        height={7}
      />
    </div>
  ) : null;

  const currentQuestion = QUESTIONS[index];

  return (
    <ScreenShell
      title={t('اكتشف قهوتك')}
      direction={appDirection}
      onHome={handleRequestHome}
      toast={toast}
      isRouting={isRouting}
      routingProgress={routingProgress}
      scrollRef={scrollRef}
      headerExtra={quizHeader}
    >
      {!started && (
        <section
          className="coffee-feature anim-pop"
          style={{
            padding: '20px 18px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            textAlign: 'center',
          }}
        >
          <div style={{ width: '100%', height: 'clamp(195px, 31dvh, 255px)' }}>
            <CoffeeArt kind="hero" onDark />
          </div>
          <span
            className="coffee-pill"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: COLORS.ON_RED,
            }}
          >
            <IconSparkles size={14} color={COLORS.ON_RED} />
            <span>{t('اختبار الذوق الشخصي')}</span>
          </span>
          <h2
            style={{
              margin: 0,
              fontSize: 'clamp(25px, 6.6vw, 32px)',
              fontWeight: 700,
              color: COLORS.SURFACE,
              lineHeight: 1.25,
            }}
          >
            {t('ما القهوة التي تشبه ذوقك؟')}
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 'clamp(15.5px, 4vw, 17.5px)',
              color: COLORS.ON_RED,
              lineHeight: 1.5,
            }}
          >
            {t('أجب عن خمسة أسئلة عن النكهة والقوّة وطريقتك في التحضير.')}
          </p>
          <CoffeeButton
            primary
            onClick={beginQuiz}
            style={{
              width: '100%',
              minHeight: '56px',
              fontSize: '20px',
              background: '#FFFFFF',
              color: COLORS.RED_DARK,
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.18)',
            }}
          >
            {t('ابدأ الاختبار')}
          </CoffeeButton>
        </section>
      )}

      {started && !finished && currentQuestion && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            key={index}
            className="anim-reveal"
            style={
              {
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                '--reveal-slide': `${direction * 24}px`,
              } as React.CSSProperties
            }
          >
            <section
              className="coffee-feature"
              style={{
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                textAlign: 'center',
              }}
            >
              <div style={{ width: '100%', height: 'clamp(150px, 24dvh, 190px)' }}>
                <CoffeeArt
                  kind={index === 0 ? 'hero' : 'cup'}
                  tool={index % TOOLS.length}
                  onDark
                />
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 'clamp(22px, 5.8vw, 28px)',
                  fontWeight: 700,
                  color: COLORS.SURFACE,
                  lineHeight: 1.25,
                }}
              >
                {t(currentQuestion.title)}
              </h2>
            </section>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {currentQuestion.answers.map((answerLabel, ansIdx) => {
                const isSelected =
                  selectedChoice !== null
                    ? selectedChoice === ansIdx
                    : index < answers.length && answers[index] === ansIdx;
                return (
                  <CoffeeButton
                    key={answerLabel}
                    primary={isSelected}
                    className={`anim-pop ${selectedChoice === ansIdx ? 'anim-bounce' : ''}`}
                    onClick={() => handleAnswer(ansIdx)}
                    style={{
                      minHeight: '54px',
                      padding: '10px 14px',
                      justifyContent: 'space-between',
                      fontSize: 'clamp(16.5px, 4.2vw, 18.5px)',
                      animationDelay: `${ansIdx * 0.045}s`,
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '9px',
                          backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.22)' : COLORS.TINT,
                          color: isSelected ? COLORS.SURFACE : COLORS.RED,
                          fontSize: '14px',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {answerLetters[ansIdx] ?? number(ansIdx + 1)}
                      </span>
                      <span>{t(answerLabel)}</span>
                    </span>
                    {isSelected && <IconCheck size={16} color="#FFFFFF" />}
                  </CoffeeButton>
                );
              })}
            </div>
          </div>

          {index > 0 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <CoffeeButton
                onClick={handleBack}
                style={{
                  minHeight: '42px',
                  padding: '8px 14px',
                  borderRadius: '999px',
                  color: COLORS.RED_DARK,
                  fontSize: '15px',
                }}
              >
                <IconArrowRight size={16} color={COLORS.RED_DARK} />
                <span>{t('السؤال السابق')}</span>
              </CoffeeButton>
            </div>
          )}
        </div>
      )}

      {finished && (
        <ResultScreen
          productId={quizMatch(answers)}
          quizAnswers={answers}
          onReplay={onReplay}
          onNotice={onNotice}
        />
      )}

      {confirmHome && (
        <ModalSheet
          title={t('العودة إلى الرئيسية؟')}
          copy={t('ستنتهي الجولة الحالية.')}
          onClose={() => setConfirmHome(false)}
        >
          <CoffeeButton primary onClick={onGoHome} style={{ minHeight: '52px' }}>
            {t('العودة إلى الرئيسية')}
          </CoffeeButton>
          <CoffeeButton onClick={() => setConfirmHome(false)}>{t('إلغاء')}</CoffeeButton>
        </ModalSheet>
      )}
    </ScreenShell>
  );
}
