/**
 * Money helpers — parse the app's currency strings and reproduce its pricing
 * maths so the spec can independently calculate the *expected* totals and
 * compare them against what the UI shows.
 */
import { TAX_RATE } from '../config/constants.js';

/** Convert a displayed price like "$29.99" or "$29.99 each" to a number. */
export function parsePrice(text: string): number {
  const match = text.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  if (!match) throw new Error(`Cannot parse a price from: "${text}"`);
  return Number(match[0]);
}

/** Round to 2 decimals using round-half-up, matching the app's currency display. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Format a number as the app does, e.g. 43.18 -> "$43.18". */
export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

/** Expected tax for a given subtotal. */
export function expectedTax(subtotal: number): number {
  return round2(subtotal * TAX_RATE);
}

/** Expected grand total (subtotal + tax) for a given subtotal. */
export function expectedTotal(subtotal: number): number {
  return round2(subtotal + expectedTax(subtotal));
}

/** Sum line totals (price * quantity) into a subtotal. */
export function calcSubtotal(lines: Array<{ price: number; quantity: number }>): number {
  return round2(lines.reduce((sum, l) => sum + l.price * l.quantity, 0));
}
