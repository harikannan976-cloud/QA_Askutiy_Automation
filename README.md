# Askuity Automation — SwiftShop E2E Suite

[![E2E Suite](https://github.com/harikannan976-cloud/QA_Askutiy_Automation/actions/workflows/ci.yml/badge.svg)](https://github.com/harikannan976-cloud/QA_Askutiy_Automation/actions/workflows/ci.yml)

End-to-end UI automation for the **SwiftShop** QA assessment application
(`https://qa-task--oyettijon.replit.app`), built with **WebdriverIO + TypeScript**
using the **Page Object Model** and OOP principles.

The suite covers the full shopping journey — login → product browsing/filtering/sorting
→ cart management → quantity changes → pricing validation → checkout → order
confirmation — and additionally **documents four defects** discovered in the app
(see [`BUGS.md`](./BUGS.md)).

---

## 1. Tech stack

| Concern            | Choice                                     |
| ------------------ | ------------------------------------------ |
| Language           | TypeScript (ESM)                           |
| Runner / framework | WebdriverIO v9 + Mocha                     |
| Assertions         | `expect-webdriverio`                       |
| Browser            | Chrome (headed or `--headless=new`)        |
| Reporter           | `spec`                                     |

---

## 2. Prerequisites

- **Node.js ≥ 18** (developed on Node 26) and npm
- Google Chrome installed (WebdriverIO auto-manages the matching driver)

## 3. Setup

```bash
npm install
```

## 4. Running the tests

| Command                  | What it runs                                                |
| ------------------------ | ---------------------------------------------------------- |
| `npm test`               | Full functional suite (all green)                          |
| `npm run test:headless`  | Full suite in headless Chrome (CI mode)                    |
| `npm run test:login`     | Authentication spec                                        |
| `npm run test:products`  | Inventory: count / filter / sort                           |
| `npm run test:cart`      | Cart state & quantity management                           |
| `npm run test:pricing`   | Pricing & tax validation                                   |
| `npm run test:checkout`  | Checkout journey                                           |
| `npm run test:e2e`       | Single end-to-end purchase                                 |
| `npm run test:bugs`      | **Defect regression checks — EXPECTED TO FAIL** (see below)|

### Configuration via environment variables

Everything environment-specific is overridable (single source of truth:
[`test/config/env.ts`](./test/config/env.ts)) — nothing is hard-coded in the specs:

```bash
BASE_URL=https://other-env.example.app   # target a different deployment
HEADLESS=true                            # run headless
MAX_INSTANCES=4                          # parallel workers
DEBUG=true                               # verbose framework logging
ELEMENT_TIMEOUT=20000                    # explicit-wait timeout (ms)
```

Example: `BASE_URL=https://staging.example.app HEADLESS=true npm test`

---

## 5. Project structure

```
askuity_automation/
├── wdio.conf.ts                  # WebdriverIO config (reads test/config/env.ts)
├── tsconfig.json
├── package.json
├── README.md                     # this file (test cases below)
├── BUGS.md                       # defect tickets
└── test/
    ├── config/
    │   ├── env.ts                # URL, timeouts, headless, parallelism (env-overridable)
    │   └── constants.ts          # routes, tax rate, categories, sort opts, app copy
    ├── data/
    │   ├── users.ts              # accepted accounts + expected login outcomes
    │   ├── products.ts           # product catalogue + derived counts/sort helpers
    │   └── checkout-data.ts      # shipping fixtures & generator
    ├── utils/
    │   ├── logger.ts             # leveled, colourised logger
    │   └── money.ts              # price parsing + tax/total maths
    ├── pageobjects/
    │   ├── base.page.ts          # abstract base: waits, actions, navigation
    │   ├── components/
    │   │   └── header.component.ts   # reusable header/nav/cart-badge component
    │   ├── login.page.ts
    │   ├── products.page.ts
    │   ├── cart.page.ts
    │   ├── checkout-info.page.ts      # step 1: shipping form
    │   ├── checkout-overview.page.ts  # step 2: order summary
    │   ├── checkout-complete.page.ts  # order confirmation
    │   └── index.ts              # barrel export
    ├── flows/
    │   └── shop.flow.ts          # reusable multi-page journeys (DRY setup)
    └── specs/
        ├── login.spec.ts
        ├── products.spec.ts
        ├── cart.spec.ts
        ├── pricing.spec.ts
        ├── checkout.spec.ts
        ├── e2e.spec.ts
        └── bugs.spec.ts          # defect regressions (excluded from default run)
```

---

## 6. How the suite meets the evaluation criteria

### Framework design — Page Object Model + OOP
- Every screen is a class extending an abstract **`BasePage`** (inheritance,
  encapsulation, the template-method `open()`/`waitUntilLoaded()` pattern).
- The persistent header is a **reusable component object** (`HeaderComponent`)
  composed into each page, not duplicated.
- **Flows** (`shop.flow.ts`) compose page objects into higher-level journeys so
  specs read as intent, not mechanics.

### Code quality / DRY
- Page objects expose intent-revealing methods (`addProduct`, `increaseQuantity`,
  `getTotal`); specs never touch raw selectors or WebdriverIO commands.
- Expected values (per-category counts, sort orders) are **derived** from a single
  product catalogue rather than re-listed — no magic numbers to drift.
- Common setup ("logged in with N items in the cart") lives in one flow helper.

### Locator strategy — resilient & stable
- Locators use the application's **`data-test` attributes** exclusively — immune
  to CSS/layout/copy changes.
- Per-item controls are addressed by the product's stable **`slug`**
  (`add-to-cart-<slug>`), and cart lines are resolved by **product name → index**,
  so there are **no brittle positional or numeric-id selectors**.

### Resiliency — waits, animations, parallelism
- Implicit waits are disabled; every interaction funnels through **explicit,
  condition-based waits** (`waitForDisplayed`, `waitForClickable`, `waitUntil`
  predicates) that poll for the *actual* post-render state (e.g. "badge == 3"),
  rather than fixed sleeps.
- Specs are **isolated and side-effect-free**, enabling parallel execution
  (`maxInstances`, verified running 4 workers). A **GitHub Actions workflow**
  (`.github/workflows/ci.yml`) runs the suite headless with 4 parallel workers
  on every push/PR and uploads failure screenshots as build artifacts.

### Robustness — data management, exceptions, logging
- **Test-data management**: all data centralised under `test/data` and
  `test/config`; shipping data is generated with a seed for parallel-safe runs.
- **Exception handling**: helpers fail fast with descriptive messages
  (`Unknown product…`, `Cart line not found…`); a PNG screenshot is saved to
  `errorShots/` on every test failure via the `afterTest` hook for triage.
- **Logging**: a leveled logger narrates each test and step; enable verbose
  output with `DEBUG=true`.

### No hard-coded values (explicit requirement)
- The base URL, timeouts and run mode live **only** in `test/config/env.ts`
  (env-overridable). Routes, tax rate, categories, sort options and user-facing
  copy live **only** in `test/config/constants.ts`. Credentials and product data
  live **only** in `test/data`. Specs and page objects reference these — they
  contain no literal URLs, prices, counts, or messages.

---

## 7. Application facts captured during exploration

- **Accepted users** (password `test_sauce` for all): `swift_tester` (standard),
  `vault_locked` (locked out), `buggy_agent`, `mirage_user`.
- **Catalogue**: 12 products across categories — apparel (5), accessories (4),
  gear (2), books (1).
- **Sort options**: Name A→Z, Name Z→A, Price Low→High, Price High→Low.
- **Pricing rule**: `tax = round(subtotal × 8%)`, `total = subtotal + tax`.

---

## 8. Test cases

> IDs map 1:1 to the `it(...)` titles in the specs. Unless stated, the standard
> account `swift_tester` is used.

### TS-LOGIN — Authentication (`login.spec.ts`)

| ID            | Title                                            | Steps                                                | Expected result |
| ------------- | ------------------------------------------------ | ---------------------------------------------------- | --------------- |
| TS-LOGIN-01   | Brand shown on login page                        | Open login page                                      | Title reads "SwiftShop" |
| TS-LOGIN-02   | Accepted-account matrix (data-driven ×4)         | Log in as each accepted account                      | `swift_tester`/`buggy_agent`/`mirage_user` reach inventory and the header shows the username; `vault_locked` is rejected with the locked-out message |
| TS-LOGIN-03   | Negative logins (data-driven ×3)                 | Wrong password / unknown user / empty credentials    | Correct error shown ("…do not match…" / "Username is required") |
| TS-LOGIN-04   | Password masking & reveal                        | Inspect field, toggle visibility                     | Masked by default; revealed after toggle |

### TS-PRODUCTS — Inventory (`products.spec.ts`)

| ID             | Title                          | Steps                                  | Expected result |
| -------------- | ------------------------------ | -------------------------------------- | --------------- |
| TS-PRODUCTS-01 | Total catalogue count          | Land on inventory                      | 12 items shown |
| TS-PRODUCTS-02 | Category filter (data-driven ×5)| Select each category                  | Item count **and** the visible names match the catalogue (all=12, apparel=5, accessories=4, gear=2, books=1) |
| TS-PRODUCTS-03 | Sort Name A→Z                  | Select "Name: A to Z"                  | Names ascending |
| TS-PRODUCTS-04 | Sort Name Z→A                  | Select "Name: Z to A"                  | Names descending |
| TS-PRODUCTS-05 | Sort Price Low→High            | Select "Price: Low to High"            | Prices ascending |
| —              | Sort Price High→Low            | *(broken — see BUG-004 in `bugs.spec.ts`)* | — |

### TS-CART — Cart & quantity (`cart.spec.ts`)

| ID          | Title                                  | Steps                                          | Expected result |
| ----------- | -------------------------------------- | ---------------------------------------------- | --------------- |
| TS-CART-01  | Initial empty state & continue shopping| Open cart, click Continue Shopping             | Empty message shown, badge 0, returns to inventory |
| TS-CART-02  | Add multiple items                     | Add 3 products, open cart                       | 3 lines, badge 3, each shows correct unit & line total |
| TS-CART-03  | Increase quantity                      | `+` on a line                                  | Qty 2, line total = price×2, badge updates |
| TS-CART-04  | Decrease quantity                      | Add qty 3, then `-`                             | Qty 2, line total = price×2, badge updates |
| TS-CART-05  | Remove item                            | Remove one of two items                        | 1 line remains, badge 1 |

### TS-PRICING — Pricing logic (`pricing.spec.ts`)

Cart used: Backpack ×2, Fleece Jacket ×1, QA Sticker Pack ×3.

| ID            | Title                              | Expected result |
| ------------- | --------------------------------- | --------------- |
| TS-PRICING-01 | Line total = unit price × qty      | Each line matches |
| TS-PRICING-02 | Subtotal = Σ line totals           | UI subtotal matches independent sum |
| TS-PRICING-03 | Tax = 8% of subtotal (rounded)     | UI tax matches computed tax |
| TS-PRICING-04 | Total = subtotal + tax             | UI total matches |
| TS-PRICING-05 | Full manual recalculation          | Subtotal, tax and total all match values derived purely from catalogue data |

### TS-CHECKOUT — Checkout journey (`checkout.spec.ts`)

| ID             | Title                                   | Steps                                              | Expected result |
| -------------- | --------------------------------------- | -------------------------------------------------- | --------------- |
| TS-CHECKOUT-01 | Cart total carried into preview         | Proceed to checkout                                | Preview total = cart total; title "Checkout" |
| TS-CHECKOUT-02 | Field validation (data-driven ×2)       | Submit with last name / postal code missing        | Correct field error shown, stays on form |
| TS-CHECKOUT-03 | Order summary correctness               | Fill valid shipping, continue                      | Items, shipping line, subtotal/tax/total all correct and total = cart total |
| TS-CHECKOUT-04 | Finish → confirmation                   | Click Finish                                       | "Order Placed!" confirmation with a message |

### TS-E2E — Full journey (`e2e.spec.ts`)

| ID        | Title                                          | Coverage |
| --------- | ---------------------------------------------- | -------- |
| TS-E2E-01 | Full filtered purchase, login → confirmation   | Login → verify count → filter → add (qty on product page) → cart → adjust qty → validate pricing → checkout → summary → finish → confirm |

### TS-BUG — Defect regressions (`bugs.spec.ts`, run via `npm run test:bugs`)

These assert the **correct** behaviour and therefore **fail while the bugs are
open** — each failure is the automated proof of a ticket in `BUGS.md`. They are
excluded from the default suite so it stays green.

| ID       | Asserts (expected, correct behaviour)                                  | Ticket  |
| -------- | --------------------------------------------------------------------- | ------- |
| BUG-001  | `mirage_user` cart badge equals the real item count                    | BUG-001 |
| BUG-002  | First-name validation message references the First Name field          | BUG-002 |
| BUG-003  | Cart is emptied after an order is placed                               | BUG-003 |
| BUG-004  | "Price: High to Low" sorts prices in descending order                  | BUG-004 |

---

## 9. Notes

- The default suite (`npm test`) is fully green; `npm run test:bugs` is the
  intentionally-red defect suite.
- Failure screenshots and logs aid triage; run with `DEBUG=true` for step-level logs.
