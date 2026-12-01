# IT 233 Requirement Compliance Checklist

**Project:** Inventory Management System
**Developer:** Joshua B. Palamos
**Course:** IT 233 — Object-Oriented Programming

This checklist maps every project requirement to concrete evidence. File paths are
relative to the project root. “Method / location” gives the exact place to inspect.

---

## 1. Deliverables A–H

| ID | Deliverable | Status | Evidence |
| --- | --- | --- | --- |
| A | Runnable source code | ✅ Complete | `index.html`, `css/`, `js/`, `server/`, `package.json`; verified with `npm start` |
| B | Database files | ✅ Complete | `database/schema.sql`, `database/seed.sql`, `database/setup.js`, generated `database/inventory.db` |
| C | README | ✅ Complete | `README.md` — setup, features, scripts, API, structure, troubleshooting |
| D | OOP matrix | ✅ Complete | `docs/OOP-MATRIX.md` — class inventory, principles, file/method evidence |
| E | PDF-ready documentation | ✅ Complete | `docs/DOCUMENTATION.md` — Mermaid class/ER diagrams, screenshots, captions, appendix; `docs/SOURCE-LISTINGS.md` for full source |
| F | 5–7 minute demo script | ✅ Complete | `docs/DEMO-SCRIPT.md` — timed segments, narration, recovery plan |
| G | Viva / defense cheat sheet | ✅ Complete | `docs/VIVA-CHEATSHEET.md` — 46 Q&A with code references |
| H | Manual testing deliverable | ✅ Complete | `docs/TESTING.md` — automated results + 67 manual test cases |

---

## 2. Mandatory technical requirements

| # | Requirement | Status | Evidence (file → method / location) | Verification |
| --- | --- | --- | --- | --- |
| 1 | HTML/CSS frontend | ✅ | `index.html`, `css/style.css` | Open app; five tabs render. |
| 2 | Vanilla JavaScript ES modules | ✅ | `js/main.js` and all `js/**` files use `import`/`export`; `index.html` uses `type="module"` | Browser loads `/js/main.js`. |
| 3 | Bootstrap allowed, not required | ✅ | Custom CSS only; no CDN | `index.html` has no Bootstrap link. |
| 4 | Node.js + Express backend | ✅ | `server/server.js`, `server/routes/*.js`, `package.json` | `npm start` prints the app/API URLs. |
| 5 | `"type": "module"` | ✅ | `package.json` line 5 | Inspect `package.json`. |
| 6 | SQLite via `better-sqlite3` | ✅ | `server/db.js` (`new Database(DB_PATH)`) | `npm run db:setup` creates `database/inventory.db`. |
| 7 | `schema.sql` | ✅ | `database/schema.sql` | Contains 3 tables, constraints, indexes. |
| 8 | `seed.sql` | ✅ | `database/seed.sql` | Inserts 4 suppliers, 12 products, 15 transactions. |
| 9 | `npm run db:setup` | ✅ | `package.json` → `database/setup.js` | Prints 4 / 12 / 15. |
| 10 | `.env.example` | ✅ | `.env.example` (`PORT`, `DB_PATH`) | No real secrets included. |
| 11 | No secrets in frontend | ✅ | `js/**` contains no credentials; `ApiClient` uses `/api` | `grep` for `password`, `secret`, `DB_PATH` in `js/` returns none. |
| 12 | Schema exactly as specified | ✅ | `database/schema.sql` — `suppliers`, `products`, `stock_transactions` | Compare column list in `docs/DOCUMENTATION.md` §5.2. |
| 13 | `PRAGMA foreign_keys = ON` | ✅ | `server/db.js` line 24; `database/schema.sql` line 4 | Inspect both files. |
| 14 | Prevent deleting suppliers with products | ✅ | `server/routes/suppliers.js` → `DELETE /:id` checks `product_count` and throws 409; `ON DELETE RESTRICT` in schema | UI: Suppliers → Delete Cebu Grocers → error toast. |
| 15 | At least 4 suppliers | ✅ | `database/seed.sql` lines 5–9 | `GET /api/suppliers` returns 4. |
| 16 | At least 12 products | ✅ | `database/seed.sql` lines 11–30 | `GET /api/products` returns 12. |
| 17 | All 3 product types | ✅ | Seed: 4 perishable, 4 electronic, 4 general | `npm run db:setup` prints the breakdown. |
| 18 | At least 15 transactions | ✅ | `database/seed.sql` lines 34–49 | 15 rows; 12 IN, 3 OUT. |
| 19 | 8 model classes + factory | ✅ | `Product`, `PerishableProduct`, `ElectronicProduct`, `GeneralProduct`, `Supplier`, `StockTransaction`, `Inventory`, `ProductFactory` in `js/models/` | See `docs/OOP-MATRIX.md` §1. |
| 20 | Stock In/Out updates quantity + records transaction | ✅ | `server/routes/transactions.js` → `POST /` (`db.transaction`) | UI: Stock Movements; API test M-01/M-02. |
| 21 | Reject insufficient stock | ✅ | `Product.removeStock()`, `TransactionService.#record()`, `server/routes/transactions.js` stock check | UI: OUT 999 → error, quantity unchanged. |
| 22 | Low-stock alerts | ✅ | `Product.isLowStock()`, `Inventory.getLowStockProducts()`, `dashboardUI.renderLowStock()` | Dashboard shows 5 low-stock items. |
| 23 | Inventory valuation | ✅ | `Product.calculateStockValue()` + overrides; `Inventory.getTotalValue()` / `getValueByType()`; `reportsUI.js` | Dashboard ₱86,287.00; reports by type. |
| 24 | Expiry rules | ✅ | `PerishableProduct.getDaysUntilExpiry()`, `isExpired()`, `isExpiringSoon()`, `calculateStockValue()` | Fresh Milk ₱380; Corned Beef ₱0. |
| 25 | Search by name/SKU/supplier | ✅ | `Inventory.search()` | Search `milk`, `ELP-2026`, `cebu`. |
| 26 | Filter by type | ✅ | `Inventory.filterBy({ productType })`, `productsUI.js` | Type = Electronic → 4 rows. |
| 27 | Filter by supplier | ✅ | `Inventory.filterBy({ supplierId })` | Supplier filter works. |
| 28 | Filter by stock status | ✅ | `Inventory.filterBy({ stockStatus })` | Low Stock → 5 rows. |
| 29 | Filter by expiry | ✅ | `Inventory.filterBy({ expiryStatus })` | Expired → Corned Beef. |
| 30 | Business logic in JS classes | ✅ | `js/models/*.js` | No business rules in `index.html`. |
| 31 | Services layer | ✅ | `js/services/ProductService.js`, `SupplierService.js`, `TransactionService.js` | UI imports services, not `fetch`. |
| 32 | `ApiClient` | ✅ | `js/database/ApiClient.js`; exported `apiClient` | Only frontend file containing `fetch(`. |
| 33 | UI never calls `fetch()` or SQL | ✅ | `grep` in `js/ui/` shows no `fetch`/`SELECT` | Inspect `js/ui/*.js`. |
| 34 | `localStorage` only for theme, filters, draft | ✅ | `js/main.js` (`theme`), `productsUI.js` (`productFilters`, `productDraft`), `StorageHelper` (`ims:` prefix) | Application data always reloads from API. |

