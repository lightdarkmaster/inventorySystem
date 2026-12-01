# Screenshot Checklist and Captions

**IT 233 Object-Oriented Programming Final Project**
**Developer:** Joshua B. Palamos

The screenshots below were captured from the running application with the clean
seed database (4 suppliers, 12 products, 15 transactions). Files are stored in
`docs/screenshots/`.

---

## 1. Captured screenshots

| # | File | Figure caption | What it proves |
| --- | --- | --- | --- |
| 1 | `screenshots/dashboard.png` | **Figure 1.** Dashboard showing 12 products, 237 units on hand, ₱86,287.00 total stock value, 5 low-stock items, and 2 expiring/expired items. | Dashboard statistics, low-stock alerts, recent movements, and live database status. |
| 2 | `screenshots/products.png` | **Figure 2.** Product list with search and filters, type badges, expiry/warranty details, stock status, and polymorphic stock value. | Product CRUD screen, filtering, and type-specific display details. |
| 3 | `screenshots/product-dialog.png` | **Figure 3.** Add Product dialog with SKU generator, supplier selection, quantity, reorder level, and type-specific fields. | Validated form, native dialog, and initial-stock field. |
| 4 | `screenshots/suppliers.png` | **Figure 4.** Supplier list showing contact details and the number of linked products. | Supplier CRUD screen and the data used by the delete-blocking rule. |
| 5 | `screenshots/movements.png` | **Figure 5.** Stock Movements screen with the Stock In/Out form, live stock summary, filters, and movement history. | Atomic stock movement workflow and history. |
| 6 | `screenshots/reports.png` | **Figure 6.** Reports screen with total valuation by type, per-product valuation rules, low-stock report, and expiry report. | Polymorphic valuation and report generation. |
| 7 | `screenshots/dashboard-dark.png` | **Figure 7.** Dashboard in dark mode. | Theme toggle and saved theme preference. |

### Figure 1 — Dashboard

![Figure 1. Dashboard](screenshots/dashboard.png)

### Figure 2 — Products

![Figure 2. Products](screenshots/products.png)

### Figure 3 — Add Product dialog

![Figure 3. Add Product dialog](screenshots/product-dialog.png)

### Figure 4 — Suppliers

![Figure 4. Suppliers](screenshots/suppliers.png)

### Figure 5 — Stock Movements

![Figure 5. Stock Movements](screenshots/movements.png)

### Figure 6 — Reports

![Figure 6. Reports](screenshots/reports.png)

### Figure 7 — Dark mode

![Figure 7. Dark mode](screenshots/dashboard-dark.png)

---

## 2. Additional screenshots to capture during the demonstration

These are useful for the appendices but are not included by default because
they require a temporary test record.

| # | Suggested file | Caption | Steps |
| --- | --- | --- | --- |
| 8 | `validation-error.png` | **Figure 8.** Friendly validation message when the SKU is too short. | Products → Add product → enter `AB` as SKU → Save. Capture the inline red message and toast. |
| 9 | `insufficient-stock.png` | **Figure 9.** Stock Out rejected because only 8 units of Fresh Milk 1L are available. | Stock Movements → choose Fresh Milk 1L → Stock Out → quantity `999` → Record movement. Capture `#movement-error` and the toast. |
| 10 | `supplier-delete-blocked.png` | **Figure 10.** A supplier with linked products cannot be deleted. | Suppliers → Delete on Cebu Grocers Trading → confirm. Capture the error toast explaining that products are still linked. |
| 11 | `product-delete-confirm.png` | **Figure 11.** Confirmation dialog warning that a product's stock history will also be deleted. | Products → Delete on a temporary product. Capture before confirming. |
| 12 | `empty-search.png` | **Figure 12.** Empty state after searching for a product that does not exist. | Products → search `zzzz`. Capture "No products match the current search and filters." |
| 13 | `movement-filters.png` | **Figure 13.** Movement history filtered to `OUT` transactions. | Stock Movements → Type `OUT` → Apply filters. |
| 14 | `print-preview.png` | **Figure 14.** Print preview of the Reports page. | Reports → Print report → capture the browser print preview. |
| 15 | `mobile-dashboard.png` | **Figure 15.** Responsive layout at 390 px width. | Open DevTools device toolbar → 390 × 844 → capture the dashboard. |

---

## 3. Screenshot quality checklist

- [x] Browser window is wide enough to show all table columns (1440 px used).
- [x] Clean seed data is loaded (`npm run db:setup`) before capturing.
- [x] No test products, draft text, or error toasts appear in the main figures.
- [x] Database status shows **Online**.
- [x] Light theme is used for Figures 1–6; dark mode is shown separately in Figure 7.
- [x] Text is readable at 100% zoom.
- [x] Figures have numbered captions and are referenced in the main report.
- [x] Personal information or secrets are not visible.

---

## 4. Re-capturing the screenshots

1. Reset the sample data:
   ```bash
   npm run db:setup
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Open <http://localhost:3000>.
4. Capture the Dashboard, Products, Suppliers, Stock Movements, and Reports tabs.
5. For the dialog figure, open **Add product** and fill sample values **without saving**.
6. For dark mode, click **Dark mode** in the header.
7. Save the files in `docs/screenshots/` using the names in the table above.
