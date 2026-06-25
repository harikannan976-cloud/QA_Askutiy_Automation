/**
 * CheckoutInfoPage — checkout step one: the shipping-information form.
 */
import { ROUTES } from '../config/constants.js';
import type { ShippingInfo } from '../data/checkout-data.js';
import { parsePrice } from '../utils/money.js';
import { BasePage } from './base.page.js';
import { HeaderComponent } from './components/header.component.js';

const SELECTORS = {
  page: '[data-test="checkout-form"]',
  title: '[data-test="checkout-title"]',
  firstName: '[data-test="checkout-first-name"]',
  lastName: '[data-test="checkout-last-name"]',
  postalCode: '[data-test="checkout-postal-code"]',
  continue: '[data-test="continue-to-summary"]',
  backToCart: '[data-test="back-to-cart"]',
  previewTotal: '[data-test="preview-total"]',
  firstNameError: '[data-test="first-name-error"]',
  lastNameError: '[data-test="last-name-error"]',
  postalCodeError: '[data-test="postal-code-error"]',
} as const;

export type ShippingField = 'firstName' | 'lastName' | 'postalCode';

class CheckoutInfoPage extends BasePage {
  protected readonly route = ROUTES.checkout;
  protected readonly pageReadySelector = SELECTORS.page;

  readonly header = new HeaderComponent();

  async getTitle(): Promise<string> {
    return this.getText(SELECTORS.title);
  }

  /** Fill only the provided (non-empty) fields, so partial payloads can be tested. */
  async fillShipping(info: ShippingInfo): Promise<void> {
    if (info.firstName) await this.setValue(SELECTORS.firstName, info.firstName);
    if (info.lastName) await this.setValue(SELECTORS.lastName, info.lastName);
    if (info.postalCode) await this.setValue(SELECTORS.postalCode, info.postalCode);
  }

  async continueToSummary(): Promise<void> {
    await this.click(SELECTORS.continue);
  }

  async getPreviewTotal(): Promise<number> {
    return parsePrice(await this.getText(SELECTORS.previewTotal));
  }

  async backToCart(): Promise<void> {
    await this.click(SELECTORS.backToCart);
  }

  private fieldErrorSelector(field: ShippingField): string {
    return {
      firstName: SELECTORS.firstNameError,
      lastName: SELECTORS.lastNameError,
      postalCode: SELECTORS.postalCodeError,
    }[field];
  }

  async hasFieldError(field: ShippingField): Promise<boolean> {
    return this.exists(this.fieldErrorSelector(field));
  }

  async getFieldError(field: ShippingField): Promise<string> {
    return this.getText(this.fieldErrorSelector(field));
  }
}

export default new CheckoutInfoPage();
