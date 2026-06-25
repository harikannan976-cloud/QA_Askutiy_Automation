/**
 * High-level flows that compose page objects into reusable journeys.
 *
 * Specs call these for setup/arrange steps (e.g. "be logged in with 2 items in
 * the cart") so the same multi-step sequence is written once (DRY) and the spec
 * bodies stay focused on their assertions.
 */
import { LoginPage, ProductsPage, CartPage, CheckoutInfoPage, CheckoutOverviewPage } from '../pageobjects/index.js';
import { USERS, type UserAccount } from '../data/users.js';
import type { Product } from '../data/products.js';
import type { ShippingInfo } from '../data/checkout-data.js';

export interface CartItemSpec {
  product: Product;
  quantity?: number;
}

/** Open the login page and authenticate as the given account. */
export async function loginAs(user: UserAccount): Promise<void> {
  await LoginPage.open();
  await LoginPage.loginAs(user);
}

/** Log in as the standard account and wait for the inventory to load. */
export async function loginAsStandard(): Promise<void> {
  await loginAs(USERS.standard);
  await ProductsPage.waitUntilLoaded();
}

/** Add the given products (with optional quantities) to the cart. */
export async function addProductsToCart(items: CartItemSpec[]): Promise<void> {
  for (const { product, quantity = 1 } of items) {
    await ProductsPage.addProduct(product, quantity);
  }
}

/** From the inventory, add items and open the cart page. */
export async function addProductsAndOpenCart(items: CartItemSpec[]): Promise<void> {
  await addProductsToCart(items);
  await ProductsPage.goToCart();
  await CartPage.waitUntilLoaded();
}

/** From the cart, fill shipping and advance to the order-summary page. */
export async function proceedToSummary(shipping: ShippingInfo): Promise<void> {
  await CartPage.proceedToCheckout();
  await CheckoutInfoPage.waitUntilLoaded();
  await CheckoutInfoPage.fillShipping(shipping);
  await CheckoutInfoPage.continueToSummary();
  await CheckoutOverviewPage.waitUntilLoaded();
}
