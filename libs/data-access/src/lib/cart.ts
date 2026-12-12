import { clamp, percentOf, sum } from '@org/utils';

export interface CartLine {
  productId: string;
  name: string;
  priceCents: number;
  qty: number;
}

export const TAX_RATE_PCT = 8;
export const MAX_QTY = 10;
export const COUPONS: Record<string, number> = { SAVE10: 10, HALFOFF: 50 };

export const SAMPLE_CART: CartLine[] = [
  { productId: 'p1', name: 'Wireless Headphones', priceCents: 12999, qty: 1 },
  { productId: 'p5', name: 'Ceramic Mug', priceCents: 1200, qty: 2 },
  { productId: 'p10', name: 'Field Guide to Birds', priceCents: 2199, qty: 1 },
];

export const lineTotal = (l: CartLine): number => l.priceCents * l.qty;
export const subtotal = (lines: CartLine[]): number => sum(lines.map(lineTotal));
export const isValidCoupon = (code: string): boolean => code.toUpperCase() in COUPONS;

export function discount(lines: CartLine[], code?: string): number {
  const pct = code ? (COUPONS[code.toUpperCase()] ?? 0) : 0;
  return percentOf(subtotal(lines), pct);
}

export function tax(lines: CartLine[], code?: string): number {
  return percentOf(subtotal(lines) - discount(lines, code), TAX_RATE_PCT);
}

export function total(lines: CartLine[], code?: string): number {
  return subtotal(lines) - discount(lines, code) + tax(lines, code);
}

export function setQty(lines: CartLine[], productId: string, qty: number): CartLine[] {
  return lines.map((l) => (l.productId === productId ? { ...l, qty: clamp(qty, 1, MAX_QTY) } : l));
}

export function removeLine(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((l) => l.productId !== productId);
}
// touch: 2026-12-12T04:17:02.738Z
