/**
 * TS-PRICING — Pricing logic validation.
 * Independently recomputes subtotal, tax (8%) and grand total from the cart
 * line items and asserts they match what the UI displays.
 */
import { expect } from '@wdio/globals';
import { CartPage } from '../pageobjects/index.js';
import { loginAsStandard, addProductsAndOpenCart } from '../flows/shop.flow.js';
import { productByName } from '../data/products.js';
import { calcSubtotal, expectedTax, expectedTotal } from '../utils/money.js';

const CART = [
  { product: productByName('Sauce Labs Backpack'), quantity: 2 },
  { product: productByName('Sauce Labs Fleece Jacket'), quantity: 1 },
  { product: productByName('QA Sticker Pack'), quantity: 3 },
];

describe('TS-PRICING: Cart pricing', () => {
  beforeEach(async () => {
    await loginAsStandard();
    await addProductsAndOpenCart(CART);
  });

  it('TS-PRICING-01: each line total equals unit price × quantity', async () => {
    for (const { product, quantity } of CART) {
      const line = await CartPage.getLine(product.name);
      await expect(line.lineTotal).toBe(Number((product.price * quantity).toFixed(2)));
    }
  });

  it('TS-PRICING-02: subtotal equals the sum of line totals', async () => {
    const lines = await CartPage.getLines();
    const computed = calcSubtotal(lines.map((l) => ({ price: l.unitPrice, quantity: l.quantity })));

    await expect(await CartPage.getSubtotal()).toBe(computed);
  });

  it('TS-PRICING-03: tax is 8% of the subtotal (rounded to cents)', async () => {
    const subtotal = await CartPage.getSubtotal();
    await expect(await CartPage.getTax()).toBe(expectedTax(subtotal));
  });

  it('TS-PRICING-04: total equals subtotal + tax', async () => {
    const subtotal = await CartPage.getSubtotal();
    await expect(await CartPage.getTotal()).toBe(expectedTotal(subtotal));
  });

  it('TS-PRICING-05: full manual recalculation matches the displayed total', async () => {
    // Build the expectation purely from catalogue data + the tax rule.
    const subtotal = calcSubtotal(CART.map((c) => ({ price: c.product.price, quantity: c.quantity })));

    await expect(await CartPage.getSubtotal()).toBe(subtotal);
    await expect(await CartPage.getTax()).toBe(expectedTax(subtotal));
    await expect(await CartPage.getTotal()).toBe(expectedTotal(subtotal));
  });
});
