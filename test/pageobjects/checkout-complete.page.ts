/**
 * CheckoutCompletePage — the order confirmation screen.
 */
import { ROUTES } from '../config/constants.js';
import { BasePage } from './base.page.js';
import { HeaderComponent } from './components/header.component.js';

const SELECTORS = {
  page: '[data-test="checkout-success-page"]',
  title: '[data-test="checkout-success-title"]',
  message: '[data-test="checkout-success-message"]',
  backToHome: '[data-test="back-to-home"]',
} as const;

class CheckoutCompletePage extends BasePage {
  protected readonly route = ROUTES.checkout;
  protected readonly pageReadySelector = SELECTORS.page;

  readonly header = new HeaderComponent();

  async getTitle(): Promise<string> {
    return this.getText(SELECTORS.title);
  }

  async getMessage(): Promise<string> {
    return this.getText(SELECTORS.message);
  }

  async backToHome(): Promise<void> {
    await this.click(SELECTORS.backToHome);
  }
}

export default new CheckoutCompletePage();
