# Testing Report

**IT 233 Object-Oriented Programming Final Project**
**Project:** Inventory Management System
**Developer:** Joshua B. Palamos

---

## 1. Test environment

| Item | Value |
| --- | --- |
| Operating system | Windows 11 |
| Node.js | v22.17.0 |
| npm | Bundled with Node 22 |
| Browser | Google Chrome 158 |
| Database | SQLite via `better-sqlite3` 12.4.1 |
| Server | Express 4 on `http://localhost:3000` |
| Seed state | 4 suppliers, 12 products, 15 transactions |

Before the final test run:

```bash
npm run db:setup
npm start
```

---

## 2. Automated suites (112 checks)

### 2.1 Model and OOP checks — 45/45 passed

Command:

```bash
npm run test:models
```

No server or database is needed. The suite imports the model classes directly.

| Area | Checks | Result |
| --- | --- | --- |
| Inheritance | 1 | Pass |
| Perishable expiry status | 4 | Pass |
| Polymorphic valuation | 4 | Pass |
| Polymorphic display details | 3 | Pass |
| Encapsulation and validated setters | 4 | Pass |
| Composition, search, filters | 13 | Pass |
| Inventory mutation (`replace`, `remove`, `find`) | 3 | Pass |
| Factory mapping and form parsing | 8 | Pass |
| Static members | 2 | Pass |
| Immutable transaction | 3 | Pass |
| Supplier validation | 1 | Pass |
| **Total** | **45** | **0 failed** |

Final console line:

```text
45 passed, 0 failed
```

### 2.2 API checks — 37/37 passed

Command (server must be running):

```bash
npm run test:api
```

The suite creates its own product and supplier, then deletes them. It does not
modify the seed records.

| Area | Checks | Result |
| --- | --- | --- |
| Health and static frontend | 3 | Pass |
| Read endpoints / joined fields | 3 | Pass |
| Create product + initial stock | 3 | Pass |
| Product validation (400/409) | 6 | Pass |
| Update product / 404 | 2 | Pass |
| Stock in, stock out, insufficient stock | 5 | Pass |
| Movement filters and limits | 4 | Pass |
| Supplier CRUD | 4 | Pass |
| Supplier delete rules | 2 | Pass |
| Product delete and cascade | 1 | Pass |
| General API errors | 4 | Pass |
| **Total** | **37** | **0 failed** |

Final console line:

```text
37 passed, 0 failed
```

Notable assertions:

- Duplicate SKU → `409`.
- Blank name → `400`.
- Invalid product type → `400`.
- Perishable without expiry → `400`.
- Unknown supplier → `400`.
- Stock Out of 999 → `400`, quantity stays `3`.
- Supplier with products → `409`.
- Unknown route → `404` JSON.
- Malformed JSON → `400`.
- Product delete → `404` on re-read and empty history.

### 2.3 End-to-end browser checks — 30/30 passed

The browser suite used the Chrome DevTools Protocol against the live application.
It exercised the real UI and checked the API/database afterwards.

| Area | Checks | Result |
| --- | --- | --- |
| Initial load and row counts | 4 | Pass |
| Theme toggle and persistence | 4 | Pass |
| Search, result counter, clear filters | 3 | Pass |
| Draft save, restore, discard | 2 | Pass |
| Create product + initial stock | 2 | Pass |
| Edit product (name/price, quantity unchanged) | 2 | Pass |
| Stock Out and history | 2 | Pass |
| Insufficient stock error and unchanged quantity | 2 | Pass |
| Dashboard and report refresh | 4 | Pass |
| Supplier delete blocked | 1 | Pass |
| Product delete + cascade | 2 | Pass |
| No uncaught page errors / console errors | 2 | Pass |
| **Total** | **30** | **0 failed** |

Final console line:

```text
30 passed, 0 failed
```

### 2.4 Database after testing

The final health check returned:

```json
{
  "ok": true,
  "database": "inventory.db",
  "counts": {
    "suppliers": 4,
    "products": 12,
    "transactions": 15
  }
}
```

No `TST-*` products remained.

---

## 3. HTTP status coverage

| Status | Automated evidence | Manual evidence |
| --- | --- | --- |
| `200` | All GET/PUT checks | Normal reads and edits |
| `201` | Product, supplier, movement creation | UI create flows |
| `204` | Product/supplier delete | UI delete flows |
| `400` | Invalid SKU/name/type/expiry/date/quantity, malformed JSON | Validation messages |
| `404` | Missing product, unknown route | Search/navigate missing record |
| `409` | Duplicate SKU/name, supplier with products | Blocked supplier delete toast |
| `500` | Central error middleware in `server/server.js` | Code inspection; generic message for unexpected errors |

---

## 4. Manual test table

Legend: **P** = pass, **F** = fail. “Actual” reflects the observed result in the
final run. Test data was removed after the run.

