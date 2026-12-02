# Inventory Management System

**IT 233 — Object-Oriented Programming Final Project**
**Developer:** [Name, Section]
**School:** Eastern Visayas State University

A complete, runnable inventory system for a small store or warehouse. It manages
suppliers, three types of products (perishable, electronic, general), stock
movements, low-stock alerts, expiry monitoring, and inventory valuation.

The project deliberately uses **object-oriented JavaScript** for all business
logic: private fields, inheritance, polymorphism, abstraction, composition,
static members, custom validation, and exception handling.

---

## 1. Quick start

Requirements: **Node.js 20 or newer** and npm.

```bash
# 1. Install dependencies
npm install

# 2. Create the SQLite database and load sample data
npm run db:setup

# 3. Start the application
npm start
```

Open <http://localhost:3000>.

> **Windows PowerShell note:** if `npm` is blocked by the `npm.ps1` execution
> policy, use `npm.cmd` for every command (`npm.cmd install`,
> `npm.cmd run db:setup`, `npm.cmd start`).

The seed database contains **4 suppliers**, **12 products** (4 of each type),
and **15 stock transactions**. `npm run db:setup` can be re-run at any time to
restore the original sample data.

If port 3000 is already in use, copy `.env.example` to `.env` and change `PORT`.
The database file is `database/inventory.db`; it is created automatically.

---

## 2. Screenshots

| Dashboard | Products |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Products](docs/screenshots/products.png) |

| Suppliers | Stock Movements | Reports |
| --- | --- | --- |
| ![Suppliers](docs/screenshots/suppliers.png) | ![Stock movements](docs/screenshots/movements.png) | ![Reports](docs/screenshots/reports.png) |

---

## 3. Features

### Products
- Create, read, update, and delete products with a real SQLite database.
- Three product subclasses with different rules:
  - **Perishable** — expiry date, 50% markdown within 7 days, zero value when expired.
  - **Electronic** — warranty months, standard valuation.
  - **General** — standard merchandise, standard valuation.
- Search by product name, SKU, category, or supplier name.
- Filter by type, supplier, stock status, and expiry state.
- Low-stock alert when quantity is at or below the reorder level.
- Adding a product with an initial quantity creates an `IN` stock transaction.
- Quantity cannot be edited directly after creation; all later changes go through
  Stock Movements, so the movement history always explains the stock on hand.

### Suppliers
- Create, read, update, and delete suppliers.
- A supplier that still has products cannot be deleted (`409 Conflict` with a
  friendly explanation).
- Deleting a supplier with no products succeeds.

### Stock movements
- Record **Stock In** and **Stock Out** atomically.
- Stock Out is rejected when there is not enough stock; the quantity is not changed.
- Every movement appears in the history with date, product, type, quantity, and remarks.
- History can be filtered by product, type, and date range.

### Dashboard and reports
- Total products, units on hand, total stock value, low-stock count, and expiry count.
- Low-stock alert list and recent movements.
- Valuation by product type and per product.
- Low-stock report and expiring/expired report.
- Print-friendly report page (`Print report`).

### User experience
- Responsive custom CSS, light and dark themes (saved in `localStorage`).
- Toasts for success and error messages; inline form validation messages.
- Empty states for every table.
- Unsaved new-product drafts and saved product filters survive a page reload.
- Keyboard-friendly native `<dialog>` forms; `Esc` closes them.
- All user-generated text is escaped before rendering.

---

## 4. Technology stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | HTML5, custom CSS, vanilla JavaScript ES modules | UI, no framework and fully offline |
| Frontend architecture | `ApiClient` → services → models → UI modules | Separation of concerns |
| Backend | Node.js + Express 4 | REST API and static file server |
| Database | SQLite via `better-sqlite3` | Persistent relational storage |
| Validation | Shared rules in models + server validation | Friendly messages, API is source of truth |
| Configuration | `dotenv` + `.env.example` | Port and database path, no secrets in frontend |
| Tooling | Node built-in test scripts | Repeatable model and API checks |

No frontend code contains SQL. The only frontend file that calls `fetch()` is
`js/database/ApiClient.js`.

---

## 5. Project structure

