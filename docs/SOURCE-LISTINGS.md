# Source Code Listings

**IT 233 Object-Oriented Programming Final Project**  
**Inventory Management System**  
**Developer:** Joshua B. Palamos

> This file is generated automatically. Rebuild it with `npm run docs:source` after changing source code.

Generated from **43 files** (7,335 lines).

## Files in this listing

- `package.json`
- `.env.example`
- `.gitignore`
- `index.html`
- `css/style.css`
- `database/schema.sql`
- `database/seed.sql`
- `database/setup.js`
- `database/SETUP.md`
- `server/db.js`
- `server/queries.js`
- `server/routes/products.js`
- `server/routes/suppliers.js`
- `server/routes/transactions.js`
- `server/server.js`
- `server/validation.js`
- `js/main.js`
- `js/models/ElectronicProduct.js`
- `js/models/GeneralProduct.js`
- `js/models/Inventory.js`
- `js/models/PerishableProduct.js`
- `js/models/Product.js`
- `js/models/ProductFactory.js`
- `js/models/StockTransaction.js`
- `js/models/Supplier.js`
- `js/services/ProductService.js`
- `js/services/SupplierService.js`
- `js/services/TransactionService.js`
- `js/ui/dashboardUI.js`
- `js/ui/dom.js`
- `js/ui/movementsUI.js`
- `js/ui/productsUI.js`
- `js/ui/reportsUI.js`
- `js/ui/suppliersUI.js`
- `js/utils/formatters.js`
- `js/utils/Notifier.js`
- `js/utils/StorageHelper.js`
- `js/utils/Validator.js`
- `scripts/build-pdf.js`
- `scripts/generate-source-listings.js`
- `scripts/model-test.js`
- `scripts/oop-demo.js`
- `scripts/smoke-test.js`

---

## `package.json`

39 line(s).

````json
{
  "name": "inventory-management-system",
  "version": "1.0.0",
  "description": "IT 233 Object-Oriented Programming final project: Inventory Management System",
  "type": "module",
  "main": "server/server.js",
  "scripts": {
    "start": "node server/server.js",
    "dev": "node --watch server/server.js",
    "db:setup": "node database/setup.js",
    "demo:oop": "node scripts/oop-demo.js",
    "test": "node scripts/model-test.js",
    "test:models": "node scripts/model-test.js",
    "test:api": "node scripts/smoke-test.js",
    "docs:source": "node scripts/generate-source-listings.js",
    "docs:pdf": "node scripts/generate-source-listings.js && node scripts/build-pdf.js"
  },
  "keywords": [
    "inventory",
    "oop",
    "express",
    "sqlite"
  ],
  "author": "Joshua B. Palamos",
  "license": "MIT",
  "engines": {
    "node": ">=20"
  },
  "dependencies": {
    "better-sqlite3": "^12.4.1",
    "dotenv": "^17.2.3",
    "express": "^4.21.2"
  },
  "devDependencies": {
    "marked": "^18.4.0",
    "mermaid": "^12.4.0"
  }
}
````

## `.env.example`

9 line(s).

````bash
# Copy this file to .env and adjust values if needed.
# Never put secrets or credentials in frontend JavaScript.

# Port used by the Express server
PORT=3000

# SQLite database file (relative paths are resolved from the project root)
DB_PATH=./database/inventory.db
````

## `.gitignore`

9 line(s).

````text
node_modules/
.env
database/*.db
database/*.db-shm
database/*.db-wal
npm-debug.log*
.DS_Store
Thumbs.db
````

## `index.html`

581 line(s).

````html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="IT 233 Object-Oriented Programming final project: Inventory Management System for a small store or warehouse.">
  <title>Inventory Management System | IT 233</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='22' fill='%231f6feb'/%3E%3Cpath d='M25 35l25-12 25 12v30L50 77 25 65z' fill='none' stroke='white' stroke-width='6'/%3E%3Cpath d='M25 35l25 12 25-12M50 47v30' fill='none' stroke='white' stroke-width='6'/%3E%3C/svg%3E">
  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="app-header">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true">IMS</span>
      <div class="brand-text">
        <h1>Inventory Management System</h1>
        <p>IT 233 · Object-Oriented Programming · Eastern Visayas State University</p>
      </div>
    </div>
    <div class="header-actions">
      <span id="db-status" class="db-status" title="API and database status">
        <span class="dot" aria-hidden="true"></span>
        <span id="db-status-text">Connecting…</span>
      </span>
      <button id="theme-toggle" class="button ghost small" type="button" aria-label="Switch color theme">
        Dark mode
      </button>
    </div>
  </header>

  <nav class="tabs" aria-label="Main sections">
    <button class="tab is-active" type="button" data-tab="dashboard">Dashboard</button>
    <button class="tab" type="button" data-tab="products">Products</button>
    <button class="tab" type="button" data-tab="suppliers">Suppliers</button>
    <button class="tab" type="button" data-tab="movements">Stock Movements</button>
    <button class="tab" type="button" data-tab="reports">Reports</button>
  </nav>

  <main id="main" class="app-main">
    <noscript>
      <p class="notice">This application needs JavaScript enabled to manage the inventory.</p>
    </noscript>

    <!-- ============ DASHBOARD ============ -->
    <section id="panel-dashboard" class="panel is-active" data-panel="dashboard">
      <div class="section-heading">
        <div>
          <h2>Dashboard</h2>
          <p>A quick view of stock health, value, and the latest movements.</p>
        </div>
        <button class="button primary" type="button" data-go-tab="products">Manage products</button>
      </div>

      <div class="stats-grid">
        <article class="stat-card">
          <span class="stat-label">Total products</span>
          <strong id="stat-products">0</strong>
          <span class="stat-meta" id="stat-products-meta">0 units on hand</span>
        </article>
        <article class="stat-card">
          <span class="stat-label">Total stock value</span>
          <strong id="stat-total-value">₱0.00</strong>
          <span class="stat-meta">Polymorphic valuation</span>
        </article>
        <article class="stat-card stat-warning">
          <span class="stat-label">Low-stock items</span>
          <strong id="stat-low-stock">0</strong>
          <span class="stat-meta">At or below reorder level</span>
        </article>
        <article class="stat-card stat-danger">
          <span class="stat-label">Expiring / expired</span>
          <strong id="stat-expiring">0</strong>
          <span class="stat-meta">Perishables needing attention</span>
        </article>
      </div>

      <div class="grid-2">
        <section class="card">
          <div class="card-head">
            <h3>Low-stock alerts</h3>
            <span id="low-stock-count" class="count-pill">0</span>
          </div>
          <ul id="low-stock-list" class="alert-list"></ul>
        </section>

        <section class="card">
          <div class="card-head">
            <h3>Recent transactions</h3>
            <button class="text-button" type="button" data-go-tab="movements">View all</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th class="num">Qty</th>
                </tr>
              </thead>
              <tbody id="recent-transactions-body"></tbody>
            </table>
          </div>
        </section>
      </div>
    </section>

    <!-- ============ PRODUCTS ============ -->
    <section id="panel-products" class="panel" data-panel="products">
      <div class="section-heading">
        <div>
          <h2>Products</h2>
          <p>Search, filter, add, edit, and delete products stored in SQLite.</p>
        </div>
        <button id="add-product-button" class="button primary" type="button">Add product</button>
      </div>

      <div class="toolbar" role="search">
        <label class="filter-field filter-search">
          <span>Search</span>
          <input id="product-search" type="search" placeholder="Name, SKU, or supplier…" autocomplete="off">
        </label>
        <label class="filter-field">
          <span>Type</span>
          <select id="filter-type">
            <option value="">All types</option>
            <option value="perishable">Perishable</option>
            <option value="electronic">Electronic</option>
            <option value="general">General</option>
          </select>
        </label>
        <label class="filter-field">
          <span>Supplier</span>
          <select id="filter-supplier">
            <option value="">All suppliers</option>
          </select>
        </label>
        <label class="filter-field">
          <span>Stock status</span>
          <select id="filter-status">
            <option value="">All stock</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </label>
        <label class="filter-field">
          <span>Expiry</span>
          <select id="filter-expiry">
            <option value="">All expiry states</option>
            <option value="Fresh">Fresh</option>
            <option value="Expiring Soon">Expiring Soon</option>
            <option value="Expired">Expired</option>
          </select>
        </label>
        <button id="clear-filters" class="button ghost" type="button">Clear filters</button>
      </div>

      <div class="table-card">
        <div class="table-card-head">
          <span id="product-result-count">Loading products…</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Supplier</th>
                <th class="num">Price</th>
                <th class="num">Qty</th>
                <th>Status</th>
                <th>Type details</th>
                <th class="num">Stock value</th>
                <th class="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody id="products-body"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ============ SUPPLIERS ============ -->
    <section id="panel-suppliers" class="panel" data-panel="suppliers">
      <div class="section-heading">
        <div>
          <h2>Suppliers</h2>
          <p>Companies that deliver stock. A supplier with products cannot be deleted.</p>
        </div>
        <button id="add-supplier-button" class="button primary" type="button">Add supplier</button>
      </div>

      <div class="table-card">
        <div class="table-card-head">
          <span id="supplier-result-count">Loading suppliers…</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Contact person</th>
                <th>Phone</th>
                <th>Email</th>
                <th class="num">Products</th>
                <th class="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody id="suppliers-body"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ============ STOCK MOVEMENTS ============ -->
    <section id="panel-movements" class="panel" data-panel="movements">
      <div class="section-heading">
        <div>
          <h2>Stock Movements</h2>
          <p>Record stock in / stock out and review the full movement history.</p>
        </div>
      </div>

      <div class="grid-2">
        <section class="card">
          <div class="card-head">
            <h3>Record a movement</h3>
          </div>
          <form id="movement-form" novalidate>
            <label class="field">
              <span>Product</span>
              <select id="movement-product" required>
                <option value="">Select a product…</option>
              </select>
            </label>

            <fieldset class="type-toggle">
              <legend>Movement type</legend>
              <label class="radio-pill">
                <input type="radio" name="movement-type" value="IN" checked>
                <span>Stock In</span>
              </label>
              <label class="radio-pill">
                <input type="radio" name="movement-type" value="OUT">
                <span>Stock Out</span>
              </label>
            </fieldset>

            <div class="form-grid">
              <label class="field">
                <span>Quantity</span>
                <input id="movement-quantity" type="number" min="1" step="1" required>
              </label>
              <label class="field">
                <span>Remarks</span>
                <input id="movement-remarks" type="text" maxlength="200" placeholder="Optional note">
              </label>
            </div>

            <p id="movement-summary" class="form-hint">Select a product to see its current stock.</p>
            <p id="movement-error" class="form-error" role="alert" hidden></p>

            <div class="form-actions">
              <button id="movement-submit" class="button primary" type="submit">Record movement</button>
            </div>
          </form>
        </section>

        <section class="card">
          <div class="card-head">
            <h3>Filter history</h3>
          </div>
          <form id="movement-filter-form">
            <div class="form-grid">
              <label class="field">
                <span>Product</span>
                <select id="filter-movement-product">
                  <option value="">All products</option>
                </select>
              </label>
              <label class="field">
                <span>Type</span>
                <select id="filter-movement-type">
                  <option value="">All types</option>
                  <option value="IN">IN</option>
                  <option value="OUT">OUT</option>
                </select>
              </label>
              <label class="field">
                <span>From date</span>
                <input id="filter-movement-from" type="date">
              </label>
              <label class="field">
                <span>To date</span>
                <input id="filter-movement-to" type="date">
              </label>
            </div>
            <div class="form-actions">
              <button class="button primary" type="submit">Apply filters</button>
              <button id="clear-movement-filters" class="button ghost" type="button">Clear</button>
            </div>
          </form>
        </section>
      </div>

      <section class="table-card">
        <div class="table-card-head">
          <span id="movement-result-count">Loading movements…</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Type</th>
                <th class="num">Quantity</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody id="movements-body"></tbody>
          </table>
        </div>
      </section>
    </section>

    <!-- ============ REPORTS ============ -->
    <section id="panel-reports" class="panel" data-panel="reports">
      <div class="section-heading">
        <div>
          <h2>Reports</h2>
          <p>Inventory valuation by product type, plus low-stock and expiry lists.</p>
        </div>
        <button class="button ghost" type="button" onclick="window.print()">Print report</button>
      </div>

      <div class="stats-grid">
        <article class="stat-card">
          <span class="stat-label">Total valuation</span>
          <strong id="report-total-value">₱0.00</strong>
          <span class="stat-meta">After expiry markdowns</span>
        </article>
        <article class="stat-card">
          <span class="stat-label">Perishable</span>
          <strong id="report-perishable-value">₱0.00</strong>
          <span class="stat-meta">Markdown / zero when expired</span>
        </article>
        <article class="stat-card">
          <span class="stat-label">Electronic</span>
          <strong id="report-electronic-value">₱0.00</strong>
          <span class="stat-meta">Standard stock value</span>
        </article>
        <article class="stat-card">
          <span class="stat-label">General</span>
          <strong id="report-general-value">₱0.00</strong>
          <span class="stat-meta">Standard stock value</span>
        </article>
      </div>

      <section class="card">
        <div class="card-head">
          <h3>Inventory valuation</h3>
          <span class="count-pill" id="valuation-count">0</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Type</th>
                <th class="num">Qty</th>
                <th class="num">Unit price</th>
                <th class="num">Stock value</th>
                <th>Rule applied</th>
              </tr>
            </thead>
            <tbody id="valuation-body"></tbody>
          </table>
        </div>
      </section>

      <div class="grid-2">
        <section class="card">
          <div class="card-head">
            <h3>Low-stock report</h3>
            <span class="count-pill" id="report-low-stock-count">0</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th class="num">Qty</th>
                  <th class="num">Reorder</th>
                  <th>Supplier</th>
                </tr>
              </thead>
              <tbody id="report-low-stock-body"></tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h3>Expiring / expired</h3>
            <span class="count-pill" id="report-expiring-count">0</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th class="num">Qty</th>
                </tr>
              </thead>
              <tbody id="report-expiring-body"></tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  </main>

  <footer class="app-footer">
    <span>Developed by <strong>Joshua B. Palamos</strong> · IT 233 Final Project</span>
    <span>Node.js · Express · SQLite · Vanilla JavaScript ES Modules</span>
  </footer>

  <!-- ============ PRODUCT DIALOG ============ -->
  <dialog id="product-dialog" class="dialog">
    <form id="product-form" novalidate>
      <header class="dialog-head">
        <h2 id="product-dialog-title">Add product</h2>
        <button class="icon-button" type="button" aria-label="Close dialog">×</button>
      </header>

      <div class="dialog-body">
        <p id="product-form-error" class="form-error" role="alert" hidden></p>

        <div class="form-grid">
          <label class="field">
            <span>SKU <span class="required">*</span></span>
            <span class="input-with-button">
              <input id="product-sku" type="text" maxlength="30" placeholder="GEN-2026-001" autocomplete="off">
              <button id="generate-sku" class="button small ghost" type="button">Generate</button>
            </span>
          </label>

          <label class="field">
            <span>Product name <span class="required">*</span></span>
            <input id="product-name" type="text" maxlength="80" placeholder="e.g. Wireless Mouse">
          </label>

          <label class="field">
            <span>Type <span class="required">*</span></span>
            <select id="product-type">
              <option value="general">General</option>
              <option value="perishable">Perishable</option>
              <option value="electronic">Electronic</option>
            </select>
          </label>

          <label class="field">
            <span>Category</span>
            <input id="product-category" type="text" maxlength="50" placeholder="e.g. Office Supplies">
          </label>

          <label class="field">
            <span>Unit price (₱) <span class="required">*</span></span>
            <input id="product-price" type="number" min="0" step="0.01" placeholder="0.00">
          </label>

          <label class="field" id="quantity-field">
            <span>Quantity</span>
            <input id="product-quantity" type="number" min="0" step="1" value="0">
            <small id="quantity-hint" class="field-hint">Initial stock is recorded as a stock-in transaction.</small>
          </label>

          <label class="field">
            <span>Reorder level</span>
            <input id="product-reorder" type="number" min="0" step="1" value="5">
          </label>

          <label class="field">
            <span>Supplier <span class="required">*</span></span>
            <select id="product-supplier">
              <option value="">Select a supplier…</option>
            </select>
          </label>

          <label class="field" id="expiry-field" hidden>
            <span>Expiry date <span class="required">*</span></span>
            <input id="product-expiry" type="date">
          </label>

          <label class="field" id="warranty-field" hidden>
            <span>Warranty (months)</span>
            <input id="product-warranty" type="number" min="0" max="120" step="1" value="0">
          </label>
        </div>

        <p id="draft-note" class="draft-note" hidden>
          Unsaved draft restored from this browser.
          <button id="discard-draft" class="text-button" type="button">Clear draft</button>
        </p>
      </div>

      <footer class="dialog-actions">
        <button id="product-cancel" class="button ghost" type="button">Cancel</button>
        <button id="product-save" class="button primary" type="submit">Save product</button>
      </footer>
    </form>
  </dialog>

  <!-- ============ SUPPLIER DIALOG ============ -->
  <dialog id="supplier-dialog" class="dialog">
    <form id="supplier-form" novalidate>
      <header class="dialog-head">
        <h2 id="supplier-dialog-title">Add supplier</h2>
        <button class="icon-button" type="button" aria-label="Close dialog">×</button>
      </header>

      <div class="dialog-body">
        <p id="supplier-form-error" class="form-error" role="alert" hidden></p>

        <div class="form-grid">
          <label class="field">
            <span>Supplier name <span class="required">*</span></span>
            <input id="supplier-name" type="text" maxlength="80" placeholder="e.g. Leyte Electronics Hub">
          </label>
          <label class="field">
            <span>Contact person</span>
            <input id="supplier-contact" type="text" maxlength="80">
          </label>
          <label class="field">
            <span>Phone</span>
            <input id="supplier-phone" type="tel" maxlength="20" placeholder="0917-555-0101">
          </label>
          <label class="field">
            <span>Email</span>
            <input id="supplier-email" type="email" maxlength="100" placeholder="sales@example.com">
          </label>
          <label class="field field-wide">
            <span>Address</span>
            <input id="supplier-address" type="text" maxlength="150">
          </label>
        </div>
      </div>

      <footer class="dialog-actions">
        <button id="supplier-cancel" class="button ghost" type="button">Cancel</button>
        <button id="supplier-save" class="button primary" type="submit">Save supplier</button>
      </footer>
    </form>
  </dialog>

  <!-- ============ CONFIRM DIALOG ============ -->
  <dialog id="confirm-dialog" class="dialog dialog-small">
    <header class="dialog-head">
      <h2 id="confirm-title">Please confirm</h2>
    </header>
    <div class="dialog-body">
      <p id="confirm-message"></p>
    </div>
    <footer class="dialog-actions">
      <button id="confirm-cancel" class="button ghost" type="button">Cancel</button>
      <button id="confirm-accept" class="button danger" type="button">Delete</button>
    </footer>
  </dialog>

  <div id="toast-container" class="toast-container" aria-live="polite" aria-atomic="false"></div>

  <script type="module" src="/js/main.js"></script>
</body>
</html>
````

## `css/style.css`

1122 line(s).

````css
/* =========================================================
   Inventory Management System - single stylesheet
   Light + dark theme via CSS variables
   ========================================================= */

:root {
  color-scheme: light;

  --bg: #f2f5fb;
  --surface: #ffffff;
  --surface-alt: #f7f9fd;
  --surface-strong: #eef3fb;
  --text: #16203a;
  --muted: #5c6a82;
  --border: #dbe3ef;
  --border-strong: #c7d3e5;

  --primary: #2563eb;
  --primary-strong: #1d4ed8;
  --primary-soft: #e8efff;

  --success: #0f7a52;
  --success-soft: #e4f6ee;
  --warning: #a65b05;
  --warning-soft: #fdf0da;
  --danger: #b42318;
  --danger-soft: #fdecea;
  --info: #0e7490;
  --info-soft: #e4f4f8;

  --shadow-sm: 0 1px 2px rgba(22, 32, 58, 0.06), 0 1px 3px rgba(22, 32, 58, 0.05);
  --shadow-md: 0 12px 30px rgba(22, 32, 58, 0.12);

  --radius: 14px;
  --radius-sm: 9px;
}

html[data-theme='dark'] {
  color-scheme: dark;

  --bg: #0b1220;
  --surface: #141d2f;
  --surface-alt: #101827;
  --surface-strong: #1a2540;
  --text: #e8eefb;
  --muted: #9aa9c3;
  --border: #253248;
  --border-strong: #33445f;

  --primary: #5b8def;
  --primary-strong: #7aa5ff;
  --primary-soft: #1c2c4d;

  --success: #4ade80;
  --success-soft: #143c2b;
  --warning: #fbbf24;
  --warning-soft: #3a2c12;
  --danger: #f87171;
  --danger-soft: #3c1a1a;
  --info: #67e8f9;
  --info-soft: #123b45;

  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
  --shadow-md: 0 16px 36px rgba(0, 0, 0, 0.5);
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif;
  font-size: 16px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4, p, ul, ol {
  margin: 0;
}

button, input, select, textarea {
  font: inherit;
  color: inherit;
}

a {
  color: var(--primary);
}

/* ---------- Helpers ---------- */
.skip-link {
  position: absolute;
  left: 12px;
  top: -60px;
  z-index: 100;
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--primary);
  color: #fff;
  text-decoration: none;
  transition: top 0.2s ease;
}

.skip-link:focus {
  top: 12px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.notice {
  padding: 14px 18px;
  margin: 20px;
  border-radius: var(--radius-sm);
  background: var(--warning-soft);
  color: var(--warning);
  border: 1px solid currentColor;
}

/* ---------- Header ---------- */
.app-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 24px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  flex: 0 0 auto;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--primary), var(--primary-strong));
  color: #fff;
  font-weight: 800;
  font-size: 0.8rem;
  letter-spacing: 0.05em;
  box-shadow: var(--shadow-sm);
}

.brand-text h1 {
  font-size: 1.15rem;
  line-height: 1.25;
}

.brand-text p {
  color: var(--muted);
  font-size: 0.78rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.db-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface-alt);
  color: var(--muted);
  font-size: 0.76rem;
  font-weight: 600;
}

.db-status .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--warning);
}

.db-status.is-online .dot {
  background: var(--success);
  box-shadow: 0 0 0 3px var(--success-soft);
}

.db-status.is-offline .dot {
  background: var(--danger);
  box-shadow: 0 0 0 3px var(--danger-soft);
}

/* ---------- Tabs ---------- */
.tabs {
  display: flex;
  gap: 6px;
  padding: 10px 24px;
  background: var(--surface-alt);
  border-bottom: 1px solid var(--border);
  overflow-x: auto;
  scrollbar-width: thin;
}

.tab {
  flex: 0 0 auto;
  padding: 10px 16px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--muted);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.tab:hover {
  background: var(--surface-strong);
  color: var(--text);
}

.tab.is-active {
  background: var(--primary-soft);
  border-color: var(--primary-soft);
  color: var(--primary);
}

/* ---------- Layout ---------- */
.app-main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px;
}

.panel {
  display: none;
}

.panel.is-active {
  display: block;
  animation: panel-in 0.18s ease-out;
}

@keyframes panel-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

.panel > * + * {
  margin-top: 18px;
}

.section-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.section-heading h2 {
  font-size: 1.5rem;
  line-height: 1.2;
}