---

## 3. Mandatory OOP requirements

| # | Requirement | Status | Evidence | Beginner explanation |
| --- | --- | --- | --- | --- |
| 35 | Encapsulation | ✅ | `#private` fields + validated setters in `Product`, `Supplier`, `StockTransaction`, services; `Object.freeze(this)` | Data is locked inside the object; only approved methods can change it. |
| 36 | Inheritance | ✅ | `PerishableProduct`, `ElectronicProduct`, `GeneralProduct` → `extends Product`, `super()` | Child classes reuse the parent’s common code. |
| 37 | Polymorphism | ✅ | `calculateStockValue()`, `getStockStatus()`, `getExpiryStatus()`, `getDisplayDetails()`, `getHandlingNotes()` overrides; `Inventory.getTotalValue()` loop | Same method call, different result per product type. |
| 38 | Abstraction | ✅ | `ProductFactory`, services, `ApiClient`, `Inventory.filterBy()` | Callers use a simple method and do not need to know the details. |
| 39 | Composition | ✅ | `Inventory` → `Product[]`; `Product` → `Supplier`; `ProductService` → `Inventory`; `TransactionService` → `ProductService` | Objects are built from other objects (“has-a”). |
| 40 | Static members | ✅ | `Product.LOW_STOCK_DEFAULT`, `Product.TYPES`, `Product.generateSku()`, `PerishableProduct.EXPIRING_SOON_DAYS`, `MARKDOWN_RATE`, `StockTransaction.TYPES`, `StorageHelper.PREFIX`, `Notifier` statics | Shared values/methods belong to the class, not one instance. |
| 41 | `try` / `catch` / `throw` | ✅ | `Validator` throws; services wrap; UI `try/catch/finally`; routes `next(error)`; `server.js` middleware; `db.transaction` rollback | Errors are caught, explained to the user, and do not corrupt data. |

