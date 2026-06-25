/**
 * TS-CHECKOUT — Checkout journey.
 * Shipping form (incl. field validation), order summary verification, finishing
 * the order, and the confirmation screen.
 */
import { expect } from '@wdio/globals';
import { CartPage, CheckoutInfoPage, CheckoutOverviewPage, CheckoutCompletePage } from '../pageobjects/index.js';
import { loginAsStandard, addProductsAndOpenCart, proceedToSummary } from '../flows/shop.flow.js';
import { productByName } from '../data/products.js';
import { validShipping, INCOMPLETE_SHIPPING } from '../data/checkout-data.js';
import { CHECKOUT_VALIDATION, HEADINGS } from '../config/constants.js';
import { expectedTax, expectedTotal } from '../utils/money.js';

const ITEMS = [
  { product: productByName('Sauce Labs Backpack'), quantity: 1 },
  { product: productByName('Sauce Labs Fleece Jacket'), quantity: 1 },
];

describe('TS-CHECKOUT: Checkout journey', () => {
  beforeEach(async () => {
    await loginAsStandard();
    await addProductsAndOpenCart(ITEMS);
  });

  it('TS-CHECKOUT-01: shipping form carries the cart total into the preview', async () => {
    const cartTotal = await CartPage.getTotal();
    await CartPage.proceedToCheckout();
    await CheckoutInfoPage.waitUntilLoaded();

    await expect(await CheckoutInfoPage.getTitle()).toBe(HEADINGS.checkout);
    await expect(await CheckoutInfoPage.getPreviewTotal()).toBe(cartTotal);
  });

  describe('Shipping-form validation', () => {
    // 'firstName' missing is intentionally excluded here — its (incorrect)
    // message is asserted in bugs.spec.ts (BUG-002). lastName & postalCode are
    // validated for their correct copy below.
    const correctlyValidated = INCOMPLETE_SHIPPING.filter((s) => s.missingField !== 'firstName');

    for (const scenario of correctlyValidated) {
      it(`TS-CHECKOUT-02: blocks continue when ${scenario.missingField} is missing`, async () => {
        await CartPage.proceedToCheckout();
        await CheckoutInfoPage.waitUntilLoaded();

        await CheckoutInfoPage.fillShipping(scenario.data);
        await CheckoutInfoPage.continueToSummary();

        await expect(await CheckoutInfoPage.hasFieldError(scenario.missingField)).toBe(true);
        const expectedMsg =
          scenario.missingField === 'lastName'
            ? CHECKOUT_VALIDATION.lastNameRequired
            : CHECKOUT_VALIDATION.postalCodeRequired;
        await expect(await CheckoutInfoPage.getFieldError(scenario.missingField)).toBe(expectedMsg);
      });
    }
  });

  it('TS-CHECKOUT-03: order summary reflects the cart contents, shipping and totals', async () => {
    const cartTotal = await CartPage.getTotal();
    const shipping = validShipping();

    await proceedToSummary(shipping);

    await expect(await CheckoutOverviewPage.getTitle()).toBe(HEADINGS.orderSummary);

    const names = (await CheckoutOverviewPage.getItemNames()).sort();
    await expect(names).toEqual(ITEMS.map((i) => i.product.name).sort());

    const shippingText = await CheckoutOverviewPage.getShippingInfo();
    for (const part of [shipping.firstName, shipping.lastName, shipping.postalCode]) {
      await expect(shippingText).toContain(part);
    }

    const subtotal = await CheckoutOverviewPage.getSubtotal();
    await expect(await CheckoutOverviewPage.getTax()).toBe(expectedTax(subtotal));
    await expect(await CheckoutOverviewPage.getTotal()).toBe(expectedTotal(subtotal));
    await expect(await CheckoutOverviewPage.getTotal()).toBe(cartTotal);
  });

  it('TS-CHECKOUT-04: finishing the order shows the confirmation page', async () => {
    await proceedToSummary(validShipping());
    await CheckoutOverviewPage.finish();

    await CheckoutCompletePage.waitUntilLoaded();
    await expect(await CheckoutCompletePage.getTitle()).toBe(HEADINGS.orderPlaced);
    await expect(await CheckoutCompletePage.getMessage()).not.toBe('');
  });
});
