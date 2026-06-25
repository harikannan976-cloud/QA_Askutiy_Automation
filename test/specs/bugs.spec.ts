/**
 * TS-BUG — Regression checks for the defects logged in BUGS.md.
 *
 * IMPORTANT: every test here asserts the CORRECT, expected behaviour. Because
 * the defects are still present in the application, these tests are EXPECTED TO
 * FAIL today — each failure is the automated proof of the corresponding ticket
 * and will turn green once the bug is fixed. They are isolated in this file so
 * the rest of the suite stays green. Run with: npm run test:bugs
 */
import { expect } from '@wdio/globals';
import {
  LoginPage,
  ProductsPage,
  CartPage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  CheckoutCompletePage,
} from '../pageobjects/index.js';
import { loginAsStandard, addProductsAndOpenCart, proceedToSummary } from '../flows/shop.flow.js';
import { USERS } from '../data/users.js';
import { productByName, expectedSortedNames } from '../data/products.js';
import { validShipping } from '../data/checkout-data.js';
import { CHECKOUT_VALIDATION, SORT_OPTIONS } from '../config/constants.js';

const BACKPACK = productByName('Sauce Labs Backpack');

describe('TS-BUG: Known defects (expected to fail until fixed)', () => {
  it('BUG-001: mirage_user cart badge must match the real item count', async () => {
    await LoginPage.open();
    await LoginPage.loginAs(USERS.mirage);
    await ProductsPage.waitUntilLoaded();

    await ProductsPage.addProduct(BACKPACK, 1);

    // Exactly one unit was added → badge should read 1 (app shows 2).
    await expect(await ProductsPage.header.cartBadgeCount()).toBe(1);
  });

  it('BUG-004: "Price: High to Low" must sort prices in descending order', async () => {
    await loginAsStandard();
    await ProductsPage.sortBy(SORT_OPTIONS.priceDesc);

    // App leaves the list in ascending order regardless of this selection.
    await expect(await ProductsPage.getProductPrices()).toEqual(expectedSortedNames.priceDesc());
  });

  it('BUG-002: first-name validation message must reference the First Name field', async () => {
    await loginAsStandard();
    await addProductsAndOpenCart([{ product: BACKPACK }]);
    await CartPage.proceedToCheckout();
    await CheckoutInfoPage.waitUntilLoaded();

    // Leave first name blank, fill the rest, then continue.
    await CheckoutInfoPage.fillShipping({ firstName: '', lastName: 'Kannan', postalCode: 'M5V2T6' });
    await CheckoutInfoPage.continueToSummary();

    await expect(await CheckoutInfoPage.hasFieldError('firstName')).toBe(true);
    // App incorrectly renders "Last Name is required" for this field.
    await expect(await CheckoutInfoPage.getFieldError('firstName')).toBe(CHECKOUT_VALIDATION.firstNameRequired);
  });

  it('BUG-003: cart must be emptied after an order is placed', async () => {
    await loginAsStandard();
    await addProductsAndOpenCart([{ product: BACKPACK }]);
    await proceedToSummary(validShipping());
    await CheckoutOverviewPage.finish();
    await CheckoutCompletePage.waitUntilLoaded();

    // After a successful order the badge should be gone and the cart empty.
    await expect(await CheckoutCompletePage.header.cartBadgeCount()).toBe(0);

    await CheckoutCompletePage.header.goToCart();
    await CartPage.waitUntilLoaded();
    await expect(await CartPage.isEmpty()).toBe(true);
  });
});