---

## 4. API and error requirements

| # | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| 42 | HTTP 400 | ✅ | `server/validation.js` → `httpError(400, ...)`; routes for invalid id/body; `server.js` invalid JSON; transaction insufficient stock |
| 43 | HTTP 404 | ✅ | `server/queries.js` → `getProductRow`/`getSupplierRow`; unknown `/api` route in `server.js`; missing product in transactions |
| 44 | HTTP 409 | ✅ | Duplicate SKU in `products.js` → `assertUniqueSku`; duplicate supplier in `suppliers.js` → `assertUniqueName`; supplier with products; SQLite constraint mapper in `server.js` |
| 45 | HTTP 500 | ✅ | `server/server.js` error middleware: unexpected errors log details and return a generic 500 message |
| 46 | Real CRUD | ✅ | Products: `POST/GET/PUT/DELETE`; suppliers: `POST/GET/PUT/DELETE`; movements: `POST/GET` |
| 47 | Toasts | ✅ | `js/utils/Notifier.js`; `productsUI`, `suppliersUI`, `movementsUI` call success/error/info |
| 48 | Validation messages | ✅ | `Validator` messages; `setFormError()` in `js/ui/dom.js`; `.form-error` in `index.html` |
| 49 | Empty states | ✅ | `showEmptyRow()` used by products, suppliers, movements, dashboard, valuation, low-stock, expiry tables |
| 50 | Persistence | ✅ | SQLite file; `localStorage` for theme/filters/draft; verified after reload and restart |

---

## 5. Business rules checklist

| # | Rule | Status | Evidence |
| --- | --- | --- | --- |
| 51 | Product needs a valid supplier | ✅ | `Product` constructor + `set supplier()` |
| 52 | SKU format and uniqueness | ✅ | `Validator.sku()`, `assertUniqueSku()`, DB `UNIQUE COLLATE NOCASE` |
| 53 | Name, price, quantity, reorder validation | ✅ | `Product` setters, `validateProductPayload()` |
| 54 | Perishable requires expiry | ✅ | `PerishableProduct` constructor, `validateProductPayload()`, DB `CHECK` |
| 55 | Electronic warranty 0–120 | ✅ | `ElectronicProduct` setter, `validateProductPayload()` |
| 56 | Positive movement quantity | ✅ | `Validator.positiveInteger()`, `validateTransactionPayload()` |
| 57 | Stock Out cannot exceed stock | ✅ | `removeStock()`, `TransactionService`, server transaction |
| 58 | Initial stock creates `IN` transaction | ✅ | `server/routes/products.js` `POST /` |
| 59 | Quantity not directly editable | ✅ | Edit dialog disables input; `PUT /products/:id` ignores quantity |
| 60 | Product delete cascades history | ✅ | `ON DELETE CASCADE`, `server/routes/products.js` |
| 61 | Supplier delete restricted | ✅ | `ON DELETE RESTRICT`, `server/routes/suppliers.js` |
| 62 | Perishable markdown 50% within 7 days | ✅ | `PerishableProduct.calculateStockValue()` |
| 63 | Expired perishable value 0 | ✅ | `PerishableProduct.calculateStockValue()` |
| 64 | Low stock `quantity <= reorderLevel` | ✅ | `Product.isLowStock()` |
| 65 | Out of stock `quantity === 0` | ✅ | `Product.getStockStatus()` |

---

## 6. UI / UX checklist

| # | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| 66 | Five main sections | ✅ | Dashboard, Products, Suppliers, Stock Movements, Reports in `index.html` |
| 67 | Responsive layout | ✅ | `css/style.css` media queries; `.table-wrap` scrolling |
| 68 | Light/dark theme | ✅ | `data-theme`, `applyTheme()`, `#theme-toggle`, CSS variables |
| 69 | Theme persists | ✅ | `StorageHelper` key `ims:theme`; verified after reload |
| 70 | Saved product filters | ✅ | `FILTER_KEY = 'productFilters'`, `restoreFilters()`, `handleFilterChange()` |
| 71 | Unsaved product draft | ✅ | `DRAFT_KEY = 'productDraft'`, `saveDraft()`, `applyDraft()`, `discardDraft()` |
| 72 | Dialog forms | ✅ | Native `<dialog>` for product, supplier, confirmation |
| 73 | Toast notifications | ✅ | `Notifier` success/error/info; `aria-live` container |
| 74 | Inline validation | ✅ | `#product-form-error`, `#supplier-form-error`, `#movement-error` |
| 75 | Empty states | ✅ | `showEmptyRow()` and friendly messages |
| 76 | Loading/busy states | ✅ | `setBusy()` on submit buttons |
| 77 | Skip link and labels | ✅ | `.skip-link`, `<label>` for every input, `aria-label` on icon buttons |
| 78 | Print-friendly reports | ✅ | `window.print()` + `@media print` rules in `css/style.css` |
| 79 | Developer credit | ✅ | `index.html` footer: `Joshua B. Palamos`; `package.json` author; docs placeholders |

