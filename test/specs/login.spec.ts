/**
 * TS-LOGIN — Authentication.
 * Covers the accepted-account matrix, locked-out handling, negative logins and
 * a couple of UX checks on the login form.
 */
import { expect } from '@wdio/globals';
import { LoginPage, ProductsPage } from '../pageobjects/index.js';
import { ALL_USERS, INVALID_LOGINS } from '../data/users.js';
import { HEADINGS } from '../config/constants.js';

describe('TS-LOGIN: Authentication', () => {
  beforeEach(async () => {
    await LoginPage.open();
  });

  it('TS-LOGIN-01: displays the SwiftShop brand on the login page', async () => {
    await expect(await LoginPage.getBrandTitle()).toBe(HEADINGS.loginBrand);
  });

  // Data-driven over every accepted account listed on the login page.
  for (const user of ALL_USERS) {
    it(`TS-LOGIN-02: "${user.username}" ${user.canLogin ? 'can log in' : 'is rejected'}`, async () => {
      await LoginPage.loginAs(user);

      if (user.canLogin) {
        await ProductsPage.waitUntilLoaded();
        await expect(await ProductsPage.isLoaded()).toBe(true);
        await expect(await ProductsPage.header.loggedInUser()).toBe(user.username);
      } else {
        // getErrorMessage waits for the async error to render before reading it.
        await expect(await LoginPage.getErrorMessage()).toBe(user.expectedError);
        await expect(await LoginPage.hasError()).toBe(true);
      }
    });
  }

  // Data-driven negative scenarios.
  for (const scenario of INVALID_LOGINS) {
    it(`TS-LOGIN-03: rejects ${scenario.description}`, async () => {
      await LoginPage.login(scenario.username, scenario.password);
      await expect(await LoginPage.getErrorMessage()).toBe(scenario.expectedError);
      await expect(await LoginPage.hasError()).toBe(true);
    });
  }

  it('TS-LOGIN-04: password is masked by default and can be revealed', async () => {
    await expect(await LoginPage.isPasswordMasked()).toBe(true);
    await LoginPage.togglePasswordVisibility();
    await expect(await LoginPage.isPasswordMasked()).toBe(false);
  });
});
