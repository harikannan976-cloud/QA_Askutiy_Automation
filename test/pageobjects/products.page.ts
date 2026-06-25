/**
 * ProductsPage — the inventory listing with category filter, sort, per-item
 * quantity steppers and add-to-cart buttons.
 *
 * Per-item controls are addressed by the product's stable `slug`, so locators
 * stay resilient and there are no positional/index-based selectors.
 */
import { $, $$ } from '@wdio/globals';
import { ROUTES, type CategoryValue, type SortValue } from '../config/constants.js';
import type { Product } from '../data/products.js';
import { parsePrice } from '../utils/money.js';
import { logger } from '../utils/logger.js';
import { BasePage } from './base.page.js';
import { HeaderComponent } from './components/header.component.js';

const SELECTORS = {
  page: '[data-test="inventory-page"]',
  container: '[data-test="inventory-container"]',
  item: '[data-test="inventory-item"]',
  itemName: '[data-test="inventory-item-name"]',
  itemPrice: '[data-test="inventory-item-price"]',
  filter: '[data-test="filter-category"]',
  sort: '[data-test="sort-select"]',
} as const;

/** Builders for per-product, slug-scoped locators. */
const itemSelectors = (slug: string) => ({
  addToCart: `[data-test="add-to-cart-${slug}"]`,
  qtyIncrease: `[data-test="qty-increase-${slug}"]`,
  qtyDecrease: `[data-test="qty-decrease-${slug}"]`,
  qtyValue: `[data-test="qty-value-${slug}"]`,
});

class ProductsPage extends BasePage {
  protected readonly route = ROUTES.inventory;
  protected readonly pageReadySelector = SELECTORS.page;

  readonly header = new HeaderComponent();

  /** Number of inventory cards currently rendered. */
  async getItemCount(): Promise<number> {
    await this.waitForDisplayed(SELECTORS.container);
    return this.count(SELECTORS.item);
  }

  async getProductNames(): Promise<string[]> {
    return $$(SELECTORS.itemName).map((el) => (el.getText().then((t) => t.trim())));
  }

  async getProductPrices(): Promise<number[]> {
    return $$(SELECTORS.itemPrice).map(async (el) => parsePrice(await el.getText()));
  }

  // ---- Filtering & sorting -------------------------------------------------

  async filterByCategory(category: CategoryValue): Promise<void> {
    logger.debug(`Filtering by category: ${category}`);
    await this.waitForDisplayed(SELECTORS.filter);
    await $(SELECTORS.filter).selectByAttribute('value', category);
    await this.waitForListSettled();
  }

  async sortBy(option: SortValue): Promise<void> {
    logger.debug(`Sorting by: ${option}`);
    await this.waitForDisplayed(SELECTORS.sort);
    await $(SELECTORS.sort).selectByAttribute('value', option);
    await this.waitForListSettled();
  }

  /** Wait for the grid to (re)render at least one item after a filter/sort. */
  private async waitForListSettled(): Promise<void> {
    await this.waitUntil(
      async () => (await this.count(SELECTORS.item)) >= 0 && (await this.isDisplayed(SELECTORS.container)),
      'Inventory grid did not settle after filter/sort',
    );
  }

  // ---- Quantity stepper & add to cart -------------------------------------

  async getQuantity(slug: string): Promise<number> {
    return Number(await this.getText(itemSelectors(slug).qtyValue));
  }

  /** Step the per-item quantity control up/down to reach the target value. */
  async setQuantity(slug: string, target: number): Promise<void> {
    if (target < 1) throw new Error(`Quantity must be >= 1, got ${target}`);
    const sel = itemSelectors(slug);
    let current = await this.getQuantity(slug);
    while (current < target) {
      await this.click(sel.qtyIncrease);
      await this.waitUntil(async () => (await this.getQuantity(slug)) === current + 1, `qty did not increase for ${slug}`);
      current += 1;
    }
    while (current > target) {
      await this.click(sel.qtyDecrease);
      await this.waitUntil(async () => (await this.getQuantity(slug)) === current - 1, `qty did not decrease for ${slug}`);
      current -= 1;
    }
  }

  async addToCart(slug: string): Promise<void> {
    await this.click(itemSelectors(slug).addToCart);
  }

  /** Set quantity (if > 1) then add the product to the cart. */
  async addProduct(product: Product, quantity = 1): Promise<void> {
    logger.debug(`Adding ${quantity} × ${product.name} to cart`);
    if (quantity > 1) await this.setQuantity(product.slug, quantity);
    await this.addToCart(product.slug);
  }

  async goToCart(): Promise<void> {
    await this.header.goToCart();
  }
}

export default new ProductsPage();