---

## 7. Documentation checklist

| # | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| 80 | README with setup | ✅ | `README.md` §1–§2 |
| 81 | Mermaid class diagram | ✅ | `docs/DOCUMENTATION.md` §6.1; `docs/OOP-MATRIX.md` §2 |
| 82 | Mermaid ER diagram | ✅ | `docs/DOCUMENTATION.md` §5.1 |
| 83 | Architecture diagram | ✅ | `docs/DOCUMENTATION.md` §4.1–§4.2 |
| 84 | Screenshots and captions | ✅ | `docs/SCREENSHOTS.md`; files in `docs/screenshots/`; Figures 1–7 in the report |
| 85 | Screenshot checklist | ✅ | `docs/SCREENSHOTS.md` §2–§3 |
| 86 | Full source listings | ✅ | `docs/SOURCE-LISTINGS.md`, generated by `scripts/generate-source-listings.js` (`npm run docs:source`) |
| 87 | OOP matrix | ✅ | `docs/OOP-MATRIX.md` |
| 88 | Demo script | ✅ | `docs/DEMO-SCRIPT.md` (6:20 target, 5–7 minute range) |
| 89 | Viva cheat sheet | ✅ | `docs/VIVA-CHEATSHEET.md` |
| 90 | Manual testing table | ✅ | `docs/TESTING.md` §4 (67 manual cases) |
| 91 | Automated test evidence | ✅ | `docs/TESTING.md` §2; `scripts/model-test.js`; `scripts/smoke-test.js` |
| 92 | Final compliance checklist | ✅ | This document |

---

## 8. Code quality checklist

| # | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| 93 | Clean, readable code | ✅ | Small modules, consistent naming, no dead code paths |
| 94 | Comments only where helpful | ✅ | Short comments explain “why” (transaction, composition, escaping) |
| 95 | No unused dependencies | ✅ | Only `express`, `better-sqlite3`, `dotenv` |
| 96 | No unused CSS/JS files | ✅ | Every module is imported and used |
| 97 | Beginner-explainable structure | ✅ | Models → services → UI; appendix diagrams and viva definitions |
| 98 | Prepared SQL statements | ✅ | All queries in `server/` use `?` or named parameters |
| 99 | Safe HTML rendering | ✅ | `escapeHtml()` on user data; `textContent` for text updates |
| 100 | Repeatable database setup | ✅ | `database/setup.js` runs schema + seed in one transaction |

---

## 9. How to demonstrate each major item in under 7 minutes

| Minute | Demonstration | Checklist items proven |
| --- | --- | --- |
| 0:00–0:25 | Intro and stack | 1–5 |
| 0:25–1:10 | Dashboard totals and alerts | 15–18, 22–24 |
| 1:10–2:00 | Product search, filters, type details | 25–29, 35–40 |
| 2:00–2:50 | Add product + initial stock | 19, 20, 46, 58 |
| 2:50–3:40 | Stock Out + insufficient stock | 20–21, 41–47 |
| 3:40–4:20 | Supplier delete blocked | 14, 44, 61 |
| 4:20–5:05 | Reports and valuation | 23–24, 62–63 |
| 5:05–5:40 | Theme/persistence | 34, 50, 68–71 |
| 5:40–6:20 | Cleanup, cascade delete, close | 46, 49, 60 |

---

## 10. Final verification commands

```bash
npm run db:setup
npm run test:models
npm start
# in a second terminal:
npm run test:api
npm run demo:oop
npm run docs:source
```

Expected results:

- Database: **4 suppliers, 12 products, 15 transactions**.
- Model checks: **45 passed, 0 failed**.
- API checks: **37 passed, 0 failed**.
- Browser checks: **30 passed, 0 failed** (recorded in `docs/TESTING.md`).
- Source listings regenerate without errors.

---

## 11. Sign-off

| Item | Name / Section | Date |
| --- | --- | --- |
| Student | Joshua B. Palamos | ______________ |
| Instructor | ______________________________ | ______________ |

**Student declaration:** I confirm that this project is my own work and that the
features described in this checklist are implemented in the submitted source code.

**Signature:** ______________________________
