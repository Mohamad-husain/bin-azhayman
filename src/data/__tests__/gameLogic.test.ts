import { describe, expect, it } from 'vitest';
import { quizMatch, quizReasons } from '../coffeeCatalog';
import {
  journeyPoints,
  journeyRecommendation,
  orderUrl,
  timingAccuracy,
  toArabicNumbers,
} from '../../state/gameLogic';

describe('CoffeeCatalog & GameLogic', () => {
  it('matches all four coffee products in the quiz', () => {
    expect(quizMatch([3, 0, 3, 1, 2])).toBe('arabic');
    expect(quizMatch([2, 2, 0, 0, 1])).toBe('turkish');
    expect(quizMatch([1, 2, 0, 2, 0])).toBe('espresso');
    expect(quizMatch([0, 1, 1, 3, 2])).toBe('heritage');
  });

  it('cites the top weighted answers in quizReasons', () => {
    expect(quizReasons('arabic', [3, 0, 3, 1, 2])).toEqual(['الدلة', 'مع هيل']);
  });

  it('generates WhatsApp order URL with official number and Arabic upsells', () => {
    const url = orderUrl('arabic', ['chocolate', 'tea']);
    expect(url.startsWith('https://wa.me/970568939999?text=')).toBe(true);
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain('شوكولاتة ازحيمان');
    expect(decoded).toContain('شاي أسود');
    expect(decoded).toContain('قهوة عربية');
  });

  it('scores journey stages accurately and penalizes burnt beans', () => {
    const perfect = journeyPoints('arabic', 0.52, 1, 1, 3.2);
    expect(perfect).toEqual({ roast: 30, grind: 25, tool: 20, timing: 25 });
    expect(timingAccuracy(3.2, 'arabic', 1)).toBe(1);

    const burnt = journeyPoints('arabic', 0.95, 1, 1, 3.2);
    expect(burnt.roast).toBe(0);
  });

  it('recommends a coffee matching the user preparation profile', () => {
    expect(journeyRecommendation('arabic', 0.79, 2, 2)).toBe('espresso');
    expect(journeyRecommendation('arabic', 0.52, 1, 1)).toBe('arabic');
  });

  it('formats numbers into Eastern Arabic digits and decimal separator', () => {
    expect(toArabicNumbers('100')).toBe('١٠٠');
    expect(toArabicNumbers('3.2')).toBe('٣٫٢');
  });
});
