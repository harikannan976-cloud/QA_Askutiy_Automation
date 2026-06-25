/**
 * Product catalogue — the single source of truth for the inventory.
 *
 * Expected item counts (total and per-category) and expected sort orders are all
 * DERIVED from this list by the helper functions below, so there are no
 * separately maintained "magic numbers" to drift out of sync (DRY).
 *
 * `slug` is the token the app embeds in per-item data-test attributes,
 * e.g. data-test="add-to-cart-<slug>" / data-test="qty-increase-<slug>".
 */
import { CATEGORIES, type CategoryValue } from '../config/constants.js';

export interface Product {
  name: string;
  slug: string;
  price: number;
  category: Exclude<CategoryValue, 'all'>;
}

export const PRODUCTS: Product[] = [
  { name: 'Automation Handbook', slug: 'automation-handbook', price: 24.99, category: 'books' },
  { name: 'Bolt T-Shirt', slug: 'bolt-t-shirt', price: 15.99, category: 'apparel' },
  { name: 'Debug Socks', slug: 'debug-socks', price: 8.99, category: 'accessories' },
  { name: 'Lab Notebook', slug: 'lab-notebook', price: 12.99, category: 'accessories' },
  { name: 'QA Sticker Pack', slug: 'qa-sticker-pack', price: 4.99, category: 'accessories' },
  { name: 'Sauce Labs Backpack', slug: 'backpack', price: 29.99, category: 'gear' },
  { name: 'Sauce Labs Bike Light', slug: 'bike-light', price: 9.99, category: 'gear' },
  { name: 'Sauce Labs Fleece Jacket', slug: 'fleece-jacket', price: 49.99, category: 'apparel' },
  { name: 'Sauce Labs Hoodie', slug: 'sauce-labs-hoodie', price: 44.99, category: 'apparel' },
  { name: 'Sauce Labs Mug', slug: 'sauce-labs-mug', price: 14.99, category: 'accessories' },
  { name: 'Sauce Labs Onesie', slug: 'onesie', price: 7.99, category: 'apparel' },
  { name: 'Test.allTheThings() T-Shirt', slug: 'all-the-things-t-shirt', price: 15.99, category: 'apparel' },
];

/** Total number of products in the store. */
export const TOTAL_PRODUCTS = PRODUCTS.length;

/** Products belonging to a given category ('all' returns everything). */
export function productsInCategory(category: CategoryValue): Product[] {
  return category === CATEGORIES.all ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);
}

/** Expected number of items shown for a given category filter. */
export function expectedCount(category: CategoryValue): number {
  return productsInCategory(category).length;
}

/** Look up a product by name (throws if absent — fail fast on bad test data). */
export function productByName(name: string): Product {
  const product = PRODUCTS.find((p) => p.name === name);
  if (!product) throw new Error(`Unknown product in test data: "${name}"`);
  return product;
}

/** Expected product-name order for a sort option. */
export const expectedSortedNames = {
  nameAsc: () => [...PRODUCTS].sort((a, b) => a.name.localeCompare(b.name)).map((p) => p.name),
  nameDesc: () => [...PRODUCTS].sort((a, b) => b.name.localeCompare(a.name)).map((p) => p.name),
  priceAsc: () => [...PRODUCTS].sort((a, b) => a.price - b.price).map((p) => p.price),
  priceDesc: () => [...PRODUCTS].sort((a, b) => b.price - a.price).map((p) => p.price),
};