### 4.1 Products

| ID | Scenario | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| P-01 | Load product list | Open app → Products | 12 rows, “Showing 12 of 12 product(s)” | 12 rows and correct counter | P |
| P-02 | Add general product | Add product → fill valid fields, qty 5, reorder 10 → Save | Success toast, new low-stock row, API record | Created with qty 5, low-stock badge | P |
| P-03 | Initial stock transaction | After P-02, open Stock Movements history | One `IN` row with remark “Initial stock” | Exactly one `IN` row | P |
| P-04 | Missing expiry on perishable | Add product → type Perishable → leave expiry blank → Save | Inline error about expiry date; no record | Error shown, no record | P |
| P-05 | Duplicate SKU | Add product → use existing `PRD-2026-001` → Save | 409 message “already used” | Friendly error toast | P |
| P-06 | Short SKU | Enter `AB` → Save | Error: SKU must be 3–30 characters | Inline error shown | P |
| P-07 | Blank product name | Enter spaces as name → Save | Error: Product name is required | Inline error shown | P |
| P-08 | Negative price | Enter `-1` → Save | Error: Unit price must be 0 or greater | Inline error shown | P |
| P-09 | Edit product | Edit created product → change name and price → Save | Updated row and API; quantity unchanged | Name/price changed, qty unchanged | P |
| P-10 | Quantity locked on edit | Open Edit on any product | Quantity input disabled; hint points to Stock Movements | Disabled and hint visible | P |
| P-11 | Delete product | Delete created product → confirm | Success toast; row removed; history removed | Removed; API 404; history empty | P |
| P-12 | Search by name | Search `milk` | One Fresh Milk row | One row | P |
| P-13 | Search by SKU | Search `ELP-2026` | Four electronic rows | Four rows | P |
| P-14 | Search by supplier | Search `cebu` | Products from Cebu Grocers | Matching rows | P |
| P-15 | Filter by type | Type = Electronic | Four electronic products | Four rows | P |
| P-16 | Filter by supplier | Supplier = Leyte Electronics Hub | Only that supplier's products | Correct rows | P |
| P-17 | Filter by stock status | Stock = Low Stock | 5 low-stock products | 5 rows | P |
| P-18 | Filter by expiry | Expiry = Expired | Corned Beef only | One row | P |
| P-19 | Clear filters | Click Clear filters | All 12 rows; counter reset | 12 rows | P |
| P-20 | Empty search state | Search `zzzz` | Empty-state message | Message shown | P |
| P-21 | Saved filters | Set filters → reload | Same filters restored | Restored | P |
| P-22 | Draft restore | Add product → type name/SKU → reload → Add product | Draft note and values restored | Restored | P |
| P-23 | Discard draft | Click Clear draft | Form cleared; note hidden | Cleared | P |

### 4.2 Suppliers

| ID | Scenario | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| S-01 | Add supplier | Add supplier → valid name/contact → Save | Success toast; row appears with 0 products | Created | P |
| S-02 | Edit supplier | Edit supplier → change contact/phone → Save | Updated row and API | Updated | P |
| S-03 | Duplicate supplier | Add with existing name (different case) | 409 “already exists” | Error shown | P |
| S-04 | Invalid email | Add supplier → email `not-an-email` | 400 friendly email error | Error shown | P |
| S-05 | Delete unused supplier | Delete test supplier → confirm | Success; row removed | Deleted | P |
| S-06 | Delete supplier with products | Delete Cebu Grocers Trading → confirm | 409 toast “still linked”; supplier remains | Blocked correctly | P |

### 4.3 Stock movements

| ID | Scenario | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| M-01 | Stock In | Select product → IN → qty 2 → Record | Success; quantity +2; history row | Updated | P |
| M-02 | Stock Out | Select product → OUT → qty 2 → Record | Success; quantity −2; history row | Updated | P |
| M-03 | Insufficient stock | OUT 999 → Record | Inline error + toast; quantity unchanged | Rejected and unchanged | P |
| M-04 | Zero quantity | qty 0 → Record | Error: quantity must be 1 or greater | Rejected | P |
| M-05 | Missing product | Leave product blank → Record | Error: select a product first | Rejected | P |
| M-06 | Filter by product | Choose product → Apply filters | Only that product's movements | Correct rows | P |
| M-07 | Filter by type | Type = OUT → Apply filters | Only OUT rows | Correct rows | P |
| M-08 | Filter by date | From/to today → Apply filters | Today's movements only | Correct rows | P |
| M-09 | Clear movement filters | Click Clear | Full history restored | Restored | P |
| M-10 | Live summary | Select Fresh Milk → OUT → qty 2 | Shows 8 on hand, 6 after stock-out | Correct summary | P |

### 4.4 Dashboard and reports