```text
inventorySystem/
├── index.html                  # Single-page UI (5 tabs + dialogs + toasts)
├── css/
│   └── style.css               # Light/dark theme, responsive layout, print styles
├── js/
│   ├── main.js                 # App bootstrap, tabs, theme, refresh cycle
│   ├── database/
│   │   └── ApiClient.js        # Only frontend file that calls fetch()
│   ├── models/                 # Business objects and rules
│   │   ├── Product.js          # Base class (encapsulation, shared behaviour)
│   │   ├── PerishableProduct.js
│   │   ├── ElectronicProduct.js
│   │   ├── GeneralProduct.js
│   │   ├── Supplier.js
│   │   ├── StockTransaction.js
│   │   ├── Inventory.js        # Composition + search/filter/valuation
│   │   └── ProductFactory.js   # Abstraction: chooses the right subclass
│   ├── services/               # ProductService, SupplierService, TransactionService
│   ├── ui/                     # Rendering and event wiring for each tab
│   └── utils/                  # Validator, formatters, Notifier, StorageHelper
├── server/
│   ├── server.js               # Express app, health endpoint, error middleware
│   ├── db.js                   # One shared SQLite connection
│   ├── validation.js           # Server-side validation + httpError()
│   ├── queries.js              # Shared SELECT fragments
│   └── routes/                 # products.js, suppliers.js, transactions.js
├── database/
│   ├── schema.sql              # Tables, constraints, indexes
│   ├── seed.sql                # 4 suppliers, 12 products, 15 transactions
│   ├── setup.js                # Rebuilds the database in one transaction
│   └── SETUP.md                # Database-specific setup notes
├── scripts/
│   ├── model-test.js           # Automated model/OOP checks
│   ├── smoke-test.js           # Automated API checks against a running server
│   ├── oop-demo.js             # Console demonstration of polymorphism
│   └── generate-source-listings.js
├── docs/                       # README-ready documentation and generated listings
├── .env.example
└── package.json
```

---

## 6. npm scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the Express server on port 3000. |
| `npm run dev` | Starts the server with `node --watch`. |
| `npm run db:setup` | Drops, recreates, and reseeds the SQLite database. |
| `npm run demo:oop` | Prints a console demo of polymorphism, encapsulation, and valuation. |
| `npm test` / `npm run test:models` | Runs the model-layer checks (no server needed). |
| `npm run test:api` | Runs API checks against `npm start` (creates and removes its own test data). |
| `npm run docs:source` | Regenerates `docs/SOURCE-LISTINGS.md`. |

Example test run:

```bash
npm run test:models
npm start          # in a second terminal
npm run test:api
```

The API test suite creates its own supplier and product, then deletes them.
The seed database is left unchanged when the suite passes.

---

## 7. API summary

Base URL: `http://localhost:3000/api`

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/health` | Server status and row counts. |
| `GET` | `/products` | List products with supplier fields. |
| `GET` | `/products/:id` | Get one product (404 when missing). |
| `POST` | `/products` | Create product + optional initial stock `IN`. |
| `PUT` | `/products/:id` | Update product fields (not quantity). |
| `DELETE` | `/products/:id` | Delete product and its movement history. |
| `GET` | `/suppliers` | List suppliers with product counts. |
| `GET` | `/suppliers/:id` | Get one supplier. |
| `POST` | `/suppliers` | Create supplier. |
| `PUT` | `/suppliers/:id` | Update supplier. |
| `DELETE` | `/suppliers/:id` | Delete only when it has no products (409 otherwise). |
| `GET` | `/transactions` | Movement history with filters. |
| `POST` | `/transactions` | Record Stock In / Stock Out atomically. |

Status codes: **201** created, **204** deleted, **400** validation/business
rule error, **404** missing record or route, **409** duplicate or still-referenced
record, **500** unexpected server error.

---

## 8. OOP summary

| Principle | Where it is demonstrated |
| --- | --- |
| Encapsulation | `#private` fields and validated setters in every model; `Object.freeze()` in `StockTransaction`. |
| Inheritance | `PerishableProduct`, `ElectronicProduct`, `GeneralProduct` extend `Product` and call `super()`. |
| Polymorphism | `calculateStockValue()`, `getStockStatus()`, `getExpiryStatus()`, `getDisplayDetails()`, and `getHandlingNotes()` behave differently per subclass. |
| Abstraction | `ProductFactory` hides subclass construction; services expose simple methods; the UI never touches SQL. |
| Composition | `Inventory` has many `Product` objects; each `Product` has a `Supplier`; `TransactionService` composes `ProductService`. |
| Static members | `Product.TYPES`, `Product.LOW_STOCK_DEFAULT`, `Product.generateSku()`, `StockTransaction.TYPES`, `StorageHelper.PREFIX`, `Notifier` static methods. |
| Exception handling | Models throw friendly `Error`s; services wrap them; API error middleware maps errors to 400/404/409/500; UI shows toasts and inline messages. |

