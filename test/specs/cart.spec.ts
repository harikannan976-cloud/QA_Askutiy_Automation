/**
 * TS-CART — Cart state and quantity management.
 * Initial empty state, adding multiple items, and increase/decrease/remove.
 */
import { expect } from '@wdio/globals';
import { ProductsPage, CartPage } from '../pageobjects/index.js';
import { loginAsStandard, addProductsAndOpenCart } from '../flows/shop.flow.js';
import { productByName } from '../data/products.js';
import { HEADINGS } from '../config/constants.js';

const BACKPACK = productByName('Sauce Labs Backpack');
const BIKE_LIGHT = productByName('Sauce Labs Bike Light');
const HOODIE = productByName('Sauce Labs Hoodie');

describe('TS-CART: Shopping cart', () => {
  beforeEach(async () => {
    await loginAsStandard();
  });

  it('TS-CART-01: initial cart is empty and "Continue Shopping" returns to inventory', async () => {
    await ProductsPage.goToCart();
    await CartPage.waitUntilLoaded();

    await expect(await CartPage.isEmpty()).toBe(true);
    await expect(await CartPage.getEmptyTitle()).toBe(HEADINGS.cartEmpty);
    await expect(await CartPage.header.cartBadgeCount()).toBe(0);

    await CartPage.continueShopping();
    await ProductsPage.waitUntilLoaded();
    await expect(await ProductsPage.isLoaded()).toBe(true);
  });

  it('TS-CART-02: adding multiple items lists them with the correct totals', async () => {
    await addProductsAndOpenCart([{ product: BACKPACK }, { product: BIKE_LIGHT }, { product: HOODIE }]);

    await expect(await CartPage.getItemCount()).toBe(3);
    await expect(await CartPage.header.cartBadgeCount()).toBe(3);

    const names = (await CartPage.getItemNames()).sort();
    await expect(names).toEqual([BACKPACK.name, BIKE_LIGHT.name, HOODIE.name].sort());

    // Each line shows the catalogue unit price and a line total of price × qty.
    for (const product of [BACKPACK, BIKE_LIGHT, HOODIE]) {
      const line = await CartPage.getLine(product.name);
      await expect(line.unitPrice).toBe(product.price);
      await expect(line.quantity).toBe(1);
      await expect(line.lineTotal).toBe(product.price);
    }
  });

  it('TS-CART-03: increasing quantity updates line total and badge', async () => {
    await addProductsAndOpenCart([{ product: BACKPACK }]);

    await CartPage.increaseQuantity(BACKPACK.name);

    const line = await CartPage.getLine(BACKPACK.name);
    await expect(line.quantity).toBe(2);
    await expect(line.lineTotal).toBe(Number((BACKPACK.price * 2).toFixed(2)));
    await expect(await CartPage.header.cartBadgeCount()).toBe(2);
  });

  it('TS-CART-04: decreasing quantity updates line total and badge', async () => {
    await addProductsAndOpenCart([{ product: BACKPACK, quantity: 3 }]);
    await expect((await CartPage.getLine(BACKPACK.name)).quantity).toBe(3);

    await CartPage.decreaseQuantity(BACKPACK.name);

    const line = await CartPage.getLine(BACKPACK.name);
    await expect(line.quantity).toBe(2);
    await expect(line.lineTotal).toBe(Number((BACKPACK.price * 2).toFixed(2)));
    await expect(await CartPage.header.cartBadgeCount()).toBe(2);
  });

  it('TS-CART-05: removing an item drops it from the cart', async () => {
    await addProductsAndOpenCart([{ product: BACKPACK }, { product: BIKE_LIGHT }]);
    await expect(await CartPage.getItemCount()).toBe(2);

    await CartPage.removeItem(BIKE_LIGHT.name);

    await expect(await CartPage.getItemCount()).toBe(1);
    await expect((await CartPage.getItemNames())).toEqual([BACKPACK.name]);
    await expect(await CartPage.header.cartBadgeCount()).toBe(1);
  });
});
