# 5–7 Minute Demonstration Script

**IT 233 Object-Oriented Programming Final Project**
**Project:** Inventory Management System
**Developer:** Joshua B. Palamos
**Target duration:** 6 minutes 20 seconds (safe range: 5–7 minutes)

This script is written for a live demonstration. Speak naturally; the timings are
guides, not strict limits. Every click has an expected result so you can recover
if something goes wrong.

---

## Before the demo (do this 5 minutes early)

1. Open a terminal in the project folder.
2. Reset the database so the numbers match this script:
   ```bash
   npm run db:setup
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open <http://localhost:3000> in Chrome or Edge.
5. Confirm the header shows **Online · 12 products**.
6. Keep a second terminal ready with `npm run demo:oop` in case the browser fails.
7. **Do not** open the product dialog before the demo; the draft may be restored.

> PowerShell reminder: use `npm.cmd` if `npm` is blocked.

---

## 0:00–0:25 — Introduction

**Say:**

> “Good morning/afternoon. My project is an Inventory Management System for a
> small store. It uses HTML, custom CSS, and vanilla JavaScript on the frontend,
> Node.js and Express on the server, and SQLite for storage. The business logic
> is object-oriented: one `Product` base class and three subclasses for
> perishable, electronic, and general products.”

**Show:** the header, the five tabs, and the footer credit.

---

## 0:25–1:10 — Dashboard overview

**Click:** **Dashboard** (it is already active).

**Say:**

> “The dashboard reads live data from SQLite. There are 12 products, 237 units on
> hand, and a total value of ₱86,287. Five items are at or below their reorder
> level, and two perishables need attention: Fresh Milk is expiring in five days,
> and Corned Beef is already expired.”

**Point to:**

- **Total products** card: 12.
- **Total stock value:** ₱86,287.00.
- **Low-stock items:** 5.
- **Expiring / expired:** 2.
- **Low-stock alerts** list: Fresh Milk, Corned Beef, USB-C Charger, LED Desk Lamp, Ballpoint Pen.
- **Recent transactions**: the newest movement is the defective LED Desk Lamp return.

**Say:**

> “These totals are not hard-coded. `Inventory.getTotalValue()` loops over the
> product objects and calls `calculateStockValue()` on each one. Each subclass
> answers that method differently — that is polymorphism.”

---

## 1:10–2:00 — Products, search, and type-specific rules

**Click:** **Products**.

**Do:** type `milk` in the search box.

**Say:**

> “Search goes through `Inventory.search()`, which checks the product name, SKU,
> category, and supplier name. It is case-insensitive.”

**Point to:** the single Fresh Milk row.

**Say:**

> “Fresh Milk is a `PerishableProduct`. Its status shows **Low Stock • Expiring
> Soon**, and its stock value is ₱380 instead of the standard 8 × ₱95 = ₱760,
> because the perishable class applies a 50% markdown when the item expires
> within seven days.”

**Click:** **Clear filters**.

**Do:** change **Type** to `Electronic`.

**Say:**

> “The same filter method can combine type, supplier, stock status, and expiry.
> Electronic products show a warranty badge instead of an expiry badge.”

**Click:** **Clear filters**.

**Say:**

> “Each subclass overrides `getDisplayDetails()` and `getHandlingNotes()`, so the
> table shows type-specific information without any `if (type === ...)` checks in
> the UI.”

---

## 2:00–2:50 — Create a product (real CRUD + initial stock)

**Click:** **Add product**.

**Fill in:**

| Field | Value |
| --- | --- |
| SKU | `TST-DEMO-001` |
| Product name | `Demo Product` |
| Type | `General` |
| Category | `Demonstration` |
| Unit price | `100` |
| Quantity | `5` |
| Reorder level | `10` |
| Supplier | `Tacloban General Merchandise` |

**Say:**

> “The form is a native dialog. The model validates every field before the API is
> called: SKU format, duplicate SKU, required name, non-negative price, whole
> number quantity, and supplier existence.”

**Click:** **Save product**.

**Expected:** success toast “Product added successfully.” The new row appears with
status **Low Stock** because 5 ≤ 10.

**Say:**

> “The product is in SQLite now. Because I entered an initial quantity of five,
> the server also created an `IN` stock transaction with the remark **Initial
> stock**. That keeps the movement history consistent from day one.”

---

## 2:50–3:40 — Stock Out and insufficient-stock protection

**Click:** **Stock Movements**.

**Do:**

1. Select **Demo Product (TST-DEMO-001)**.
2. Choose **Stock Out**.
3. Enter quantity `3`.
4. Enter remarks `Demo sale`.
5. Click **Record movement**.

**Expected:** success toast “Stock-out recorded successfully.” The history row
appears, and the product quantity is now 2.

**Say:**

> “The server updates the quantity and inserts the history row inside one SQLite
> transaction. If either step fails, both are rolled back.”

**Do:**

1. Enter quantity `999`.
2. Click **Record movement**.

**Expected:** red inline message and error toast:

```text
Insufficient stock: only 2 unit(s) of "Demo Product" available.
```

**Say:**

> “The stock check runs on the client for a fast message, and again on the server
> inside the transaction. The quantity is still 2 — the failed request changed
> nothing.”

---

## 3:40–4:20 — Supplier deletion is blocked

**Click:** **Suppliers**.

**Do:** click **Delete** on **Cebu Grocers Trading**, then confirm.

**Expected:** error toast:

```text
Cannot delete "Cebu Grocers Trading": 2 product(s) are still linked to this supplier.
```

**Say:**

> “The API returns HTTP 409 Conflict because products still reference this
> supplier. The database also uses `ON DELETE RESTRICT` as a second safety net.
> Deleting an unused supplier works normally.”

---

## 4:20–5:05 — Reports and polymorphic valuation

**Click:** **Reports**.

**Say:**

> “The report shows the same polymorphic valuation grouped by type. Perishables
> use the markdown/expired rules, while electronics and general products use the
> standard price × quantity formula. The low-stock report includes our demo
> product, and the expiry report lists Fresh Milk and Corned Beef.”

**Point to:** the **Rule applied** column in the valuation table, for example
“Expiring soon: 50% markdown applied” and “Expired stock has zero value”.

**Say:**

> “The print button uses CSS print rules, so this can be printed or saved as a PDF
> without the navigation and buttons.”

---

## 5:05–5:40 — Persistence and theme

**Click:** **Dark mode** in the header.

**Say:**

> “The theme is saved in `localStorage` under a namespaced key. Let me reload.”

**Press:** `F5`.

**Expected:** the dark theme remains; the database status returns to Online with
13 products (the demo product is still there).

**Say:**

> “The product data comes from SQLite, not the browser. Only the theme, saved
> filters, and an unsaved product draft use `localStorage`. No SQL or secrets are
> stored in the browser.”

**Click:** **Light mode** to return to the original theme.

---

## 5:40–6:20 — Clean up and close

**Click:** **Products**.

**Do:** click **Delete** on **Demo Product**, then confirm.

**Expected:** success toast; the row disappears; product count returns to 12.

**Say:**

> “Deleting the product also removes its stock history through `ON DELETE
> CASCADE`. The database is back to the clean seed state: 4 suppliers, 12
> products, and 15 transactions. Running `npm run db:setup` resets everything at
> any time.”

**Close:**

> “To summarize: the project has real CRUD, atomic stock movements, type-specific
> OOP rules, validation on both layers, friendly errors, and complete
> documentation. Thank you. I’m ready for questions.”

---

## Timing summary

| Segment | Time | Cumulative |
| --- | --- | --- |
| Introduction | 0:25 | 0:25 |
| Dashboard | 0:45 | 1:10 |
| Products and filters | 0:50 | 2:00 |
| Create product | 0:50 | 2:50 |
| Stock Out + error | 0:50 | 3:40 |
| Supplier delete blocked | 0:40 | 4:20 |
| Reports | 0:45 | 5:05 |
| Persistence and theme | 0:35 | 5:40 |
| Cleanup and close | 0:40 | 6:20 |

---

## Recovery plan

| Problem | What to do |
| --- | --- |
| Server is offline | Run `npm start`, reload, and continue. The header should show Online. |
| Demo product already exists | Use a different SKU such as `TST-DEMO-002`, or delete the old one first. |
| Numbers do not match (extra products) | Run `npm run db:setup`, restart the server, reload. |
| Browser shows old data | Hard reload with `Ctrl + F5`. |
| Product dialog opens with a draft | Click **Clear draft**, then continue. |
| A toast disappears too quickly | Repeat the action; errors stay longer than successes. |
| Browser fails completely | Run `npm run demo:oop` in the terminal to show polymorphism and encapsulation output. |

---

## Optional 30-second code evidence

If asked to show OOP directly:

```bash
npm run demo:oop
```

Expected highlights:

- The class name changes for each row (`PerishableProduct`, `ElectronicProduct`, `GeneralProduct`).
- The same `calculateStockValue()` call produces different values.
- The valuation rule and handling notes differ by type.
- The final line shows an invalid negative price rejected by a setter.

---

## Cleanup after the demo

```bash
npm run db:setup
```

This restores the original 4 suppliers, 12 products, and 15 transactions. Stop the
server with `Ctrl + C` in its terminal.