.section-heading p {
  margin-top: 4px;
  color: var(--muted);
  font-size: 0.9rem;
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

/* ---------- Stats ---------- */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
}

.stat-card {
  display: grid;
  gap: 5px;
  padding: 18px 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-top: 3px solid var(--primary);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}

.stat-card.stat-warning {
  border-top-color: var(--warning);
}

.stat-card.stat-danger {
  border-top-color: var(--danger);
}

.stat-label {
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-card strong {
  font-size: 1.75rem;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.stat-meta {
  color: var(--muted);
  font-size: 0.78rem;
}

/* ---------- Cards ---------- */
.card {
  padding: 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.card-head h3 {
  font-size: 1rem;
}

.count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 26px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 0.75rem;
  font-weight: 700;
}

/* ---------- Buttons ---------- */
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 15px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.05s ease;
}

.button:hover {
  background: var(--surface-strong);
}

.button:active {
  transform: translateY(1px);
}

.button:focus-visible,
.tab:focus-visible,
.icon-button:focus-visible,
.text-button:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.button.primary {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
}

.button.primary:hover {
  background: var(--primary-strong);
  border-color: var(--primary-strong);
}

.button.ghost {
  background: transparent;
}

.button.ghost:hover {
  background: var(--surface-strong);
}

.button.danger {
  background: var(--danger);
  border-color: var(--danger);
  color: #ffffff;
}

.button.danger:hover {
  filter: brightness(1.08);
}

.button.danger-ghost {
  background: var(--danger-soft);
  border-color: transparent;
  color: var(--danger);
}

.button.danger-ghost:hover {
  border-color: var(--danger);
}

.button.small {
  padding: 6px 10px;
  font-size: 0.78rem;
}

.text-button {
  padding: 0;
  border: none;
  background: none;
  color: var(--primary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.text-button:hover {
  text-decoration: underline;
}

.icon-button {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}

.icon-button:hover {
  background: var(--surface-strong);
  color: var(--text);
}

/* ---------- Toolbar ---------- */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
  padding: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}

.filter-field {
  display: grid;
  gap: 4px;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.filter-search {
  flex: 1 1 240px;
}

.filter-field input,
.filter-field select {
  min-width: 150px;
  padding: 8px 10px;
  font-size: 0.86rem;
}

.toolbar > .button {
  margin-left: auto;
}

/* ---------- Tables ---------- */
.table-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.table-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  color: var(--muted);
  font-size: 0.82rem;
}

.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.87rem;
}

th, td {
  padding: 11px 14px;
  text-align: left;
  vertical-align: middle;
}

thead th {
  background: var(--surface-alt);
  border-bottom: 1px solid var(--border);
  color: var(--muted);
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
}

tbody tr {
  border-top: 1px solid var(--border);
}

tbody tr:first-child {
  border-top: none;
}

tbody tr:hover {
  background: var(--surface-alt);
}

th.num,
td.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.actions-col {
  text-align: right;
  white-space: nowrap;
}

.row-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.empty-state {
  padding: 30px 16px;
  color: var(--muted);
  text-align: center;
  font-size: 0.88rem;
}

.cell-title {
  font-weight: 600;
}

.cell-sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
  color: var(--muted);
  font-size: 0.76rem;
}

.type-tag {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--surface-strong);
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.details-list {
  display: grid;
  gap: 3px;
  max-width: 230px;
  font-size: 0.76rem;
}

.detail-pair {
  display: flex;
  gap: 5px;
  color: var(--muted);
}

.detail-pair strong {
  color: var(--text);
  font-weight: 600;
}

/* ---------- Badges ---------- */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.73rem;
  font-weight: 600;
  white-space: nowrap;
}

.badge.success { background: var(--success-soft); color: var(--success); }
.badge.warning { background: var(--warning-soft); color: var(--warning); }
.badge.danger  { background: var(--danger-soft);  color: var(--danger); }
.badge.info    { background: var(--info-soft);    color: var(--info); }
.badge.neutral { background: var(--surface-strong); color: var(--muted); }

/* ---------- Alerts list ---------- */
.alert-list {
  list-style: none;
  padding: 0;
}

.alert-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}

.alert-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.alert-item strong {
  display: block;
  font-size: 0.88rem;
}

.alert-item span.alert-meta {
  color: var(--muted);
  font-size: 0.76rem;
}

/* ---------- Forms ---------- */
.field {
  display: grid;
  gap: 6px;
  font-size: 0.82rem;
  font-weight: 600;
}

.field > span:first-child {
  color: var(--muted);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.required {
  color: var(--danger);
}

input,
select,
textarea {
  width: 100%;
  padding: 9px 11px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 400;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-soft);
}

input:disabled {
  background: var(--surface-strong);
  color: var(--muted);
  cursor: not-allowed;
}

input::placeholder {
  color: var(--muted);
  opacity: 0.75;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.field-wide {
  grid-column: 1 / -1;
}

.field-hint,
.form-hint {
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 400;
}

.form-error {
  padding: 9px 12px;
  border-radius: 8px;
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 0.84rem;
  font-weight: 500;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.input-with-button {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  align-items: center;
}

.type-toggle {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  padding: 10px 12px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
}

.type-toggle legend {
  padding: 0 4px;
  color: var(--muted);
  font-size: 0.74rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.radio-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 13px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.radio-pill input {
  width: auto;
  margin: 0;
  accent-color: var(--primary);
}

.radio-pill:has(input:checked) {
  background: var(--primary-soft);
  border-color: var(--primary);
  color: var(--primary);
}

.draft-note {
  padding: 9px 12px;
  border: 1px dashed var(--warning);
  border-radius: 8px;
  background: var(--warning-soft);
  color: var(--warning);
  font-size: 0.83rem;
}

/* ---------- Dialogs ---------- */
.dialog {
  width: min(760px, calc(100vw - 32px));
  max-height: 90vh;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow-md);
  overflow: auto;
}

.dialog-small {
  width: min(460px, calc(100vw - 32px));
}

.dialog::backdrop {
  background: rgba(8, 15, 30, 0.55);
  backdrop-filter: blur(2px);
}

.dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 22px;
  border-bottom: 1px solid var(--border);
}

.dialog-head h2 {
  font-size: 1.15rem;
}

.dialog-body {
  display: grid;
  gap: 16px;
  padding: 20px 22px;
}

.dialog-body p {
  color: var(--muted);
  font-size: 0.9rem;
}

.dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 22px;
  border-top: 1px solid var(--border);
  background: var(--surface-alt);
}

/* ---------- Toasts ---------- */
.toast-container {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 200;
  display: grid;
  gap: 10px;
  width: min(370px, calc(100vw - 36px));
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-left: 4px solid var(--info);
  border-radius: 10px;
  box-shadow: var(--shadow-md);
  pointer-events: auto;
  animation: toast-in 0.22s ease-out;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast.is-leaving {
  opacity: 0;
  transform: translateY(6px);
}

.toast p {
  flex: 1;
  color: var(--text);
  font-size: 0.85rem;
  overflow-wrap: anywhere;
}

.toast-icon {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  border-radius: 50%;
  font-size: 0.78rem;
  font-weight: 800;
}

.toast-close {
  padding: 0 2px;
  border: none;
  background: none;
  color: var(--muted);
  font-size: 1.1rem;
  line-height: 1;
  cursor: pointer;
}

.toast-success { border-left-color: var(--success); }
.toast-success .toast-icon { background: var(--success-soft); color: var(--success); }
.toast-error { border-left-color: var(--danger); }
.toast-error .toast-icon { background: var(--danger-soft); color: var(--danger); }
.toast-info { border-left-color: var(--info); }
.toast-info .toast-icon { background: var(--info-soft); color: var(--info); }

@keyframes toast-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ---------- Footer ---------- */
.app-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  max-width: 1280px;
  margin: 28px auto 0;
  padding: 18px 24px 26px;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 0.78rem;
}

/* ---------- Responsive ---------- */
@media (max-width: 980px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .app-header {
    padding: 14px 16px;
  }

  .brand-text h1 {
    font-size: 1rem;
  }

  .brand-text p {
    font-size: 0.72rem;
  }

  .tabs {
    padding: 8px 16px;
  }

  .app-main {
    padding: 16px;
  }

  .section-heading {
    flex-direction: column;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-field input,
  .filter-field select {
    width: 100%;
  }

  .toolbar > .button {
    margin-left: 0;
  }

  .dialog-head,
  .dialog-body,
  .dialog-actions {
    padding-left: 16px;
    padding-right: 16px;
  }

  .toast-container {
    right: 12px;
    bottom: 12px;
    left: 12px;
    width: auto;
  }
}

/* ---------- Reduced motion ---------- */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* ---------- Print (reports) ---------- */
@media print {
  .app-header,
  .tabs,
  .app-footer,
  .button,
  .toolbar,
  .toast-container,
  dialog {
    display: none !important;
  }

  body {
    background: #fff;
    color: #000;
  }

  .app-main {
    max-width: none;
    padding: 0;
  }

  .panel {
    display: none !important;
  }

  #panel-reports {
    display: block !important;
  }

  .card,
  .table-card,
  .stat-card {
    box-shadow: none;
    border-color: #bbb;
    break-inside: avoid;
  }
}
````

## `database/schema.sql`

53 line(s).

````sql
-- Inventory Management System - database schema
-- Run through: npm run db:setup

PRAGMA foreign_keys = ON;

-- Recreate the tables in child-first order so setup can be re-run safely.
DROP TABLE IF EXISTS stock_transactions;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS suppliers;

CREATE TABLE suppliers (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  name           TEXT NOT NULL UNIQUE COLLATE NOCASE,
  contact_person TEXT,
  phone          TEXT,
  email          TEXT,
  address        TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE products (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  sku             TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name            TEXT NOT NULL,
  product_type    TEXT NOT NULL CHECK (product_type IN ('perishable', 'electronic', 'general')),
  category        TEXT,
  unit_price      REAL NOT NULL CHECK (unit_price >= 0),
  quantity        INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reorder_level   INTEGER NOT NULL DEFAULT 5 CHECK (reorder_level >= 0),
  supplier_id     INTEGER REFERENCES suppliers(id) ON DELETE RESTRICT,
  expiry_date     TEXT,
  warranty_months INTEGER CHECK (warranty_months IS NULL OR warranty_months >= 0),
  created_at      TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  -- A perishable product must have an expiry date.
  CHECK (product_type <> 'perishable' OR expiry_date IS NOT NULL)
);

CREATE TABLE stock_transactions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type       TEXT NOT NULL CHECK (type IN ('IN', 'OUT')),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  remarks    TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Indexes for the filters and joins used by the application.
CREATE INDEX idx_products_supplier ON products(supplier_id);
CREATE INDEX idx_products_type ON products(product_type);
CREATE INDEX idx_transactions_product ON stock_transactions(product_id);
CREATE INDEX idx_transactions_date ON stock_transactions(created_at);
````

## `database/seed.sql`

50 line(s).

````sql
-- Inventory Management System - sample data
-- Dates are relative to "today" so the expiry demo never becomes stale.
-- The 15 transactions explain the current quantity of every product.

INSERT INTO suppliers (name, contact_person, phone, email, address) VALUES
  ('Cebu Grocers Trading', 'Maria Santos', '0917-555-0101', 'sales@cebugrocers.ph', 'Brgy. 12, Tacloban City, Leyte'),
  ('Leyte Electronics Hub', 'Jose Ramirez', '0918-555-0202', 'support@leyteelectronics.ph', 'Real St., Tacloban City, Leyte'),
  ('Tacloban General Merchandise', 'Ana Lim', '0919-555-0303', 'orders@taclobangm.ph', 'Justice Romualdez St., Tacloban City'),
  ('Eastern Visayas Agri Supply', 'Pedro Abella', '0920-555-0404', 'agri@evsupply.ph', 'Palo, Leyte');

INSERT INTO products
  (sku, name, product_type, category, unit_price, quantity, reorder_level, supplier_id, expiry_date, warranty_months)
VALUES
  -- Perishable products (suppliers 1 and 4)
  ('PRD-2026-001', 'Fresh Milk 1L',           'perishable', 'Dairy',             95.00,   8, 10, 1, date('now', 'localtime', '+5 days'),   NULL),
  ('PRD-2026-002', 'Jasmine Rice 5kg',        'perishable', 'Grains',           320.00,  40, 15, 4, date('now', 'localtime', '+180 days'), NULL),
  ('PRD-2026-003', 'Corned Beef 260g',        'perishable', 'Canned Goods',      65.50,   0, 20, 1, date('now', 'localtime', '-3 days'),   NULL),
  ('PRD-2026-004', 'Brown Eggs (30 pcs)',     'perishable', 'Poultry',          240.00,  25, 10, 4, date('now', 'localtime', '+12 days'),  NULL),

  -- Electronic products (supplier 2)
  ('ELP-2026-001', 'Wireless Mouse',          'electronic', 'Computer Accessories', 550.00, 18, 5, 2, NULL, 12),
  ('ELP-2026-002', 'USB-C Charger 65W',       'electronic', 'Chargers',        1299.00,   3,  6, 2, NULL, 18),
  ('ELP-2026-003', 'Bluetooth Speaker',       'electronic', 'Audio',           1850.00,  12,  4, 2, NULL, 12),
  ('ELP-2026-004', 'LED Desk Lamp',           'electronic', 'Home Electronics',  899.00,   0,  5, 2, NULL, 6),

  -- General products (supplier 3)
  ('GEN-2026-001', 'A4 Bond Paper (ream)',    'general', 'Office Supplies',     235.00,  60, 20, 3, NULL, NULL),
  ('GEN-2026-002', 'Ballpoint Pen (box of 12)', 'general', 'Office Supplies',   180.00,  14, 15, 3, NULL, NULL),
  ('GEN-2026-003', 'Plastic Storage Box 20L', 'general', 'Storage',             420.00,  22,  8, 3, NULL, NULL),
  ('GEN-2026-004', 'Hand Sanitizer 500ml',    'general', 'Hygiene',             150.00,  35, 12, 3, NULL, NULL);

-- 12 "IN" transactions establish stock; 3 "OUT" transactions consume it.
-- Net result per product equals the quantity set above.
INSERT INTO stock_transactions (product_id, type, quantity, remarks, created_at) VALUES
  (1,  'IN',  20, 'Initial stock from Cebu Grocers Trading', datetime('now', 'localtime', '-20 days')),
  (2,  'IN',  40, 'Initial stock from Eastern Visayas Agri Supply', datetime('now', 'localtime', '-18 days')),
  (3,  'IN',  20, 'Initial stock from Cebu Grocers Trading', datetime('now', 'localtime', '-17 days')),
  (4,  'IN',  25, 'Initial stock from Eastern Visayas Agri Supply', datetime('now', 'localtime', '-16 days')),
  (5,  'IN',  18, 'Initial stock from Leyte Electronics Hub', datetime('now', 'localtime', '-15 days')),
  (6,  'IN',   3, 'Initial stock from Leyte Electronics Hub', datetime('now', 'localtime', '-14 days')),
  (7,  'IN',  12, 'Initial stock from Leyte Electronics Hub', datetime('now', 'localtime', '-13 days')),
  (8,  'IN',  10, 'Initial stock from Leyte Electronics Hub', datetime('now', 'localtime', '-12 days')),
  (9,  'IN',  60, 'Initial stock from Tacloban General Merchandise', datetime('now', 'localtime', '-11 days')),
  (10, 'IN',  14, 'Initial stock from Tacloban General Merchandise', datetime('now', 'localtime', '-10 days')),
  (11, 'IN',  22, 'Initial stock from Tacloban General Merchandise', datetime('now', 'localtime', '-9 days')),
  (12, 'IN',  35, 'Initial stock from Tacloban General Merchandise', datetime('now', 'localtime', '-8 days')),
  (1,  'OUT', 12, 'Counter sales', datetime('now', 'localtime', '-6 days')),
  (3,  'OUT', 20, 'Expired stock pulled out', datetime('now', 'localtime', '-4 days')),
  (8,  'OUT', 10, 'Defective units returned to supplier', datetime('now', 'localtime', '-2 days'));
````

## `database/setup.js`

48 line(s).

````javascript
// Rebuilds the SQLite database from schema.sql + seed.sql.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { DB_PATH } from '../server/db.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

function readSql(fileName) {
  const filePath = path.join(HERE, fileName);
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    console.error(`[setup] Could not read ${filePath}`);
    console.error(`[setup] ${error.message}`);
    process.exit(1);
  }
}

try {
  const schema = readSql('schema.sql');
  const seed = readSql('seed.sql');

  // One transaction: if anything fails, the old data is left untouched.
  const runSetup = db.transaction(() => {
    db.exec(schema);
    db.exec(seed);
  });
  runSetup();

  const count = (table) => db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total;
  const byType = db.prepare('SELECT product_type, COUNT(*) AS total FROM products GROUP BY product_type').all();
  const byMovement = db.prepare('SELECT type, COUNT(*) AS total FROM stock_transactions GROUP BY type').all();

  console.log('Database setup complete.');
  console.log(`  File       : ${DB_PATH}`);
  console.log(`  Suppliers  : ${count('suppliers')}`);
  console.log(`  Products   : ${count('products')} (${byType.map((row) => `${row.product_type} ${row.total}`).join(', ')})`);
  console.log(`  Transactions: ${count('stock_transactions')} (${byMovement.map((row) => `${row.type} ${row.total}`).join(', ')})`);
  console.log('Next step: npm start');
} catch (error) {
  console.error('[setup] Database setup failed. No data was changed.');
  console.error(`[setup] ${error.message}`);
  process.exitCode = 1;
} finally {
  db.close();
}
````

## `database/SETUP.md`

97 line(s).

````markdown
# Database setup

The system uses **SQLite** through `better-sqlite3`. The database is a single file
(`database/inventory.db`) created the first time you run the setup script.

## 1. Prerequisites

- Node.js 20 or newer (`node -v`)
- npm

> If PowerShell blocks `npm.ps1`, use `npm.cmd` instead (for example
> `npm.cmd install`, `npm.cmd run db:setup`).

## 2. Install dependencies

```bash
npm install
```

## 3. Create the database

```bash
npm run db:setup
```

This script:

1. reads `database/schema.sql` and `database/seed.sql`,
2. runs both files inside **one transaction** (a failure changes nothing),
3. prints the row counts for suppliers, products, and stock transactions.

Expected output:

```text
Database setup complete.
  File       : ...\database\inventory.db
  Suppliers  : 4
  Products   : 12 (perishable 4, electronic 4, general 4)
  Transactions: 15 (IN 12, OUT 3)
Next step: npm start
```

## 4. Start the server

```bash
npm start
```

Open <http://localhost:3000>. The footer shows the API/database status.

## Resetting the data

Running `npm run db:setup` again **drops and recreates** all three tables with the
sample data. Any data you entered in the browser will be removed.

Stop the server first if SQLite reports the file is busy, then run setup again.

## Files

| File | Purpose |
|---|---|
| `schema.sql` | Tables, primary keys, foreign keys, `CHECK` constraints, indexes |
| `seed.sql` | 4 suppliers, 12 products (4 per type), 15 stock transactions |
| `setup.js` | Runs both SQL files in a transaction and prints a summary |
| `inventory.db` | Generated database file (ignored by Git) |

## Configuration

Copy `.env.example` to `.env` and edit if needed:

```dotenv
PORT=3000
DB_PATH=./database/inventory.db
```

`DB_PATH` is resolved from the project root. Defaults are used when `.env` is
missing, so the project runs out of the box.

## Why the sample data looks the way it does

- Low-stock items: Fresh Milk 1L, USB-C Charger 65W, Ballpoint Pen box.
- Out of stock: Corned Beef 260g (also expired) and LED Desk Lamp.
- Perishable states: expired (`-3 days`), expiring soon (`+5 days`), fresh
  (`+12` / `+180` days).
- Every product's current quantity equals the net of its stock transactions,
  so the history always explains the stock on hand.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Database tables were not found` | Run `npm run db:setup` |
| `Port 3000 is already in use` | Stop the other server or set another `PORT` in `.env` |
| `database is locked` | Stop any running server, then run setup again |
| `better-sqlite3` install error | Install Node.js 20+ and rerun `npm install` |
| `npm.ps1 cannot be loaded` | Use `npm.cmd` (PowerShell execution policy) |
````

## `server/db.js`

34 line(s).

````javascript
// Single shared SQLite connection for the whole Express server.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';

// Project root = one level above /server.
const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Load .env from the project root no matter where the process was started.
dotenv.config({ path: path.join(ROOT_DIR, '.env'), quiet: true });

const configuredPath = (process.env.DB_PATH ?? '').trim();
const DB_PATH = configuredPath
  ? path.resolve(ROOT_DIR, configuredPath)
  : path.join(ROOT_DIR, 'database', 'inventory.db');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

let db;
try {
  db = new Database(DB_PATH);
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');
} catch (error) {
  console.error(`[db] Could not open the SQLite database at ${DB_PATH}`);
  console.error(`[db] ${error.message}`);
  process.exit(1);
}

export { DB_PATH, ROOT_DIR };
export default db;
````

## `server/queries.js`

33 line(s).

````javascript
// Reusable SQL fragments used by more than one route file.
import db from './db.js';
import { httpError } from './validation.js';

export const PRODUCT_SELECT = `
  SELECT p.*,
         s.name           AS supplier_name,
         s.contact_person AS supplier_contact,
         s.phone          AS supplier_phone,
         s.email          AS supplier_email,
         s.address        AS supplier_address
  FROM products p
  LEFT JOIN suppliers s ON s.id = p.supplier_id
`;

export const SUPPLIER_SELECT = `
  SELECT s.*, COUNT(p.id) AS product_count
  FROM suppliers s
  LEFT JOIN products p ON p.supplier_id = s.id