Full details: [docs/OOP-MATRIX.md](docs/OOP-MATRIX.md).

---

## 9. Documentation set

| Deliverable | File |
| --- | --- |
| Step-by-step run guide | [docs/RUNNING-THE-SYSTEM.md](docs/RUNNING-THE-SYSTEM.md) · [PDF](docs/Inventory-Management-System-How-to-Run.pdf) |
| Main project report (PDF-ready) | [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md) |
| OOP compliance matrix | [docs/OOP-MATRIX.md](docs/OOP-MATRIX.md) |
| 5–7 minute demonstration script | [docs/DEMO-SCRIPT.md](docs/DEMO-SCRIPT.md) |
| Viva / defense cheat sheet | [docs/VIVA-CHEATSHEET.md](docs/VIVA-CHEATSHEET.md) |
| Manual and automated testing | [docs/TESTING.md](docs/TESTING.md) |
| Requirement checklist | [docs/COMPLIANCE-CHECKLIST.md](docs/COMPLIANCE-CHECKLIST.md) |
| Full source listings | [docs/SOURCE-LISTINGS.md](docs/SOURCE-LISTINGS.md) |
| Screenshot checklist and captions | [docs/SCREENSHOTS.md](docs/SCREENSHOTS.md) |

To rebuild the standalone step-by-step run guide PDF:

```bash
npm run docs:guide
```

To regenerate the source listings after editing code:

```bash
npm run docs:source
```

To export the main document as PDF, open `docs/DOCUMENTATION.md` in a Markdown
viewer with Mermaid support (for example VS Code with a Markdown preview
extension) and print to PDF, or paste it into Google Docs / Word and export.
Screenshots are in `docs/screenshots/`.

---

## 10. Business rules

1. A product must have a valid supplier.
2. SKU must be 3–30 characters (letters, numbers, hyphens) and unique,
   case-insensitively.
3. Product name is required (2–80 characters); price and quantities cannot be negative.
4. Perishable products require a real `YYYY-MM-DD` expiry date.
5. Electronic warranties are 0–120 whole months.
6. Stock In / Stock Out quantities must be whole numbers from 1 to 1,000,000.
7. Stock Out cannot exceed the quantity on hand. The check and the update run
   inside one SQLite transaction.
8. Adding a product with an initial quantity creates a matching `IN` transaction
   with the remark `Initial stock`.
9. Deleting a product also deletes its stock history (`ON DELETE CASCADE`).
10. Deleting a supplier is blocked while products reference it (`ON DELETE RESTRICT`
    plus a friendly 409 response).
11. Perishable valuation: 50% of standard value when expiring within 7 days;
    zero when expired.
12. Low stock means quantity is less than or equal to the reorder level;
    zero quantity is reported as out of stock.

---

## 11. Security and data notes

- No database credentials or secrets exist in frontend code.
- SQL uses prepared statements with bound parameters.
- User text is escaped with `escapeHtml()` before being inserted into HTML.
- Server validation runs again for every write; the client cannot bypass it.
- `localStorage` stores only theme, product filters, and an unsaved product draft.
  It never stores SQL or server credentials.
- `.env` and database files are excluded by `.gitignore`.
- This is a classroom project; there is no login system. For production use,
  add authentication, authorization, audit logs, HTTPS, and backups.

---

## 12. Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm` is not recognized in PowerShell | Use `npm.cmd`, or run PowerShell as a user with Node installed. |
| `Database tables were not found` | Run `npm run db:setup`. |
| `Port 3000 is already in use` | Stop the other process or set `PORT=3001` in `.env`. |
| Dashboard shows **Offline** | Start the server with `npm start` and reload the page. |
| `better-sqlite3` install fails | Use a supported Node version (20+) and reinstall with `npm install`. |
| Changes do not appear | The database is persistent; reload the page. Use `npm run db:setup` to reset sample data. |
| Source listings are outdated | Run `npm run docs:source`. |

---

## 13. Developer credit

Developed by **Joshua B. Palamos** for **IT 233 — Object-Oriented Programming**,
Eastern Visayas State University.

The footer of `index.html` shows the developer name. Update `[Name, Section]`
in `package.json` and the documentation before submitting.
