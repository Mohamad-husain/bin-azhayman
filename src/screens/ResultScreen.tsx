import { useEffect, useState } from 'react';
import { CoffeeArt } from '../components/CoffeeArt';
import { CelebrationBurst } from '../components/CoffeeEffects';
import {
  AnimatedNumber,
  CoffeeButton,
  CoffeeProgressBar,
  ProductCard,
} from '../components/CoffeePrimitives';
import { IconCheck, IconRefresh, IconShare, IconSparkles, IconWhatsApp } from '../components/Icons';
import {
  PRODUCTS,
  UPSELLS,
  productLine,
  quizReasons,
  type ProductId,
  type UpsellId,
} from '../data/coffeeCatalog';
import {
  COLORS,
  journeyPoints,
  journeyRecommendation,
  orderUrl,
  toArabicNumbers,
} from '../state/gameLogic';
import { useLanguage } from '../state/LanguageContext';

interface JourneyResultProps {
  journey: true;
  selectedProduct: ProductId;
  roastLevel: number;
  grindFineness: number;
  brewTool: number;
  brewSeconds: number;
  milkAdded: boolean;
  onReplay: () => void;
  onNotice: (message: string) => void;
}

interface QuizResultProps {
  journey?: false;
  productId: ProductId;
  quizAnswers: number[];
  onReplay: () => void;
  onNotice: (message: string) => void;
}

export type ResultScreenProps = JourneyResultProps | QuizResultProps;