`;

export function getProductRow(id) {
  const row = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id);
  if (!row) throw httpError(404, 'Product not found.');
  return row;
}

export function getSupplierRow(id) {
  const row = db.prepare(`${SUPPLIER_SELECT} WHERE s.id = ? GROUP BY s.id`).get(id);
  if (!row) throw httpError(404, 'Supplier not found.');
  return row;
}
````

## `server/routes/products.js`

143 line(s).

````javascript
// Product CRUD endpoints.
import { Router } from 'express';
import db from '../db.js';
import { getProductRow, PRODUCT_SELECT } from '../queries.js';
import { httpError, parseId, validateProductPayload } from '../validation.js';

const router = Router();

function assertUniqueSku(sku, excludeId = 0) {
  const existing = db
    .prepare('SELECT id FROM products WHERE sku = ? COLLATE NOCASE AND id <> ?')
    .get(sku, excludeId);
  if (existing) throw httpError(409, `SKU "${sku}" is already used by another product.`);
}

function assertSupplierExists(supplierId) {
  const supplier = db.prepare('SELECT id FROM suppliers WHERE id = ?').get(supplierId);
  if (!supplier) throw httpError(400, 'Selected supplier does not exist.');
}

// GET /api/products
router.get('/', (req, res, next) => {
  try {
    const rows = db.prepare(`${PRODUCT_SELECT} ORDER BY p.name COLLATE NOCASE`).all();
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id
router.get('/:id', (req, res, next) => {
  try {
    res.json(getProductRow(parseId(req.params.id, 'product')));
  } catch (error) {
    next(error);
  }
});

// POST /api/products - creates the product and, if needed, its initial stock IN record.
router.post('/', (req, res, next) => {
  try {
    const data = validateProductPayload(req.body, { includeQuantity: true });
    assertUniqueSku(data.sku);
    assertSupplierExists(data.supplierId);

    const createProduct = db.transaction(() => {
      const result = db
        .prepare(`
          INSERT INTO products
            (sku, name, product_type, category, unit_price, quantity,
             reorder_level, supplier_id, expiry_date, warranty_months)
          VALUES
            (@sku, @name, @productType, @category, @unitPrice, @quantity,
             @reorderLevel, @supplierId, @expiryDate, @warrantyMonths)
        `)
        .run({
          sku: data.sku,
          name: data.name,
          productType: data.productType,
          category: data.category,
          unitPrice: data.unitPrice,
          quantity: data.quantity,
          reorderLevel: data.reorderLevel,
          supplierId: data.supplierId,
          expiryDate: data.expiryDate,
          warrantyMonths: data.warrantyMonths
        });

      const productId = Number(result.lastInsertRowid);

      if (data.quantity > 0) {
        db.prepare(`
          INSERT INTO stock_transactions (product_id, type, quantity, remarks)
          VALUES (?, 'IN', ?, 'Initial stock')
        `).run(productId, data.quantity);
      }

      return getProductRow(productId);
    });

    res.status(201).json(createProduct());
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id - quantity is intentionally not editable here.
router.put('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id, 'product');
    getProductRow(id);

    const data = validateProductPayload(req.body);
    assertUniqueSku(data.sku, id);
    assertSupplierExists(data.supplierId);

    db.prepare(`
      UPDATE products
      SET sku = @sku,
          name = @name,
          product_type = @productType,
          category = @category,
          unit_price = @unitPrice,
          reorder_level = @reorderLevel,
          supplier_id = @supplierId,
          expiry_date = @expiryDate,
          warranty_months = @warrantyMonths,
          updated_at = datetime('now', 'localtime')
      WHERE id = @id
    `).run({
      id,
      sku: data.sku,
      name: data.name,
      productType: data.productType,
      category: data.category,
      unitPrice: data.unitPrice,
      reorderLevel: data.reorderLevel,
      supplierId: data.supplierId,
      expiryDate: data.expiryDate,
      warrantyMonths: data.warrantyMonths
    });

    res.json(getProductRow(id));
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - its stock transactions are removed by ON DELETE CASCADE.
router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id, 'product');
    getProductRow(id);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
````

## `server/routes/suppliers.js`

100 line(s).

````javascript
// Supplier CRUD endpoints.
import { Router } from 'express';
import db from '../db.js';
import { getSupplierRow, SUPPLIER_SELECT } from '../queries.js';
import { httpError, parseId, validateSupplierPayload } from '../validation.js';

const router = Router();

function assertUniqueName(name, excludeId = 0) {
  const existing = db
    .prepare('SELECT id FROM suppliers WHERE name = ? COLLATE NOCASE AND id <> ?')
    .get(name, excludeId);
  if (existing) throw httpError(409, `Supplier "${name}" already exists.`);
}

// GET /api/suppliers - includes how many products each supplier has.
router.get('/', (req, res, next) => {
  try {
    const rows = db
      .prepare(`${SUPPLIER_SELECT} GROUP BY s.id ORDER BY s.name COLLATE NOCASE`)
      .all();
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /api/suppliers/:id
router.get('/:id', (req, res, next) => {
  try {
    res.json(getSupplierRow(parseId(req.params.id, 'supplier')));
  } catch (error) {
    next(error);
  }
});

// POST /api/suppliers
router.post('/', (req, res, next) => {
  try {
    const data = validateSupplierPayload(req.body);
    assertUniqueName(data.name);

    const result = db.prepare(`
      INSERT INTO suppliers (name, contact_person, phone, email, address)
      VALUES (@name, @contactPerson, @phone, @email, @address)
    `).run(data);

    res.status(201).json(getSupplierRow(Number(result.lastInsertRowid)));
  } catch (error) {
    next(error);
  }
});

// PUT /api/suppliers/:id
router.put('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id, 'supplier');
    getSupplierRow(id);

    const data = validateSupplierPayload(req.body);
    assertUniqueName(data.name, id);

    db.prepare(`
      UPDATE suppliers
      SET name = @name,
          contact_person = @contactPerson,
          phone = @phone,
          email = @email,
          address = @address
      WHERE id = @id
    `).run({ id, ...data });

    res.json(getSupplierRow(id));
  } catch (error) {
    next(error);
  }
});

// DELETE /api/suppliers/:id - blocked while products still reference it.
router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id, 'supplier');
    const supplier = getSupplierRow(id);

    if (supplier.product_count > 0) {
      throw httpError(
        409,
        `Cannot delete "${supplier.name}": ${supplier.product_count} product(s) are still linked to this supplier.`
      );
    }

    db.prepare('DELETE FROM suppliers WHERE id = ?').run(id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
````

## `server/routes/transactions.js`

119 line(s).

````javascript
// Stock movement history + Stock In / Stock Out endpoints.
import { Router } from 'express';
import db from '../db.js';
import { getProductRow } from '../queries.js';
import {
  httpError,
  isValidDateString,
  parseId,
  validateTransactionPayload
} from '../validation.js';

const router = Router();

const MOVEMENT_SELECT = `
  SELECT t.*, p.name AS product_name, p.sku AS product_sku
  FROM stock_transactions t
  JOIN products p ON p.id = t.product_id
`;

// GET /api/transactions?productId=&type=&from=&to=&limit=
router.get('/', (req, res, next) => {
  try {
    const conditions = [];
    const params = [];

    if (req.query.productId) {
      conditions.push('t.product_id = ?');
      params.push(parseId(req.query.productId, 'product'));
    }

    if (req.query.type) {
      const type = String(req.query.type).trim().toUpperCase();
      if (!['IN', 'OUT'].includes(type)) {
        throw httpError(400, 'Movement type filter must be IN or OUT.');
      }
      conditions.push('t.type = ?');
      params.push(type);
    }

    const from = String(req.query.from ?? '').trim();
    if (from) {
      if (!isValidDateString(from)) throw httpError(400, 'From date must use YYYY-MM-DD.');
      conditions.push('date(t.created_at) >= date(?)');
      params.push(from);
    }

    const to = String(req.query.to ?? '').trim();
    if (to) {
      if (!isValidDateString(to)) throw httpError(400, 'To date must use YYYY-MM-DD.');
      conditions.push('date(t.created_at) <= date(?)');
      params.push(to);
    }

    let sql = MOVEMENT_SELECT;
    if (conditions.length > 0) sql += ` WHERE ${conditions.join(' AND ')}`;
    sql += ' ORDER BY t.created_at DESC, t.id DESC';

    if (req.query.limit) {
      const limit = Number(req.query.limit);
      if (!Number.isInteger(limit) || limit < 1 || limit > 200) {
        throw httpError(400, 'Limit must be a whole number between 1 and 200.');
      }
      sql += ' LIMIT ?';
      params.push(limit);
    }

    res.json(db.prepare(sql).all(...params));
  } catch (error) {
    next(error);
  }
});

// POST /api/transactions - one atomic operation:
// validate stock, update the product quantity, insert the history row.
router.post('/', (req, res, next) => {
  try {
    const data = validateTransactionPayload(req.body);

    const recordMovement = db.transaction(() => {
      const product = db
        .prepare('SELECT id, name, quantity FROM products WHERE id = ?')
        .get(data.productId);

      if (!product) throw httpError(404, 'Product not found.');

      if (data.type === 'OUT' && product.quantity < data.quantity) {
        throw httpError(
          400,
          `Insufficient stock: only ${product.quantity} unit(s) of "${product.name}" available.`
        );
      }

      const change = data.type === 'IN' ? data.quantity : -data.quantity;
      db.prepare(`
        UPDATE products
        SET quantity = quantity + ?, updated_at = datetime('now', 'localtime')
        WHERE id = ?
      `).run(change, data.productId);

      const result = db.prepare(`
        INSERT INTO stock_transactions (product_id, type, quantity, remarks)
        VALUES (?, ?, ?, ?)
      `).run(data.productId, data.type, data.quantity, data.remarks);

      const transaction = db
        .prepare(`${MOVEMENT_SELECT} WHERE t.id = ?`)
        .get(Number(result.lastInsertRowid));

      return { transaction, product: getProductRow(data.productId) };
    });

    res.status(201).json(recordMovement());
  } catch (error) {
    next(error);
  }
});

export default router;
````

## `server/server.js`

111 line(s).

````javascript
// Express entry point: API routes, static frontend files, error handling.
import path from 'node:path';
import express from 'express';
import db, { DB_PATH, ROOT_DIR } from './db.js';
import productRoutes from './routes/products.js';
import supplierRoutes from './routes/suppliers.js';
import transactionRoutes from './routes/transactions.js';

const app = express();

app.use(express.json());

// ---------- API ----------
app.get('/api/health', (req, res, next) => {
  try {
    const count = (table) => db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total;
    res.json({
      ok: true,
      database: path.basename(DB_PATH),
      counts: {
        suppliers: count('suppliers'),
        products: count('products'),
        transactions: count('stock_transactions')
      }
    });
  } catch (error) {
    next(error);
  }
});

app.use('/api/products', productRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/transactions', transactionRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// ---------- Frontend ----------
// Only the public folders are exposed; the database and server code stay private.
app.use('/css', express.static(path.join(ROOT_DIR, 'css')));
app.use('/js', express.static(path.join(ROOT_DIR, 'js')));

app.get('/', (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'), (error) => {
    if (error) {
      res.status(500).send('Frontend not found. The UI is added in the next build phase.');
    }
  });
});

// ---------- Errors ----------
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = Number(err.status) || 500;
  let message = err.message || 'Unexpected server error.';

  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON in the request body.';
  } else if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    status = 409;
    message = 'That record is still referenced by other data.';
  } else if (err.code && String(err.code).startsWith('SQLITE_CONSTRAINT')) {
    status = 409;
    message = 'That record conflicts with existing data.';
  }

  if (status >= 500) {
    console.error('[server]', err);
    message = 'Something went wrong on the server. Please try again.';
  }

  res.status(status).json({ error: message });
});

// ---------- Start ----------
try {
  db.prepare('SELECT COUNT(*) AS total FROM products').get();
} catch {
  console.error('[server] Database tables were not found.');
  console.error('[server] Run: npm run db:setup');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log('Inventory Management System');
  console.log(`  App      : http://localhost:${PORT}`);
  console.log(`  API      : http://localhost:${PORT}/api/health`);
  console.log(`  Database : ${DB_PATH}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[server] Port ${PORT} is already in use. Stop the other process or set PORT in .env.`);
  } else {
    console.error('[server] Could not start:', error.message);
  }
  process.exit(1);
});

process.on('SIGINT', () => {
  server.close(() => {
    db.close();
    process.exit(0);
  });
});
````

## `server/validation.js`

131 line(s).

````javascript
// Shared validation for every write request.
// The API is the source of truth, so it re-checks everything it receives.

const PRODUCT_TYPES = ['perishable', 'electronic', 'general'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Creates an Error carrying an HTTP status code for the error middleware. */
export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

/** Converts route params/query ids into positive whole numbers. */
export function parseId(value, label = 'record') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw httpError(400, `Invalid ${label} id.`);
  }
  return id;
}

export function isValidDateString(value) {
  if (!DATE_PATTERN.test(String(value ?? ''))) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function readText(value, field, { required = true, min = 0, max = 255 } = {}) {
  const clean = String(value ?? '').trim();
  if (!clean) {
    if (required) throw httpError(400, `${field} is required.`);
    return null;
  }
  if (clean.length < min) throw httpError(400, `${field} must be at least ${min} characters.`);
  if (clean.length > max) throw httpError(400, `${field} must be at most ${max} characters.`);
  return clean;
}

function readNumber(value, field, { required = true, min = 0, max = Number.MAX_SAFE_INTEGER, integer = false } = {}) {
  if (value === '' || value === null || value === undefined) {
    if (required) throw httpError(400, `${field} is required.`);
    return null;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw httpError(400, `${field} must be a valid number.`);
  if (integer && !Number.isInteger(parsed)) throw httpError(400, `${field} must be a whole number.`);
  if (parsed < min) throw httpError(400, `${field} must be ${min} or greater.`);
  if (parsed > max) throw httpError(400, `${field} is too large.`);
  return parsed;
}

export function validateProductPayload(body, { includeQuantity = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Product data is required.');
  }

  const sku = String(body.sku ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{2,29}$/.test(sku)) {
    throw httpError(400, 'SKU must be 3-30 characters using letters, numbers, or hyphens.');
  }

  const name = readText(body.name, 'Product name', { min: 2, max: 80 });
  const productType = String(body.productType ?? '').trim().toLowerCase();
  if (!PRODUCT_TYPES.includes(productType)) {
    throw httpError(400, 'Product type must be perishable, electronic, or general.');
  }

  const category = readText(body.category, 'Category', { required: false, max: 50 });
  const unitPrice = readNumber(body.unitPrice, 'Unit price', { min: 0 });
  const reorderLevel = readNumber(body.reorderLevel || 0, 'Reorder level', { min: 0, integer: true, max: 1000000 });
  const supplierId = readNumber(body.supplierId, 'Supplier', { min: 1, integer: true });

  const quantity = includeQuantity
    ? readNumber(body.quantity ?? 0, 'Quantity', { min: 0, integer: true, max: 1000000 })
    : 0;

  let expiryDate = null;
  if (productType === 'perishable') {
    expiryDate = String(body.expiryDate ?? '').trim();
    if (!isValidDateString(expiryDate)) {
      throw httpError(400, 'A valid expiry date (YYYY-MM-DD) is required for perishable products.');
    }
  }

  let warrantyMonths = null;
  if (productType === 'electronic') {
    warrantyMonths = readNumber(body.warrantyMonths ?? 0, 'Warranty months', { min: 0, integer: true, max: 120 });
  }

  return { sku, name, productType, category, unitPrice, quantity, reorderLevel, supplierId, expiryDate, warrantyMonths };
}

export function validateSupplierPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Supplier data is required.');
  }

  const name = readText(body.name, 'Supplier name', { min: 2, max: 80 });
  const contactPerson = readText(body.contactPerson, 'Contact person', { required: false, max: 80 });
  const phone = readText(body.phone, 'Phone', { required: false, max: 20 });
  const email = readText(body.email, 'Email', { required: false, max: 100 });
  const address = readText(body.address, 'Address', { required: false, max: 150 });

  if (phone && !/^\+?[0-9][0-9\s-]{5,19}$/.test(phone)) {
    throw httpError(400, 'Phone must contain 6-20 digits (spaces, dashes, and + are allowed).');
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw httpError(400, 'Email address format is invalid.');
  }

  return { name, contactPerson, phone, email, address };
}

export function validateTransactionPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Stock movement data is required.');
  }

  const productId = readNumber(body.productId, 'Product', { min: 1, integer: true });
  const type = String(body.type ?? '').trim().toUpperCase();
  if (!['IN', 'OUT'].includes(type)) {
    throw httpError(400, 'Movement type must be IN or OUT.');
  }

  const quantity = readNumber(body.quantity, 'Quantity', { min: 1, max: 1000000, integer: true });
  const remarks = readText(body.remarks, 'Remarks', { required: false, max: 200 });

  return { productId, type, quantity, remarks };
}
````

## `js/main.js`

161 line(s).

````javascript
// Application entry point.
// Wires services, UI modules, tabs, theme, and the initial data load together.
import { apiClient } from './database/ApiClient.js';
import { ProductService } from './services/ProductService.js';
import { SupplierService } from './services/SupplierService.js';
import { TransactionService } from './services/TransactionService.js';
import { Notifier } from './utils/Notifier.js';
import { StorageHelper } from './utils/StorageHelper.js';
import { initDashboard, renderDashboard } from './ui/dashboardUI.js';
import { initDialogs } from './ui/dom.js';
import { initMovements, renderMovementProducts, renderMovements } from './ui/movementsUI.js';
import { initProducts, renderProducts } from './ui/productsUI.js';
import { initReports, renderReports } from './ui/reportsUI.js';
import { initSuppliers, renderSuppliers } from './ui/suppliersUI.js';

const THEME_KEY = 'theme';

const productService = new ProductService();
const supplierService = new SupplierService();
const transactionService = new TransactionService(productService);

// ---------- Theme ----------
function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  const button = document.querySelector('#theme-toggle');
  if (button) button.textContent = next === 'dark' ? 'Light mode' : 'Dark mode';
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  StorageHelper.set(THEME_KEY, next);
  applyTheme(next);
}

// ---------- Tabs ----------
function switchTab(name) {
  const tabExists = Boolean(document.querySelector(`.tab[data-tab="${name}"]`));
  if (!tabExists) return;

  for (const tab of document.querySelectorAll('.tab[data-tab]')) {
    tab.classList.toggle('is-active', tab.dataset.tab === name);
  }

  for (const panel of document.querySelectorAll('.panel[data-panel]')) {
    panel.classList.toggle('is-active', panel.dataset.panel === name);
  }
}

function bindNavigation() {
  document.querySelector('.tabs')?.addEventListener('click', (event) => {
    const tab = event.target.closest('.tab[data-tab]');
    if (tab) switchTab(tab.dataset.tab);
  });

  // Buttons such as "View all" and "Restock" can jump to another section.
  document.addEventListener('click', (event) => {
    const jump = event.target.closest('[data-go-tab]');
    if (jump) switchTab(jump.dataset.goTab);
  });
}

// ---------- Database status ----------
function setDbStatus(isOnline, text) {
  const status = document.querySelector('#db-status');
  const label = document.querySelector('#db-status-text');
  if (!status || !label) return;

  status.classList.toggle('is-online', isOnline);
  status.classList.toggle('is-offline', !isOnline);
  label.textContent = text;
}

async function checkHealth() {
  try {
    const health = await apiClient.get('/health');
    setDbStatus(true, `Online · ${health.counts.products} products`);
  } catch {
    setDbStatus(false, 'Offline');
  }
}

// ---------- Rendering ----------
function renderAll() {
  renderProducts();
  renderSuppliers();
  renderMovementProducts();
  renderReports();

  // These two also fetch data, so their errors are handled inside the modules.
  renderDashboard();
  renderMovements();
}

async function refreshAll({ reload = true } = {}) {
  if (reload) {
    await Promise.all([supplierService.loadAll(), productService.loadAll()]);
  }
  renderAll();
}

// Passed to the UI modules: runs after any successful create / update / delete.
async function handleDataChanged() {
  try {
    await refreshAll();
    setDbStatus(true, 'Online · saved');
  } catch (error) {
    setDbStatus(false, 'Offline');
    Notifier.error(error.message);
  }
}

// ---------- Startup ----------
function bindGlobalEvents() {
  applyTheme(StorageHelper.get(THEME_KEY, 'light'));
  document.querySelector('#theme-toggle')?.addEventListener('click', toggleTheme);

  bindNavigation();
  initDialogs();

  initDashboard({ productService, transactionService });
  initSuppliers({ supplierService, onDataChanged: handleDataChanged });
  initMovements({ productService, transactionService, onDataChanged: handleDataChanged });
  initReports({ productService });
}

async function bootstrap() {
  bindGlobalEvents();

  try {
    await Promise.all([supplierService.loadAll(), productService.loadAll()]);
  } catch (error) {
    setDbStatus(false, 'Offline');
    Notifier.error(error.message);

    const productsBody = document.querySelector('#products-body');
    if (productsBody) {
      productsBody.innerHTML =
        '<tr><td class="empty-state" colspan="9">Could not load products. Start the server with npm start, then reload.</td></tr>';
    }
    const suppliersBody = document.querySelector('#suppliers-body');
    if (suppliersBody) {
      suppliersBody.innerHTML =
        '<tr><td class="empty-state" colspan="6">Could not load suppliers. Start the server with npm start, then reload.</td></tr>';
    }
    return;
  }

  // The supplier list must exist before the product filters are restored.
  initProducts({
    productService,
    supplierService,
    onDataChanged: handleDataChanged
  });

  renderAll();
  await checkHealth();
}

bootstrap();
````

## `js/models/ElectronicProduct.js`

61 line(s).

````javascript
import { Product } from './Product.js';
import { Validator } from '../utils/Validator.js';

// Electronic stock keeps its standard value; the warranty is tracked separately.
export class ElectronicProduct extends Product {
  #warrantyMonths;

  constructor(data = {}) {
    super({ ...data, productType: 'electronic' });
    this.warrantyMonths =
      data.warrantyMonths === '' || data.warrantyMonths === null || data.warrantyMonths === undefined
        ? 0
        : data.warrantyMonths;
  }

  get warrantyMonths() {
    return this.#warrantyMonths;
  }

  set warrantyMonths(value) {
    this.#warrantyMonths = Validator.number(value, 'Warranty months', {
      min: 0,
      max: 120,
      integer: true
    });
  }

  getWarrantyLabel() {
    return `${this.#warrantyMonths} month(s)`;
  }

  // Same formula as the parent, but each type owns its valuation rule so it
  // can evolve independently (for example, adding a restocking fee later).
  calculateStockValue() {
    return super.calculateStockValue();
  }

  getHandlingNotes() {
    return 'Handle with care. Keep away from moisture and static; warranty is void if damaged.';
  }

  getExtraPayload() {
    return { expiryDate: null, warrantyMonths: this.#warrantyMonths };
  }

  getDisplayDetails() {
    const details = super.getDisplayDetails();

    return {
      ...details,
      typeLabel: 'Electronic',
      badge: `${this.#warrantyMonths}-month warranty`,
      attributes: [
        ...details.attributes,
        { label: 'Warranty', value: this.getWarrantyLabel() }
      ],
      valuationNote: 'Standard valuation (unit price × quantity); warranty tracked separately'
    };
  }
}
````

## `js/models/GeneralProduct.js`

28 line(s).

````javascript
import { Product } from './Product.js';

// Standard retail merchandise with no expiry date or warranty.
export class GeneralProduct extends Product {
  constructor(data = {}) {
    super({ ...data, productType: 'general' });
  }

  calculateStockValue() {
    return super.calculateStockValue();
  }

  getHandlingNotes() {
    return 'Store on dry shelves and rotate older stock first.';
  }

  getDisplayDetails() {
    const details = super.getDisplayDetails();

    return {
      ...details,
      typeLabel: 'General',
      attributes: [...details.attributes, { label: 'Item class', value: 'General merchandise' }],
      valuationNote: 'Standard valuation (unit price × quantity)'
    };
  }
}
````

## `js/models/Inventory.js`

123 line(s).

````javascript
import { Product } from './Product.js';

// Composition: the Inventory HAS-A collection of Product objects.
// It also owns the search, filter, and valuation behaviour for that collection.
export class Inventory {
  #products = [];

  constructor(products = []) {
    products.forEach((product) => this.addProduct(product));
  }

  // Defensive copy so callers cannot modify the internal array directly.
  get products() {
    return [...this.#products];
  }

  get size() {
    return this.#products.length;
  }

  addProduct(product) {
    if (!(product instanceof Product)) {
      throw new Error('Inventory can only contain Product objects.');
    }
    if (product.id !== null && this.findById(product.id)) {
      throw new Error(`Product #${product.id} is already in the inventory.`);
    }

    this.#products.push(product);
    return product;
  }

  replaceProduct(product) {
    const index = this.#products.findIndex((item) => item.id === product.id);
    if (index === -1) throw new Error('Product not found in the inventory.');

    this.#products[index] = product;
    return product;
  }

  removeProduct(id) {
    const index = this.#products.findIndex((product) => product.id === Number(id));
    if (index === -1) throw new Error('Product not found in the inventory.');

    return this.#products.splice(index, 1)[0];
  }

  findById(id) {
    return this.#products.find((product) => product.id === Number(id)) ?? null;
  }

  // Matches product name, SKU, category, or supplier name.
  search(keyword) {
    const term = String(keyword ?? '').trim().toLowerCase();
    if (!term) return this.products;

    return this.#products.filter((product) =>
      [product.name, product.sku, product.category, product.supplier.name].some((value) =>
        String(value ?? '').toLowerCase().includes(term)
      )
    );
  }

