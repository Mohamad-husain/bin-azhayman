import { useState } from 'react';
import { CoffeeButton, CoffeeProgressBar } from '../components/CoffeePrimitives';
import { ScreenShell } from '../components/ScreenShell';
import { COLORS, toArabicNumbers } from '../state/gameLogic';
import { ADVENTURE_COPY, ADVENTURE_LANGUAGES, type AdventureLanguage } from '../data/adventureTranslations';
import { useLanguage } from '../state/LanguageContext';

const SUPPORT = '#4D392C';

function RouteIllustration({ active, language }: { active: number; language: AdventureLanguage }) {
  const copy = ADVENTURE_COPY[language];
  const xs = [44, 96, 148, 203, 258];
  const ys = [115, 96, 105, 70, 47];
  return (
    <div style={{ position: 'relative', overflow: 'hidden', height: 178, borderRadius: 25, background: 'radial-gradient(ellipse at 52% 48%,#39716b 0%,#214c49 48%,#163633 100%)', boxShadow: '0 16px 34px rgba(26,47,37,.2)', border: '1px solid rgba(255,255,255,.5)' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: .2, backgroundImage: 'radial-gradient(#e6d6b6 .8px,transparent .8px)', backgroundSize: '18px 18px' }} />
      <svg viewBox="0 0 300 172" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
        <path d="M0 0h79c-3 13 12 20 6 33s-14 19-7 32 9 18 1 30-11 21-3 35 4 21 10 42H0z" fill="#dfcba7" />
        <path d="M0 0h72c-1 9 5 14 11 18-8 7-10 14-6 22-11 7-13 15-5 25-9 8-11 15-4 25-7 8-9 17-3 26-5 8-3 17 1 24H0z" fill="#77906b" opacity=".65" />
        <path d="M300 0h-40c2 20-9 27-2 43s13 18 5 32-11 17-5 32 12 22 5 36-5 20-8 29h45z" fill="#dfcba7" />
        <path d="M300 0h-36c3 10-1 18-7 25 8 8 8 16 3 23 9 8 9 16 3 24 8 10 8 18 3 27 8 8 8 17 3 27 5 9 3 18-1 27h29z" fill="#77906b" opacity=".62" />
        <path d="M48 115 C83 79 107 122 142 87 S201 64 249 47" fill="none" stroke="#f4d89f" strokeWidth="2.5" strokeDasharray="4 5" />
        <path d="M48 115 C83 79 107 122 142 87 S201 64 249 47" fill="none" stroke="#fff3d8" strokeWidth=".8" opacity=".7" />
        {xs.map((x, i) => <g key={x}><circle cx={x} cy={ys[i]} r={i === active ? 8 : 4.5} fill={i <= active ? '#f7d99f' : '#d2ded0'} stroke="#1c403b" strokeWidth="2" />{i === active && <circle cx={x} cy={ys[i]} r="14" fill="none" stroke="#ffe7b8" opacity=".65" />}</g>)}
      </svg>
      <div style={{ position: 'absolute', bottom: 11, right: 14, color: '#fdf3df', fontWeight: 700, fontSize: 12, textShadow: '0 1px 5px #183d38' }}>{copy.palestine}</div>
      <div style={{ position: 'absolute', top: 11, left: 14, color: '#fdf3df', fontWeight: 700, fontSize: 12, textShadow: '0 1px 5px #183d38' }}>{copy.ireland}</div>
      <div className="anim-float" style={{ position: 'absolute', left: `${Math.min(82, 13 + active * 17)}%`, top: `${48 + (active % 2) * 11}%`, fontSize: 23, filter: 'drop-shadow(0 5px 4px rgba(12,32,29,.45))' }}>⛵</div>
      <div style={{ position: 'absolute', top: 11, right: 12, display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 9px', borderRadius: 99, color: '#fdf3df', fontSize: 11, fontWeight: 700, background: 'rgba(11,37,33,.38)', border: '1px solid rgba(255,255,255,.15)' }}>{copy.routeLabel} <span style={{ color: '#f3d59d' }}>✦</span></div>
    </div>
  );
}

function CoffeeCup({ size = 76 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="38" fill="#F3E6CF" />
      <path d="M21 34h34v19a9 9 0 0 1-9 9H30a9 9 0 0 1-9-9V34Z" fill="#FFFCF7" stroke="#8A5434" strokeWidth="2.5" />
      <path d="M55 39h4a7 7 0 0 1 0 14h-5" stroke="#8A5434" strokeWidth="3" strokeLinecap="round" />
      <path d="M27 40h22v9a6 6 0 0 1-6 6h-10a6 6 0 0 1-6-6v-9Z" fill="#6A3520" />
      <path d="M31 26c-3-4 3-5 0-9m10 9c-3-4 3-5 0-9m10 9c-3-4 3-5 0-9" stroke="#A36A43" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 65h40" stroke="#8A5434" strokeWidth="3" strokeLinecap="round" />
      <path d="m60 17 1.8 4.2L66 23l-4.2 1.8L60 29l-1.8-4.2L54 23l4.2-1.8L60 17Z" fill="#C49A57" />
    </svg>
  );
}

export function PalestineToIreland({ onGoHome, onReplay, toast, isRouting, routingProgress }: {
  onGoHome: () => void; onReplay: () => void; toast: string | null; isRouting: boolean; routingProgress: number;
}) {
  const { language, setLanguage } = useLanguage();
  const [stageIndex, setStageIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<'question' | 'cup' | 'finished'>('question');

  const copy = ADVENTURE_COPY[language];
  const stages = copy.stages;
  const formatNumber = (value: number) => language === 'ar' ? toArabicNumbers(value) : String(value);
  const stage = stages[stageIndex];
  const question = stage.questions[questionIndex];
  const completedQuestions = stages.slice(0, stageIndex).reduce((sum, item) => sum + item.questions.length, 0) + questionIndex;
  const totalQuestions = stages.reduce((sum, item) => sum + item.questions.length, 0);

  const submitAnswer = () => {
    if (choice === null || feedback) return;
    if (question.interactive) {
      setPhase('cup');
      return;
    }
    if (choice === question.correct) {
      setScore((value) => value + 1);
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
  };

  const continueAfterCorrect = () => {
    if (questionIndex < stage.questions.length - 1) {
      setQuestionIndex((value) => value + 1);
      setChoice(null);
      setFeedback(null);
      return;
    }
    if (stageIndex === stages.length - 1) {
      setPhase('cup');
      return;
    }
    setStageIndex((value) => value + 1);
    setQuestionIndex(0);
    setChoice(null);
    setFeedback(null);
    setPhase('question');
  };

  const direction = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <ScreenShell title={copy.screenTitle} direction={direction} homeLabel={copy.home} onHome={onGoHome} toast={toast} isRouting={isRouting} routingProgress={routingProgress}>
      <div className="coffee-panel" dir={direction} style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ color: SUPPORT, fontWeight: 700, fontSize: 13 }}>{copy.languageLabel}</div>
        <div role="group" aria-label={copy.languageLabel} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 7 }}>
          {ADVENTURE_LANGUAGES.map((option) => (
            <CoffeeButton key={option} aria-pressed={language === option} onClick={() => setLanguage(option)} style={{ minHeight: 38, padding: '6px 5px', borderRadius: 12, fontSize: 13, borderColor: language === option ? COLORS.RED : undefined, background: language === option ? '#efe4d4' : undefined, color: language === option ? COLORS.DEEP : SUPPORT }}>
              {copy.languageOptions[option]}
            </CoffeeButton>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <RouteIllustration active={stageIndex} language={language} />
        <div dir={direction} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '0 3px' }}>
          <span style={{ fontSize: 13, color: SUPPORT, fontWeight: 700 }}>{copy.mission}</span>
          <span style={{ flexShrink: 0, fontSize: 12, color: COLORS.DEEP, background: '#efe4d4', borderRadius: 99, padding: '5px 10px', fontWeight: 700 }} aria-label={`${copy.stagesLabel}: ${formatNumber(stageIndex + (phase !== 'question' ? 1 : 0))} ${copy.scoreOf} ${formatNumber(stages.length)}`}>
            ✦ {formatNumber(stageIndex + (phase !== 'question' ? 1 : 0))} / {formatNumber(stages.length)} {copy.stagesLabel}
          </span>
        </div>
      </div>

      {phase === 'question' && (
        <div className="coffee-panel anim-reveal" dir={direction} style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="coffee-pill" style={{ background: '#efe4d4', color: COLORS.DEEP }}>{stage.icon}　{stage.place}</span>
            <span style={{ color: SUPPORT, fontWeight: 700, fontSize: 13 }}>{copy.stage} {formatNumber(stageIndex + 1)} {copy.scoreOf} {formatNumber(stages.length)}</span>
          </div>
          <CoffeeProgressBar value={completedQuestions} max={totalQuestions} height={7} />
          <div>
            <div style={{ color: SUPPORT, fontWeight: 700, fontSize: 12, marginBottom: 4 }}>{copy.question} {formatNumber(questionIndex + 1)} {copy.scoreOf} {formatNumber(stage.questions.length)}</div>
            <h2 style={{ margin: '2px 0 5px', color: COLORS.DEEP, fontSize: 24 }}>{stage.title}</h2>
            <div style={{ fontSize: 13, fontWeight: 500, color: SUPPORT, marginBottom: 7 }}>{copy.instructions}</div>
            <p style={{ margin: 0, color: COLORS.INK, fontSize: 18, lineHeight: 1.55, fontWeight: 700 }}>{question.prompt}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {question.answers.map((answer, index) => {
              const selected = choice === index;
              const selectedCorrectly = selected && feedback === 'correct';
              const selectedIncorrectly = selected && feedback === 'incorrect';
              return (
                <CoffeeButton key={answer} aria-pressed={selected} onClick={() => feedback === null && setChoice(index)} style={{ justifyContent: 'space-between', textAlign: direction === 'rtl' ? 'right' : 'left', minHeight: 52, padding: '10px 13px', borderColor: selectedIncorrectly ? '#A14432' : selectedCorrectly ? '#5d7a4c' : selected ? COLORS.RED : undefined, background: selectedIncorrectly ? '#FAECE7' : selectedCorrectly ? '#edf2e8' : selected ? '#f1e5d8' : undefined }}>
                  <span>{answer}</span><span aria-hidden="true" style={{ color: selectedIncorrectly ? '#8C3328' : selectedCorrectly ? '#49683e' : SUPPORT, fontWeight: 700 }}>{selectedIncorrectly ? '×' : selectedCorrectly ? '✓' : selected ? '●' : '○'}</span>
                </CoffeeButton>
              );
            })}
          </div>

          {feedback === 'incorrect' && (
            <div className="coffee-panel anim-reveal" role="status" style={{ padding: '11px 13px', color: '#762E24', background: '#FAECE7', lineHeight: 1.5 }}>
              {copy.incorrect}
            </div>
          )}
          {feedback === 'correct' && (
            <div className="coffee-panel coffee-panel-tint anim-reveal" role="status" style={{ padding: '11px 13px', color: COLORS.DEEP, lineHeight: 1.5 }}>
              <strong>{copy.correct}</strong> {question.fact}
            </div>
          )}

          <CoffeeButton primary disabled={choice === null} onClick={feedback === 'correct' ? continueAfterCorrect : feedback === 'incorrect' ? () => { setChoice(null); setFeedback(null); } : submitAnswer} style={{ minHeight: 54 }}>
            {feedback === 'correct' ? (questionIndex < stage.questions.length - 1 ? copy.nextQuestion : stageIndex < stages.length - 1 ? copy.nextStage : copy.continueLabel) : feedback === 'incorrect' ? copy.tryAgain : question.interactive ? copy.shareChoice : copy.checkAnswer} <span aria-hidden="true">{language === 'ar' ? '←' : '→'}</span>
          </CoffeeButton>
        </div>
      )}

      {phase === 'cup' && (
        <section className="coffee-feature anim-pop" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, padding: 22 }}>
          <div className="anim-float"><CoffeeCup size={94} /></div>
          <span className="coffee-pill" style={{ color: '#f9e9d7', background: 'rgba(255,255,255,.13)' }}>{copy.rewardLabel}</span>
          <h2 style={{ margin: 0, color: '#fff8ef', fontSize: 27 }}>{copy.allQuestionsDone}</h2>
          <p style={{ margin: 0, color: '#f9e9d7', fontSize: 16, lineHeight: 1.55 }}>{copy.rewardDescription}</p>
          <CoffeeButton primary onClick={() => setPhase('finished')} style={{ width: '100%', minHeight: 52, background: 'linear-gradient(135deg,#d0a869,#a8793f)', color: '#291810' }}>
            {copy.claimCup} <span aria-hidden="true">{language === 'ar' ? '←' : '→'}</span>
          </CoffeeButton>
        </section>
      )}

      {phase === 'finished' && (
        <section className="coffee-feature anim-pop" dir={direction} style={{ textAlign: 'center', padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}><CoffeeCup size={94} /></div>
          <span className="coffee-pill" style={{ background: 'rgba(255,255,255,.14)', color: '#f9e9d7' }}>{copy.palestine} → {copy.ireland}</span>
          <h2 style={{ color: '#fff8ef', fontSize: 29, margin: '12px 0 5px' }}>{copy.arrival}</h2>
          <p style={{ color: '#f9e9d7', fontSize: 17, lineHeight: 1.55, margin: '0 0 12px' }}>{copy.arrivalDescription}</p>
          <div style={{ color: '#fff8ef', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>{copy.scoreLabel}: {formatNumber(score)} {copy.scoreOf} {formatNumber(totalQuestions - 1)}</div>
          <CoffeeButton onClick={onReplay} style={{ width: '100%', marginBottom: 9 }}>{copy.replay}</CoffeeButton>
          <CoffeeButton primary onClick={onGoHome} style={{ width: '100%' }}>{copy.returnHome}</CoffeeButton>
        </section>
      )}
    </ScreenShell>
  );
}
