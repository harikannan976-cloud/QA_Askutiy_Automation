/**
 * HeaderComponent — the persistent app header (logo, nav, cart badge, logout).
 *
 * Modelled as a reusable component object so every page that shows the header
 * shares one implementation rather than redefining the nav/badge locators.
 */
import { browser, $ } from '@wdio/globals';
import { env } from '../../config/env.js';

const SELECTORS = {
  header: '[data-test="header"]',
  navInventory: '[data-test="nav-inventory"]',
  navCart: '[data-test="nav-cart"]',
  cartBadge: '[data-test="cart-badge"]',
  loggedInUser: '[data-test="logged-in-user"]',
  logoutButton: '[data-test="logout-button"]',
} as const;

export class HeaderComponent {
  async goToInventory(): Promise<void> {
    await $(SELECTORS.navInventory).click();
  }

  async goToCart(): Promise<void> {
    await $(SELECTORS.navCart).click();
  }

  async logout(): Promise<void> {
    await $(SELECTORS.logoutButton).click();
  }

  async loggedInUser(): Promise<string> {
    return (await $(SELECTORS.loggedInUser).getText()).trim();
  }

  /** True when a cart badge is visible (it is hidden when the cart is empty). */
  async hasCartBadge(): Promise<boolean> {
    return $(SELECTORS.cartBadge).isDisplayed();
  }

  /** The number shown on the cart badge, or 0 when no badge is present. */
  async cartBadgeCount(): Promise<number> {
    if (!(await this.hasCartBadge())) return 0;
    return Number((await $(SELECTORS.cartBadge).getText()).trim()) || 0;
  }

  /** Wait until the badge reaches an expected value (handles async re-render). */
  async waitForBadgeCount(expected: number): Promise<void> {
    await browser.waitUntil(async () => (await this.cartBadgeCount()) === expected, {
      timeout: env.timeouts.element,
      interval: 100,
      timeoutMsg: `Cart badge did not reach ${expected}`,
    });
  }
}
