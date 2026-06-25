/**
 * CheckoutOverviewPage — checkout step two: order summary before finishing.
 */
import { $$ } from '@wdio/globals';
import { ROUTES } from '../config/constants.js';
import { parsePrice } from '../utils/money.js';
import { BasePage } from './base.page.js';
import { HeaderComponent } from './components/header.component.js';

const SELECTORS = {
  page: '[data-test="checkout-summary-page"]',
  title: '[data-test="checkout-title"]',
  item: '[data-test="checkout-item"]',
  itemName: '[data-test="checkout-item-name"]',
  itemQty: '[data-test="checkout-item-qty"]',
  itemSubtotal: '[data-test="checkout-item-subtotal"]',
  shippingInfo: '[data-test="shipping-info"]',
  subtotal: '[data-test="checkout-subtotal"]',
  tax: '[data-test="checkout-tax"]',
  total: '[data-test="checkout-total"]',
  finish: '[data-test="finish-button"]',
  backToForm: '[data-test="back-to-form"]',
} as const;

export interface OverviewLine {
  name: string;
  qtyText: string;
  subtotal: number;
}

class CheckoutOverviewPage extends BasePage {
  protected readonly route = ROUTES.checkout;
  protected readonly pageReadySelector = SELECTORS.page;

  readonly header = new HeaderComponent();

  async getTitle(): Promise<string> {
    return this.getText(SELECTORS.title);
  }

  async getItemNames(): Promise<string[]> {
    return $$(SELECTORS.itemName).map((el) => el.getText().then((t) => t.trim()));
  }

  async getLines(): Promise<OverviewLine[]> {
    // One of each per-line element renders in document order, so parallel
    // index-aligned arrays describe each line without nested element scoping.
    const names = await $$(SELECTORS.itemName).map((el) => el.getText().then((t) => t.trim()));
    const qtys = await $$(SELECTORS.itemQty).map((el) => el.getText().then((t) => t.trim()));
    const subtotals = await $$(SELECTORS.itemSubtotal).map((el) => el.getText().then((t) => parsePrice(t)));
    return names.map((name, i) => ({ name, qtyText: qtys[i], subtotal: subtotals[i] }));
  }

  async getShippingInfo(): Promise<string> {
    return this.getText(SELECTORS.shippingInfo);
  }

  async getSubtotal(): Promise<number> {
    return parsePrice(await this.getText(SELECTORS.subtotal));
  }

  async getTax(): Promise<number> {
    return parsePrice(await this.getText(SELECTORS.tax));
  }

  async getTotal(): Promise<number> {
    return parsePrice(await this.getText(SELECTORS.total));
  }

  async finish(): Promise<void> {
    await this.click(SELECTORS.finish);
  }

  async backToForm(): Promise<void> {
    await this.click(SELECTORS.backToForm);
  }
}

export default new CheckoutOverviewPage();
