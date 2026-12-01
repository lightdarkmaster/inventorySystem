# Inventory Management System

## IT 233 — Object-Oriented Programming Final Project

**Developer:** Joshua B. Palamos  
**School:** Eastern Visayas State University  
**Course:** IT 233 — Object-Oriented Programming  
**Project type:** Web-based inventory management system  
**Date:** December 2026

---

## Abstract

The Inventory Management System is a web application for a small store or
warehouse. It keeps supplier records, product records, stock movements, and
inventory reports in one SQLite database. Products are classified as
**perishable**, **electronic**, or **general**, and each type applies its own
expiry, warranty, and valuation rules.

The project demonstrates object-oriented programming in JavaScript. Business
logic is implemented with eight model classes, a factory, an inventory
collection class, three service classes, and a dedicated API client. The browser
uses HTML, custom CSS, and vanilla JavaScript ES modules; the server uses
Node.js, Express, and SQLite through `better-sqlite3`.

The finished system supports real create, read, update, and delete operations,
atomic Stock In/Stock Out transactions, low-stock alerts, expiry monitoring,
search and filtering, reporting, light/dark themes, friendly validation
messages, and persistent data. It was verified with automated model checks,
automated API checks, and an end-to-end browser test.

---

## Table of contents

1. [Introduction](#1-introduction)
2. [Requirements](#2-requirements)
3. [Technology stack](#3-technology-stack)
4. [System architecture](#4-system-architecture)
5. [Database design](#5-database-design)
6. [Object-oriented design](#6-object-oriented-design)
7. [Functional modules](#7-functional-modules)
8. [Business rules and validation](#8-business-rules-and-validation)
9. [API reference](#9-api-reference)
10. [User interface and screenshots](#10-user-interface-and-screenshots)
11. [Testing and results](#11-testing-and-results)
12. [Setup and deployment](#12-setup-and-deployment)
13. [Limitations and future work](#13-limitations-and-future-work)
14. [Conclusion](#14-conclusion)
15. [Appendices](#15-appendices)

---

## 1. Introduction

### 1.1 Background

Small stores often track stock in notebooks or spreadsheets. These methods make
it difficult to know which items are running low, which perishable items are
about to expire, and how much the inventory is worth. A simple inventory system
solves these problems while remaining easy to run on a laptop.

This project uses a real relational database and a real HTTP API. It is not a
mockup: every product, supplier, and stock movement shown in the interface is
stored in SQLite and survives a page reload or server restart.

### 1.2 Objectives

The project has two objectives:

1. **Functional:** build a usable inventory system with supplier management,
   product management, stock movements, alerts, and reports.
2. **Academic:** demonstrate the core object-oriented programming concepts
   required by IT 233 — encapsulation, inheritance, polymorphism, abstraction,
   composition, static members, and exception handling — in a complete
   application rather than isolated exercises.

### 1.3 Scope

Included:

- Supplier CRUD.
- Product CRUD for three product types.
- Stock In / Stock Out with movement history.
- Low-stock alerts, expiry alerts, and inventory valuation.
- Search and filtering.
- Input validation on the client and on the server.
- Persistent SQLite storage and browser preferences.
- Automated tests and complete documentation.

Not included:

- User accounts, login, or role-based permissions.
- Barcode scanner or receipt printing.
- Purchase orders, sales invoicing, and accounting.
- Cloud deployment, email notifications, or multi-branch inventory.

These are listed as future work in Section 13.

### 1.4 Intended users

| User | Main tasks |
| --- | --- |
| Store owner / manager | Check stock value, low-stock alerts, and expiry warnings. |
| Inventory clerk | Add products and suppliers, record Stock In/Out, correct records. |
| Instructor / evaluator | Inspect the OOP design, run the tests, and verify the requirements. |

---

## 2. Requirements

### 2.1 Functional requirements

| ID | Requirement | Where it is implemented |
| --- | --- | --- |
| FR-01 | Manage suppliers (create, read, update, delete) | `js/ui/suppliersUI.js`, `js/services/SupplierService.js`, `server/routes/suppliers.js` |
| FR-02 | Block deletion of a supplier that still has products | `server/routes/suppliers.js` (`DELETE /:id`), SQLite `ON DELETE RESTRICT` |
| FR-03 | Manage three product types | `Product` + `PerishableProduct`, `ElectronicProduct`, `GeneralProduct` |
| FR-04 | Create a product with initial stock | `server/routes/products.js` (`POST /`), initial `IN` transaction |
| FR-05 | Edit product details without editing quantity | `server/routes/products.js` (`PUT /:id` ignores quantity) |
| FR-06 | Delete a product and its stock history | `server/routes/products.js`, `ON DELETE CASCADE` |
| FR-07 | Record Stock In and Stock Out | `js/ui/movementsUI.js`, `js/services/TransactionService.js`, `server/routes/transactions.js` |
| FR-08 | Reject Stock Out when stock is insufficient | `Product.removeStock()`, `TransactionService.#record()`, server transaction |
| FR-09 | Show low-stock alerts | `Product.isLowStock()`, `Inventory.getLowStockProducts()`, dashboard/reports UI |
| FR-10 | Show expiring/expired perishables | `PerishableProduct`, `Inventory.getExpiringProducts()` |
| FR-11 | Calculate inventory value with type-specific rules | `calculateStockValue()` overrides, `Inventory.getTotalValue()` |
| FR-12 | Search by name, SKU, category, or supplier | `Inventory.search()` |
| FR-13 | Filter by type, supplier, stock status, expiry | `Inventory.filterBy()` |
| FR-14 | Persist theme, filters, and product draft | `StorageHelper`, `js/main.js`, `productsUI.js` |
| FR-15 | Show success/error notifications and empty states | `Notifier`, `showEmptyRow()`, `.form-error` |
| FR-16 | Print reports | `css/style.css` print rules, Reports tab button |

### 2.2 Non-functional requirements

| ID | Requirement | Implementation |
| --- | --- | --- |
| NFR-01 | Runs locally with one command | `npm start`; static frontend served by Express |
| NFR-02 | No frontend SQL or database secrets | UI calls services; only `ApiClient` calls `fetch()` |
| NFR-03 | Data survives restarts | SQLite file `database/inventory.db` |
| NFR-04 | Clear, beginner-readable code | Small modules, comments only where useful, consistent naming |
| NFR-05 | Safe database writes | Prepared statements; `db.transaction()` for stock movements |
| NFR-06 | Friendly errors | Model messages, server messages, toasts, inline form errors |
| NFR-07 | Responsive and accessible | Responsive CSS, labels, `aria-live` toasts, skip link, native dialogs |
| NFR-08 | Offline styling | Custom CSS; no CDN or Bootstrap dependency |
| NFR-09 | Repeatable testing | `npm run test:models`, `npm run test:api` |
| NFR-10 | PDF-ready documentation | This report, Mermaid diagrams, screenshots, full source listings |

### 2.3 Main user flow

```mermaid
flowchart LR
  A[Open application] --> B[Dashboard loads live data]
  B --> C{Choose a task}
  C -->|Add or edit| D[Products / Suppliers]
  C -->|Receive or release stock| E[Stock Movements]
  C -->|Review value and alerts| F[Reports]
  D --> G[Client validates input]
  G --> H[Express validates again]
  H --> I[(SQLite)]
  E --> J[Atomic quantity update + history row]
  J --> I
  I --> K[Refresh tables, dashboard, reports]
  K --> C
```

---

## 3. Technology stack

| Layer | Technology | Version / notes |
| --- | --- | --- |
| Markup | HTML5 | Single page, five tabs, native `<dialog>` elements |
| Styling | Custom CSS | Light/dark themes, responsive grid, print styles |
| Client logic | Vanilla JavaScript ES modules | `"type": "module"` on the server; browser modules via `<script type="module">` |
| HTTP client | Fetch API | Wrapped in `ApiClient` |
| Server | Node.js + Express 4 | Static file server + REST API |
| Database | SQLite + `better-sqlite3` | Single file, synchronous prepared statements |
| Configuration | `dotenv` | `.env.example` documents `PORT` and `DB_PATH` |
| Testing | Node.js scripts | Model checks, API checks, browser checks |
| Documentation | Markdown + Mermaid | PDF-ready report and generated source listings |

**Why SQLite?** It needs no separate database server, keeps the project easy to
run on a student laptop, and still provides real SQL constraints, joins,
indexes, and transactions.

**Why vanilla JavaScript?** It makes the OOP design visible. There is no
framework hiding class construction, state, or rendering.

---

## 4. System architecture

### 4.1 Layers

```mermaid
flowchart TB
  subgraph Browser
    UI["UI modules<br/>js/ui/*.js"]
    SVC["Services<br/>Product / Supplier / Transaction"]
    MODEL["Models<br/>Product, Supplier, Inventory, ..."]
    API["ApiClient<br/>only fetch() call"]
    STORE[("localStorage<br/>theme, filters, draft")]
    UI --> SVC
    SVC --> MODEL
    SVC --> API
    UI --> STORE
  end

  subgraph Server
    EXPRESS["Express server<br/>server/server.js"]
    ROUTES["Routes<br/>products / suppliers / transactions"]
    VALID["Validation + queries"]
    DB[("SQLite<br/>inventory.db")]
    EXPRESS --> ROUTES
    ROUTES --> VALID
    VALID --> DB
  end

  API -->|JSON over HTTP| EXPRESS
```

**Rules enforced by the architecture**

1. The UI never calls `fetch()` or writes SQL.
2. Services coordinate models and the API client, and never touch the DOM.
3. Models validate data and calculate business results, and never call the network.
4. The server validates every write again; client validation is for user experience.
5. SQL appears only in the `server/` folder.

### 4.2 Request flow

The following sequence shows a Stock Out operation, the most important
transaction in the system.

```mermaid
sequenceDiagram
  actor User
  participant UI as movementsUI.js
  participant TS as TransactionService
  participant AC as ApiClient
  participant API as POST /api/transactions
  participant DB as SQLite

  User->>UI: Select product, choose OUT, enter quantity
  UI->>TS: stockOut(productId, quantity, remarks)
  TS->>TS: Validator.positiveInteger()
  TS->>TS: product.quantity >= amount?
  alt not enough stock
    TS-->>UI: throw "Insufficient stock..."
    UI-->>User: inline error + error toast
  else enough stock
    TS->>AC: post('/transactions', body)
    AC->>API: fetch JSON
    API->>DB: BEGIN
    API->>DB: SELECT product
    API->>DB: UPDATE quantity = quantity - ?
    API->>DB: INSERT stock_transactions
    API->>DB: COMMIT
    API-->>AC: 201 { transaction, product }
    AC-->>TS: parsed JSON
    TS->>TS: product.removeStock(amount)
    TS-->>UI: { transaction, product }
    UI->>UI: refresh all data
    UI-->>User: success toast + updated tables
  end
```

The server repeats the stock check inside the transaction. If the history insert
fails, the quantity update is rolled back.

### 4.3 Folder responsibilities

| Folder | Responsibility |
| --- | --- |
| `index.html` | Semantic page structure, tabs, tables, forms, dialogs, toast container. |
| `css/` | Theme variables, layout, components, responsive rules, print rules. |
| `js/models/` | Business objects and rules; no DOM and no network. |
| `js/services/` | Use cases; coordinates models and API calls. |
| `js/database/` | `ApiClient`, the single HTTP entry point. |
| `js/ui/` | Reads the DOM, renders model data, handles user events. |
| `js/utils/` | Validation, formatting, toasts, safe `localStorage`. |
| `server/` | Express startup, routes, validation, shared SQL, SQLite connection. |
| `database/` | Schema, seed data, setup script, database setup notes. |
| `scripts/` | Tests, OOP demo, source-listing generator. |
| `docs/` | Report, matrices, testing, demo script, viva sheet, screenshots. |

---

## 5. Database design

### 5.1 Entity-relationship diagram

```mermaid
erDiagram
  SUPPLIERS ||--o{ PRODUCTS : supplies
  PRODUCTS ||--o{ STOCK_TRANSACTIONS : has

  SUPPLIERS {
    INTEGER id PK
    TEXT name UK
    TEXT contact_person
    TEXT phone
    TEXT email
    TEXT address
    TEXT created_at
  }

  PRODUCTS {
    INTEGER id PK
    TEXT sku UK
    TEXT name
    TEXT product_type
    TEXT category
    REAL unit_price
    INTEGER quantity
    INTEGER reorder_level
    INTEGER supplier_id FK
    TEXT expiry_date
    INTEGER warranty_months
    TEXT created_at
    TEXT updated_at
  }

  STOCK_TRANSACTIONS {
    INTEGER id PK
    INTEGER product_id FK
    TEXT type
    INTEGER quantity
    TEXT remarks
    TEXT created_at
  }
```

### 5.2 Data dictionary

#### `suppliers`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | INTEGER | Primary key, autoincrement | Supplier identifier. |
| `name` | TEXT | Not null, unique, case-insensitive | Company name. |
| `contact_person` | TEXT | Optional | Person to contact. |
| `phone` | TEXT | Optional | Contact number. |
| `email` | TEXT | Optional | Contact email. |
| `address` | TEXT | Optional | Business address. |
| `created_at` | TEXT | Not null, default local datetime | Creation timestamp. |

#### `products`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | INTEGER | Primary key, autoincrement | Product identifier. |
| `sku` | TEXT | Not null, unique, case-insensitive | Stock keeping unit code. |
| `name` | TEXT | Not null | Product name. |
| `product_type` | TEXT | Not null, check in (`perishable`, `electronic`, `general`) | Subclass selector. |
| `category` | TEXT | Optional | Free-text category. |
| `unit_price` | REAL | Not null, `>= 0` | Selling price per unit. |
| `quantity` | INTEGER | Not null, default 0, `>= 0` | Current stock on hand. |
| `reorder_level` | INTEGER | Not null, default 5, `>= 0` | Low-stock threshold. |
| `supplier_id` | INTEGER | Foreign key → `suppliers.id`, `ON DELETE RESTRICT` | Product supplier. |
| `expiry_date` | TEXT | Required for perishables | `YYYY-MM-DD`. |
| `warranty_months` | INTEGER | Optional, `>= 0` | Electronic warranty. |
| `created_at` | TEXT | Not null, default local datetime | Creation timestamp. |
| `updated_at` | TEXT | Not null, default local datetime | Last update timestamp. |

Table-level check: `product_type <> 'perishable' OR expiry_date IS NOT NULL`.

#### `stock_transactions`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | INTEGER | Primary key, autoincrement | Movement identifier. |
| `product_id` | INTEGER | Not null, foreign key → `products.id`, `ON DELETE CASCADE` | Product moved. |
| `type` | TEXT | Not null, check in (`IN`, `OUT`) | Movement direction. |
| `quantity` | INTEGER | Not null, `> 0` | Units moved. |
| `remarks` | TEXT | Optional | Reason or reference. |
| `created_at` | TEXT | Not null, default local datetime | Movement timestamp. |

### 5.3 Constraints and indexes

- `PRAGMA foreign_keys = ON` is executed on every connection.
- Duplicate SKUs and supplier names are prevented with `UNIQUE ... COLLATE NOCASE`
  and friendly 409 responses.
- `ON DELETE RESTRICT` stops supplier deletion while products exist.
- `ON DELETE CASCADE` removes a product's history when the product is deleted.
- Indexes: `idx_products_supplier`, `idx_products_type`,
  `idx_transactions_product`, `idx_transactions_date`.

### 5.4 Seed data

`database/seed.sql` creates:

- **4 suppliers:** Cebu Grocers Trading, Leyte Electronics Hub, Tacloban General
  Merchandise, Eastern Visayas Agri Supply.
- **12 products:** 4 perishable, 4 electronic, 4 general.
- **15 movements:** 12 `IN` records that establish stock, and 3 `OUT` records.

Expiry dates are relative to the current date (`date('now', 'localtime', ...)`),
so the demo always has one product expiring soon and one expired product. The net
of the transactions equals the quantity stored in each product row.

Seed totals used in the documentation:

| Metric | Value |
| --- | --- |
| Suppliers | 4 |
| Products | 12 |
| Units on hand | 237 |
| Total stock value | ₱86,287.00 |
| Low-stock items | 5 |
| Expiring / expired | 2 |
| Stock transactions | 15 |

### 5.5 Database setup

`database/setup.js` reads `schema.sql` and `seed.sql`, then runs both inside one
transaction. If either file fails, the previous database is left unchanged.
Expected output:

```text
Database setup complete.
  File       : ...\database\inventory.db
  Suppliers  : 4
  Products   : 12 (perishable 4, electronic 4, general 4)
  Transactions: 15 (IN 12, OUT 3)
Next step: npm start
```

---

## 6. Object-oriented design

### 6.1 Class diagram

```mermaid
classDiagram
  class Supplier {
    -int id
    -string name
    -string contactPerson
    -string phone
    -string email
    -string address
    -int productCount
    +toJSON() object
    +static fromRow(row) Supplier
  }

  class Product {
    +static int LOW_STOCK_DEFAULT
    +static string[] TYPES
    -int id
    -string sku
    -string name
    -string productType
    -string category
    -float unitPrice
    -int quantity
    -int reorderLevel
    -Supplier supplier
    +addStock(qty) Product
    +removeStock(qty) Product
    +isLowStock() bool
    +getStockStatus() string
    +getExpiryStatus() string
    +getHandlingNotes() string
    +calculateStockValue() float
    +getDisplayDetails() object
    +toPayload() object
    +static generateSku(prefix) string
  }

  class PerishableProduct {
    +static int EXPIRING_SOON_DAYS
    +static float MARKDOWN_RATE
    -string expiryDate
    +getDaysUntilExpiry() int
    +isExpired() bool
    +isExpiringSoon() bool
    +calculateStockValue() float
    +getStockStatus() string
    +getDisplayDetails() object
  }

  class ElectronicProduct {
    -int warrantyMonths
    +getWarrantyLabel() string
    +calculateStockValue() float
    +getDisplayDetails() object
  }

  class GeneralProduct {
    +calculateStockValue() float
    +getDisplayDetails() object
  }

  class StockTransaction {
    +static string[] TYPES
    -int id
    -int productId
    -string type
    -int quantity
    -string remarks
    +bool isStockIn
    +static fromRow(row) StockTransaction
  }

  class Inventory {
    -Product[] products
    +int size
    +addProduct(product)
    +replaceProduct(product)
    +removeProduct(id)
    +findById(id) Product
    +search(keyword) Product[]
    +filterBy(criteria) Product[]
    +getLowStockProducts() Product[]
    +getExpiringProducts() Product[]
    +getTotalValue() float
    +getTotalUnits() int
    +getValueByType() object
  }

  class ProductFactory {
    +static fromRow(row) Product
    +static fromForm(form) Product
  }

  Product <|-- PerishableProduct
  Product <|-- ElectronicProduct
  Product <|-- GeneralProduct
  Product *-- Supplier : has-a
  Inventory o-- Product : contains
  ProductFactory ..> Product : creates
```

### 6.2 Model responsibilities

| Class | Responsibility | Important methods |
| --- | --- | --- |
| `Product` | Shared product data, validation, stock rules, default type hooks | `addStock()`, `removeStock()`, `isLowStock()`, `getStockStatus()`, `toPayload()` |
| `PerishableProduct` | Expiry date and time-based valuation | `getDaysUntilExpiry()`, `isExpired()`, `calculateStockValue()` |
| `ElectronicProduct` | Warranty data | `getWarrantyLabel()`, `getDisplayDetails()` |
| `GeneralProduct` | Standard merchandise behaviour | `calculateStockValue()`, `getHandlingNotes()` |
| `Supplier` | Supplier data and mapping | `toJSON()`, `fromRow()` |
| `StockTransaction` | One immutable movement | `isStockIn`, `fromRow()` |
| `Inventory` | Collection operations and aggregations | `search()`, `filterBy()`, `getTotalValue()`, `getExpiringProducts()` |
| `ProductFactory` | Chooses and constructs the correct subclass | `fromRow()`, `fromForm()` |

### 6.3 Encapsulation

Every model keeps its state private and validates through setters. For example:

```js
export class Product {
  #unitPrice;
  #quantity;

  set unitPrice(value) {
    this.#unitPrice = Validator.number(value, 'Unit price', { min: 0 });
  }

  set quantity(value) {
    this.#quantity = Validator.number(value, 'Quantity', { min: 0, integer: true });
  }

  removeStock(quantity) {
    const amount = Validator.positiveInteger(quantity, 'Stock-out quantity');
    if (amount > this.#quantity) {
      throw new Error(`Insufficient stock: only ${this.#quantity} unit(s) available.`);
    }
    this.quantity = this.#quantity - amount;
  }
}
```

A caller cannot write `product.quantity = -5` or replace the internal supplier
object. `Inventory.#products` is also private, and its getter returns a copy so
external code cannot bypass `addProduct()`.

### 6.4 Inheritance

```js
export class PerishableProduct extends Product {
  constructor(data = {}) {
    super({ ...data, productType: 'perishable' });
    this.expiryDate = data.expiryDate;
  }
}
```

Each subclass calls `super()` and inherits all base validation and stock
behaviour. The subclass only adds what is different.

### 6.5 Polymorphism

The same call gives type-specific results:

| Call | Perishable | Electronic | General |
| --- | --- | --- | --- |
| `calculateStockValue()` | Markdown or zero when expired | Standard value | Standard value |
| `getExpiryStatus()` | Fresh / Expiring Soon / Expired | `null` | `null` |
| `getDisplayDetails()` | Adds expiry date and days | Adds warranty | Adds item class |
| `getHandlingNotes()` | FEFO instructions | Moisture/static warning | Shelf rotation |

`Inventory` uses polymorphism without type checks:

```js
getTotalValue() {
  return this.#products.reduce(
    (total, product) => total + product.calculateStockValue(),
    0
  );
}
```

`npm run demo:oop` prints the same calls for four different classes and shows
that the method output changes while the calling code does not.

### 6.6 Abstraction

The UI does not know which subclass to construct. It passes form data to
`ProductService`, which uses `ProductFactory.fromForm()`. The factory reads the
type and returns the correct object. The UI also does not know about HTTP; it
calls service methods, and only `ApiClient` knows about `fetch`.

### 6.7 Composition

- `Inventory` **has many** `Product` objects.
- `Product` **has a** `Supplier`.
- `TransactionService` **has a** `ProductService` and an `ApiClient`.
- `ProductService` **has an** `Inventory`.

This is stronger than simple inheritance because each object owns its
collaborators and can be tested independently.

### 6.8 Static members

| Static member | Why it exists |
| --- | --- |
| `Product.TYPES` | One list shared by validation, the factory, and the form. |
| `Product.LOW_STOCK_DEFAULT = 5` | One default reorder level everywhere. |
| `Product.generateSku()` | Generates a candidate SKU for the form. |
| `PerishableProduct.EXPIRING_SOON_DAYS = 7` | One definition of "expiring soon". |
| `PerishableProduct.MARKDOWN_RATE = 0.5` | One definition of the markdown. |
| `StockTransaction.TYPES` | Valid movement types. |
| `StorageHelper.PREFIX = 'ims:'` | Namespaces all browser storage keys. |
| `Notifier.success/error/info()` | Shared toast API. |
| `ProductFactory.fromRow/fromForm()` | Static factory methods. |

### 6.9 Exception handling

| Layer | Example |
| --- | --- |
| Model | `throw new Error('Product name is required.')` in `Validator.text()` |
| Service | `throw new Error('Could not save product: ...')` |
| UI submit | `try/catch/finally`; inline message + toast; button restored |
| API client | Network failure → `Cannot reach the server...` |
| Server route | `throw httpError(400, '...')` |
| Server middleware | 400 for invalid JSON, 409 for SQLite conflicts, 500 for unexpected errors |
| Database | `db.transaction()` rolls back if any statement fails |

---

## 7. Functional modules

### 7.1 Dashboard

The dashboard displays:

- Total products and units on hand.
- Total stock value using polymorphic valuation.
- Number of low-stock items.
- Number of expiring/expired perishables.
- Low-stock alert list with a **Restock** shortcut.
- Six most recent stock movements.

All values come from the `Inventory` object and `TransactionService.recent(6)`.
No calculations are duplicated in the UI; the UI only formats model results.

### 7.2 Products

The product screen provides:

- Search box matching name, SKU, category, or supplier.
- Type, supplier, stock-status, and expiry filters.
- Result counter (`Showing X of Y product(s)`).
- Clear filters button.
- Add/Edit dialog with SKU generator, type-specific fields, and supplier select.
- Delete confirmation that warns about history removal.
- Unsaved draft storage for new products only.
- Saved filters restored after reload.

Type-specific fields appear only when relevant: expiry date for perishables and
warranty for electronics. Quantity is editable only when creating a product; the
edit dialog disables it and points the user to Stock Movements.

### 7.3 Suppliers

The supplier screen lists contact person, phone, email, linked product count, and
address. Add/Edit uses the same native dialog pattern as products. Delete is
blocked by the API when products exist, and the returned 409 message is shown as
an error toast.

### 7.4 Stock movements

The movement form requires a product, type (`IN` or `OUT`), and a positive
quantity. It shows a live summary such as:

```text
Fresh Milk 1L · Low Stock • Expiring Soon · 8 unit(s) on hand · after stock-out: 6
```

The history table can be filtered by product, type, and date range. The API
filters in SQL, so the browser does not download the entire history when a
filter is applied.

### 7.5 Reports

The Reports tab contains:

- Total valuation after expiry rules.
- Valuation split by perishable, electronic, and general.
- Per-product valuation table with the rule applied.
- Low-stock report with reorder level and supplier.
- Expiring/expired report with status and quantity.
- Print button; the CSS hides navigation and buttons for printing.

### 7.6 Theme and browser persistence

`localStorage` is used only for user preferences:

| Key | Value | Purpose |
| --- | --- | --- |
| `ims:theme` | `"light"` or `"dark"` | Selected color theme. |
| `ims:productFilters` | JSON object | Last product search/filter state. |
| `ims:productDraft` | JSON object | Unsaved new-product form values. |

No business data, credentials, or SQL is stored in the browser. Database records
always come from the API.

---

## 8. Business rules and validation

### 8.1 Product rules

| Rule | Client enforcement | Server enforcement |
| --- | --- | --- |
| SKU 3–30 chars, letters/numbers/hyphens | `Validator.sku()` | Regex in `validateProductPayload()` |
| SKU unique (case-insensitive) | API error shown in form | `assertUniqueSku()` → 409 |
| Name required, 2–80 chars | `Validator.text()` | `readText()` |
| Price ≥ 0 | `Validator.number()` | `readNumber()` |
| Quantity whole number ≥ 0 | `Validator.number()` | `readNumber()` |
| Reorder level whole number ≥ 0 | `Validator.number()` | `readNumber()` |
| Supplier must exist | Supplier select is populated from API | `assertSupplierExists()` → 400 |
| Perishable needs valid expiry | `PerishableProduct` setter | `validateProductPayload()` + DB check |
| Warranty 0–120 months | `ElectronicProduct` setter | `validateProductPayload()` |

### 8.2 Supplier rules

- Name required, 2–80 characters, unique case-insensitively.
- Phone optional; if present, 6–20 digits with spaces, dashes, or `+`.
- Email optional; if present, basic email format.
- A supplier with linked products cannot be deleted (409).

### 8.3 Stock movement rules

- Product must exist.
- Type must be exactly `IN` or `OUT`.
- Quantity must be a whole number from 1 to 1,000,000.
- Stock Out cannot exceed the quantity on hand.
- Updating quantity and inserting the history row happen in one transaction.
- Remarks are optional and limited to 200 characters.

### 8.4 Valuation rules

| Product type | Condition | Formula |
| --- | --- | --- |
| Perishable | Expired | `0` |
| Perishable | Expiring within 7 days | `unitPrice × quantity × 0.5` |
| Perishable | Otherwise | `unitPrice × quantity` |
| Electronic | Any | `unitPrice × quantity` |
| General | Any | `unitPrice × quantity` |

Example from the seed data:

| Product | Rule | Value |
| --- | --- | --- |
| Fresh Milk 1L | 8 units × ₱95, expiring in 5 days → 50% | ₱380.00 |
| Corned Beef 260g | Expired → zero | ₱0.00 |
| Wireless Mouse | 18 × ₱550 | ₱9,900.00 |
| A4 Bond Paper | 60 × ₱235 | ₱14,100.00 |

### 8.5 Low-stock and expiry rules

- Low stock: `quantity <= reorderLevel`.
- Out of stock: `quantity === 0`.
- Perishables: expiring soon when 0–7 days remain; expired when the date is past.
- Non-perishables always return `null` for expiry status and `false` for expiry checks.

### 8.6 Two-layer validation

The client validates first so users get instant, friendly messages. The server
validates again because a browser request can be sent without using the UI. The
server is the source of truth; database constraints provide a final safety net.

---

## 9. API reference

Base URL: `http://localhost:3000/api`

### 9.1 Endpoints

| Method | Path | Success | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | 200 | Database status and row counts. |
| `GET` | `/products` | 200 | All products with supplier fields. |
| `GET` | `/products/:id` | 200 | One product; 404 if missing. |
| `POST` | `/products` | 201 | Create product; optional initial `IN` movement. |
| `PUT` | `/products/:id` | 200 | Update data fields; quantity unchanged. |
| `DELETE` | `/products/:id` | 204 | Delete product; history cascades. |
| `GET` | `/suppliers` | 200 | All suppliers with product counts. |
| `GET` | `/suppliers/:id` | 200 | One supplier; 404 if missing. |
| `POST` | `/suppliers` | 201 | Create supplier. |
| `PUT` | `/suppliers/:id` | 200 | Update supplier. |
| `DELETE` | `/suppliers/:id` | 204 / 409 | Delete when unused; blocked when products exist. |
| `GET` | `/transactions` | 200 | Movement history with filters. |
| `POST` | `/transactions` | 201 | Record an atomic movement. |

History query parameters: `productId`, `type` (`IN`/`OUT`), `from` (`YYYY-MM-DD`),
`to` (`YYYY-MM-DD`), `limit` (1–200).

### 9.2 Create product example

Request:

```http
POST /api/products
Content-Type: application/json

{
  "sku": "GEN-2026-050",
  "name": "Packaging Tape",
  "productType": "general",
  "category": "Office Supplies",
  "unitPrice": 75,
  "quantity": 20,
  "reorderLevel": 8,
  "supplierId": 3
}
```

Response `201 Created` (supplier fields omitted for brevity):

```json
{
  "id": 13,
  "sku": "GEN-2026-050",
  "name": "Packaging Tape",
  "product_type": "general",
  "category": "Office Supplies",
  "unit_price": 75,
  "quantity": 20,
  "reorder_level": 8,
  "supplier_id": 3,
  "expiry_date": null,
  "warranty_months": null,
  "supplier_name": "Tacloban General Merchandise"
}
```

Because the initial quantity is 20, the server also inserts a stock transaction
with type `IN`, quantity `20`, and remarks `Initial stock`.

### 9.3 Stock Out error example

Request:

```http
POST /api/transactions
Content-Type: application/json

{ "productId": 1, "type": "OUT", "quantity": 999, "remarks": "Test" }
```

Response `400 Bad Request`:

```json
{
  "error": "Insufficient stock: only 8 unit(s) of \"Fresh Milk 1L\" available."
}
```

### 9.4 Delete supplier example

`DELETE /api/suppliers/1` when the supplier still has products:

Response `409 Conflict`:

```json
{
  "error": "Cannot delete \"Cebu Grocers Trading\": 2 product(s) are still linked to this supplier."
}
```

### 9.5 Status codes

| Code | Meaning in this system |
| --- | --- |
| `200` | Read or update succeeded. |
| `201` | Product, supplier, or movement was created. |
| `204` | Delete succeeded; no body. |
| `400` | Invalid input, invalid id, insufficient stock, malformed JSON. |
| `404` | Product/supplier/API route not found. |
| `409` | Duplicate SKU/name, supplier still referenced, other constraint conflict. |
| `500` | Unexpected server exception; generic message returned and details logged. |

---

## 10. User interface and screenshots

### 10.1 Layout

The application has a header, five tabs, and a footer credit. Each tab is a
`.panel`; only the active panel is displayed. Tables collapse into scrollable
containers on narrow screens, and dialog forms use a two-column grid on desktop.

### 10.2 Screenshots

The following figures were captured from the clean seed database. Additional
screenshot instructions and captions are in `docs/SCREENSHOTS.md`.

#### Figure 1 — Dashboard

![Dashboard](screenshots/dashboard.png)

*Figure 1. Dashboard showing 12 products, 237 units on hand, ₱86,287.00 total
stock value, 5 low-stock items, and 2 expiring/expired items.*

#### Figure 2 — Products

![Products](screenshots/products.png)

*Figure 2. Product list with search and filters, type badges, expiry/warranty
details, stock status, and polymorphic stock value.*

#### Figure 3 — Add Product dialog

![Add product dialog](screenshots/product-dialog.png)

*Figure 3. Add Product dialog with SKU generator, supplier selection, quantity,
reorder level, and type-specific fields.*

#### Figure 4 — Suppliers

![Suppliers](screenshots/suppliers.png)

*Figure 4. Supplier list showing contact details and the number of linked
products.*

#### Figure 5 — Stock Movements

![Stock movements](screenshots/movements.png)

*Figure 5. Stock Movements screen with the Stock In/Out form, live stock summary,
filters, and movement history.*

#### Figure 6 — Reports

![Reports](screenshots/reports.png)

*Figure 6. Reports screen with total valuation by type, per-product valuation
rules, low-stock report, and expiry report.*

#### Figure 7 — Dark mode

![Dark mode](screenshots/dashboard-dark.png)

*Figure 7. Dashboard in dark mode.*

### 10.3 Screenshot checklist

- [x] Clean seed data loaded before capture.
- [x] Database status shows **Online**.
- [x] All five tabs captured.
- [x] Add Product dialog captured.
- [x] Dark mode captured.
- [ ] Optional: validation error, insufficient stock, blocked supplier delete,
  delete confirmation, empty search, filtered history, print preview, mobile view.

The full checklist and instructions are in `docs/SCREENSHOTS.md`.

### 10.4 Usability and accessibility

- Every input has a visible label.
- Required fields are marked with `*`.
- Inline errors are linked to the form with `role="alert"`.
- Toasts use `aria-live="polite"`; error toasts use `role="alert"`.
- Buttons have descriptive labels; icon-only close buttons have `aria-label`.
- A skip link jumps to the main content.
- The theme toggle is a normal button with a clear label.
- Native `<dialog>` elements trap focus and close with `Esc`.
- Tables have headers and numeric columns are right-aligned.
- Empty states explain what to do next.

### 10.5 Responsive and print behavior

- Filter toolbar wraps into multiple rows on smaller screens.
- Tables scroll horizontally instead of clipping columns.
- The two-column dashboard/report grids become one column.
- Print styles hide the header actions, tabs, forms, and buttons, leaving the
  report tables readable on paper.

---

## 11. Testing and results

### 11.1 Automated checks

| Suite | Command | Checks | Result |
| --- | --- | --- | --- |
| Model / OOP checks | `npm run test:models` | 45 | **45 passed, 0 failed** |
| API checks | `npm run test:api` (server running) | 37 | **37 passed, 0 failed** |
| End-to-end browser checks | Chrome DevTools Protocol script | 30 | **30 passed, 0 failed** |
| **Total** | | **112** | **112 passed** |

The model suite covers inheritance, polymorphism, encapsulation, valuation,
search/filter, composition, factory mapping, static members, and immutability.
The API suite covers CRUD, validation, 400/404/409 responses, initial stock,
insufficient stock with unchanged quantity, supplier deletion rules, filters,
and malformed JSON. The browser suite covers theme persistence, filters, draft
restoration, product CRUD, stock movements, error display, dashboard/report
updates, blocked supplier deletion, cascade deletion, and zero console errors.

### 11.2 Manual testing

The complete manual test table (preconditions, steps, expected result, actual
result, and remarks) is in `docs/TESTING.md`. It covers 67 scenarios
across products, suppliers, movements, reports, persistence, validation, and
error handling.

### 11.3 Test data cleanup

- The API suite creates its own temporary supplier and product, then deletes them.
- The browser suite creates `TST-UI-001`, exercises it, and deletes it.
- After testing, the database was verified at 4 suppliers, 12 products, and 15
  transactions.
- To reset manually: `npm run db:setup`.

### 11.4 Evidence

- `scripts/model-test.js` — model and OOP assertions.
- `scripts/smoke-test.js` — API assertions.
- `docs/TESTING.md` — manual test table and test logs.
- Console output from the final runs is reproduced in `docs/TESTING.md`.

---

## 12. Setup and deployment

### 12.1 Requirements

- Node.js 20 or newer.
- npm.
- A modern browser (Chrome, Edge, or Firefox).

### 12.2 Installation

```bash
npm install
npm run db:setup
npm start
```

Open <http://localhost:3000>.

> **PowerShell:** if `npm.ps1` is blocked, use `npm.cmd` for every command.

### 12.3 Configuration

Copy `.env.example` to `.env` only if the defaults need to change:

```dotenv
PORT=3000
DB_PATH=./database/inventory.db
```

- `PORT` changes the server port.
- `DB_PATH` changes the SQLite file location. Relative paths resolve from the project root.
- `.env` is ignored by Git. No secret is ever exposed to the frontend.

### 12.4 Verification commands

```bash
npm run db:setup      # reset sample data
npm run test:models   # model/OOP checks, no server needed
npm start             # terminal 1
npm run test:api      # terminal 2
npm run demo:oop      # console polymorphism demo
npm run docs:source   # regenerate full source listings
```

### 12.5 Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Database tables were not found` | Database not created | `npm run db:setup` |
| Dashboard shows **Offline** | Server not running or wrong port | `npm start`; check `.env` |
| `EADDRINUSE` | Port already used | Stop the other process or change `PORT` |
| `better-sqlite3` build error | Unsupported Node version | Use Node 20+ and reinstall |
| Source listings outdated | Code edited after generation | `npm run docs:source` |
| Test product remains | Suite interrupted | Delete it in the UI or run `npm run db:setup` |

---

## 13. Limitations and future work

### Current limitations

- No authentication or user roles.
- One store/warehouse only.
- No purchase order or sales invoice workflow.
- No barcode scanning.
- No automatic backups or cloud sync.
- Expiry rules use a fixed 7-day window and 50% markdown.
- The frontend is optimized for a single user on a local machine.

### Possible improvements

1. Add login and role-based permissions (admin, clerk, viewer).
2. Add purchase orders and supplier receiving.
3. Add sales recording and automatic stock deduction.
4. Add barcode scanning with a USB or camera scanner.
5. Make markdown rules and expiry windows configurable.
6. Add CSV/Excel export and scheduled PDF reports.
7. Add audit logs for every change.
8. Add automated unit tests with a framework such as Vitest or Jest.
9. Add deployment instructions for a cloud host with HTTPS and backups.
10. Add multi-branch inventory transfers.

---

## 14. Conclusion

The project meets its functional and academic goals. It provides a complete
inventory workflow with persistent data, real CRUD, atomic stock movements,
alerts, and reports. At the same time, the code demonstrates the required OOP
concepts in meaningful places rather than in isolated examples:

- **Encapsulation** protects model state with private fields and validated setters.
- **Inheritance** lets three product types share one base class.
- **Polymorphism** makes valuation, status, and display logic type-specific.
- **Abstraction** keeps the UI away from SQL and HTTP details.
- **Composition** models real relationships between inventory, products, suppliers, and services.
- **Static members** centralize constants and shared helpers.
- **Exception handling** provides friendly messages and protects data integrity.

The system was verified with 112 automated checks and a full manual test table.
It can be reset to a known seed state with one command, making it easy to
demonstrate and evaluate.

---

## 15. Appendices

### Appendix A — File inventory

| File / folder | Purpose |
| --- | --- |
| `index.html` | Single-page UI with five tabs, dialogs, and toast container. |
| `css/style.css` | Theme variables, layout, components, responsive and print styles. |
| `js/main.js` | Bootstrap, navigation, theme, health check, refresh cycle. |
| `js/database/ApiClient.js` | Only frontend `fetch()` wrapper. |
| `js/models/` | 8 required model classes. |
| `js/services/` | Product, supplier, and transaction use cases. |
| `js/ui/` | Rendering and events for each tab. |
| `js/utils/` | Validation, formatting, toasts, storage. |
| `server/` | Express app, routes, validation, SQL, SQLite connection. |
| `database/` | Schema, seed, setup script, setup notes. |
| `scripts/` | Model tests, API tests, OOP demo, source listing generator. |
| `docs/` | Report, matrices, demo, viva, testing, screenshots, listings. |
| `README.md` | Quick start and project overview. |
| `package.json` | Scripts and dependencies. |
| `.env.example` | Configuration template. |

### Appendix B — Full source listings

The complete source code is in **`docs/SOURCE-LISTINGS.md`**, generated with:

```bash
npm run docs:source
```

It contains every source file, SQL file, configuration file, and script with
headings and syntax highlighting. The generator excludes `node_modules`, the
SQLite database file, WAL files, and `package-lock.json`.

Representative excerpt — the factory that hides subclass construction:

```js
export class ProductFactory {
  static fromRow(row) {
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
}
```

Representative excerpt — the atomic stock movement:

```js
const recordMovement = db.transaction(() => {
  const product = db.prepare('SELECT id, name, quantity FROM products WHERE id = ?').get(id);

  if (data.type === 'OUT' && product.quantity < data.quantity) {
    throw httpError(400, `Insufficient stock: only ${product.quantity} unit(s) available.`);
  }

  db.prepare('UPDATE products SET quantity = quantity + ? WHERE id = ?')
    .run(data.type === 'IN' ? data.quantity : -data.quantity, id);

  db.prepare('INSERT INTO stock_transactions (product_id, type, quantity, remarks) VALUES (?, ?, ?, ?)')
    .run(id, data.type, data.quantity, data.remarks);
});
```

### Appendix C — Screenshot checklist and captions

See `docs/SCREENSHOTS.md` for:

- The list of captured figures and their captions.
- Optional screenshots for validation errors, insufficient stock, blocked
  supplier deletion, empty states, filtered history, print preview, and mobile.
- Quality checklist and re-capture instructions.

### Appendix D — Presentation documents

| Document | Purpose |
| --- | --- |
| `docs/DEMO-SCRIPT.md` | 5–7 minute live demonstration with timings and narration. |
| `docs/VIVA-CHEATSHEET.md` | Short answers and code references for defense questions. |
| `docs/TESTING.md` | Automated results and manual test table. |
| `docs/COMPLIANCE-CHECKLIST.md` | Requirement-to-file/method mapping. |
| `docs/OOP-MATRIX.md` | Detailed OOP principle matrix. |

### Appendix E — Requirement compliance summary

Every required item is implemented and mapped:

- Runnable source, database schema, seed data, `.env.example`, README.
- Eight model classes, factory, services, API client.
- Encapsulation, inheritance, polymorphism, abstraction, composition, static members.
- `try`/`catch`/`throw`, HTTP 400/404/409/500.
- Real CRUD, toasts, validation messages, empty states, persistence.
- Mermaid class and ER diagrams, screenshots and captions, source listings.
- Demo script, viva cheat sheet, manual test table, final checklist.

The detailed evidence is in `docs/COMPLIANCE-CHECKLIST.md`.
