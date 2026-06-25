/**
 * LoginPage — the SwiftShop sign-in screen.
 */
import { ROUTES } from '../config/constants.js';
import type { UserAccount } from '../data/users.js';
import { logger } from '../utils/logger.js';
import { BasePage } from './base.page.js';

const SELECTORS = {
  username: '[data-test="username"]',
  password: '[data-test="password"]',
  loginButton: '[data-test="login-button"]',
  togglePassword: '[data-test="toggle-password-visibility"]',
  errorMessage: '[data-test="login-error-message"]',
  title: '[data-test="login-title"]',
  form: '[data-test="login-form"]',
} as const;

class LoginPage extends BasePage {
  protected readonly route = ROUTES.login;
  protected readonly pageReadySelector = SELECTORS.form;

  async login(username: string, password: string): Promise<void> {
    logger.debug(`Attempting login as "${username}"`);
    await this.setValue(SELECTORS.username, username);
    await this.setValue(SELECTORS.password, password);
    await this.click(SELECTORS.loginButton);
  }

  /** Convenience: log in using a UserAccount fixture. */
  async loginAs(user: UserAccount): Promise<void> {
    await this.login(user.username, user.password);
  }

  async getBrandTitle(): Promise<string> {
    return this.getText(SELECTORS.title);
  }

  async hasError(): Promise<boolean> {
    return this.isDisplayed(SELECTORS.errorMessage);
  }

  async getErrorMessage(): Promise<string> {
    return this.getText(SELECTORS.errorMessage);
  }

  /** Whether the password input is currently masked (type="password"). */
  async isPasswordMasked(): Promise<boolean> {
    return (await this.el(SELECTORS.password).getAttribute('type')) === 'password';
  }

  async togglePasswordVisibility(): Promise<void> {
    await this.click(SELECTORS.togglePassword);
  }
}

export default new LoginPage();
