/**
 * TS-PRODUCTS — Inventory listing.
 * Total count, category filtering with per-category counts, and sorting.
 */
import { expect } from '@wdio/globals';
import { ProductsPage } from '../pageobjects/index.js';
import { loginAsStandard } from '../flows/shop.flow.js';
import { CATEGORIES, SORT_OPTIONS } from '../config/constants.js';
import { TOTAL_PRODUCTS, expectedCount, productsInCategory, expectedSortedNames } from '../data/products.js';

describe('TS-PRODUCTS: Inventory page', () => {
  beforeEach(async () => {
    await loginAsStandard();
  });

  it('TS-PRODUCTS-01: shows the full catalogue by default', async () => {
    await expect(await ProductsPage.getItemCount()).toBe(TOTAL_PRODUCTS);
  });

  describe('Category filtering', () => {
    // Counts are derived from the product catalogue (single source of truth).
    for (const category of Object.values(CATEGORIES)) {
      it(`TS-PRODUCTS-02: "${category}" shows ${expectedCount(category)} item(s)`, async () => {
        await ProductsPage.filterByCategory(category);

        await expect(await ProductsPage.getItemCount()).toBe(expectedCount(category));

        // The visible names must be exactly the catalogue's members of that category.
        const expectedNames = productsInCategory(category).map((p) => p.name).sort();
        const actualNames = (await ProductsPage.getProductNames()).sort();
        await expect(actualNames).toEqual(expectedNames);
      });
    }
  });

  describe('Sorting', () => {
    it('TS-PRODUCTS-03: Name (A→Z)', async () => {
      await ProductsPage.sortBy(SORT_OPTIONS.nameAsc);
      await expect(await ProductsPage.getProductNames()).toEqual(expectedSortedNames.nameAsc());
    });

    it('TS-PRODUCTS-04: Name (Z→A)', async () => {
      await ProductsPage.sortBy(SORT_OPTIONS.nameDesc);
      await expect(await ProductsPage.getProductNames()).toEqual(expectedSortedNames.nameDesc());
    });

    it('TS-PRODUCTS-05: Price (low→high)', async () => {
      await ProductsPage.sortBy(SORT_OPTIONS.priceAsc);
      await expect(await ProductsPage.getProductPrices()).toEqual(expectedSortedNames.priceAsc());
    });

    // NOTE: "Price: High to Low" is currently broken (sorts ascending) — its
    // assertion lives in bugs.spec.ts as BUG-004.
  });
});