export function ResultScreen(props: ResultScreenProps) {
  const { language, direction, t } = useLanguage();
  const number = (value: number) => language === 'ar' ? toArabicNumbers(value) : String(value);
  const [extras, setExtras] = useState<UpsellId[]>([]);
  const [showUpsells, setShowUpsells] = useState(false);
  const [showRecipe, setShowRecipe] = useState(false);
  const [metricFillRatio, setMetricFillRatio] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setMetricFillRatio(1);
      setBurstKey(1);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const isJourney = props.journey === true;

  const journeyBreakdown = isJourney
    ? journeyPoints(
        props.selectedProduct,
        props.roastLevel,
        props.grindFineness,
        props.brewTool,
        props.brewSeconds,
      )
    : null;

  const totalScore = journeyBreakdown
    ? journeyBreakdown.roast +
      journeyBreakdown.grind +
      journeyBreakdown.tool +
      journeyBreakdown.timing
    : 0;

  const rank = t(totalScore >= 85 ? 'محترف' : totalScore >= 60 ? 'متوسط' : 'مبتدئ');

  const productId: ProductId = isJourney
    ? journeyRecommendation(
        props.selectedProduct,
        props.roastLevel,
        props.grindFineness,
        props.brewTool,
      )
    : props.productId;

  const item = PRODUCTS[productId];
  const reasons = !isJourney ? quizReasons(productId, props.quizAnswers) : [];

  const toggleExtra = (id: UpsellId) => {
    setExtras((prev) =>
      prev.includes(id) ? prev.filter((itemKey) => itemKey !== id) : [...prev, id],
    );
  };

  const handleOrder = () => {
    const url = orderUrl(productId, extras);
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = url;
    }
  };

  const handleShare = async () => {
    const summary = `${t('نتيجتي في اختبار اكتشف قهوتك من بن ازحيمان')}\n${t('أنا من محبي القهوة')} ${t(item.persona)}.\n${t('ترشيحي:')} ${t(productLine(productId))}`;
    if (!navigator.clipboard) {
      props.onNotice(t('تعذّر الوصول إلى حافظة المتصفح.'));
      return;
    }
    try {
      await navigator.clipboard.writeText(summary);
      props.onNotice(t('تم نسخ النتيجة'));
    } catch {
      props.onNotice(t('تعذّر النسخ. تحقق من إذن الحافظة في المتصفح.'));
    }
  };

  const renderUpsellCard = (id: UpsellId) => {
    const upsell = UPSELLS[id];
    const added = extras.includes(id);
    const baseLabel = `${t('أضف')} ${t(upsell.name)}`;
    return (
      <div
        key={id}
        className={`coffee-panel coffee-panel-tint ${added ? 'anim-bounce' : ''}`}
        style={{
          padding: '8px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <div style={{ width: '60px', height: '52px', flexShrink: 0 }}>
          <CoffeeArt kind={id} accent={upsell.color} />
        </div>
        <CoffeeButton
          aria-pressed={added}
          onClick={() => toggleExtra(id)}
          style={{
            flex: 1,
            minHeight: '46px',
            fontSize: 'clamp(13.5px, 3.5vw, 15.5px)',
            borderColor: added ? COLORS.RED : undefined,
            background: added ? COLORS.SURFACE : undefined,
            color: added ? COLORS.RED_DARK : COLORS.INK,
          }}
        >
          {added && <IconCheck size={15} color={COLORS.RED} />}
          <span>{added ? `${t('تمت إضافة')} ${t(upsell.name)} · ${t('إزالة')}` : baseLabel}</span>
        </CoffeeButton>
      </div>
    );
  };

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - (totalScore * metricFillRatio) / 100);

  return (
    <div className="anim-reveal" dir={direction} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {isJourney && journeyBreakdown ? (
        <>
          <section
            className="coffee-feature anim-pop"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
          >
            <CelebrationBurst triggerKey={burstKey} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
              <span style={{ fontSize: 'clamp(18px, 4.6vw, 21px)', fontWeight: 700, color: COLORS.ON_RED }}>
                {t('النتيجة النهائية')}
              </span>
              {props.milkAdded && (
                <span
                  className="coffee-pill"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    color: COLORS.SURFACE,
                    fontSize: '12.5px',
                  }}
                >
                  {t('إسبريسو بالحليب')}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative', zIndex: 1 }}>
              <div style={{ flex: 1, height: '155px', minWidth: 0 }}>
                <CoffeeArt
                  kind="cup"
                  tool={props.brewTool}
                  onDark
                  celebrate
                  milkProgress={props.milkAdded ? 1 : 0}
                />
              </div>
              <div
                style={{
                  minWidth: '132px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <div style={{ position: 'relative', width: '112px', height: '112px' }}>
                  <svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true">
                    <circle
                      cx="56"
                      cy="56"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.18)"
                      strokeWidth="8"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r={ringRadius}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      transform="rotate(-90 56 56)"
                      style={{ transition: 'stroke-dashoffset 0.78s cubic-bezier(0.22, 1, 0.36, 1)' }}
                    />
                  </svg>
                  <div
                    dir="ltr"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '28px',
                      fontWeight: 700,
                      color: COLORS.SURFACE,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <AnimatedNumber
                      target={totalScore}
                      duration={780}
                      format={(v) => `${number(Math.round(v))}${language === 'ar' ? '٪' : '%'}`}
                    />
                  </div>
                </div>
                <div
                  className="coffee-pill anim-pop"
                  style={{
                    backgroundColor: COLORS.SURFACE,
                    color: COLORS.DEEP,
                    padding: '6px 20px',
                    fontSize: '18px',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.16)',
                    animationDelay: '0.2s',
                  }}
                >
                  {rank}
                </div>
              </div>
            </div>
          </section>

          <div className="coffee-metrics-grid">
            {[
              ['التحميص', journeyBreakdown.roast, 30],
              ['الطحن', journeyBreakdown.grind, 25],
              ['الأداة', journeyBreakdown.tool, 20],
              ['التوقيت', journeyBreakdown.timing, 25],
            ].map(([label, amount, maximum], idx) => (
              <div
                key={String(label)}
                className="coffee-panel anim-pop"
                style={{
                  padding: '11px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '7px',
                  animationDelay: `${0.08 + idx * 0.06}s`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                  }}
                >
                  <span style={{ fontSize: '15.5px', fontWeight: 700, color: COLORS.INK }}>
                    {t(String(label))}
                  </span>
                  <span
                    dir="ltr"
                    style={{
                      fontSize: '14.5px',
                      fontWeight: 700,
                      color: COLORS.RED,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {number(Number(amount))}/{number(Number(maximum))}
                  </span>
                </div>
                <CoffeeProgressBar
                  value={Number(amount) * metricFillRatio}
                  max={Number(maximum)}
                  height={7}
                />
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <section
            className="coffee-feature anim-pop"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              textAlign: 'center',
            }}
          >
            <CelebrationBurst triggerKey={burstKey} />
            <div style={{ width: '100%', height: '160px', position: 'relative', zIndex: 1 }}>
              <CoffeeArt kind="cup" tool={item.tool} onDark celebrate />
            </div>
            <span
              className="coffee-pill"
              style={{
                position: 'relative',
                zIndex: 1,
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                color: COLORS.ON_RED,
              }}
            >
              <IconSparkles size={14} color={COLORS.ON_RED} />
              <span>{t('القهوة المطابقة لذوقك')}</span>
            </span>
            <h2
              style={{
                position: 'relative',
                zIndex: 1,
                margin: 0,
                fontSize: 'clamp(23px, 6vw, 30px)',
                fontWeight: 700,
                color: COLORS.SURFACE,
                lineHeight: 1.25,
              }}
            >
              {t('أنت من محبي القهوة')} {t(item.persona)}
            </h2>
          </section>

          <div
            className="coffee-panel coffee-panel-tint anim-reveal"
            style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '14px', animationDelay: '0.08s' }}
          >
            <div style={{ fontSize: '18.5px', fontWeight: 700, color: COLORS.DEEP }}>
              {t('لماذا اخترناها لك؟')}
            </div>
            {reasons.length > 0 && (
              <div style={{ fontSize: '15.5px', lineHeight: 1.5, color: COLORS.INK }}>
                {t('رجّحت إجاباتك هذه القهوة، خصوصاً')} «{reasons.map(t).join(language === 'ar' ? '» و«' : ', ')}».
              </div>
            )}
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: COLORS.RED }}>
              {t(item.notes)} · {t('تحميص')} {t(item.phase)}
            </div>
          </div>
        </>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ fontSize: '19.5px', fontWeight: 700, color: COLORS.INK }}>
          {t('قهوتك المقترحة')}
        </div>
        <div className="anim-pop" style={{ animationDelay: '0.14s' }}>
          <ProductCard productId={productId} />
        </div>
        {isJourney && (
          <div style={{ fontSize: '14px', color: COLORS.MUTED }}>
            {t('متوفرة الآن في فروعنا (١٢ فرعاً في فلسطين و٦ في الأردن).')}
          </div>
        )}
      </div>

      <CoffeeButton primary onClick={handleOrder} style={{ minHeight: '54px' }}>
        <IconWhatsApp size={20} color="#FFFFFF" />
        <span>{t(isJourney ? 'اطلب الآن عبر واتساب' : 'اطلب المنتج')}</span>
      </CoffeeButton>

      {isJourney ? (
        <>
          <CoffeeButton
            aria-expanded={showUpsells}
            onClick={() => setShowUpsells((v) => !v)}
          >
            {t('اكتشف المزيد من المنتجات')}
          </CoffeeButton>
          {showUpsells && (
            <div
              className="anim-reveal"
              style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              {renderUpsellCard('chocolate')}
              {renderUpsellCard('tea')}
            </div>
          )}
        </>
      ) : (
        <>
          <CoffeeButton
            aria-expanded={showRecipe}
            onClick={() => setShowRecipe((v) => !v)}
          >
            {t(showRecipe ? 'إخفاء طريقة التحضير' : 'اكتشف المزيد')}
          </CoffeeButton>
          {showRecipe && (
            <div
              className="coffee-panel coffee-panel-tint anim-reveal"
              style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px' }}
            >
              <div style={{ fontSize: '19px', fontWeight: 700, color: COLORS.RED }}>
                {t('طريقة التحضير')}
              </div>
              {item.steps.map((step, idx) => (
                <div
                  key={step}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '10px',
                      backgroundColor: COLORS.SURFACE,
                      border: '1px solid rgba(181, 31, 59, 0.2)',
                      color: COLORS.RED,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '15px',
                      flexShrink: 0,
                    }}
                  >
                    {toArabicNumbers(idx + 1)}
                  </div>
                  <div style={{ fontSize: '15px', lineHeight: 1.45, color: COLORS.INK }}>
                    {t(step)}
                  </div>
                </div>
              ))}
            </div>
          )}
          {renderUpsellCard('chocolate')}
        </>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isJourney ? '1fr' : 'repeat(2, minmax(0, 1fr))',
          gap: '10px',
        }}
      >
        {!isJourney && (
          <CoffeeButton onClick={handleShare} style={{ minHeight: '48px' }}>
            <IconShare size={17} color={COLORS.RED} />
            <span>{t('شارك النتيجة')}</span>
          </CoffeeButton>
        )}
        <CoffeeButton onClick={props.onReplay} style={{ minHeight: '48px' }}>
          <IconRefresh size={17} color={COLORS.RED} />
          <span>{t(isJourney ? 'العب من جديد' : 'أعد الاختبار')}</span>
        </CoffeeButton>
      </div>
    </div>
  );
}