  filterBy(criteria = {}) {
    let results = criteria.keyword ? this.search(criteria.keyword) : this.products;

    if (criteria.productType) {
      results = results.filter((product) => product.productType === criteria.productType);
    }
    if (criteria.supplierId) {
      results = results.filter((product) => product.supplier.id === Number(criteria.supplierId));
    }
    if (criteria.stockStatus) {
      // Perishables append an expiry note, so compare only the leading status.
      results = results.filter((product) => product.getStockStatus().startsWith(criteria.stockStatus));
    }
    if (criteria.expiryStatus) {
      results = results.filter((product) => product.getExpiryStatus() === criteria.expiryStatus);
    }

    return results;
  }

  getLowStockProducts() {
    return this.#products.filter((product) => product.isLowStock());
  }

  getExpiringProducts() {
    return this.#products
      .filter((product) => product.isExpired() || product.isExpiringSoon())
      .sort((a, b) => String(a.expiryDate).localeCompare(String(b.expiryDate)));
  }

  // Polymorphic loop: each subclass answers calculateStockValue() differently.
  getTotalValue() {
    return this.#products.reduce((total, product) => total + product.calculateStockValue(), 0);
  }

  getTotalUnits() {
    return this.#products.reduce((total, product) => total + product.quantity, 0);
  }

  getCountsByType() {
    return this.#products.reduce(
      (counts, product) => {
        counts[product.productType] = (counts[product.productType] ?? 0) + 1;
        return counts;
      },
      { perishable: 0, electronic: 0, general: 0 }
    );
  }

  getValueByType() {
    return this.#products.reduce(
      (totals, product) => {
        totals[product.productType] = (totals[product.productType] ?? 0) + product.calculateStockValue();
        return totals;
      },
      { perishable: 0, electronic: 0, general: 0 }
    );
  }
}
````

## `js/models/PerishableProduct.js`

105 line(s).

````javascript
import { Product } from './Product.js';
import { Validator } from '../utils/Validator.js';
import { formatDate, roundMoney } from '../utils/formatters.js';

// Perishable stock loses value over time:
// - 50% markdown when expiring within 7 days
// - zero value once expired
export class PerishableProduct extends Product {
  static EXPIRING_SOON_DAYS = 7;
  static MARKDOWN_RATE = 0.5;

  #expiryDate;

  constructor(data = {}) {
    super({ ...data, productType: 'perishable' });
    this.expiryDate = data.expiryDate;
  }

  get expiryDate() {
    return this.#expiryDate;
  }

  set expiryDate(value) {
    this.#expiryDate = Validator.dateString(value, 'Expiry date');
  }