| ID | Scenario | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| R-01 | Dashboard totals | Open Dashboard | 12 products, 237 units, ₱86,287.00 | Matched | P |
| R-02 | Low-stock count | Dashboard | 5 low-stock items listed | 5 | P |
| R-03 | Expiry count | Dashboard | 2 expiring/expired | 2 | P |
| R-04 | Recent movements | Dashboard | Six newest movements | Displayed | P |
| R-05 | Valuation by type | Reports | Perishable ₱19,180; Electronic ₱35,997; General ₱31,110 | Matched | P |
| R-06 | Perishable markdown | Reports → Fresh Milk | ₱380.00 with 50% markdown note | Matched | P |
| R-07 | Expired zero value | Reports → Corned Beef | ₱0.00, “Expired stock has zero value” | Matched | P |
| R-08 | Low-stock report | Reports | Same 5 products as dashboard | Matched | P |
| R-09 | Expiry report | Reports | Fresh Milk (Expiring Soon), Corned Beef (Expired) | Matched | P |
| R-10 | Print report | Reports → Print report | Print preview hides navigation/buttons | Correct preview | P |

### 4.5 UI, persistence, and errors

| ID | Scenario | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| U-01 | Theme toggle | Click Dark mode | Immediate dark theme | Applied | P |
| U-02 | Theme persistence | Toggle dark → reload | Dark theme remains | Persisted | P |
| U-03 | Database status | Header | “Online · 12 products” | Shown | P |
| U-04 | Offline state | Stop server → reload | Offline badge, error toast, helpful table message | Handled | P |
| U-05 | Success toast | Save any valid record | Green success toast | Shown | P |
| U-06 | Error toast | Trigger validation/409 | Red error toast with server message | Shown | P |
| U-07 | Empty table state | Search no match | Empty-state row | Shown | P |
| U-08 | Responsive layout | DevTools 390 px width | Tables scroll; grid becomes one column | Correct | P |
| U-09 | Keyboard close | Open dialog → Esc | Dialog closes | Closed | P |
| U-10 | Skip link | Press Tab on page load | “Skip to content” link appears | Works | P |

### 4.6 API and data integrity

| ID | Scenario | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| A-01 | Invalid id | `GET /api/products/abc` | 400 “Invalid product id” | 400 JSON | P |
| A-02 | Missing product | `GET /api/products/999999` | 404 “Product not found” | 404 JSON | P |
| A-03 | Duplicate SKU | `POST /api/products` with existing SKU | 409 | 409 JSON | P |
| A-04 | Supplier still referenced | `DELETE /api/suppliers/1` | 409 | 409 JSON | P |
| A-05 | Malformed JSON | `POST /api/products` with broken body | 400 “Invalid JSON” | 400 JSON | P |
| A-06 | Unknown API route | `GET /api/does-not-exist` | 404 JSON | 404 JSON | P |
| A-07 | 500 middleware | Code inspection of `server/server.js` | Unexpected errors return generic 500 | Middleware present | P |
| A-08 | Foreign keys | Re-run `npm run db:setup` | 4/12/15 counts, no errors | Success | P |

---

## 5. Requirement coverage

| Requirement | Evidence |
| --- | --- |
| Real CRUD | P-02, P-09, P-11, S-01, S-02, S-05, S-06 |
| Stock In/Out updates quantity + records transaction | M-01, M-02, P-03 |
| Reject insufficient stock | M-03, API suite |
| Low-stock alerts | R-02, R-08 |
| Valuation | R-01, R-05, R-06, R-07 |
| Expiry rules | R-03, R-06, R-07, R-09 |
| Search and filters | P-12 to P-21 |
| Validation messages | P-04 to P-08, S-03, S-04, M-03, M-04 |
| Toasts | U-05, U-06 |
| Empty states | P-20, U-07 |
| Persistence | U-02, P-21, P-22, A-08 |
| HTTP 400/404/409/500 | Section 3 |
| No frontend SQL / only `ApiClient` fetches | Code inspection of `js/` |

---

## 6. Known test limitations

- The 500 response was verified by code inspection of the central error
  middleware, not by deliberately breaking the server during the test run.
- The browser suite depends on Chrome and a local DevTools port; the permanent
  project scripts are the model and API suites.
- Concurrency was not stress-tested; the server is intended for a single local
  user.
- No full screen-reader or cross-browser audit was performed. Chrome was used for
  the recorded checks.

---

## 7. Reproducing the results

```bash
# 1. Clean database
npm run db:setup

# 2. Model checks (no server)
npm run test:models

# 3. Start the server in another terminal
npm start

# 4. API checks
npm run test:api

# 5. Confirm clean data
# Open http://localhost:3000/api/health
```

Expected: **45/45** model checks, **37/37** API checks, and the clean seed counts
**4 / 12 / 15**.
