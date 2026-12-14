import {
  IDS,
  PRODUCTS,
  UPSELLS,
  productLine,
  type ProductId,
  type UpsellId,
} from '../data/coffeeCatalog';

export const WHATSAPP_NUMBER = '970568939999';
export const BREW_WINDOW = 0.45;
export const BREW_MAX = 5.5;
export const BURN_POINT = 0.91;

export const COLORS = {
  INK: '#291810',
  SURFACE: '#FFFCF7',
  RED: '#783B24',
  DEEP: '#392016',
  RED_DARK: '#392016',
  WARM: '#F6F0E8',
  ON_RED: '#F9E9D7',
  TINT: '#F3E9DD',
  BORDER: '#E6D7C8',
  TRACK: '#E8D9C9',
  MUTED: '#806B5C',
  ALERT: '#9A3D2C',
} as const;

export interface JourneyScoreBreakdown {
  roast: number;
  grind: number;
  tool: number;
  timing: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function inverseLerp(from: number, to: number, value: number): number {
  if (to === from) return 0;
  return (value - from) / (to - from);
}

export function lerp(from: number, to: number, weight: number): number {
  return from + (to - from) * weight;
}

export function toArabicNumbers(value: string | number): string {
  const digits = '٠١٢٣٤٥٦٧٨٩';
  return String(value)
    .replace(/\d/g, (digit) => digits[Number(digit)])
    .replace(/\./g, '٫');
}

export function targetBrewTime(selectedProduct: ProductId | '', brewTool: number): number {
  if (selectedProduct && PRODUCTS[selectedProduct].tool === brewTool) {
    return PRODUCTS[selectedProduct].brew;
  }
  return [3.9, 3.2, 2.7][brewTool] ?? 3.2;
}

export function timingAccuracy(
  brewSeconds: number,
  selectedProduct: ProductId | '',
  brewTool: number,
): number {
  const target = targetBrewTime(selectedProduct, brewTool);
  return clamp(1.0 - Math.max(0.0, Math.abs(brewSeconds - target) - BREW_WINDOW) / 1.9, 0.0, 1.0);
}

export function journeyPoints(
  selectedProduct: ProductId,
  roastLevel: number,
  grindFineness: number,
  brewTool: number,
  brewSeconds: number,
): JourneyScoreBreakdown {
  const product = PRODUCTS[selectedProduct];
  const roastError = Math.abs(roastLevel - product.roast);
  let roast = clamp(1.0 - Math.max(0.0, roastError - 0.055) / 0.39, 0.0, 1.0);
  if (roastLevel >= BURN_POINT) {
    roast = 0.0;
  }
  const grind = grindFineness === product.grind ? 25 : 7;
  const tool = brewTool === product.tool ? 20 : 0;
  const timing = Math.round(timingAccuracy(brewSeconds, selectedProduct, brewTool) * 25.0);
  return {
    roast: Math.round(roast * 30.0),
    grind,
    tool,
    timing,
  };
}

export function journeyRecommendation(
  selectedProduct: ProductId,
  roastLevel: number,
  grindFineness: number,
  brewTool: number,
): ProductId {
  let best: ProductId = selectedProduct;
  let highest = -Infinity;
  for (const id of IDS) {
    const item = PRODUCTS[id];
    let fit = item.tool === brewTool ? 3.0 : 0.0;
    fit += item.grind === grindFineness ? 2.0 : 0.0;
    fit += 1.0 - Math.abs(item.roast - roastLevel);
    if (id === selectedProduct) {
      fit += 0.2;
    }
    if (fit > highest) {
      best = id;
      highest = fit;
    }
  }
  return best;
}

export function orderUrl(productId: ProductId, extras: UpsellId[]): string {
  let message = `مرحباً بن ازحيمان، أود طلب:\n• ${productLine(productId)}`;
  for (const extra of extras) {
    const item = UPSELLS[extra];
    message += `\n• ${item.name}`;
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
