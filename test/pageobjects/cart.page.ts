/**
 * CartPage — the shopping cart with per-line quantity steppers, remove buttons
 * and the order summary (subtotal / tax / total).
 *
 * The app gives each line a numeric id (increase-qty-item-<id> …). Rather than
 * hard-code those ids, lines are located by product NAME and the scoped
 * +/-/remove controls are matched with a `^=` attribute selector, keeping the
 * page object stable regardless of product order or ids.
 */
import { $$ } from '@wdio/globals';
import { ROUTES } from '../config/constants.js';
import { parsePrice } from '../utils/money.js';
import { logger } from '../utils/logger.js';
import { BasePage } from './base.page.js';
import { HeaderComponent } from './components/header.component.js';

const SELECTORS = {
  page: '[data-test="cart-page"]',
  title: '[data-test="cart-title"]',
  items: '[data-test="cart-items"]',
  item: '[data-test="cart-item"]',
  itemName: '[data-test="cart-item-name"]',
  itemPrice: '[data-test="cart-item-price"]',
  subtotal: '[data-test="cart-subtotal"]',
  tax: '[data-test="cart-tax"]',
  total: '[data-test="cart-total"]',
  checkoutButton: '[data-test="checkout-button"]',
  continueShoppingLink: '[data-test="continue-shopping-link"]',
  // Empty-state
  emptyTitle: '[data-test="cart-empty-title"]',
  emptyMessage: '[data-test="cart-empty-message"]',
  emptyContinue: '[data-test="continue-shopping"]',
  // Scoped controls within a cart line (matched by attribute prefix)
  lineIncrease: 'button[data-test^="increase-qty-item-"]',
  lineDecrease: 'button[data-test^="decrease-qty-item-"]',
  lineQty: 'span[data-test^="quantity-item-"]',
  lineTotal: 'span[data-test^="cart-item-total-"]',
  lineRemove: 'button[data-test^="remove-item-"]',
} as const;

export interface CartLine {
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

class CartPage extends BasePage {
  protected readonly route = ROUTES.cart;
  protected readonly pageReadySelector = SELECTORS.page;

  readonly header = new HeaderComponent();

  async isEmpty(): Promise<boolean> {
    return this.exists(SELECTORS.emptyTitle);
  }

  async getEmptyTitle(): Promise<string> {
    return this.getText(SELECTORS.emptyTitle);
  }

  async getEmptyMessage(): Promise<string> {
    return this.getText(SELECTORS.emptyMessage);
  }

  async getTitle(): Promise<string> {
    return this.getText(SELECTORS.title);
  }

  async getItemCount(): Promise<number> {
    return this.count(SELECTORS.item);
  }

  async getItemNames(): Promise<string[]> {
    if (await this.isEmpty()) return [];
    await this.waitForDisplayed(SELECTORS.itemName);
    return $$(SELECTORS.itemName).map((el) => el.getText().then((t) => t.trim()));
  }

  /**
   * Resolve a product name to its line index. Each cart line renders exactly one
   * of every per-line element in document order, so the index returned here
   * addresses the matching price / quantity / total / control consistently.
   * Located by NAME (not by a hard-coded id or position).
   */
  private async indexOfLine(name: string): Promise<number> {
    const index = (await this.getItemNames()).indexOf(name);
    if (index < 0) throw new Error(`Cart line not found for product "${name}"`);
    return index;
  }

  private async quantityAt(index: number): Promise<number> {
    const cells = await $$(SELECTORS.lineQty).getElements();
    return Number((await cells[index].getText()).trim());
  }

  async getLine(name: string): Promise<CartLine> {
    const index = await this.indexOfLine(name);
    const prices = await $$(SELECTORS.itemPrice).getElements();
    const totals = await $$(SELECTORS.lineTotal).getElements();
    return {
      name,
      unitPrice: parsePrice(await prices[index].getText()),
      quantity: await this.quantityAt(index),
      lineTotal: parsePrice(await totals[index].getText()),
    };
  }

  async increaseQuantity(name: string): Promise<void> {
    logger.debug(`Increasing quantity of "${name}"`);
    const index = await this.indexOfLine(name);
    const before = await this.quantityAt(index);
    await (await $$(SELECTORS.lineIncrease).getElements())[index].click();
    await this.waitUntil(async () => (await this.quantityAt(index)) === before + 1, `Quantity did not increase for "${name}"`);
  }

  async decreaseQuantity(name: string): Promise<void> {
    logger.debug(`Decreasing quantity of "${name}"`);
    const index = await this.indexOfLine(name);
    const before = await this.quantityAt(index);
    await (await $$(SELECTORS.lineDecrease).getElements())[index].click();
    await this.waitUntil(async () => (await this.quantityAt(index)) === before - 1, `Quantity did not decrease for "${name}"`);
  }

  async removeItem(name: string): Promise<void> {
    logger.debug(`Removing "${name}" from cart`);
    const before = await this.getItemCount();
    const index = await this.indexOfLine(name);
    await (await $$(SELECTORS.lineRemove).getElements())[index].click();
    await this.waitUntil(async () => (await this.getItemCount()) === before - 1, `"${name}" was not removed`);
  }

  // ---- Order summary -------------------------------------------------------

  async getSubtotal(): Promise<number> {
    return parsePrice(await this.getText(SELECTORS.subtotal));
  }

  async getTax(): Promise<number> {
    return parsePrice(await this.getText(SELECTORS.tax));
  }

  async getTotal(): Promise<number> {
    return parsePrice(await this.getText(SELECTORS.total));
  }

  /** All lines as structured data (for independent total recalculation). */
  async getLines(): Promise<CartLine[]> {
    const names = await this.getItemNames();
    const lines: CartLine[] = [];
    for (const name of names) lines.push(await this.getLine(name));
    return lines;
  }

  async proceedToCheckout(): Promise<void> {
    await this.click(SELECTORS.checkoutButton);
  }

  async continueShopping(): Promise<void> {
    const link = (await this.isEmpty()) ? SELECTORS.emptyContinue : SELECTORS.continueShoppingLink;
    await this.click(link);
  }
}

export default new CartPage();
