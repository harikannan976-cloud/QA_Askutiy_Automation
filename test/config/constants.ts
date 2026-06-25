/**
 * Application constants — business rules, routes, and user-facing copy.
 *
 * Centralising these means a label change in the app is a one-line edit here,
 * never a hunt-and-replace across specs. Specs reference these instead of
 * embedding literal strings/numbers.
 */

/** Relative routes (appended to env.baseUrl by the page objects). */
export const ROUTES = {
  login: '/login',
  inventory: '/',
  cart: '/cart',
  checkout: '/checkout',
} as const;

/** Sales-tax rate applied to the cart subtotal (verified at 8%). */
export const TAX_RATE = 0.08;

/** Page titles / headings rendered by the app. */
export const HEADINGS = {
  loginBrand: 'SwiftShop',
  cartEmpty: 'Your cart is empty',
  checkout: 'Checkout',
  orderSummary: 'Order Summary',
  orderPlaced: 'Order Placed!',
} as const;

/** Login feedback messages exactly as rendered by the app. */
export const LOGIN_MESSAGES = {
  lockedOut: 'Epic sadface below — Sorry, this user has been locked out.',
  invalidCredentials: 'Epic sadface below — Username and password do not match any user in this service',
  usernameRequired: 'Epic sadface below — Username is required',
} as const;

/**
 * Checkout shipping-form validation messages (expected, correct copy).
 * NOTE: the app currently renders the wrong message for the first-name field —
 * see BUGS.md (BUG-002). The expected value is kept correct here on purpose so
 * the automated check fails until the defect is fixed.
 */
export const CHECKOUT_VALIDATION = {
  firstNameRequired: 'First Name is required',
  lastNameRequired: 'Last Name is required',
  postalCodeRequired: 'Postal Code is required',
} as const;

/** Category filter option values, as used by the <select> in the app. */
export const CATEGORIES = {
  all: 'all',
  apparel: 'apparel',
  accessories: 'accessories',
  gear: 'gear',
  books: 'books',
} as const;

export type CategoryValue = (typeof CATEGORIES)[keyof typeof CATEGORIES];

/** Sort option values, as used by the sort <select> in the app. */
export const SORT_OPTIONS = {
  nameAsc: 'name-az',
  nameDesc: 'name-za',
  priceAsc: 'price-low',
  priceDesc: 'price-high',
} as const;

export type SortValue = (typeof SORT_OPTIONS)[keyof typeof SORT_OPTIONS];
