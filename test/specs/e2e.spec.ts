/**
 * TS-E2E — Full end-to-end purchase journey.
 * Walks the entire assessment scenario in one flow: login → browse/filter →
 * add items → manage quantity → validate pricing → checkout → confirm.
 */
import { expect } from '@wdio/globals';
import {
  ProductsPage,
  CartPage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  CheckoutCompletePage,
} from '../pageobjects/index.js';
import { loginAsStandard } from '../flows/shop.flow.js';
import { productByName, TOTAL_PRODUCTS, expectedCount } from '../data/products.js';
import { validShipping } from '../data/checkout-data.js';
import { CATEGORIES, HEADINGS } from '../config/constants.js';
import { calcSubtotal, expectedTax, expectedTotal } from '../utils/money.js';

const BACKPACK = productByName('Sauce Labs Backpack');
const BIKE_LIGHT = productByName('Sauce Labs Bike Light');

describe('TS-E2E: End-to-end purchase', () => {
  it('TS-E2E-01: completes a full filtered purchase from login to confirmation', async () => {
    // 1. Login
    await loginAsStandard();
    await expect(await ProductsPage.getItemCount()).toBe(TOTAL_PRODUCTS);

    // 2. Filter, then reset to all
    await ProductsPage.filterByCategory(CATEGORIES.gear);
    await expect(await ProductsPage.getItemCount()).toBe(expectedCount(CATEGORIES.gear));
    await ProductsPage.filterByCategory(CATEGORIES.all);

    // 3. Add items (backpack ×2 set on the product page, bike light ×1)
    await ProductsPage.addProduct(BACKPACK, 2);
    await ProductsPage.addProduct(BIKE_LIGHT, 1);
    await ProductsPage.header.waitForBadgeCount(3);

    // 4. Review cart
    await ProductsPage.goToCart();
    await CartPage.waitUntilLoaded();
    await expect(await CartPage.getItemCount()).toBe(2);
    await expect((await CartPage.getLine(BACKPACK.name)).quantity).toBe(2);

    // 5. Adjust quantity in the cart (bike light 1 → 2)
    await CartPage.increaseQuantity(BIKE_LIGHT.name);
    await expect((await CartPage.getLine(BIKE_LIGHT.name)).quantity).toBe(2);
    await expect(await CartPage.header.cartBadgeCount()).toBe(4);

    // 6. Validate pricing independently
    const expectedSubtotal = calcSubtotal([
      { price: BACKPACK.price, quantity: 2 },
      { price: BIKE_LIGHT.price, quantity: 2 },
    ]);
    await expect(await CartPage.getSubtotal()).toBe(expectedSubtotal);
    await expect(await CartPage.getTax()).toBe(expectedTax(expectedSubtotal));
    await expect(await CartPage.getTotal()).toBe(expectedTotal(expectedSubtotal));

    // 7. Checkout
    const cartTotal = await CartPage.getTotal();
    const shipping = validShipping(7);
    await CartPage.proceedToCheckout();
    await CheckoutInfoPage.waitUntilLoaded();
    await CheckoutInfoPage.fillShipping(shipping);
    await CheckoutInfoPage.continueToSummary();

    // 8. Order summary
    await CheckoutOverviewPage.waitUntilLoaded();
    await expect(await CheckoutOverviewPage.getTitle()).toBe(HEADINGS.orderSummary);
    await expect(await CheckoutOverviewPage.getTotal()).toBe(cartTotal);

    // 9. Finish & confirm
    await CheckoutOverviewPage.finish();
    await CheckoutCompletePage.waitUntilLoaded();
    await expect(await CheckoutCompletePage.getTitle()).toBe(HEADINGS.orderPlaced);
  });
});
