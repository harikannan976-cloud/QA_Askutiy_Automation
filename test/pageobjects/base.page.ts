/**
 * BasePage — the root of the Page Object Model hierarchy.
 *
 * Encapsulates every interaction with the browser behind small, well-named,
 * wait-aware helpers. Concrete page objects extend this class and never call raw
 * WebdriverIO commands directly, which keeps waits/logging consistent and makes
 * the suite resilient to SPA re-render timing (Resiliency requirement).
 */
import { browser, $, $$ } from '@wdio/globals';
import type { ChainablePromiseElement } from 'webdriverio';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export abstract class BasePage {
  /** Route this page lives at, e.g. '/cart'. Subclasses must define it. */
  protected abstract readonly route: string;

  /** A locator that is uniquely present once the page has loaded. */
  protected abstract readonly pageReadySelector: string;

  /** Navigate to this page and wait until it is ready. */
  async open(): Promise<void> {
    logger.debug(`Navigating to ${this.route}`);
    await browser.url(this.route);
    await this.waitUntilLoaded();
  }

  /** Wait until the page's ready marker is displayed. */
  async waitUntilLoaded(): Promise<void> {
    await this.waitForDisplayed(this.pageReadySelector);
  }

  /** True when this page is currently displayed. */
  async isLoaded(): Promise<boolean> {
    return $(this.pageReadySelector).isDisplayed();
  }

  // --------------------------------------------------------------------------
  // Element helpers — all waits funnel through here.
  // --------------------------------------------------------------------------

  protected el(selector: string): ChainablePromiseElement {
    return $(selector);
  }

  protected async waitForDisplayed(selector: string): Promise<ChainablePromiseElement> {
    const element = $(selector);
    await element.waitForDisplayed({
      timeout: env.timeouts.element,
      timeoutMsg: `Element not displayed within ${env.timeouts.element}ms: ${selector}`,
    });
    return element;
  }

  /** Wait for clickability (handles overlays/animations) then click. */
  protected async click(selector: string): Promise<void> {
    const element = $(selector);
    await element.waitForClickable({
      timeout: env.timeouts.element,
      timeoutMsg: `Element not clickable within ${env.timeouts.element}ms: ${selector}`,
    });
    await element.click();
  }

  /** Clear then type into a field, waiting for it first. */
  protected async setValue(selector: string, value: string): Promise<void> {
    const element = await this.waitForDisplayed(selector);
    await element.setValue(value);
  }

  protected async getText(selector: string): Promise<string> {
    const element = await this.waitForDisplayed(selector);
    return (await element.getText()).trim();
  }

  protected async isDisplayed(selector: string): Promise<boolean> {
    return $(selector).isDisplayed();
  }

  protected async exists(selector: string): Promise<boolean> {
    return $(selector).isExisting();
  }

  protected async count(selector: string): Promise<number> {
    return $$(selector).length;
  }

  /**
   * Wait until a stateful re-render settles, polling a predicate.
   * Preferred over fixed pauses; falls back to a short settle for animations.
   */
  protected async waitUntil(
    predicate: () => Promise<boolean>,
    message: string,
  ): Promise<void> {
    await browser.waitUntil(predicate, {
      timeout: env.timeouts.element,
      interval: 100,
      timeoutMsg: message,
    });
  }
}
