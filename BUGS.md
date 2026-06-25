# SwiftShop — Defect Report

Bugs discovered while automating the SwiftShop QA assessment app
(`https://qa-task--oyettijon.replit.app`). Each ticket has a matching automated
regression in [`test/specs/bugs.spec.ts`](./test/specs/bugs.spec.ts)
(run with `npm run test:bugs`) that asserts the **correct** behaviour and will
go green once the defect is fixed.

| ID      | Title                                                              | Severity | Area      | Affected user(s)   |
| ------- | ----------------------------------------------------------------- | -------- | --------- | ------------------ |
| BUG-001 | Cart badge count is inflated by 1 for `mirage_user`               | High     | Cart/Header | `mirage_user`     |
| BUG-002 | Checkout first-name validation shows the wrong field name         | Medium   | Checkout  | All users          |
| BUG-003 | Cart is not cleared after an order is placed                      | High     | Checkout/Cart | All users      |
| BUG-004 | "Price: High to Low" sort does not sort (stays ascending)         | Medium   | Products  | All users          |

---

## BUG-001 — Cart badge count is inflated by 1 for `mirage_user`

- **Severity:** High
- **Priority:** P1
- **Component:** Header / cart badge
- **Environment:** `https://qa-task--oyettijon.replit.app`, Chrome 149, account `mirage_user`
- **Automated check:** `bugs.spec.ts › BUG-001`

**Description**
When logged in as `mirage_user`, the cart badge in the header displays a count
that is **one higher than the actual number of items in the cart**. The cart page
contents, line quantities and all price totals are correct — only the header
badge is wrong. The same flow with `swift_tester` / `buggy_agent` shows the
correct count, so this is specific to `mirage_user`.

**Steps to reproduce**
1. Log in as `mirage_user` / `test_sauce`.
2. On the products page, add a single item (e.g. *Sauce Labs Backpack*, quantity 1).
3. Observe the cart badge in the header.

**Expected result**
Cart badge shows **1** (one unit added).

**Actual result**
Cart badge shows **2**. The offset persists for every subsequent change
(add another → badge 3 while cart has 2, etc.). Opening the cart confirms the
real quantity is one less than the badge.

**Impact**
Misleads the user about cart contents and undermines trust in totals;
high-visibility on every page.

---

## BUG-002 — Checkout first-name validation shows the wrong field name

- **Severity:** Medium
- **Priority:** P2
- **Component:** Checkout — shipping information form
- **Environment:** `https://qa-task--oyettijon.replit.app`, Chrome 149, all accounts
- **Automated check:** `bugs.spec.ts › BUG-002`

**Description**
On the checkout shipping form, submitting with the **First Name** field empty
shows a validation error that reads **"Last Name is required"** instead of
**"First Name is required"**. The error is wired to the correct field
(`data-test="first-name-error"`) but the message text is wrong (copy/paste error).

**Steps to reproduce**
1. Log in, add any item, open the cart, click **Proceed to Checkout**.
2. Leave **First Name** blank; fill Last Name and Postal Code.
3. Click **Continue**.

**Expected result**
The first-name field error reads **"First Name is required"**.

**Actual result**
The first-name field error reads **"Last Name is required"**.
(The last-name and postal-code messages are correct.)

**Impact**
Confusing validation guidance; the user may not realise which field to correct.

---

## BUG-003 — Cart is not cleared after an order is placed

- **Severity:** High
- **Priority:** P1
- **Component:** Checkout completion / cart state
- **Environment:** `https://qa-task--oyettijon.replit.app`, Chrome 149, all accounts
- **Automated check:** `bugs.spec.ts › BUG-003`

**Description**
After successfully completing an order ("Order Placed!" confirmation), the cart
is **not emptied**: the header badge still shows the purchased quantity and the
cart page still lists the ordered items. A subsequent checkout would re-order the
same items.

**Steps to reproduce**
1. Log in, add an item, open the cart, **Proceed to Checkout**.
2. Fill valid shipping info, **Continue**, then **Finish**.
3. Observe the "Order Placed!" page header badge.
4. Click **Cart**.

**Expected result**
After the order is placed the cart is empty — badge cleared (0/hidden) and the
cart page shows "Your cart is empty".

**Actual result**
The badge still shows the ordered quantity and the cart page still contains the
ordered items.

**Impact**
Risk of accidental duplicate orders; incorrect cart state after purchase.

---

## BUG-004 — "Price: High to Low" sort does not sort (stays ascending)

- **Severity:** Medium
- **Priority:** P2
- **Component:** Products — sort control
- **Environment:** `https://qa-task--oyettijon.replit.app`, Chrome 149, all accounts
- **Automated check:** `bugs.spec.ts › BUG-004`

**Description**
Selecting **"Price: High to Low"** in the sort dropdown does not reorder the
products in descending price order — the list remains in **ascending** price
order, identical to "Price: Low to High". The `<select>` value updates correctly
to `price-high`, but the rendered order is wrong. The other three sort options
(Name A→Z, Name Z→A, Price Low→High) work correctly.

**Steps to reproduce**
1. Log in and go to the products page.
2. Open the sort dropdown and select **"Price: High to Low"**.
3. Read the product prices top to bottom.

**Expected result**
Prices descending: `$49.99, $44.99, $29.99, … $4.99`.

**Actual result**
Prices ascending: `$4.99, $7.99, $8.99, … $49.99` (same as Low→High).

**Impact**
Users cannot sort to find the most expensive items first; sort feature partially
non-functional.