  getDaysUntilExpiry() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(`${this.#expiryDate}T00:00:00`);
    return Math.round((expiry.getTime() - today.getTime()) / 86400000);
  }

  isExpired() {
    return this.getDaysUntilExpiry() < 0;
  }

  isExpiringSoon() {
    const days = this.getDaysUntilExpiry();
    return days >= 0 && days <= PerishableProduct.EXPIRING_SOON_DAYS;
  }

  getExpiryStatus() {
    if (this.isExpired()) return 'Expired';
    if (this.isExpiringSoon()) return 'Expiring Soon';
    return 'Fresh';
  }

  // Overrides the parent valuation rule.
  calculateStockValue() {
    if (this.isExpired()) return 0;

    const standardValue = super.calculateStockValue();
    if (this.isExpiringSoon()) {
      return roundMoney(standardValue * (1 - PerishableProduct.MARKDOWN_RATE));
    }
    return standardValue;
  }

  // Adds the expiry state to the stock label shown in the table.
  getStockStatus() {
    const status = super.getStockStatus();
    if (this.isExpired()) return `${status} • Expired`;
    if (this.isExpiringSoon()) return `${status} • Expiring Soon`;
    return status;
  }

  getHandlingNotes() {
    return 'Follow first-expiry-first-out (FEFO). Pull out expired items immediately.';
  }

  getExtraPayload() {
    return { expiryDate: this.#expiryDate, warrantyMonths: null };
  }

  getDisplayDetails() {
    const details = super.getDisplayDetails();
    const expiryStatus = this.getExpiryStatus();
    const days = this.getDaysUntilExpiry();

    let valuationNote = 'Standard valuation (unit price × quantity)';
    if (expiryStatus === 'Expired') {
      valuationNote = 'Expired stock has zero value';
    } else if (expiryStatus === 'Expiring Soon') {
      valuationNote = `Expiring soon: ${PerishableProduct.MARKDOWN_RATE * 100}% markdown applied`;
    }

    return {
      ...details,
      typeLabel: 'Perishable',
      badge: expiryStatus,
      attributes: [
        ...details.attributes,
        { label: 'Expiry date', value: formatDate(this.#expiryDate) },
        {
          label: 'Days to expiry',
          value: days < 0 ? `${Math.abs(days)} day(s) overdue` : `${days} day(s)`
        }
      ],
      valuationNote
    };
  }
}
````

## `js/models/Product.js`

227 line(s).

````javascript
import { Supplier } from './Supplier.js';
import { Validator } from '../utils/Validator.js';

// Parent class for every product in the store.
// Shared state and behaviour live here; subclasses add type-specific rules.
export class Product {
  static LOW_STOCK_DEFAULT = 5;
  static TYPES = ['perishable', 'electronic', 'general'];
  static TYPE_LABELS = { perishable: 'Perishable', electronic: 'Electronic', general: 'General' };
  static PREFIX_BY_TYPE = { perishable: 'PRD', electronic: 'ELP', general: 'GEN' };

  #id;
  #sku;
  #name;
  #productType;
  #category;
  #unitPrice;
  #quantity;
  #reorderLevel;
  #supplier;
  #createdAt;
  #updatedAt;

  constructor(data = {}) {
    if (!(data.supplier instanceof Supplier)) {
      throw new Error('A product must have a valid supplier.');
    }

    this.#id =
      data.id === null || data.id === undefined
        ? null
        : Validator.number(data.id, 'Product id', { min: 1, integer: true });

    this.#productType = Validator.oneOf(data.productType ?? 'general', Product.TYPES, 'Product type');
    this.#supplier = data.supplier;
    this.#createdAt = data.createdAt ?? null;
    this.#updatedAt = data.updatedAt ?? null;

    // Setters validate every value before it is stored.
    this.sku = data.sku;
    this.name = data.name;
    this.category = data.category;
    this.unitPrice = data.unitPrice;
    this.quantity = data.quantity ?? 0;
    this.reorderLevel = data.reorderLevel ?? Product.LOW_STOCK_DEFAULT;
  }

  // ---------- Getters ----------
  get id() {
    return this.#id;
  }

  get sku() {
    return this.#sku;
  }

  get name() {
    return this.#name;
  }

  get productType() {
    return this.#productType;
  }

  get typeLabel() {
    return Product.TYPE_LABELS[this.#productType];
  }

  get category() {
    return this.#category;
  }

  get unitPrice() {
    return this.#unitPrice;
  }

  get quantity() {
    return this.#quantity;
  }

  get reorderLevel() {
    return this.#reorderLevel;
  }

  get supplier() {
    return this.#supplier;
  }

  get createdAt() {
    return this.#createdAt;
  }

  get updatedAt() {
    return this.#updatedAt;
  }

  // Hooks that subclasses override. They let the rest of the app read
  // type-specific data without checking the class name.
  get expiryDate() {
    return null;
  }

  get warrantyMonths() {
    return null;
  }

  // ---------- Setters with validation ----------
  set sku(value) {
    this.#sku = Validator.sku(value);
  }

  set name(value) {
    this.#name = Validator.text(value, 'Product name', { min: 2, max: 80 });
  }

  set category(value) {
    this.#category = Validator.text(value, 'Category', { required: false, max: 50 });
  }

  set unitPrice(value) {
    this.#unitPrice = Validator.number(value, 'Unit price', { min: 0 });
  }

  set quantity(value) {
    this.#quantity = Validator.number(value, 'Quantity', { min: 0, integer: true });
  }

  set reorderLevel(value) {
    this.#reorderLevel = Validator.number(value, 'Reorder level', { min: 0, integer: true });
  }

  set supplier(value) {
    if (!(value instanceof Supplier)) throw new Error('A valid supplier is required.');
    this.#supplier = value;
  }

  // ---------- Stock behaviour ----------
  addStock(quantity) {
    const amount = Validator.positiveInteger(quantity, 'Stock-in quantity');
    this.quantity = this.#quantity + amount;
    return this;
  }

  removeStock(quantity) {
    const amount = Validator.positiveInteger(quantity, 'Stock-out quantity');

    if (amount > this.#quantity) {
      throw new Error(`Insufficient stock: only ${this.#quantity} unit(s) of "${this.#name}" available.`);
    }

    this.quantity = this.#quantity - amount;
    return this;
  }

  isLowStock() {
    return this.#quantity <= this.#reorderLevel;
  }

  getStockStatus() {
    if (this.#quantity === 0) return 'Out of Stock';
    if (this.isLowStock()) return 'Low Stock';
    return 'In Stock';
  }

  // ---------- Type-specific hooks ----------
  getExpiryStatus() {
    return null;
  }

  isExpired() {
    return false;
  }

  isExpiringSoon() {
    return false;
  }

  getHandlingNotes() {
    return 'Keep the storage area clean, dry, and organized.';
  }

  calculateStockValue() {
    return this.#unitPrice * this.#quantity;
  }

  getDisplayDetails() {
    return {
      typeLabel: this.typeLabel,
      badge: null,
      attributes: [{ label: 'Reorder level', value: `${this.#reorderLevel} unit(s)` }],
      handlingNotes: this.getHandlingNotes(),
      valuationNote: 'Standard valuation (unit price × quantity)'
    };
  }

  // Extra fields that only some subclasses send to the API.
  getExtraPayload() {
    return { expiryDate: null, warrantyMonths: null };
  }

  toPayload() {
    return {
      sku: this.#sku,
      name: this.#name,
      productType: this.#productType,
      category: this.#category || null,
      unitPrice: this.#unitPrice,
      quantity: this.#quantity,
      reorderLevel: this.#reorderLevel,
      supplierId: this.#supplier.id,
      ...this.getExtraPayload()
    };
  }

  // Static helper used by the "Generate SKU" button in the product form.
  static generateSku(prefix = 'GEN') {
    const cleanPrefix = String(prefix ?? '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 3) || 'GEN';

    const year = new Date().getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${cleanPrefix}-${year}-${random}`;
  }
}
````

## `js/models/ProductFactory.js`

90 line(s).

````javascript
import { Product } from './Product.js';
import { PerishableProduct } from './PerishableProduct.js';
import { ElectronicProduct } from './ElectronicProduct.js';
import { GeneralProduct } from './GeneralProduct.js';
import { Supplier } from './Supplier.js';
import { Validator } from '../utils/Validator.js';

// Abstraction: the rest of the app asks the factory for a Product and never
// has to know which subclass to construct.
export class ProductFactory {
  // Builds the right subclass from a database row (snake_case columns).
  static fromRow(row) {
    if (!row) throw new Error('Cannot build a product from an empty row.');

    const supplier = Supplier.fromRow({
      id: row.supplier_id,
      name: row.supplier_name,
      contact_person: row.supplier_contact,
      phone: row.supplier_phone,
      email: row.supplier_email,
      address: row.supplier_address
    });

    const base = {
      id: row.id,
      sku: row.sku,
      name: row.name,
      productType: row.product_type,
      category: row.category,
      unitPrice: row.unit_price,
      quantity: row.quantity,
      reorderLevel: row.reorder_level,
      supplier,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };

    switch (row.product_type) {
      case 'perishable':
        return new PerishableProduct({ ...base, expiryDate: row.expiry_date });
      case 'electronic':
        return new ElectronicProduct({ ...base, warrantyMonths: row.warranty_months });
      case 'general':
        return new GeneralProduct(base);
      default:
        throw new Error(`Unknown product type: ${row.product_type}`);
    }
  }

  // Builds a product from the values typed into the product form.
  static fromForm(form) {
    if (!form || typeof form !== 'object') {
      throw new Error('Product form data is required.');
    }

    const productType = Validator.oneOf(form.productType ?? 'general', Product.TYPES, 'Product type');

    const supplier = new Supplier({
      id: form.supplierId,
      name: form.supplierName || 'Selected supplier'
    });

    // Empty number inputs mean "use the default", which matches the API rules.
    const numberOrDefault = (value, fallback) =>
      value === '' || value === null || value === undefined ? fallback : value;

    const base = {
      sku: form.sku,
      name: form.name,
      productType,
      category: form.category,
      unitPrice: form.unitPrice,
      quantity: numberOrDefault(form.quantity, 0),
      reorderLevel: numberOrDefault(form.reorderLevel, Product.LOW_STOCK_DEFAULT),
      supplier
    };

    switch (productType) {
      case 'perishable':
        return new PerishableProduct({ ...base, expiryDate: form.expiryDate });
      case 'electronic':
        return new ElectronicProduct({ ...base, warrantyMonths: form.warrantyMonths });
      case 'general':
        return new GeneralProduct(base);
      default:
        throw new Error('Unknown product type.');
    }
  }
}
````

## `js/models/StockTransaction.js`

92 line(s).

````javascript
import { Validator } from '../utils/Validator.js';

// An immutable-style record of one stock movement.
// There are no setters: a movement that already happened must never be edited.
export class StockTransaction {
  static TYPES = ['IN', 'OUT'];

  #id;
  #productId;
  #productName;
  #productSku;
  #type;
  #quantity;
  #remarks;
  #createdAt;

  constructor(data = {}) {
    this.#id =
      data.id === null || data.id === undefined
        ? null
        : Validator.number(data.id, 'Transaction id', { min: 1, integer: true });

    this.#productId = Validator.number(data.productId, 'Product id', { min: 1, integer: true });

    const type = String(data.type ?? '').trim().toUpperCase();
    if (!StockTransaction.TYPES.includes(type)) {
      throw new Error('Transaction type must be IN or OUT.');
    }
    this.#type = type;

    this.#quantity = Validator.positiveInteger(data.quantity, 'Transaction quantity');
    this.#productName = String(data.productName ?? '').trim();
    this.#productSku = String(data.productSku ?? '').trim();
    this.#remarks = String(data.remarks ?? '').trim();
    this.#createdAt = data.createdAt ?? null;

    Object.freeze(this);
  }

  get id() {
    return this.#id;
  }

  get productId() {
    return this.#productId;
  }

  get productName() {
    return this.#productName;
  }

  get productSku() {
    return this.#productSku;
  }

  get type() {
    return this.#type;
  }

  get quantity() {
    return this.#quantity;
  }

  get remarks() {
    return this.#remarks;
  }

  get createdAt() {
    return this.#createdAt;
  }

  get isStockIn() {
    return this.#type === 'IN';
  }

  // Converts a joined database row into a record.
  static fromRow(row) {
    if (!row) throw new Error('Cannot build a transaction from an empty row.');

    return new StockTransaction({
      id: row.id,
      productId: row.product_id,
      productName: row.product_name,
      productSku: row.product_sku,
      type: row.type,
      quantity: row.quantity,
      remarks: row.remarks,
      createdAt: row.created_at
    });
  }
}
````

## `js/models/Supplier.js`

112 line(s).

````javascript
import { Validator } from '../utils/Validator.js';

// A supplier is a real-world company that delivers products to the store.
export class Supplier {
  #id;
  #name;
  #contactPerson;
  #phone;
  #email;
  #address;
  #createdAt;
  #productCount;

  constructor(data = {}) {
    this.#id =
      data.id === null || data.id === undefined
        ? null
        : Validator.number(data.id, 'Supplier id', { min: 1, integer: true });

    this.name = data.name;
    this.contactPerson = data.contactPerson;
    this.phone = data.phone;
    this.email = data.email;
    this.address = data.address;

    this.#createdAt = data.createdAt ?? null;
    this.#productCount =
      data.productCount === null || data.productCount === undefined
        ? 0
        : Validator.number(data.productCount, 'Product count', { min: 0, integer: true });
  }

  get id() {
    return this.#id;
  }

  get name() {
    return this.#name;
  }

  set name(value) {
    this.#name = Validator.text(value, 'Supplier name', { min: 2, max: 80 });
  }

  get contactPerson() {
    return this.#contactPerson;
  }

  set contactPerson(value) {
    this.#contactPerson = Validator.text(value, 'Contact person', { required: false, max: 80 });
  }

  get phone() {
    return this.#phone;
  }

  set phone(value) {
    this.#phone = Validator.phone(value);
  }

  get email() {
    return this.#email;
  }

  set email(value) {
    this.#email = Validator.email(value);
  }

  get address() {
    return this.#address;
  }

  set address(value) {
    this.#address = Validator.text(value, 'Address', { required: false, max: 150 });
  }

  get createdAt() {
    return this.#createdAt;
  }

  get productCount() {
    return this.#productCount;
  }

  // Flat object used as the request body for create/update.
  toJSON() {
    return {
      name: this.#name,
      contactPerson: this.#contactPerson,
      phone: this.#phone,
      email: this.#email,
      address: this.#address
    };
  }

  // Converts a database row (snake_case) into a Supplier instance.
  static fromRow(row) {
    if (!row) throw new Error('Cannot build a supplier from an empty row.');

    return new Supplier({
      id: row.id,
      name: row.name,
      contactPerson: row.contact_person,
      phone: row.phone,
      email: row.email,
      address: row.address,
      createdAt: row.created_at,
      productCount: row.product_count
    });
  }
}
````

## `js/services/ProductService.js`

67 line(s).

````javascript
import { apiClient } from '../database/ApiClient.js';
import { Inventory } from '../models/Inventory.js';
import { ProductFactory } from '../models/ProductFactory.js';

// Business logic for products. It keeps a local Inventory of Product objects
// in sync with the database and never touches the DOM.
export class ProductService {
  #api;
  #inventory = new Inventory();

  constructor(api = apiClient) {
    this.#api = api;
  }

  async loadAll() {
    try {
      const rows = await this.#api.get('/products');
      this.#inventory = new Inventory(rows.map((row) => ProductFactory.fromRow(row)));
      return this.#inventory;
    } catch (error) {
      throw new Error(`Could not load products: ${error.message}`);
    }
  }

  getInventory() {
    return this.#inventory;
  }

  findById(id) {
    return this.#inventory.findById(id);
  }

  async create(form) {
    try {
      // The model validates first, so bad data never reaches the API.
      const product = ProductFactory.fromForm(form);
      const row = await this.#api.post('/products', product.toPayload());
      const created = ProductFactory.fromRow(row);
      this.#inventory.addProduct(created);
      return created;
    } catch (error) {
      throw new Error(`Could not save product: ${error.message}`);
    }
  }

  async update(id, form) {
    try {
      const product = ProductFactory.fromForm(form);
      const row = await this.#api.put(`/products/${id}`, product.toPayload());
      const updated = ProductFactory.fromRow(row);
      this.#inventory.replaceProduct(updated);
      return updated;
    } catch (error) {
      throw new Error(`Could not update product: ${error.message}`);
    }
  }

  async remove(id) {
    try {
      await this.#api.del(`/products/${id}`);
      this.#inventory.removeProduct(id);
    } catch (error) {
      throw new Error(`Could not delete product: ${error.message}`);
    }
  }
}
````

## `js/services/SupplierService.js`

86 line(s).

````javascript
import { apiClient } from '../database/ApiClient.js';
import { Supplier } from '../models/Supplier.js';

// Supplier business logic: validation happens in the Supplier model,
// persistence happens through the API client.
export class SupplierService {
  #api;
  #suppliers = [];

  constructor(api = apiClient) {
    this.#api = api;
  }

  async loadAll() {
    try {
      const rows = await this.#api.get('/suppliers');
      this.#suppliers = rows.map((row) => Supplier.fromRow(row));
      return this.getAll();
    } catch (error) {
      throw new Error(`Could not load suppliers: ${error.message}`);
    }
  }

  getAll() {
    return [...this.#suppliers];
  }

  findById(id) {
    return this.#suppliers.find((supplier) => supplier.id === Number(id)) ?? null;
  }

  async create(form) {
    try {
      const supplier = new Supplier({
        name: form.name,
        contactPerson: form.contactPerson,
        phone: form.phone,
        email: form.email,
        address: form.address
      });

      const row = await this.#api.post('/suppliers', supplier.toJSON());
      const created = Supplier.fromRow(row);

      this.#suppliers.push(created);
      this.#suppliers.sort((a, b) => a.name.localeCompare(b.name));
      return created;
    } catch (error) {
      throw new Error(`Could not save supplier: ${error.message}`);
    }
  }

  async update(id, form) {
    try {
      if (!this.findById(id)) throw new Error('Supplier not found.');

      const supplier = new Supplier({
        id,
        name: form.name,
        contactPerson: form.contactPerson,
        phone: form.phone,
        email: form.email,
        address: form.address
      });

      const row = await this.#api.put(`/suppliers/${id}`, supplier.toJSON());
      const updated = Supplier.fromRow(row);
      const index = this.#suppliers.findIndex((item) => item.id === updated.id);
      this.#suppliers[index] = updated;
      this.#suppliers.sort((a, b) => a.name.localeCompare(b.name));
      return updated;
    } catch (error) {
      throw new Error(`Could not update supplier: ${error.message}`);
    }
  }

  async remove(id) {
    try {
      await this.#api.del(`/suppliers/${id}`);
      this.#suppliers = this.#suppliers.filter((supplier) => supplier.id !== Number(id));
    } catch (error) {
      throw new Error(`Could not delete supplier: ${error.message}`);
    }
  }
}
````

## `js/services/TransactionService.js`

90 line(s).

````javascript
import { apiClient } from '../database/ApiClient.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { Validator } from '../utils/Validator.js';
import { ProductService } from './ProductService.js';

// Stock In / Stock Out business logic. It composes a ProductService so it can
// validate the movement against the live Product objects before calling the API.
export class TransactionService {
  #api;
  #productService;

  constructor(productService, api = apiClient) {
    if (!(productService instanceof ProductService)) {
      throw new Error('TransactionService requires a ProductService.');
    }

    this.#productService = productService;
    this.#api = api;
  }

  stockIn(productId, quantity, remarks = '') {
    return this.#record('IN', productId, quantity, remarks);
  }

  stockOut(productId, quantity, remarks = '') {
    return this.#record('OUT', productId, quantity, remarks);
  }

  async #record(type, productId, quantity, remarks) {
    const amount = Validator.positiveInteger(quantity, 'Quantity');
    const product = this.#productService.findById(productId);

    if (!product) throw new Error('Product not found.');

    // Fast friendly message on the client; the server repeats this check
    // inside a database transaction so data can never go negative.
    if (type === 'OUT' && product.quantity < amount) {
      throw new Error(
        `Insufficient stock: only ${product.quantity} unit(s) of "${product.name}" available.`
      );
    }

    try {
      const result = await this.#api.post('/transactions', {
        productId: product.id,
        type,
        quantity: amount,
        remarks
      });

      // Keep the in-memory Product objects in sync (addStock/removeStock
      // are the same methods that validate stock on the client).
      if (type === 'IN') {
        product.addStock(amount);
      } else {
        product.removeStock(amount);
      }

      return {
        transaction: StockTransaction.fromRow(result.transaction),
        product
      };
    } catch (error) {
      throw new Error(`Could not record stock movement: ${error.message}`);
    }
  }

  async list(filters = {}) {
    try {
      const params = new URLSearchParams();

      if (filters.productId) params.set('productId', filters.productId);
      if (filters.type) params.set('type', filters.type);
      if (filters.from) params.set('from', filters.from);
      if (filters.to) params.set('to', filters.to);
      if (filters.limit) params.set('limit', filters.limit);

      const query = params.toString();
      const rows = await this.#api.get(`/transactions${query ? `?${query}` : ''}`);
      return rows.map((row) => StockTransaction.fromRow(row));
    } catch (error) {
      throw new Error(`Could not load stock movements: ${error.message}`);
    }
  }

  recent(limit = 5) {
    return this.list({ limit });
  }
}
````

## `js/ui/dashboardUI.js`

89 line(s).

````javascript
// Dashboard: headline statistics, low-stock alerts, and recent movements.
import { escapeHtml, formatDateTime, formatPeso, formatQty } from '../utils/formatters.js';
import { $, setText, showEmptyRow } from './dom.js';

let productService = null;
let transactionService = null;

export function initDashboard({
  productService: productApi,
  transactionService: transactionApi
}) {
  productService = productApi;
  transactionService = transactionApi;
}

export async function renderDashboard() {
  if (!productService) return;

  const inventory = productService.getInventory();
  const lowStock = inventory.getLowStockProducts();
  const expiring = inventory.getExpiringProducts();

  setText('#stat-products', formatQty(inventory.size));
  setText('#stat-products-meta', `${formatQty(inventory.getTotalUnits())} unit(s) on hand`);
  setText('#stat-total-value', formatPeso(inventory.getTotalValue()));
  setText('#stat-low-stock', formatQty(lowStock.length));
  setText('#stat-expiring', formatQty(expiring.length));

  renderLowStock(lowStock);
  await renderRecentMovements();
}

function renderLowStock(lowStock) {
  const list = $('#low-stock-list');
  if (!list) return;

  setText('#low-stock-count', formatQty(lowStock.length));

  if (lowStock.length === 0) {
    list.innerHTML = '<li class="empty-state">Every product is above its reorder level.</li>';
    return;
  }

  list.innerHTML = lowStock
    .map(
      (product) => `
        <li class="alert-item">
          <div>
            <strong>${escapeHtml(product.name)}</strong>
            <span class="alert-meta">
              ${escapeHtml(product.sku)} · ${formatQty(product.quantity)} left · reorder at ${formatQty(product.reorderLevel)}
            </span>
          </div>
          <button class="button small ghost" type="button" data-go-tab="movements">Restock</button>
        </li>
      `
    )
    .join('');
}

async function renderRecentMovements() {
  const tbody = $('#recent-transactions-body');
  if (!tbody || !transactionService) return;

  try {
    const movements = await transactionService.recent(6);

    if (movements.length === 0) {
      showEmptyRow(tbody, 4, 'No stock movements recorded yet.');
      return;
    }

    tbody.innerHTML = movements
      .map(
        (movement) => `
          <tr>
            <td>${escapeHtml(formatDateTime(movement.createdAt))}</td>
            <td>${escapeHtml(movement.productName)}</td>
            <td><span class="badge ${movement.isStockIn ? 'success' : 'danger'}">${movement.type}</span></td>
            <td class="num">${formatQty(movement.quantity)}</td>
          </tr>
        `
      )
      .join('');
  } catch (error) {
    showEmptyRow(tbody, 4, error.message);
  }
}
````

## `js/ui/dom.js`

73 line(s).

````javascript
// Shared DOM helpers used by every UI module.
import { escapeHtml } from '../utils/formatters.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function setText(selector, value) {
  const element = $(selector);
  if (element) element.textContent = value;
}

export function showEmptyRow(tbody, columns, message) {
  if (!tbody) return;
  tbody.innerHTML = `<tr><td class="empty-state" colspan="${columns}">${escapeHtml(message)}</td></tr>`;
}

export function setFormError(element, message) {
  if (!element) return;
  element.textContent = message ?? '';
  element.hidden = !message;
}

export function setBusy(button, isBusy, busyLabel = 'Saving…') {
  if (!button) return;

  if (isBusy) {
    button.dataset.originalLabel = button.textContent;
    button.textContent = busyLabel;
    button.disabled = true;
  } else {
    if (button.dataset.originalLabel) {
      button.textContent = button.dataset.originalLabel;
      delete button.dataset.originalLabel;
    }
    button.disabled = false;
  }
}

export function openDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog && !dialog.open) dialog.showModal();
}

export function closeDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog?.open) dialog.close();
}

// Shared confirmation dialog. onConfirm runs after the dialog closes.
let confirmHandler = null;

export function askConfirmation({ title, message, confirmLabel = 'Confirm', onConfirm }) {
  setText('#confirm-title', title);
  setText('#confirm-message', message);

  const acceptButton = $('#confirm-accept');
  if (acceptButton) acceptButton.textContent = confirmLabel;

  confirmHandler = onConfirm;
  openDialog('confirm-dialog');
}

export function initDialogs() {
  $('#confirm-cancel')?.addEventListener('click', () => closeDialog('confirm-dialog'));

  $('#confirm-accept')?.addEventListener('click', async () => {
    const handler = confirmHandler;
    confirmHandler = null;
    closeDialog('confirm-dialog');
    if (handler) await handler();
  });
}
````

## `js/ui/movementsUI.js`

217 line(s).

````javascript
// Stock Movements page: record Stock In / Stock Out and browse the history.
import { Notifier } from '../utils/Notifier.js';
import { escapeHtml, formatDateTime, formatQty } from '../utils/formatters.js';
import { $, setBusy, setFormError, setText, showEmptyRow } from './dom.js';

let productService = null;
let transactionService = null;
let onDataChanged = null;
let initialized = false;

export function initMovements({
  productService: productApi,
  transactionService: transactionApi,
  onDataChanged: changed
}) {
  productService = productApi;
  transactionService = transactionApi;
  onDataChanged = changed;

  if (initialized) return;
  initialized = true;
  bindEvents();
  updateSummary();
}

// Rebuilds the product dropdowns after products are added, edited, or deleted.
export function renderMovementProducts() {
  if (!productService) return;

  const products = productService.getInventory().products;

  for (const selector of ['#movement-product', '#filter-movement-product']) {
    const select = $(selector);
    if (!select) continue;

    const selected = select.value;
    const allOption =
      selector === '#movement-product'
        ? '<option value="">Select a product…</option>'
        : '<option value="">All products</option>';

    select.innerHTML =
      allOption +
      products
        .map(
          (product) =>
            `<option value="${product.id}">${escapeHtml(product.name)} (${escapeHtml(product.sku)}) — ${formatQty(product.quantity)} in stock</option>`
        )
        .join('');

    const exists = [...select.options].some((option) => option.value === selected);
    select.value = exists ? selected : '';
  }

  updateSummary();
}

export async function renderMovements(filters = readFilters()) {
  if (!transactionService) return;

  const tbody = $('#movements-body');
  if (!tbody) return;

  setText('#movement-result-count', 'Loading movements…');

  try {
    const movements = await transactionService.list(filters);

    setText('#movement-result-count', `Showing ${movements.length} movement(s)`);

    if (movements.length === 0) {
      showEmptyRow(
        tbody,
        5,
        'No stock movements match these filters. Record one using the form above.'
      );
      return;
    }

    tbody.innerHTML = movements.map(movementRow).join('');
  } catch (error) {
    setText('#movement-result-count', 'Could not load movements.');
    showEmptyRow(tbody, 5, error.message);
    Notifier.error(error.message);
  }
}

function movementRow(movement) {
  const isIn = movement.isStockIn;
  const badgeClass = isIn ? 'success' : 'danger';
  const sign = isIn ? '+' : '−';

  return `
    <tr>
      <td>${escapeHtml(formatDateTime(movement.createdAt))}</td>
      <td>
        <div class="cell-title">${escapeHtml(movement.productName)}</div>
        <div class="cell-sub">${escapeHtml(movement.productSku)}</div>
      </td>
      <td><span class="badge ${badgeClass}">${movement.type}</span></td>
      <td class="num">${sign}${formatQty(movement.quantity)}</td>
      <td>${escapeHtml(movement.remarks || '—')}</td>
    </tr>
  `;
}

function readFilters() {
  return {
    productId: $('#filter-movement-product')?.value ?? '',
    type: $('#filter-movement-type')?.value ?? '',
    from: $('#filter-movement-from')?.value ?? '',
    to: $('#filter-movement-to')?.value ?? ''
  };
}

function clearFilters() {
  for (const selector of [
    '#filter-movement-product',
    '#filter-movement-type',
    '#filter-movement-from',
    '#filter-movement-to'
  ]) {
    const element = $(selector);
    if (element) element.value = '';
  }

  renderMovements();
}

function selectedType() {
  return document.querySelector('input[name="movement-type"]:checked')?.value ?? 'IN';
}

function updateSummary() {
  const summary = $('#movement-summary');
  if (!summary) return;

  const productId = $('#movement-product')?.value;
  const product = productId ? productService?.findById(productId) : null;

  if (!product) {
    summary.textContent = 'Select a product to see its current stock.';
    summary.classList.remove('form-error');
    return;
  }

  const type = selectedType();
  const quantity = Number($('#movement-quantity')?.value ?? 0);

  let text = `${product.name} · ${product.getStockStatus()} · ${formatQty(product.quantity)} unit(s) on hand`;

  if (type === 'OUT' && Number.isFinite(quantity) && quantity > 0) {
    const remaining = product.quantity - quantity;
    text += ` · after stock-out: ${formatQty(remaining)}`;
    summary.classList.toggle('form-error', remaining < 0);
  } else {
    summary.classList.remove('form-error');
  }

  summary.textContent = text;
}

async function handleSubmit(event) {
  event.preventDefault();

  const errorElement = $('#movement-error');
  const submitButton = $('#movement-submit');
  const productId = $('#movement-product').value;
  const quantity = $('#movement-quantity').value;
  const remarks = $('#movement-remarks').value;
  const type = selectedType();

  setFormError(errorElement, '');
  setBusy(submitButton, true, 'Recording…');

  try {
    if (!productId) throw new Error('Select a product first.');

    if (type === 'IN') {
      await transactionService.stockIn(productId, quantity, remarks);
      Notifier.success('Stock-in recorded successfully.');
    } else {
      await transactionService.stockOut(productId, quantity, remarks);
      Notifier.success('Stock-out recorded successfully.');
    }

    $('#movement-quantity').value = '';
    $('#movement-remarks').value = '';
    updateSummary();

    // Reload products, suppliers, dashboard, and the movement history.
    await onDataChanged?.();
  } catch (error) {
    setFormError(errorElement, error.message);
    Notifier.error(error.message);
  } finally {
    setBusy(submitButton, false);
  }
}

function bindEvents() {
  $('#movement-form')?.addEventListener('submit', handleSubmit);
  $('#movement-product')?.addEventListener('change', updateSummary);
  $('#movement-quantity')?.addEventListener('input', updateSummary);

  for (const radio of document.querySelectorAll('input[name="movement-type"]')) {
    radio.addEventListener('change', updateSummary);
  }

  $('#movement-filter-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    renderMovements();
  });

  $('#clear-movement-filters')?.addEventListener('click', clearFilters);
}
````

## `js/ui/productsUI.js`

433 line(s).

````javascript
// Products page: table rendering, search/filter, CRUD dialog, and draft storage.
import { Product } from '../models/Product.js';
import { Notifier } from '../utils/Notifier.js';
import { StorageHelper } from '../utils/StorageHelper.js';
import { escapeHtml, formatPeso, formatQty } from '../utils/formatters.js';
import {
  $,
  askConfirmation,
  closeDialog,
  openDialog,
  setBusy,
  setFormError,
  setText,
  showEmptyRow
} from './dom.js';

const DRAFT_KEY = 'productDraft';
const FILTER_KEY = 'productFilters';

let productService = null;
let supplierService = null;
let onDataChanged = null;
let editingId = null;
let initialized = false;

export function initProducts({ productService: productApi, supplierService: supplierApi, onDataChanged: changed }) {
  productService = productApi;
  supplierService = supplierApi;
  onDataChanged = changed;

  if (initialized) return;
  initialized = true;

  bindEvents();
  restoreFilters();
}

// ---------- Rendering ----------
export function renderProducts() {
  const tbody = $('#products-body');
  if (!tbody || !productService) return;

  const inventory = productService.getInventory();
  const filters = readFilters();

  refreshSupplierFilter();
  const visible = inventory.filterBy(filters);

  setText('#product-result-count', `Showing ${visible.length} of ${inventory.size} product(s)`);

  if (visible.length === 0) {
    showEmptyRow(
      tbody,
      9,
      inventory.size === 0
        ? 'No products yet. Click "Add product" to create the first one.'
        : 'No products match the current search and filters.'
    );
    return;
  }

  tbody.innerHTML = visible.map(productRow).join('');
}

function productRow(product) {
  const status = product.getStockStatus();
  const statusClass = status.startsWith('Out of Stock')
    ? 'danger'
    : status.startsWith('Low Stock')
      ? 'warning'
      : 'success';

  const details = product.getDisplayDetails();
  const badgeClass = detailBadgeClass(product);

  const attributes = details.attributes
    .map(
      (attribute) =>
        `<div class="detail-pair"><span>${escapeHtml(attribute.label)}</span><strong>${escapeHtml(attribute.value)}</strong></div>`
    )
    .join('');

  const badge = details.badge
    ? `<span class="badge ${badgeClass}">${escapeHtml(details.badge)}</span>`
    : '';

  return `
    <tr>
      <td>
        <div class="cell-title">${escapeHtml(product.name)}</div>
        <div class="cell-sub">
          <span>${escapeHtml(product.sku)}</span>
          <span class="type-tag">${escapeHtml(product.typeLabel)}</span>
        </div>
      </td>
      <td>${escapeHtml(product.category || '—')}</td>
      <td>${escapeHtml(product.supplier.name)}</td>
      <td class="num">${formatPeso(product.unitPrice)}</td>
      <td class="num">${formatQty(product.quantity)}</td>
      <td><span class="badge ${statusClass}">${escapeHtml(status)}</span></td>
      <td><div class="details-list">${badge}${attributes}</div></td>
      <td class="num">${formatPeso(product.calculateStockValue())}</td>
      <td class="actions-col">
        <div class="row-actions">
          <button class="button small ghost" type="button" data-action="edit" data-id="${product.id}">Edit</button>
          <button class="button small danger-ghost" type="button" data-action="delete" data-id="${product.id}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function detailBadgeClass(product) {
  if (product.productType !== 'perishable') return 'info';

  const expiry = product.getExpiryStatus();
  if (expiry === 'Expired') return 'danger';
  if (expiry === 'Expiring Soon') return 'warning';
  return 'success';
}

function refreshSupplierFilter() {
  const select = $('#filter-supplier');
  if (!select || !supplierService) return;

  const selected = select.value;
  select.innerHTML = supplierOptions(selected, true);
  select.value = selected;
}

function supplierOptions(selectedId, includeAll) {
  const firstOption = includeAll
    ? '<option value="">All suppliers</option>'
    : '<option value="">Select a supplier…</option>';

  const options = (supplierService?.getAll() ?? [])
    .map(
      (supplier) =>
        `<option value="${supplier.id}" data-name="${escapeHtml(supplier.name)}"${
          String(supplier.id) === String(selectedId) ? ' selected' : ''
        }>${escapeHtml(supplier.name)}</option>`
    )
    .join('');

  return firstOption + options;
}

// ---------- Search / filters ----------
function readFilters() {
  return {
    keyword: $('#product-search')?.value ?? '',
    productType: $('#filter-type')?.value ?? '',
    supplierId: $('#filter-supplier')?.value ?? '',
    stockStatus: $('#filter-status')?.value ?? '',
    expiryStatus: $('#filter-expiry')?.value ?? ''
  };
}

function handleFilterChange() {
  StorageHelper.set(FILTER_KEY, readFilters());
  renderProducts();
}

function restoreFilters() {
  const saved = StorageHelper.get(FILTER_KEY, null);
  if (!saved || typeof saved !== 'object') return;

  $('#product-search').value = saved.keyword ?? '';
  setSelectValue('#filter-type', saved.productType);
  setSelectValue('#filter-status', saved.stockStatus);
  setSelectValue('#filter-expiry', saved.expiryStatus);

  // Supplier options must exist before the saved value can be selected.
  const supplierFilter = $('#filter-supplier');
  supplierFilter.innerHTML = supplierOptions(saved.supplierId, true);
  supplierFilter.value = saved.supplierId ?? '';
}

function setSelectValue(selector, value) {
  const select = $(selector);
  if (!select || value === undefined || value === null) return;

  const exists = [...select.options].some((option) => option.value === String(value));
  if (exists) select.value = String(value);
}

function clearFilters() {
  $('#product-search').value = '';
  for (const selector of ['#filter-type', '#filter-supplier', '#filter-status', '#filter-expiry']) {
    const element = $(selector);
    if (element) element.value = '';
  }

  StorageHelper.remove(FILTER_KEY);
  renderProducts();
}

// ---------- Product dialog ----------
function openProductDialog(product = null) {
  editingId = product?.id ?? null;

  const form = $('#product-form');
  form.reset();
  setFormError($('#product-form-error'), '');
  $('#draft-note').hidden = true;

  const supplierSelect = $('#product-supplier');
  supplierSelect.innerHTML = supplierOptions(product?.supplier.id ?? '', false);

  setText('#product-dialog-title', product ? 'Edit product' : 'Add product');
  setText('#product-save', product ? 'Save changes' : 'Save product');

  const quantityInput = $('#product-quantity');
  quantityInput.disabled = Boolean(product);
  setText(
    '#quantity-hint',
    product
      ? 'Use Stock Movements to change quantity.'
      : 'Initial stock is recorded as a stock-in transaction.'
  );

  if (product) {
    $('#product-sku').value = product.sku;
    $('#product-name').value = product.name;
    $('#product-type').value = product.productType;
    $('#product-category').value = product.category;
    $('#product-price').value = product.unitPrice;
    $('#product-quantity').value = product.quantity;
    $('#product-reorder').value = product.reorderLevel;
    $('#product-expiry').value = product.expiryDate ?? '';
    $('#product-warranty').value = product.warrantyMonths ?? 0;
  } else {
    $('#product-type').value = 'general';
    $('#product-reorder').value = String(Product.LOW_STOCK_DEFAULT);
    $('#product-quantity').value = '0';
    $('#product-warranty').value = '0';

    const draft = StorageHelper.get(DRAFT_KEY, null);
    if (draft && typeof draft === 'object') {
      applyDraft(draft);
      $('#draft-note').hidden = false;
    }
  }

  toggleTypeFields();
  openDialog('product-dialog');
  $('#product-sku').focus();
}

function applyDraft(draft) {
  $('#product-sku').value = draft.sku ?? '';
  $('#product-name').value = draft.name ?? '';
  $('#product-type').value = draft.productType ?? 'general';
  $('#product-category').value = draft.category ?? '';
  $('#product-price').value = draft.unitPrice ?? '';
  $('#product-quantity').value = draft.quantity ?? '0';
  $('#product-reorder').value = draft.reorderLevel ?? String(Product.LOW_STOCK_DEFAULT);
  $('#product-expiry').value = draft.expiryDate ?? '';
  $('#product-warranty').value = draft.warrantyMonths ?? '0';

  const supplierSelect = $('#product-supplier');
  const exists = [...supplierSelect.options].some((option) => option.value === String(draft.supplierId));
  supplierSelect.value = exists ? String(draft.supplierId) : '';
}

function closeProductDialog() {
  closeDialog('product-dialog');
  StorageHelper.remove(DRAFT_KEY);
  editingId = null;
  setFormError($('#product-form-error'), '');
  $('#draft-note').hidden = true;
  $('#product-form').reset();
}

function discardDraft() {
  StorageHelper.remove(DRAFT_KEY);
  $('#draft-note').hidden = true;
  $('#product-form').reset();
  $('#product-type').value = 'general';
  $('#product-quantity').value = '0';
  $('#product-reorder').value = String(Product.LOW_STOCK_DEFAULT);
  $('#product-warranty').value = '0';
  toggleTypeFields();
  setFormError($('#product-form-error'), '');
  Notifier.info('Draft cleared.');
}

function toggleTypeFields() {
  const type = $('#product-type').value;
  $('#expiry-field').hidden = type !== 'perishable';
  $('#warranty-field').hidden = type !== 'electronic';
}

function readProductForm() {
  const supplierSelect = $('#product-supplier');
  const selectedOption = supplierSelect.selectedOptions[0];

  return {
    sku: $('#product-sku').value,
    name: $('#product-name').value,
    productType: $('#product-type').value,
    category: $('#product-category').value,
    unitPrice: $('#product-price').value,
    quantity: $('#product-quantity').value,
    reorderLevel: $('#product-reorder').value,
    supplierId: supplierSelect.value,
    supplierName: selectedOption?.dataset.name ?? '',
    expiryDate: $('#product-expiry').value,
    warrantyMonths: $('#product-warranty').value
  };
}

function saveDraft() {
  if (editingId) return;

  const data = readProductForm();
  const hasContent =
    ['sku', 'name', 'category', 'unitPrice', 'supplierId', 'expiryDate'].some(
      (key) => String(data[key] ?? '').trim() !== ''
    ) ||
    Number(data.quantity) > 0 ||
    Number(data.reorderLevel) !== Product.LOW_STOCK_DEFAULT ||
    data.productType !== 'general';

  if (hasContent) {
    StorageHelper.set(DRAFT_KEY, data);
  } else {
    StorageHelper.remove(DRAFT_KEY);
  }
}

async function handleSubmit(event) {
  event.preventDefault();

  const errorElement = $('#product-form-error');
  const saveButton = $('#product-save');
  setFormError(errorElement, '');
  setBusy(saveButton, true, editingId ? 'Saving…' : 'Creating…');

  try {
    const formData = readProductForm();

    if (editingId) {
      await productService.update(editingId, formData);
      Notifier.success('Product updated successfully.');
    } else {
      await productService.create(formData);
      StorageHelper.remove(DRAFT_KEY);
      Notifier.success('Product added successfully.');
    }

    editingId = null;
    closeDialog('product-dialog');
    $('#draft-note').hidden = true;
    onDataChanged?.();
  } catch (error) {
    setFormError(errorElement, error.message);
    Notifier.error(error.message);
  } finally {
    setBusy(saveButton, false);
  }
}

// ---------- Table actions ----------
function handleTableClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const product = productService.findById(Number(button.dataset.id));
  if (!product) {
    Notifier.error('Product not found. Reload the page and try again.');
    return;
  }

  if (button.dataset.action === 'edit') {
    openProductDialog(product);
    return;
  }

  askConfirmation({
    title: 'Delete product?',
    message: `Delete "${product.name}" (${product.sku})? Its stock movement history will also be removed.`,
    confirmLabel: 'Delete product',
    onConfirm: async () => {
      try {
        await productService.remove(product.id);
        Notifier.success(`"${product.name}" deleted.`);
        onDataChanged?.();
      } catch (error) {
        Notifier.error(error.message);
      }
    }
  });
}

// ---------- Event wiring ----------
function bindEvents() {
  $('#product-search')?.addEventListener('input', handleFilterChange);

  for (const selector of ['#filter-type', '#filter-supplier', '#filter-status', '#filter-expiry']) {
    $(selector)?.addEventListener('change', handleFilterChange);
  }

  $('#clear-filters')?.addEventListener('click', clearFilters);
  $('#add-product-button')?.addEventListener('click', () => openProductDialog());

  $('#products-body')?.addEventListener('click', handleTableClick);

  $('#product-form')?.addEventListener('submit', handleSubmit);
  $('#product-form')?.addEventListener('input', saveDraft);
  $('#product-type')?.addEventListener('change', toggleTypeFields);

  $('#generate-sku')?.addEventListener('click', () => {
    const prefix = Product.PREFIX_BY_TYPE[$('#product-type').value] ?? 'GEN';
    $('#product-sku').value = Product.generateSku(prefix);
    saveDraft();
  });

  $('#product-cancel')?.addEventListener('click', closeProductDialog);
  $('#product-dialog .icon-button')?.addEventListener('click', closeProductDialog);
  $('#discard-draft')?.addEventListener('click', discardDraft);

  $('#product-dialog')?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeProductDialog();
  });
}

// Reuse the supplier list when it changes (called by main after supplier edits).
export function refreshProductSupplierOptions() {
  refreshSupplierFilter();
}
````

## `js/ui/reportsUI.js`

117 line(s).

````javascript
// Reports: inventory valuation, low-stock list, and expiry list.
import { escapeHtml, formatDate, formatPeso, formatQty } from '../utils/formatters.js';
import { $, setText, showEmptyRow } from './dom.js';

let productService = null;

export function initReports({ productService: productApi }) {
  productService = productApi;
}

export function renderReports() {
  if (!productService) return;

  const inventory = productService.getInventory();
  const totals = inventory.getValueByType();

  setText('#report-total-value', formatPeso(inventory.getTotalValue()));
  setText('#report-perishable-value', formatPeso(totals.perishable));
  setText('#report-electronic-value', formatPeso(totals.electronic));
  setText('#report-general-value', formatPeso(totals.general));

  renderValuation(inventory.products);
  renderLowStock(inventory.getLowStockProducts());
  renderExpiring(inventory.getExpiringProducts());
}

function renderValuation(products) {
  const tbody = $('#valuation-body');
  if (!tbody) return;

  setText('#valuation-count', formatQty(products.length));

  if (products.length === 0) {
    showEmptyRow(tbody, 6, 'No products to value yet.');
    return;
  }

  tbody.innerHTML = products
    .map((product) => {
      const details = product.getDisplayDetails();

      return `
        <tr>
          <td>
            <div class="cell-title">${escapeHtml(product.name)}</div>
            <div class="cell-sub">${escapeHtml(product.sku)}</div>
          </td>
          <td><span class="type-tag">${escapeHtml(product.typeLabel)}</span></td>
          <td class="num">${formatQty(product.quantity)}</td>
          <td class="num">${formatPeso(product.unitPrice)}</td>
          <td class="num">${formatPeso(product.calculateStockValue())}</td>
          <td class="cell-sub">${escapeHtml(details.valuationNote)}</td>
        </tr>
      `;
    })
    .join('');
}

function renderLowStock(lowStock) {
  const tbody = $('#report-low-stock-body');
  if (!tbody) return;

  setText('#report-low-stock-count', formatQty(lowStock.length));

  if (lowStock.length === 0) {
    showEmptyRow(tbody, 4, 'No products are at or below their reorder level.');
    return;
  }

  tbody.innerHTML = lowStock
    .map(
      (product) => `
        <tr>
          <td>
            <div class="cell-title">${escapeHtml(product.name)}</div>
            <div class="cell-sub">${escapeHtml(product.sku)}</div>
          </td>
          <td class="num">${formatQty(product.quantity)}</td>
          <td class="num">${formatQty(product.reorderLevel)}</td>
          <td>${escapeHtml(product.supplier.name)}</td>
        </tr>
      `
    )
    .join('');
}

function renderExpiring(expiring) {
  const tbody = $('#report-expiring-body');
  if (!tbody) return;

  setText('#report-expiring-count', formatQty(expiring.length));

  if (expiring.length === 0) {
    showEmptyRow(tbody, 4, 'No perishable products are expired or expiring soon.');
    return;
  }

  tbody.innerHTML = expiring
    .map((product) => {
      const status = product.getExpiryStatus();
      const badgeClass = status === 'Expired' ? 'danger' : 'warning';

      return `
        <tr>
          <td>
            <div class="cell-title">${escapeHtml(product.name)}</div>
            <div class="cell-sub">${escapeHtml(product.sku)}</div>
          </td>
          <td>${escapeHtml(formatDate(product.expiryDate))}</td>
          <td><span class="badge ${badgeClass}">${escapeHtml(status)}</span></td>
          <td class="num">${formatQty(product.quantity)}</td>
        </tr>
      `;
    })
    .join('');
}
````

## `js/ui/suppliersUI.js`

181 line(s).

````javascript
// Suppliers page: table rendering and add / edit / delete dialogs.
import { Notifier } from '../utils/Notifier.js';
import { escapeHtml } from '../utils/formatters.js';
import {
  $,
  askConfirmation,
  closeDialog,
  openDialog,
  setBusy,
  setFormError,
  setText,
  showEmptyRow
} from './dom.js';

let supplierService = null;
let onDataChanged = null;
let editingId = null;
let initialized = false;

export function initSuppliers({ supplierService: supplierApi, onDataChanged: changed }) {
  supplierService = supplierApi;
  onDataChanged = changed;

  if (initialized) return;
  initialized = true;
  bindEvents();
}

export function renderSuppliers() {
  const tbody = $('#suppliers-body');
  if (!tbody || !supplierService) return;

  const suppliers = supplierService.getAll();
  setText('#supplier-result-count', `${suppliers.length} supplier(s)`);

  if (suppliers.length === 0) {
    showEmptyRow(tbody, 6, 'No suppliers yet. Click "Add supplier" to create the first one.');
    return;
  }

  tbody.innerHTML = suppliers.map(supplierRow).join('');
}

function supplierRow(supplier) {
  const count = supplier.productCount;
  const countBadge = count === 0
    ? '<span class="badge neutral">None</span>'
    : `<span class="badge info">${count}</span>`;

  return `
    <tr>
      <td>
        <div class="cell-title">${escapeHtml(supplier.name)}</div>
        <div class="cell-sub">${escapeHtml(supplier.address || 'No address recorded')}</div>
      </td>
      <td>${escapeHtml(supplier.contactPerson || '—')}</td>
      <td>${escapeHtml(supplier.phone || '—')}</td>
      <td>${escapeHtml(supplier.email || '—')}</td>
      <td class="num">${countBadge}</td>
      <td class="actions-col">
        <div class="row-actions">
          <button class="button small ghost" type="button" data-action="edit" data-id="${supplier.id}">Edit</button>
          <button class="button small danger-ghost" type="button" data-action="delete" data-id="${supplier.id}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function openSupplierDialog(supplier = null) {
  editingId = supplier?.id ?? null;

  $('#supplier-form').reset();
  setFormError($('#supplier-form-error'), '');

  setText('#supplier-dialog-title', supplier ? 'Edit supplier' : 'Add supplier');
  setText('#supplier-save', supplier ? 'Save changes' : 'Save supplier');

  if (supplier) {
    $('#supplier-name').value = supplier.name;
    $('#supplier-contact').value = supplier.contactPerson;
    $('#supplier-phone').value = supplier.phone;
    $('#supplier-email').value = supplier.email;
    $('#supplier-address').value = supplier.address;
  }

  openDialog('supplier-dialog');
  $('#supplier-name').focus();
}

function closeSupplierDialog() {
  closeDialog('supplier-dialog');
  $('#supplier-form').reset();
  setFormError($('#supplier-form-error'), '');
  editingId = null;
}

function readSupplierForm() {
  return {
    name: $('#supplier-name').value,
    contactPerson: $('#supplier-contact').value,
    phone: $('#supplier-phone').value,
    email: $('#supplier-email').value,
    address: $('#supplier-address').value
  };
}

async function handleSubmit(event) {
  event.preventDefault();

  const errorElement = $('#supplier-form-error');
  const saveButton = $('#supplier-save');
  setFormError(errorElement, '');
  setBusy(saveButton, true, editingId ? 'Saving…' : 'Creating…');

  try {
    const form = readSupplierForm();

    if (editingId) {
      await supplierService.update(editingId, form);
      Notifier.success('Supplier updated successfully.');
    } else {
      await supplierService.create(form);
      Notifier.success('Supplier added successfully.');
    }

    closeSupplierDialog();
    await onDataChanged?.();
  } catch (error) {
    setFormError(errorElement, error.message);
    Notifier.error(error.message);
  } finally {
    setBusy(saveButton, false);
  }
}

function handleTableClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const supplier = supplierService.findById(Number(button.dataset.id));
  if (!supplier) {
    Notifier.error('Supplier not found. Reload the page and try again.');
    return;
  }

  if (button.dataset.action === 'edit') {
    openSupplierDialog(supplier);
    return;
  }

  askConfirmation({
    title: 'Delete supplier?',
    message: `Delete "${supplier.name}"? Suppliers that still have products cannot be deleted.`,
    confirmLabel: 'Delete supplier',
    onConfirm: async () => {
      try {
        await supplierService.remove(supplier.id);
        Notifier.success(`"${supplier.name}" deleted.`);
        await onDataChanged?.();
      } catch (error) {
        // The server returns 409 with a friendly explanation when products exist.
        Notifier.error(error.message);
      }
    }
  });
}

function bindEvents() {
  $('#add-supplier-button')?.addEventListener('click', () => openSupplierDialog());
  $('#suppliers-body')?.addEventListener('click', handleTableClick);
  $('#supplier-form')?.addEventListener('submit', handleSubmit);
  $('#supplier-cancel')?.addEventListener('click', closeSupplierDialog);

  $('#supplier-dialog .icon-button')?.addEventListener('click', closeSupplierDialog);
  $('#supplier-dialog')?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeSupplierDialog();
  });
}
````

## `js/utils/formatters.js`

71 line(s).

````javascript
// Display helpers only - no business rules live here.
const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const quantityFormatter = new Intl.NumberFormat('en-PH');

const dateFormatter = new Intl.DateTimeFormat('en-PH', {
  year: 'numeric',
  month: 'short',
  day: 'numeric'
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-PH', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit'
});

export function formatPeso(value) {
  const amount = Number(value);
  return pesoFormatter.format(Number.isFinite(amount) ? amount : 0);
}

export function formatQty(value) {
  const amount = Number(value);
  return quantityFormatter.format(Number.isFinite(amount) ? amount : 0);
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;

  const text = String(value).trim();
  const normalized = text.includes('T')
    ? text
    : text.length === 10
      ? `${text}T00:00:00`
      : text.replace(' ', 'T');

  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value) {
  const date = toDate(value);
  return date ? dateFormatter.format(date) : '—';
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date ? dateTimeFormatter.format(date) : '—';
}

// Prevents stored values from being injected as HTML when rendering.
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return entities[character];
  });
}
````

## `js/utils/Notifier.js`

68 line(s).

````javascript
// Toast notifications. Success and error messages used throughout the UI.
export class Notifier {
  static #container = null;

  static success(message) {
    Notifier.#show('success', message, 4000);
  }

  static error(message) {
    Notifier.#show('error', message, 6500);
  }

  static info(message) {
    Notifier.#show('info', message, 4000);
  }

  static #getContainer() {
    if (Notifier.#container?.isConnected) return Notifier.#container;

    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.append(container);
    }

    Notifier.#container = container;
    return container;
  }

  static #show(type, message, duration) {
    const container = Notifier.#getContainer();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = type === 'success' ? '✓' : type === 'error' ? '!' : 'i';

    const text = document.createElement('p');
    text.textContent = message;

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast-close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';
    close.addEventListener('click', () => Notifier.#dismiss(toast));

    toast.append(icon, text, close);
    container.append(toast);

    const timer = window.setTimeout(() => Notifier.#dismiss(toast), duration);
    toast.addEventListener('mouseenter', () => window.clearTimeout(timer), { once: true });
  }

  static #dismiss(toast) {
    if (!toast.isConnected || toast.classList.contains('is-leaving')) return;
    toast.classList.add('is-leaving');
    window.setTimeout(() => toast.remove(), 220);
  }
}
````

## `js/utils/StorageHelper.js`

36 line(s).

````javascript
// Small wrapper around localStorage.
// JSON.stringify/parse are used so objects (filters, drafts) can be stored.
export class StorageHelper {
  static PREFIX = 'ims:';

  static #key(key) {
    return `${StorageHelper.PREFIX}${key}`;
  }

  static get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(StorageHelper.#key(key));
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  static set(key, value) {
    try {
      window.localStorage.setItem(StorageHelper.#key(key), JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  static remove(key) {
    try {
      window.localStorage.removeItem(StorageHelper.#key(key));
    } catch {
      // Storage can be blocked (private mode); the app still works without it.
    }
  }
}
````

## `js/utils/Validator.js`

84 line(s).

````javascript
// Small, reusable validation rules shared by models, services, and the UI.
// Every method throws a friendly Error that the UI can show in a toast or field message.
export class Validator {
  static text(value, label, { required = true, min = 0, max = 255 } = {}) {
    const clean = String(value ?? '').trim();

    if (!clean) {
      if (required) throw new Error(`${label} is required.`);
      return '';
    }
    if (clean.length < min) throw new Error(`${label} must be at least ${min} characters.`);
    if (clean.length > max) throw new Error(`${label} must be at most ${max} characters.`);

    return clean;
  }

  static number(value, label, { required = true, min = 0, max = Number.MAX_SAFE_INTEGER, integer = false } = {}) {
    if (value === '' || value === null || value === undefined) {
      if (required) throw new Error(`${label} is required.`);
      return 0;
    }

    const parsed = Number(value);
    if (!Number.isFinite(parsed)) throw new Error(`${label} must be a valid number.`);
    if (integer && !Number.isInteger(parsed)) throw new Error(`${label} must be a whole number.`);
    if (parsed < min) throw new Error(`${label} must be ${min} or greater.`);
    if (parsed > max) throw new Error(`${label} cannot be more than ${max}.`);

    return parsed;
  }

  static positiveInteger(value, label) {
    return Validator.number(value, label, { min: 1, max: 1000000, integer: true });
  }

  static oneOf(value, allowed, label) {
    const clean = String(value ?? '').trim().toLowerCase();
    if (!allowed.includes(clean)) {
      throw new Error(`${label} must be one of: ${allowed.join(', ')}.`);
    }
    return clean;
  }

  static sku(value) {
    const clean = String(value ?? '').trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{2,29}$/.test(clean)) {
      throw new Error('SKU must be 3-30 characters using letters, numbers, or hyphens.');
    }
    return clean;
  }

  static email(value) {
    const clean = String(value ?? '').trim();
    if (!clean) return '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      throw new Error('Email address format is invalid.');
    }
    return clean;
  }

  static phone(value) {
    const clean = String(value ?? '').trim();
    if (!clean) return '';
    if (!/^\+?[0-9][0-9\s-]{5,19}$/.test(clean)) {
      throw new Error('Phone must contain 6-20 digits (spaces, dashes, and + are allowed).');
    }
    return clean;
  }

  static dateString(value, label) {
    const clean = String(value ?? '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      throw new Error(`${label} must use YYYY-MM-DD.`);
    }

    const date = new Date(`${clean}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== clean) {
      throw new Error(`${label} is not a real date.`);
    }

    return clean;
  }
}
````

## `scripts/build-pdf.js`

1032 line(s).

````javascript
// Builds the complete project documentation as a single PDF.
//
// Run with: npm run docs:pdf
//
// The script converts the Markdown documents to HTML, renders Mermaid diagrams
// in headless Chrome, prints the result to PDF, and keeps the source listings as
// the final appendix. It uses the Chrome already installed on the machine, so no
// browser download is required.

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const OUTPUT = path.join(DOCS, 'Inventory-Management-System-Full-Documentation.pdf');
const MERMAID_BUNDLE = path.join(ROOT, 'node_modules', 'mermaid', 'dist', 'mermaid.min.js');

const DOCUMENTS = [
  {
    key: 'report',
    part: 'Part I',
    partTitle: 'Main Project Report',
    title: 'Inventory Management System',
    file: 'DOCUMENTATION.md',
  },
  {
    key: 'oop',
    part: 'Part II',
    partTitle: 'Object-Oriented Design',
    title: 'OOP Matrix',
    file: 'OOP-MATRIX.md',
  },
  {
    key: 'testing',
    part: 'Part III',
    partTitle: 'Verification',
    title: 'Testing Report',
    file: 'TESTING.md',
  },
  {
    key: 'compliance',
    part: 'Part IV',
    partTitle: 'Requirements',
    title: 'IT 233 Compliance Checklist',
    file: 'COMPLIANCE-CHECKLIST.md',
  },
  {
    key: 'demo',
    part: 'Part V',
    partTitle: 'Demonstration and Defense',
    title: '5–7 Minute Demonstration Script',
    file: 'DEMO-SCRIPT.md',
  },
  {
    key: 'viva',
    part: 'Part V',
    partTitle: 'Demonstration and Defense',
    title: 'Viva / Defense Cheat Sheet',
    file: 'VIVA-CHEATSHEET.md',
  },
  {
    key: 'screenshots',
    part: 'Part VI',
    partTitle: 'Visual Evidence',
    title: 'Screenshot Checklist and Captions',
    file: 'SCREENSHOTS.md',
  },
  {
    key: 'source',
    part: 'Part VII',
    partTitle: 'Appendix',
    title: 'Full Source Code Listings',
    file: 'SOURCE-LISTINGS.md',
  },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const CSS = String.raw`
  :root {
    --ink: #223238;
    --muted: #5f7379;
    --teal: #0f766e;
    --teal-dark: #0b4f4a;
    --teal-soft: #e6f3f0;
    --line: #d6e3e0;
    --paper: #ffffff;
    --code: #f5f8f7;
  }

  * { box-sizing: border-box; }

  html, body {
    margin: 0;
    padding: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: "Segoe UI", "Segoe UI Emoji", Arial, sans-serif;
    font-size: 9.6pt;
    line-height: 1.55;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  @page {
    size: A4;
    margin: 18mm 15mm 17mm 15mm;
  }

  a {
    color: var(--teal);
    text-decoration: none;
    overflow-wrap: anywhere;
  }

  p { margin: 0 0 7pt; orphans: 3; widows: 3; }

  strong { color: #173a36; }

  h1, h2, h3, h4 {
    color: var(--teal-dark);
    line-height: 1.2;
    break-after: avoid;
    page-break-after: avoid;
  }

  h1 {
    margin: 0 0 10pt;
    font-size: 27pt;
    letter-spacing: -0.025em;
    font-weight: 750;
  }

  h2 {
    margin: 19pt 0 8pt;
    padding-bottom: 4pt;
    border-bottom: 1.2pt solid var(--line);
    font-size: 15.5pt;
    letter-spacing: -0.01em;
  }

  h3 {
    margin: 14pt 0 5pt;
    font-size: 11.5pt;
  }

  h4 {
    margin: 11pt 0 4pt;
    font-size: 10pt;
  }

  ul, ol { margin: 0 0 8pt 16pt; padding: 0; }
  li { margin: 0 0 3pt; }

  hr {
    border: 0;
    border-top: 1pt solid var(--line);
    margin: 14pt 0;
  }

  blockquote {
    margin: 10pt 0;
    padding: 8pt 11pt;
    border-left: 3pt solid #d9a441;
    background: #fff9ec;
    color: #5b471f;
    break-inside: avoid;
  }

  blockquote p:last-child { margin-bottom: 0; }

  code {
    padding: 0.5pt 3pt;
    border-radius: 2pt;
    background: #edf3f2;
    color: #0b4f4a;
    font-family: Consolas, "Cascadia Mono", "Courier New", monospace;
    font-size: 8.1pt;
  }

  pre {
    margin: 8pt 0 10pt;
    padding: 8pt 10pt;
    border: 0.7pt solid #d9e5e2;
    border-left: 2.6pt solid var(--teal);
    border-radius: 3pt;
    background: var(--code);
    color: #1e3237;
    font-size: 7.15pt;
    line-height: 1.38;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    break-inside: avoid;
  }

  pre code {
    padding: 0;
    background: transparent;
    color: inherit;
    font-size: inherit;
    white-space: inherit;
  }

  pre.mermaid {
    padding: 10pt;
    border: 0.7pt solid var(--line);
    border-left: 0.7pt solid var(--line);
    background: #fbfdfd;
    text-align: center;
    break-inside: avoid;
  }

  pre.mermaid svg {
    max-width: 100%;
    max-height: 218mm;
    height: auto;
  }

  table {
    width: 100%;
    margin: 7pt 0 11pt;
    border-collapse: collapse;
    border: 0.7pt solid #ccdcd8;
    font-size: 7.9pt;
    line-height: 1.4;
    break-inside: auto;
  }

  thead { display: table-header-group; }
  tr { break-inside: avoid; page-break-inside: avoid; }

  th {
    padding: 4.5pt 5pt;
    border: 0.6pt solid #c8d9d5;
    background: #e7f2ef;
    color: #0b4f4a;
    text-align: left;
    vertical-align: bottom;
    font-weight: 700;
  }

  td {
    padding: 4pt 5pt;
    border: 0.6pt solid #d7e4e1;
    vertical-align: top;
    overflow-wrap: anywhere;
  }

  tbody tr:nth-child(even) td { background: #f8fbfa; }

  td code, th code { font-size: 7.2pt; }

  img {
    display: block;
    max-width: 100%;
    max-height: 226mm;
    margin: 9pt auto 3pt;
    border: 0.7pt solid #cddeda;
    border-radius: 3pt;
    break-inside: avoid;
  }

  img + em, p > em:only-child {
    display: block;
    color: var(--muted);
    font-size: 8.2pt;
    text-align: center;
  }

  .cover {
    break-after: page;
    page-break-after: always;
  }

  .cover-card {
    position: relative;
    min-height: 246mm;
    padding: 18mm 17mm 16mm;
    color: #ffffff;
    border-top: 2.4mm solid #5eead4;
    border-left: 2.4mm solid #5eead4;
    background: linear-gradient(145deg, #0b3f3b 0%, #0d5a53 52%, #0f766e 100%);
  }

  .cover-top {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .cover-mark {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 19mm;
    height: 19mm;
    border: 0.55mm solid rgba(255, 255, 255, 0.55);
    border-radius: 3mm;
    font-size: 13pt;
    font-weight: 800;
    letter-spacing: 0.06em;
  }

  .cover-badge {
    padding: 2.2mm 4mm;
    border: 0.35mm solid rgba(255, 255, 255, 0.4);
    border-radius: 999px;
    font-size: 7.5pt;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .cover-main {
    position: relative;
    z-index: 1;
    margin-top: 28mm;
    max-width: 146mm;
  }

  .cover-eyebrow {
    margin-bottom: 4mm;
    color: #a7e8dc;
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 0.2em;
    text-transform: uppercase;
  }

  .cover-title {
    margin: 0;
    color: #ffffff;
    font-size: 39pt;
    font-weight: 750;
    line-height: 1.02;
    letter-spacing: -0.04em;
  }

  .cover-subtitle {
    margin: 5mm 0 0;
    color: #d6f5ee;
    font-size: 17pt;
    font-weight: 300;
    letter-spacing: 0.01em;
  }

  .cover-desc {
    margin: 8mm 0 0;
    max-width: 132mm;
    color: rgba(255, 255, 255, 0.78);
    font-size: 9.4pt;
    line-height: 1.6;
  }

  .cover-meta {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 7mm 12mm;
    margin-top: 30mm;
    padding-top: 6mm;
    border-top: 0.35mm solid rgba(255, 255, 255, 0.25);
  }

  .cover-meta div { display: flex; flex: 1 1 34mm; flex-direction: column; gap: 1.2mm; }
  .cover-meta span {
    color: #9ddbd0;
    font-size: 6.8pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .cover-meta strong { color: #ffffff; font-size: 9.2pt; font-weight: 600; }

  .cover-footnote {
    margin-top: 5mm;
    color: #7a8d92;
    font-size: 8pt;
    text-align: center;
  }

  .toc-page { break-after: page; page-break-after: always; }

  .toc-title {
    margin: 0 0 12pt;
    font-size: 24pt;
  }

  .toc {
    margin-top: 4pt;
  }

  .toc-part {
    margin: 13pt 0 4pt;
    padding-bottom: 2.5pt;
    border-bottom: 1pt solid var(--line);
    color: var(--teal);
    font-size: 7.6pt;
    font-weight: 800;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    break-after: avoid;
  }

  .toc-doc {
    display: block;
    margin: 5pt 0 2pt;
    color: var(--teal-dark);
    font-size: 9.9pt;
    font-weight: 700;
  }

  .toc-sub {
    display: block;
    margin: 0 0 1.2pt 5mm;
    color: #40565c;
    font-size: 8.4pt;
    line-height: 1.45;
  }

  .doc {
    break-before: page;
    page-break-before: always;
  }

  .part-kicker {
    margin-bottom: 5pt;
    color: var(--teal);
    font-size: 7.8pt;
    font-weight: 800;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .part-source h2 {
    margin-top: 22pt;
    padding: 4pt 6pt;
    border: 0.6pt solid #d7e4e1;
    border-left: 2.6pt solid var(--teal);
    background: #f3f8f7;
    font-family: Consolas, "Cascadia Mono", monospace;
    font-size: 10.2pt;
  }

  .part-source pre {
    font-size: 6.75pt;
    line-height: 1.3;
    break-inside: auto;
  }

  .part-source table { font-size: 7.3pt; }
`;

const COVER = `
  <section class="cover">
    <div class="cover-card">
      <div class="cover-top">
        <div class="cover-mark">IMS</div>
        <div class="cover-badge">IT 233 · Final Project</div>
      </div>
      <div class="cover-main">
        <div class="cover-eyebrow">Object-Oriented Programming</div>
        <div class="cover-title">Inventory<br>Management System</div>
        <p class="cover-subtitle">Full Project Documentation</p>
        <p class="cover-desc">
          A complete web-based inventory system for a small store or warehouse,
          built with HTML, custom CSS, vanilla JavaScript ES modules, Node.js,
          Express, and SQLite. The report covers the design, database, OOP
          implementation, API, testing, and every submission requirement.
        </p>
      </div>
      <div class="cover-meta">
        <div><span>Developer</span><strong>Joshua B. Palamos</strong></div>
        <div><span>Course</span><strong>IT 233 — Object-Oriented Programming</strong></div>
        <div><span>School</span><strong>Eastern Visayas State University</strong></div>
        <div><span>Date</span><strong>December 2026</strong></div>
      </div>
    </div>
    <div class="cover-footnote">
      Includes the main report, OOP matrix, testing report, compliance checklist,
      demonstration guide, screenshots, and full source code listings.
    </div>
  </section>
`;

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function decodeEntities(value) {
  const map = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    '#39': "'",
    nbsp: ' ',
    mdash: '—',
    ndash: '–',
    hellip: '…',
    rsquo: '’',
    lsquo: '‘',
    rdquo: '”',
    ldquo: '“',
  };
  return value.replace(/&([a-zA-Z#0-9]+);/g, (match, name) => map[name] ?? match);
}

function plainText(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
}

function slugify(text) {
  return (
    text
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

function linkDocuments(markdown) {
  const keysByFile = new Map(DOCUMENTS.map((doc) => [doc.file, doc.key]));
  return markdown.replace(
    /\]\((?:\.\/)?docs\/([A-Z-]+\.md)(?:#[^)]*)?\)/g,
    (match, file) => {
      const key = keysByFile.get(file);
      return key ? `](#doc-${key})` : match;
    }
  );
}

function renderDocument(doc) {
  const raw = fs.readFileSync(path.join(DOCS, doc.file), 'utf8');
  let html = marked.parse(linkDocuments(raw), {
    gfm: true,
    breaks: false,
  });

  // The PDF has one master table of contents, so drop the report's local one.
  html = html.replace(/<h2>\s*Table of contents\s*<\/h2>[\s\S]*?(?=<h2>)/i, '');
  html = html.replace(
    /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g,
    '<pre class="mermaid">$1</pre>'
  );

  const used = new Map();
  const headings = [];
  html = html.replace(/<h([1-4])>([\s\S]*?)<\/h\1>/g, (match, level, inner) => {
    const text = plainText(inner);
    let id = `${doc.key}--${slugify(text)}`;
    const seen = used.get(id) ?? 0;
    used.set(id, seen + 1);
    if (seen > 0) id = `${id}-${seen + 1}`;

    headings.push({
      level: Number(level),
      text,
      id,
      skipToc: /^IT 233\b/.test(text) || /^Table of contents$/i.test(text),
    });

    return `<h${level} id="${escapeHtml(id)}">${inner}</h${level}>`;
  });

  return { ...doc, html, headings };
}

function buildToc(documents) {
  let previousPart = '';
  const blocks = [];

  for (const doc of documents) {
    if (doc.part !== previousPart) {
      blocks.push(
        `<div class="toc-part">${escapeHtml(doc.part)} — ${escapeHtml(doc.partTitle)}</div>`
      );
      previousPart = doc.part;
    }

    blocks.push(
      `<a class="toc-doc" href="#doc-${escapeHtml(doc.key)}">${escapeHtml(doc.title)}</a>`
    );

    for (const heading of doc.headings) {
      if (heading.level !== 2 || heading.skipToc) continue;
      blocks.push(
        `<a class="toc-sub" href="#${escapeHtml(heading.id)}">${escapeHtml(heading.text)}</a>`
      );
    }
  }

  return blocks.join('\n');
}

function buildHtml(documents) {
  const toc = buildToc(documents);
  const sections = documents
    .map(
      (doc) => `
        <section class="doc part-${doc.key}" id="doc-${doc.key}">
          <div class="part-kicker">${escapeHtml(doc.part)} · ${escapeHtml(doc.partTitle)}</div>
          ${doc.html}
        </section>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="author" content="[Name, Section]">
  <meta name="description" content="IT 233 Object-Oriented Programming final project: full documentation for the Inventory Management System.">
  <base href="/">
  <title>Inventory Management System — Full Project Documentation</title>
  <style>${CSS}</style>
</head>
<body>
  ${COVER}
  <section class="toc-page">
    <div class="part-kicker">Contents</div>
    <h1 class="toc-title">Table of Contents</h1>
    <nav class="toc">
      ${toc}
    </nav>
  </section>
  <main>
    ${sections}
  </main>

  <script src="/mermaid.min.js"></script>
  <script>
    (async () => {
      window.__mermaidErrors = [];

      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: 'base',
          fontFamily: '"Segoe UI", Arial, sans-serif',
          themeVariables: {
            background: '#ffffff',
            primaryColor: '#e6f3f0',
            primaryTextColor: '#173a36',
            primaryBorderColor: '#0f766e',
            secondaryColor: '#f2f8f6',
            tertiaryColor: '#ffffff',
            lineColor: '#53756f',
            textColor: '#223238',
            mainBkg: '#e6f3f0',
            nodeBorder: '#0f766e',
            clusterBkg: '#f7fbfa',
            clusterBorder: '#a9c9c3',
            edgeLabelBackground: '#ffffff',
            actorBkg: '#e6f3f0',
            actorBorder: '#0f766e',
            actorTextColor: '#173a36',
            signalColor: '#53756f',
            signalTextColor: '#223238',
            labelBoxBkgColor: '#e6f3f0',
            labelBoxBorderColor: '#0f766e',
            noteBkgColor: '#fff8e6',
            noteBorderColor: '#d9a441',
            noteTextColor: '#4a3a18',
          },
          flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis' },
          class: { useMaxWidth: true },
          er: { useMaxWidth: true },
          sequence: { useMaxWidth: true, mirrorActors: false },
        });

        const blocks = [...document.querySelectorAll('pre.mermaid')];
        for (const [index, block] of blocks.entries()) {
          const source = block.textContent.trim();
          if (!source) continue;
          try {
            const { svg } = await mermaid.render('ims-diagram-' + index, source);
            block.innerHTML = svg;
          } catch (error) {
            window.__mermaidErrors.push(String(error && error.message ? error.message : error));
            block.textContent = 'Diagram could not be rendered: ' + error;
          }
        }
      } catch (error) {
        window.__mermaidErrors.push(String(error && error.message ? error.message : error));
      }

      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((image) =>
          image.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                image.onload = resolve;
                image.onerror = resolve;
              })
        )
      );

      window.__readyForPdf = true;
    })();
  </script>
</body>
</html>`;
}

function startServer(html) {
  const server = http.createServer((request, response) => {
    try {
      const url = new URL(request.url, 'http://127.0.0.1');
      const pathname = decodeURIComponent(url.pathname);

      if (pathname === '/build/documentation.html') {
        response.writeHead(200, { 'Content-Type': MIME['.html'] });
        response.end(html);
        return;
      }

      if (pathname === '/mermaid.min.js') {
        response.writeHead(200, { 'Content-Type': MIME['.js'] });
        response.end(fs.readFileSync(MERMAID_BUNDLE));
        return;
      }

      const relative = pathname.replace(/^\/+/, '');
      const filePath = path.resolve(DOCS, relative);
      if (!filePath.startsWith(DOCS + path.sep) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Not found');
        return;
      }

      response.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream',
      });
      response.end(fs.readFileSync(filePath));
    } catch (error) {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end(String(error));
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);

  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(
      'Chrome or Edge was not found. Set CHROME_PATH to the browser executable and run again.'
    );
  }
  return found;
}

function launchChrome(chromePath, profileDir) {
  const child = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-extensions',
      '--hide-scrollbars',
      '--window-size=1440,1100',
      `--user-data-dir=${profileDir}`,
      '--remote-debugging-port=0',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  if (child.error) throw child.error;
  return child;
}

async function waitForPort(profileDir, timeoutMs = 30000) {
  const portFile = path.join(profileDir, 'DevToolsActivePort');
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    if (fs.existsSync(portFile)) {
      const [port] = fs.readFileSync(portFile, 'utf8').split(/\r?\n/);
      if (port) return Number(port);
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  throw new Error('Chrome did not open its debugging port in time.');
}

async function connectToPage(port) {
  const started = Date.now();
  while (Date.now() - started < 15000) {
    const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
    const page = targets.find((target) => target.type === 'page');
    if (page) return page;
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error('Chrome page target was not found.');
}

function createCdpClient(webSocketUrl) {
  const socket = new WebSocket(webSocketUrl);
  let nextId = 0;
  const pending = new Map();

  const opened = new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    if (message.error) entry.reject(new Error(message.error.message));
    else entry.resolve(message.result);
  };

  const send = (method, params = {}, timeoutMs = 180000) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Chrome timed out while running ${method}.`));
      }, timeoutMs);

      pending.set(id, {
        resolve: (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      });

      socket.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text ?? 'Page evaluation failed.');
    }
    return result.result.value;
  };

  return { socket, opened, send, evaluate };
}

async function waitFor(evaluate, expression, label, timeoutMs = 120000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression).catch(() => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for ${label}.`);
}

async function printPdf(port, previewPort) {
  const page = await connectToPage(port);
  const cdp = createCdpClient(page.webSocketDebuggerUrl);
  await cdp.opened;

  try {
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1200,
      height: 1600,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await cdp.send('Page.navigate', { url: 'http://127.0.0.1:' + previewPort + '/build/documentation.html' });
    await waitFor(cdp.evaluate, 'document.readyState === "complete"', 'page load');
    try {
      await waitFor(cdp.evaluate, 'window.__readyForPdf === true', 'diagrams and images', 180000);
    } catch (error) {
      const diagnostics = await cdp.evaluate(`(() => ({
        ready: window.__readyForPdf,
        errors: window.__mermaidErrors,
        mermaidBlocks: document.querySelectorAll('pre.mermaid').length,
        mermaidSvgs: document.querySelectorAll('pre.mermaid svg').length,
        images: [...document.images].map((image) => ({
          src: image.getAttribute('src'),
          complete: image.complete,
          width: image.naturalWidth
        })),
        fonts: document.fonts.status,
        mermaidLoaded: typeof mermaid !== 'undefined'
      }))()`).catch((diagnosticError) => ({ diagnosticError: String(diagnosticError) }));
      console.error('Page diagnostics:', JSON.stringify(diagnostics, null, 2));
      throw error;
    }

    const mermaidErrors = await cdp.evaluate('window.__mermaidErrors || []');
    if (mermaidErrors.length) {
      console.warn(`Warning: ${mermaidErrors.length} Mermaid diagram(s) failed to render.`);
      for (const error of mermaidErrors) console.warn('  - ' + error);
    }

    const diagramCount = await cdp.evaluate('document.querySelectorAll("pre.mermaid svg").length');
    console.log(`Rendered diagrams: ${diagramCount}`);

    const footer = `
      <div style="width:100%; padding:0 15mm; font-family:'Segoe UI',Arial,sans-serif; font-size:7.5px; color:#6d7f85;">
        <table style="width:100%; border:0; border-collapse:collapse;">
          <tr>
            <td style="text-align:left;">Inventory Management System · IT 233 Final Project</td>
            <td style="text-align:right;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></td>
          </tr>
        </table>
      </div>`;

    const result = await cdp.send('Page.printToPDF', {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: footer,
      marginTop: 0.71,
      marginBottom: 0.67,
      marginLeft: 0.59,
      marginRight: 0.59,
      generateDocumentOutline: true,
      scale: 1,
    });

    fs.writeFileSync(OUTPUT, Buffer.from(result.data, 'base64'));
  } finally {
    try { cdp.socket.close(); } catch {}
  }
}

async function main() {
  if (!fs.existsSync(MERMAID_BUNDLE)) {
    throw new Error('Mermaid is not installed. Run: npm install');
  }

  console.log('Reading documents...');
  const documents = DOCUMENTS.map(renderDocument);
  const html = buildHtml(documents);

  console.log('Starting local preview server...');
  const server = await startServer(html);
  const port = server.address().port;

  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ims-pdf-'));
  const chromePath = findChrome();
  console.log('Using browser: ' + chromePath);

  let chrome;
  try {
    chrome = launchChrome(chromePath, profileDir);
    const debugPort = await waitForPort(profileDir);
    console.log('Printing PDF...');
    await printPdf(debugPort, port);

    const stats = fs.statSync(OUTPUT);
    console.log('');
    console.log('PDF created.');
    console.log('  File : ' + OUTPUT);
    console.log('  Size : ' + (stats.size / 1024 / 1024).toFixed(2) + ' MB');
  } finally {
    server.close();
    if (chrome && !chrome.killed) chrome.kill();
    await new Promise((resolve) => setTimeout(resolve, 700));
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((error) => {
  console.error('');
  console.error('PDF build failed: ' + error.message);
  process.exitCode = 1;
});
````

## `scripts/generate-source-listings.js`

139 line(s).

````javascript
// Run with: npm run docs:source
// Rebuilds docs/SOURCE-LISTINGS.md from the project source files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'docs', 'SOURCE-LISTINGS.md');

// Directories that are generated, installed, or private runtime data.
const SKIP_DIRECTORIES = new Set(['node_modules', '.git', 'docs', 'database']);
const SKIP_FILES = new Set(['package-lock.json', 'inventory.db', 'inventory.db-shm', 'inventory.db-wal']);

const INCLUDE_DATABASE = [
  'database/schema.sql',
  'database/seed.sql',
  'database/setup.js',
  'database/SETUP.md'
];

const LANGUAGE_BY_EXTENSION = {
  '.js': 'javascript',
  '.mjs': 'javascript',
  '.css': 'css',
  '.html': 'html',
  '.sql': 'sql',
  '.json': 'json',
  '.md': 'markdown',
  '.example': 'bash',
  '.gitignore': 'text'
};

function walk(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!SKIP_DIRECTORIES.has(entry.name)) files.push(...walk(absolute));
      continue;
    }

    if (SKIP_FILES.has(entry.name)) continue;
    files.push(absolute);
  }

  return files;
}

function languageFor(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  if (LANGUAGE_BY_EXTENSION[extension]) return LANGUAGE_BY_EXTENSION[extension];
  if (path.basename(filePath) === '.gitignore') return 'text';
  return 'text';
}

function fenceFor(content) {
  // Use a longer fence than any backtick run inside the file.
  const longest = Math.max(3, ...(content.match(/`+/g) ?? []).map((run) => run.length));
  return '`'.repeat(longest + 1);
}

// Walk the code folders. The database folder is added explicitly so that the
// generated SQLite files and WAL files never appear in the document.
const sourceFiles = [
  path.join(ROOT, 'package.json'),
  path.join(ROOT, '.env.example'),
  path.join(ROOT, '.gitignore'),
  path.join(ROOT, 'index.html'),
  ...walk(path.join(ROOT, 'css')),
  ...INCLUDE_DATABASE.map((file) => path.join(ROOT, file)),
  ...walk(path.join(ROOT, 'server')),
  ...walk(path.join(ROOT, 'js')),
  ...walk(path.join(ROOT, 'scripts'))
];

const missing = sourceFiles.filter((file) => !fs.existsSync(file));
if (missing.length > 0) {
  console.error('[docs:source] Missing files:');
  for (const file of missing) console.error(`  - ${path.relative(ROOT, file)}`);
  process.exit(1);
}

const sections = [];
let totalLines = 0;

for (const absolute of sourceFiles) {
  const relative = path.relative(ROOT, absolute).replaceAll('\\', '/');
  const content = fs.readFileSync(absolute, 'utf8').replace(/\r\n/g, '\n');
  const lines = content.split('\n').length;
  totalLines += lines;

  const fence = fenceFor(content);
  sections.push(
    [
      `## \`${relative}\``,
      '',
      `${lines} line(s).`,
      '',
      `${fence}${languageFor(absolute)}`,
      content.replace(/\n$/, ''),
      fence,
      ''
    ].join('\n')
  );
}

const header = [
  '# Source Code Listings',
  '',
  '**IT 233 Object-Oriented Programming Final Project**  ',
  '**Inventory Management System**  ',
  '**Developer:** Joshua B. Palamos',
  '',
  '> This file is generated automatically. Rebuild it with `npm run docs:source` after changing source code.',
  '',
  `Generated from **${sourceFiles.length} files** (${totalLines.toLocaleString('en-US')} lines).`,
  '',
  '## Files in this listing',
  '',
  ...sourceFiles.map((file) => {
    const relative = path.relative(ROOT, file).replaceAll('\\', '/');
    return `- \`${relative}\``;
  }),
  '',
  '---',
  ''
].join('\n');

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, `${header}\n${sections.join('\n')}`, 'utf8');

console.log('Source listings generated.');
console.log(`  File  : ${OUTPUT}`);
console.log(`  Files : ${sourceFiles.length}`);
console.log(`  Lines : ${totalLines}`);
````

## `scripts/model-test.js`

290 line(s).

````javascript
// Run with: npm run test:models
// Verifies the OOP model layer without starting the server or touching SQLite.
import { Product } from '../js/models/Product.js';
import { PerishableProduct } from '../js/models/PerishableProduct.js';
import { ElectronicProduct } from '../js/models/ElectronicProduct.js';
import { GeneralProduct } from '../js/models/GeneralProduct.js';
import { Supplier } from '../js/models/Supplier.js';
import { StockTransaction } from '../js/models/StockTransaction.js';
import { Inventory } from '../js/models/Inventory.js';
import { ProductFactory } from '../js/models/ProductFactory.js';

let pass = 0;
let fail = 0;

function check(label, condition, extra = '') {
  if (condition) {
    pass += 1;
    console.log(`PASS  ${label}`);
  } else {
    fail += 1;
    console.log(`FAIL  ${label}${extra ? ` -> ${extra}` : ''}`);
  }
}

// Local date formatting, so the expiry checks match the app in every timezone.
const iso = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const supplier = new Supplier({
  id: 1,
  name: 'Cebu Grocers Trading',
  phone: '0917-555-0101',
  email: 'sales@cebugrocers.ph'
});

const milk = new PerishableProduct({
  id: 1, sku: 'PRD-2026-001', name: 'Fresh Milk 1L', category: 'Dairy',
  unitPrice: 95, quantity: 8, reorderLevel: 10, supplier, expiryDate: iso(5)
});
const rice = new PerishableProduct({
  id: 2, sku: 'PRD-2026-002', name: 'Jasmine Rice 5kg', category: 'Grains',
  unitPrice: 320, quantity: 40, reorderLevel: 15, supplier, expiryDate: iso(180)
});
const beef = new PerishableProduct({
  id: 3, sku: 'PRD-2026-003', name: 'Corned Beef 260g', category: 'Canned Goods',
  unitPrice: 65.5, quantity: 10, reorderLevel: 20, supplier, expiryDate: iso(-3)
});
const mouse = new ElectronicProduct({
  id: 5, sku: 'ELP-2026-001', name: 'Wireless Mouse', category: 'Accessories',
  unitPrice: 550, quantity: 18, reorderLevel: 5, supplier, warrantyMonths: 12
});
const pens = new GeneralProduct({
  id: 10, sku: 'GEN-2026-002', name: 'Ballpoint Pen', category: 'Office',
  unitPrice: 180, quantity: 14, reorderLevel: 15, supplier
});

// ---------- Inheritance ----------
check(
  'subclasses inherit from Product',
  milk instanceof Product &&
  mouse instanceof ElectronicProduct &&
  mouse instanceof GeneralProduct === false &&
  pens instanceof GeneralProduct
);

// ---------- Polymorphism: expiry ----------
check(
  'perishable expiring soon status',
  milk.getExpiryStatus() === 'Expiring Soon' && milk.getStockStatus() === 'Low Stock • Expiring Soon',
  milk.getStockStatus()
);
check(
  'perishable expired status',
  beef.getExpiryStatus() === 'Expired' && beef.getStockStatus() === 'Low Stock • Expired',
  beef.getStockStatus()
);
check('fresh perishable status', rice.getExpiryStatus() === 'Fresh' && rice.getStockStatus() === 'In Stock');
check('non-perishable has no expiry status', mouse.getExpiryStatus() === null && mouse.isExpired() === false);

// ---------- Polymorphism: valuation ----------
check('perishable markdown value (50%)', milk.calculateStockValue() === 380, String(milk.calculateStockValue()));
check('expired value is zero', beef.calculateStockValue() === 0);
check('electronic standard value', mouse.calculateStockValue() === 9900);
check('general standard value', pens.calculateStockValue() === 2520);

// ---------- Polymorphism: display details ----------
check(
  'polymorphic display details differ',
  milk.getDisplayDetails().typeLabel === 'Perishable' &&
  mouse.getDisplayDetails().typeLabel === 'Electronic' &&
  pens.getDisplayDetails().typeLabel === 'General'
);
check(
  'electronic details include warranty',
  mouse.getDisplayDetails().attributes.some((item) => item.label === 'Warranty') &&
  mouse.getDisplayDetails().badge.includes('12')
);
check(
  'perishable details include expiry',
  milk.getDisplayDetails().attributes.some((item) => item.label === 'Expiry date') &&
  milk.getDisplayDetails().badge === 'Expiring Soon'
);

// ---------- Encapsulation: validated setters ----------
const before = milk.quantity;
milk.addStock(2);
check('addStock updates quantity', milk.quantity === before + 2);
milk.removeStock(5);
check('removeStock updates quantity', milk.quantity === before - 3);

let insufficient = '';
try {
  milk.removeStock(9999);
} catch (error) {
  insufficient = error.message;
}
check('removeStock rejects insufficient stock', /Insufficient stock/.test(insufficient), insufficient);

let negative = '';
try {
  mouse.unitPrice = -1;
} catch (error) {
  negative = error.message;
}
check('price setter rejects negative values', /0 or greater/.test(negative), negative);

let blankName = '';
try {
  const broken = new GeneralProduct({
    sku: 'GEN-X-01', name: ' ', unitPrice: 1, quantity: 1, reorderLevel: 1, supplier
  });
  broken.name = ' ';
} catch (error) {
  blankName = error.message;
}
check('name setter rejects blank values', /required/.test(blankName));

// ---------- Composition + search/filter ----------
const inventory = new Inventory([milk, rice, beef, mouse, pens]);
check(
  'inventory size and polymorphic total value',
  inventory.size === 5 && inventory.getTotalValue() === 237.5 + 12800 + 0 + 9900 + 2520,
  String(inventory.getTotalValue())
);
check('search by name', inventory.search('milk').length === 1);
check('search by SKU is case-insensitive', inventory.search('elp-2026').length === 1);
check('search by supplier name', inventory.search('cebu').length === 5);
check('filter by type', inventory.filterBy({ productType: 'perishable' }).length === 3);
check('filter by supplier', inventory.filterBy({ supplierId: 1 }).length === 5);
check(
  'filter by stock status',
  inventory.filterBy({ stockStatus: 'Low Stock' }).length === 3,
  String(inventory.filterBy({ stockStatus: 'Low Stock' }).length)
);
check('filter by expiry status', inventory.filterBy({ expiryStatus: 'Expired' }).length === 1);
check('low stock list', inventory.getLowStockProducts().length === 3);
check('expiring list includes expired + soon', inventory.getExpiringProducts().length === 2);
check(
  'value by type',
  inventory.getValueByType().perishable === 13037.5 && inventory.getValueByType().electronic === 9900
);
check('counts by type', inventory.getCountsByType().perishable === 3);

check('findById', inventory.findById(5) === mouse && inventory.findById(999) === null);

const replacement = new GeneralProduct({
  id: 10, sku: 'GEN-2026-002', name: 'Ballpoint Pen Updated',
  unitPrice: 200, quantity: 14, reorderLevel: 15, supplier
});
inventory.replaceProduct(replacement);
check('replaceProduct', inventory.findById(10).name === 'Ballpoint Pen Updated');
inventory.removeProduct(10);
check('removeProduct', inventory.findById(10) === null);

// ---------- Factory ----------
const row = {
  id: 1, sku: 'PRD-2026-001', name: 'Fresh Milk 1L', product_type: 'perishable',
  category: 'Dairy', unit_price: 95, quantity: 8, reorder_level: 10,
  supplier_id: 1, expiry_date: iso(5), warranty_months: null,
  created_at: '2026-01-01 08:00:00', updated_at: '2026-01-01 08:00:00',
  supplier_name: 'Cebu Grocers Trading', supplier_contact: 'Maria Santos',
  supplier_phone: '0917-555-0101', supplier_email: 'sales@cebugrocers.ph',
  supplier_address: 'Tacloban'
};

const fromRow = ProductFactory.fromRow(row);
check(
  'factory builds perishable subclass',
  fromRow instanceof PerishableProduct && fromRow.supplier.name === 'Cebu Grocers Trading'
);
check(
  'factory builds payload fields',
  fromRow.toPayload().supplierId === 1 &&
  fromRow.toPayload().expiryDate === iso(5) &&
  fromRow.toPayload().warrantyMonths === null
);
check(
  'factory builds electronic subclass',
  ProductFactory.fromRow({ ...row, product_type: 'electronic', expiry_date: null, warranty_months: 12 })
    instanceof ElectronicProduct
);
check(
  'factory builds general subclass',
  ProductFactory.fromRow({ ...row, product_type: 'general', expiry_date: null, warranty_months: null })
    instanceof GeneralProduct
);

const formProduct = ProductFactory.fromForm({
  sku: 'GEN-2026-099', name: 'Form Product', productType: 'general', category: 'Test',
  unitPrice: '99.50', quantity: '3', reorderLevel: '2',
  supplierId: '3', supplierName: 'Tacloban General Merchandise'
});
check(
  'factory accepts string numbers from the form',
  formProduct instanceof GeneralProduct && formProduct.unitPrice === 99.5 && formProduct.quantity === 3
);

const blankFormProduct = ProductFactory.fromForm({
  sku: 'ELP-2026-099', name: 'Blank Number Product', productType: 'electronic',
  unitPrice: '10', quantity: '', reorderLevel: '', warrantyMonths: '',
  supplierId: '2', supplierName: 'Leyte Electronics Hub'
});
check(
  'blank optional numbers use defaults',
  blankFormProduct.quantity === 0 &&
  blankFormProduct.reorderLevel === Product.LOW_STOCK_DEFAULT &&
  blankFormProduct.warrantyMonths === 0
);

let missingExpiry = '';
try {
  ProductFactory.fromForm({
    sku: 'PRD-2026-099', name: 'No Expiry Product', productType: 'perishable',
    unitPrice: '10', quantity: '1', reorderLevel: '1',
    supplierId: '1', supplierName: 'Cebu Grocers Trading', expiryDate: ''
  });
} catch (error) {
  missingExpiry = error.message;
}
check('factory requires expiry for perishables', /Expiry date/.test(missingExpiry), missingExpiry);

check('static generateSku format', /^ELP-\d{4}-\d{4}$/.test(Product.generateSku('ELP')), Product.generateSku('ELP'));
check(
  'static LOW_STOCK_DEFAULT is used',
  new GeneralProduct({ sku: 'GEN-2026-098', name: 'Default Reorder', unitPrice: 1, quantity: 1, supplier })
    .reorderLevel === 5
);

// ---------- Immutable transaction ----------
const transaction = StockTransaction.fromRow({
  id: 1, product_id: 1, product_name: 'Fresh Milk 1L', product_sku: 'PRD-2026-001',
  type: 'OUT', quantity: 12, remarks: 'Sold', created_at: '2026-01-02 09:00:00'
});
check(
  'transaction getters',
  transaction.type === 'OUT' &&
  transaction.quantity === 12 &&
  transaction.isStockIn === false &&
  transaction.productName === 'Fresh Milk 1L'
);
check('transaction is frozen', Object.isFrozen(transaction));

let badTransaction = '';
try {
  new StockTransaction({ productId: 1, type: 'MOVE', quantity: 1 });
} catch (error) {
  badTransaction = error.message;
}
check('transaction rejects bad type', /IN or OUT/.test(badTransaction));

let badSupplier = '';
try {
  new Supplier({ name: 'A', email: 'not-an-email' });
} catch (error) {
  badSupplier = error.message;
}
check(
  'supplier validates name and email',
  /2 characters/.test(badSupplier) || /invalid/i.test(badSupplier),
  badSupplier
);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
````

## `scripts/oop-demo.js`

83 line(s).

````javascript
// Run with: npm run demo:oop
// Shows the same method calls producing different results for each subclass.
import { ProductFactory } from '../js/models/ProductFactory.js';
import { Inventory } from '../js/models/Inventory.js';
import { formatPeso } from '../js/utils/formatters.js';

const isoDate = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
};

const supplier = {
  supplier_id: 1,
  supplier_name: 'Cebu Grocers Trading',
  supplier_contact: 'Maria Santos',
  supplier_phone: '0917-555-0101',
  supplier_email: 'sales@cebugrocers.ph',
  supplier_address: 'Tacloban City'
};

// Rows shaped like the API response, converted by the factory into the
// correct subclass (perishable / electronic / general).
const rows = [
  {
    ...supplier,
    id: 1, sku: 'PRD-2026-001', name: 'Fresh Milk 1L', product_type: 'perishable',
    category: 'Dairy', unit_price: 95, quantity: 8, reorder_level: 10,
    expiry_date: isoDate(5), warranty_months: null
  },
  {
    ...supplier,
    id: 2, sku: 'PRD-2026-003', name: 'Corned Beef 260g', product_type: 'perishable',
    category: 'Canned Goods', unit_price: 65.5, quantity: 10, reorder_level: 20,
    expiry_date: isoDate(-3), warranty_months: null
  },
  {
    ...supplier,
    id: 3, sku: 'ELP-2026-001', name: 'Wireless Mouse', product_type: 'electronic',
    category: 'Accessories', unit_price: 550, quantity: 18, reorder_level: 5,
    expiry_date: null, warranty_months: 12
  },
  {
    ...supplier,
    id: 4, sku: 'GEN-2026-002', name: 'Ballpoint Pen (box of 12)', product_type: 'general',
    category: 'Office Supplies', unit_price: 180, quantity: 14, reorder_level: 15,
    expiry_date: null, warranty_months: null
  }
];

const inventory = new Inventory(rows.map((row) => ProductFactory.fromRow(row)));

console.log('=== Polymorphism demo: one array, same calls, different behaviour ===\n');
console.log(
  'CLASS'.padEnd(19),
  'PRODUCT'.padEnd(26),
  'STATUS'.padEnd(28),
  'VALUE'.padStart(12)
);

inventory.products.forEach((product) => {
  // Every product answers these methods, but each subclass answers differently.
  console.log(
    product.constructor.name.padEnd(19),
    product.name.padEnd(26),
    product.getStockStatus().padEnd(28),
    formatPeso(product.calculateStockValue()).padStart(12)
  );
  console.log(`  valuation rule : ${product.getDisplayDetails().valuationNote}`);
  console.log(`  handling notes : ${product.getHandlingNotes()}`);
});

console.log(`\nTotal inventory value (polymorphic loop): ${formatPeso(inventory.getTotalValue())}`);
console.log(`Low-stock products: ${inventory.getLowStockProducts().length}`);
console.log(`Expiring / expired products: ${inventory.getExpiringProducts().length}`);

console.log('\n=== Encapsulation demo: invalid values are rejected ===\n');
try {
  inventory.products[0].unitPrice = -99;
} catch (error) {
  console.log(`Setter rejected the value -> ${error.message}`);
}
````

## `scripts/smoke-test.js`

501 line(s).

````javascript
// Run with: npm run test:api
// Requires the server to be running in another terminal: npm start
// The suite creates its own product/supplier, then deletes them, so seed data
// stays intact even when every test passes.
const BASE_URL = (process.env.API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const API = `${BASE_URL}/api`;
const suffix = Date.now().toString(36).toUpperCase().slice(-6);
const testSku = `TST-SMK-${suffix}`;
const testSupplierName = `Smoke Test Supplier ${suffix}`;

let pass = 0;
let fail = 0;

async function check(label, callback) {
  try {
    await callback();
    pass += 1;
    console.log(`PASS  ${label}`);
  } catch (error) {
    fail += 1;
    console.log(`FAIL  ${label} -> ${error.message}`);
  }
}

function equal(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label ?? 'value'}: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

function match(value, pattern, label) {
  if (!pattern.test(String(value))) {
    throw new Error(`${label ?? 'value'}: "${value}" did not match ${pattern}`);
  }
}

async function api(path, { method = 'GET', body, rawBody, headers = {} } = {}) {
  const options = { method, headers: { ...headers } };

  if (rawBody !== undefined) {
    options.body = rawBody;
    options.headers['Content-Type'] = 'application/json';
  } else if (body !== undefined) {
    options.body = JSON.stringify(body);
    options.headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API}${path}`, options);
  const text = await response.text();

  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }

  return { status: response.status, body: parsed, headers: response.headers };
}

// Removes leftovers from a previous interrupted run.
async function cleanup() {
  const products = await api('/products').catch(() => ({ body: [] }));
  for (const product of (products.body ?? []).filter((row) => String(row.sku).startsWith('TST-SMK-'))) {
    await api(`/products/${product.id}`, { method: 'DELETE' }).catch(() => {});
  }

  const suppliers = await api('/suppliers').catch(() => ({ body: [] }));
  for (const supplier of (suppliers.body ?? []).filter((row) =>
    String(row.name).startsWith('Smoke Test Supplier')
  )) {
    await api(`/suppliers/${supplier.id}`, { method: 'DELETE' }).catch(() => {});
  }
}

await cleanup();

let productId = null;
let supplierId = null;

try {
  // ---------- Health and static frontend ----------
  await check('health endpoint reports the database counts', async () => {
    const response = await api('/health');
    equal(response.status, 200);
    equal(response.body.ok, true);
    equal(typeof response.body.counts.products, 'number');
  });

  await check('frontend HTML is served at the root URL', async () => {
    const response = await fetch(BASE_URL);
    const html = await response.text();
    equal(response.status, 200);
    match(html, /Inventory Management System/, 'page title');
    match(html, /\/js\/main\.js/, 'module entry point');
  });

  await check('frontend JavaScript module is served', async () => {
    const response = await fetch(`${BASE_URL}/js/main.js`);
    const script = await response.text();
    equal(response.status, 200);
    match(script, /bootstrap\(\)/, 'main module');
  });

  // ---------- Read endpoints ----------
  await check('GET /api/products returns joined supplier fields', async () => {
    const response = await api('/products');
    equal(response.status, 200);
    const sample = response.body[0];
    equal(typeof sample.supplier_name, 'string');
    equal(typeof sample.product_type, 'string');
  });

  await check('GET /api/suppliers returns product_count', async () => {
    const response = await api('/suppliers');
    equal(response.status, 200);
    equal(typeof response.body[0].product_count, 'number');
  });

  await check('GET /api/transactions returns joined product fields', async () => {
    const response = await api('/transactions');
    equal(response.status, 200);
    equal(typeof response.body[0].product_name, 'string');
    equal(typeof response.body[0].product_sku, 'string');
  });

  // ---------- Create product ----------
  await check('POST /api/products creates a product with initial stock', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: testSku.toLowerCase(),
        name: 'Smoke Test Product',
        productType: 'general',
        category: 'Automated Testing',
        unitPrice: 199.5,
        quantity: 5,
        reorderLevel: 2,
        supplierId: 1
      }
    });

    equal(response.status, 201);
    equal(response.body.sku, testSku);
    equal(response.body.quantity, 5);
    equal(response.body.unit_price, 199.5);
    productId = response.body.id;
  });

  await check('initial quantity creates one IN transaction', async () => {
    const response = await api(`/transactions?productId=${productId}`);
    equal(response.status, 200);
    equal(response.body.length, 1);
    equal(response.body[0].type, 'IN');
    equal(response.body[0].quantity, 5);
    equal(response.body[0].remarks, 'Initial stock');
  });

  await check('GET /api/products/:id returns the created product', async () => {
    const response = await api(`/products/${productId}`);
    equal(response.status, 200);
    equal(response.body.name, 'Smoke Test Product');
  });

  // ---------- Product validation ----------
  await check('duplicate SKU returns 409', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: testSku,
        name: 'Duplicate SKU Product',
        productType: 'general',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 409);
    match(response.body.error, /already used/i);
  });

  await check('blank product name returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: `${testSku}-B`,
        name: ' ',
        productType: 'general',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 400);
    match(response.body.error, /Product name is required/i);
  });

  await check('invalid product type returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: `${testSku}-C`,
        name: 'Bad Type',
        productType: 'frozen',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 400);
    match(response.body.error, /perishable, electronic, or general/i);
  });

  await check('perishable without expiry returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: `${testSku}-D`,
        name: 'No Expiry',
        productType: 'perishable',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 400);
    match(response.body.error, /expiry date/i);
  });

  await check('unknown supplier returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: `${testSku}-E`,
        name: 'Bad Supplier',
        productType: 'general',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 999999
      }
    });
    equal(response.status, 400);
    match(response.body.error, /supplier does not exist/i);
  });

  await check('SKU shorter than 3 characters returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: 'AB',
        name: 'Short SKU',
        productType: 'general',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 400);
    match(response.body.error, /SKU must be 3-30 characters/i);
  });

  // ---------- Update product ----------
  await check('PUT /api/products/:id updates fields but not quantity', async () => {
    const response = await api(`/products/${productId}`, {
      method: 'PUT',
      body: {
        sku: testSku,
        name: 'Smoke Test Product Updated',
        productType: 'general',
        category: 'Automated Testing',
        unitPrice: 250,
        reorderLevel: 2,
        supplierId: 1
      }
    });
    equal(response.status, 200);
    equal(response.body.name, 'Smoke Test Product Updated');
    equal(response.body.unit_price, 250);
    equal(response.body.quantity, 5);
  });

  await check('PUT unknown product returns 404', async () => {
    const response = await api('/products/999999', {
      method: 'PUT',
      body: {
        sku: `${testSku}-F`,
        name: 'Missing Product',
        productType: 'general',
        unitPrice: 10,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 404);
    match(response.body.error, /not found/i);
  });

  // ---------- Stock movements ----------
  await check('stock-out updates quantity and records an OUT row', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId, type: 'OUT', quantity: 2, remarks: 'Smoke test sale' }
    });
    equal(response.status, 201);
    equal(response.body.transaction.type, 'OUT');
    equal(response.body.product.quantity, 3);
  });

  await check('insufficient stock returns 400 and leaves quantity unchanged', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId, type: 'OUT', quantity: 999, remarks: 'Should fail' }
    });
    equal(response.status, 400);
    match(response.body.error, /Insufficient stock/i);

    const product = await api(`/products/${productId}`);
    equal(product.body.quantity, 3);
  });

  await check('stock-in increases quantity', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId, type: 'IN', quantity: 10, remarks: 'Smoke test restock' }
    });
    equal(response.status, 201);
    equal(response.body.product.quantity, 13);
  });

  await check('zero quantity is rejected', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId, type: 'OUT', quantity: 0 }
    });
    equal(response.status, 400);
    match(response.body.error, /1 or greater/i);
  });

  await check('movement for an unknown product returns 404', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId: 999999, type: 'IN', quantity: 1 }
    });
    equal(response.status, 404);
    match(response.body.error, /Product not found/i);
  });

  await check('history filters by product and type', async () => {
    const all = await api(`/transactions?productId=${productId}`);
    equal(all.body.length, 3);

    const outs = await api(`/transactions?productId=${productId}&type=OUT`);
    equal(outs.body.length, 1);
    equal(outs.body[0].type, 'OUT');
  });

  await check('history limit returns the newest rows', async () => {
    const response = await api('/transactions?limit=2');
    equal(response.status, 200);
    equal(response.body.length, 2);
  });

  await check('invalid movement type filter returns 400', async () => {
    const response = await api('/transactions?type=MOVE');
    equal(response.status, 400);
    match(response.body.error, /IN or OUT/i);
  });

  await check('invalid date filter returns 400', async () => {
    const response = await api('/transactions?from=2026-13-40');
    equal(response.status, 400);
    match(response.body.error, /YYYY-MM-DD/i);
  });

  // ---------- Suppliers ----------
  await check('POST /api/suppliers creates a supplier', async () => {
    const response = await api('/suppliers', {
      method: 'POST',
      body: {
        name: testSupplierName,
        contactPerson: 'Smoke Tester',
        phone: '0917-000-1234',
        email: 'smoke@example.com',
        address: 'Tacloban City'
      }
    });
    equal(response.status, 201);
    equal(response.body.name, testSupplierName);
    equal(response.body.product_count, 0);
    supplierId = response.body.id;
  });

  await check('duplicate supplier name is case-insensitive', async () => {
    const response = await api('/suppliers', {
      method: 'POST',
      body: { name: testSupplierName.toLowerCase() }
    });
    equal(response.status, 409);
    match(response.body.error, /already exists/i);
  });

  await check('PUT /api/suppliers/:id updates the supplier', async () => {
    const response = await api(`/suppliers/${supplierId}`, {
      method: 'PUT',
      body: {
        name: testSupplierName,
        contactPerson: 'Updated Tester',
        phone: '0917-000-5678',
        email: 'updated@example.com',
        address: 'Palo, Leyte'
      }
    });
    equal(response.status, 200);
    equal(response.body.contact_person, 'Updated Tester');
    equal(response.body.phone, '0917-000-5678');
  });

  await check('invalid supplier email returns 400', async () => {
    const response = await api('/suppliers', {
      method: 'POST',
      body: { name: `${testSupplierName} Bad Email`, email: 'not-an-email' }
    });
    equal(response.status, 400);
    match(response.body.error, /Email address format/i);
  });

  await check('supplier with products cannot be deleted (409)', async () => {
    const response = await api('/suppliers/1', { method: 'DELETE' });
    equal(response.status, 409);
    match(response.body.error, /still linked/i);
  });

  await check('unused supplier can be deleted', async () => {
    const deletedId = supplierId;
    const response = await api(`/suppliers/${deletedId}`, { method: 'DELETE' });
    equal(response.status, 204);
    supplierId = null;

    const missing = await api(`/suppliers/${deletedId}`);
    equal(missing.status, 404);
    match(missing.body.error, /Supplier not found/i);
  });

  // ---------- Delete product ----------
  await check('DELETE /api/products/:id removes product and history', async () => {
    const response = await api(`/products/${productId}`, { method: 'DELETE' });
    equal(response.status, 204);

    const product = await api(`/products/${productId}`);
    equal(product.status, 404);

    const history = await api(`/transactions?productId=${productId}`);
    equal(history.body.length, 0);
    productId = null;
  });

  // ---------- General API errors ----------
  await check('invalid product id returns 400', async () => {
    const response = await api('/products/not-a-number');
    equal(response.status, 400);
    match(response.body.error, /Invalid product id/i);
  });

  await check('unknown product id returns 404', async () => {
    const response = await api('/products/999999');
    equal(response.status, 404);
    match(response.body.error, /Product not found/i);
  });

  await check('malformed JSON returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      rawBody: '{"sku": "BROKEN"'
    });
    equal(response.status, 400);
    match(response.body.error, /Invalid JSON/i);
  });

  await check('unknown API route returns 404 JSON', async () => {
    const response = await api('/does-not-exist');
    equal(response.status, 404);
    match(response.body.error, /API route not found/i);
  });

  console.log(`\n${pass} passed, ${fail} failed`);
} catch (error) {
  fail += 1;
  console.error(`\nTest runner crashed: ${error.message}`);
} finally {
  if (productId) await api(`/products/${productId}`, { method: 'DELETE' }).catch(() => {});
  if (supplierId) await api(`/suppliers/${supplierId}`, { method: 'DELETE' }).catch(() => {});
  await cleanup();
  process.exit(fail === 0 ? 0 : 1);
}
````
