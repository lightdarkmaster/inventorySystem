# Viva / Defense Cheat Sheet

**IT 233 Object-Oriented Programming Final Project**
**Project:** Inventory Management System
**Developer:** Joshua B. Palamos

Answers are intentionally short. Each answer includes a file or method you can
open if the panel asks for evidence.

---

## 1. The 30-second project pitch

> “It is an inventory system for a small store. The frontend is HTML, custom CSS,
> and vanilla JavaScript ES modules. The backend is Node.js + Express, and the
> database is SQLite through `better-sqlite3`. Products are modeled with a
> `Product` base class and three subclasses: perishable, electronic, and general.
> The system supports real CRUD, atomic Stock In/Out, low-stock and expiry alerts,
> search/filter, valuation reports, validation on both layers, and persistent
> data.”

---

## 2. OOP questions

### Q1. What are the eight model classes?

`Product`, `PerishableProduct`, `ElectronicProduct`, `GeneralProduct`,
`Supplier`, `StockTransaction`, `Inventory`, and `ProductFactory`.
They are in `js/models/`.

### Q2. Where is encapsulation?

Private fields (`#id`, `#name`, `#quantity`, etc.) and validated setters in every
model. Example: `js/models/Product.js` — `#quantity` can only change through
`addStock()` / `removeStock()`, and `set quantity()` rejects negative or
non-integer values. `Inventory.#products` is private and the getter returns a copy.
`StockTransaction` uses `Object.freeze(this)`.

### Q3. Where is inheritance?

`PerishableProduct`, `ElectronicProduct`, and `GeneralProduct` all `extends
Product` and call `super()` to initialize the base fields. See
`js/models/PerishableProduct.js` line 15.

### Q4. Where is polymorphism?

The same method call gives different results:

- `calculateStockValue()` — perishable markdown/zero, standard for the other types.
- `getStockStatus()` — perishable appends expiry status.
- `getExpiryStatus()` — `null` for non-perishables.
- `getDisplayDetails()` — expiry, warranty, or item class.
- `getHandlingNotes()` — different storage instructions.

`Inventory.getTotalValue()` calls `calculateStockValue()` in a loop without
checking the class.

### Q5. Where is abstraction?

`ProductFactory` hides which subclass to construct. Services hide HTTP and use
cases. `ApiClient` hides `fetch`, JSON, and error handling. `Inventory.filterBy()`
hides the combination of filters.

### Q6. Where is composition?

`Inventory` has many `Product` objects (`#products`). `Product` has a `Supplier`
(`#supplier`). `ProductService` has an `Inventory`. `TransactionService` has a
`ProductService` and an `ApiClient`. See the class diagram in
`docs/OOP-MATRIX.md`.

### Q7. Where are static members?

`Product.LOW_STOCK_DEFAULT`, `Product.TYPES`, `Product.TYPE_LABELS`,
`Product.generateSku()`, `PerishableProduct.EXPIRING_SOON_DAYS`,
`PerishableProduct.MARKDOWN_RATE`, `StockTransaction.TYPES`,
`StorageHelper.PREFIX`, and the `Notifier` static methods.

### Q8. Why use a factory instead of `new` in the UI?

The UI should not contain a `switch` that knows every subclass. The factory is the
single place that maps `productType` to a class. Adding a new product type later
means changing the factory and adding one subclass, not every screen.

### Q9. What is the difference between inheritance and composition here?

Inheritance is “is-a”: a `PerishableProduct` **is a** `Product`. Composition is
“has-a”: an `Inventory` **has** products, and a `Product` **has a** supplier.
Composition is used for collaborators; inheritance is used only for product types.

### Q10. Why is `Product` described as “abstract-style” rather than `abstract`?

JavaScript has no `abstract` keyword. `Product` is meant to be a base class, but
nothing prevents someone from doing `new Product(...)`. The design still works
because the factory always creates a concrete subclass, and the base class
provides default hook methods that subclasses override.

### Q11. How does the system prevent negative stock?

Three layers:

1. `Product.removeStock()` throws if the amount is greater than the quantity.
2. `TransactionService` checks the in-memory product before calling the API.
3. `server/routes/transactions.js` checks again inside `db.transaction()` before
   the `UPDATE`, and the database has `CHECK (quantity >= 0)`.

### Q12. Why is `StockTransaction` immutable?

A movement is a historical fact. Editing or deleting it would make the stock
history inconsistent. The class has no setters and calls `Object.freeze(this)`.
Deleting a product removes its history intentionally through `ON DELETE CASCADE`.

---

## 3. Database questions

### Q13. What tables exist?

`suppliers`, `products`, and `stock_transactions`. See `database/schema.sql`.

### Q14. What is the relationship between the tables?

One supplier has many products; one product has many stock transactions. The
foreign keys are `products.supplier_id` and `stock_transactions.product_id`.
The ER diagram is in `docs/DOCUMENTATION.md`.

### Q15. Why `ON DELETE RESTRICT` for suppliers and `ON DELETE CASCADE` for products?

A supplier with products is still needed, so deletion is blocked with a friendly
409. A product's movement history has no meaning without the product, so it is
removed with the product. This is a deliberate business decision.

### Q16. How do you stop duplicate SKUs or supplier names?

The database has `UNIQUE ... COLLATE NOCASE`, and the API checks first with
`assertUniqueSku()` / `assertUniqueName()`, returning HTTP 409 with a readable
message. The database is the final safety net.

### Q17. How is stock updated safely?

`POST /api/transactions` uses `db.transaction(() => { ... })`. It reads the
product, checks stock, updates the quantity, inserts the history row, and commits.
If any statement throws, SQLite rolls the whole thing back.

### Q18. Why is quantity not editable in the product edit form?

Every quantity change must have a matching movement record. Allowing direct edits
would make the history unreliable. The edit dialog disables quantity and tells the
user to use Stock Movements. The server's `PUT /api/products/:id` also ignores
quantity.

### Q19. What happens when a product is created with initial quantity?

The server inserts the product and, if quantity > 0, inserts an `IN` transaction
with remarks `Initial stock`, both in one transaction. See
`server/routes/products.js` (`POST /`).

### Q20. Are SQL queries safe from injection?

Yes. All values use prepared statements with bound parameters. No user input is
concatenated into SQL. The only dynamic SQL fragments are fixed conditions built
by the route itself.

### Q21. Why SQLite instead of MySQL?

SQLite needs no server, so the project runs on any student laptop with one
command. It still supports constraints, joins, indexes, and transactions. For a
large multi-user deployment, MySQL or PostgreSQL would be a better choice.

---

## 4. Frontend / API questions

### Q22. How does the frontend talk to the backend?

`UI → service → ApiClient → fetch('/api/...') → Express route → SQLite`.
Only `js/database/ApiClient.js` calls `fetch()`.

### Q23. Why is there no SQL in the frontend?

The browser should never know the database structure. It works with JSON and
model objects. This keeps the frontend safe, maintainable, and independent of the
database engine.

### Q24. Where is validation done?

Both layers:

- Client: `Validator` + model setters for instant messages.
- Server: `server/validation.js` for every write request.
- Database: `CHECK`, `UNIQUE`, and foreign keys as the final guard.

The server is the source of truth because requests can bypass the UI.

### Q25. What status codes are used?

- **400** invalid input, invalid id, insufficient stock, malformed JSON.
- **404** missing product/supplier or unknown API route.
- **409** duplicate SKU/name, supplier still has products, SQLite conflicts.
- **500** unexpected server error, handled by the error middleware.

### Q26. How are server errors handled?

Every route calls `next(error)`. The middleware in `server/server.js` maps
invalid JSON to 400, SQLite constraint errors to 409, and unknown errors to 500.
It logs details for 500s and returns a generic friendly message.

### Q27. How does the UI show errors?

Inline form errors (`setFormError`) and toasts (`Notifier.error`). The submit
button is restored in a `finally` block. Empty tables use `showEmptyRow()`.

### Q28. What is stored in `localStorage`?

Only `ims:theme`, `ims:productFilters`, and `ims:productDraft`. It never stores
products, suppliers, SQL, or credentials. The database is always the source of
product data.

### Q29. What happens if the server is offline?

`ApiClient` throws “Cannot reach the server...”; the startup catch marks the
database **Offline**, shows an error toast, and puts a helpful message in the
product and supplier tables.

### Q30. Why are some filters client-side and some server-side?

Product search/filtering runs on the already-loaded `Inventory` collection, which
is fast and exercises the OOP methods. Movement history filters run in SQL
because the history can grow large and should not all be downloaded.

### Q31. How is the UI kept safe from stored XSS?

All user-generated values are passed through `escapeHtml()` before being inserted
into HTML templates. `textContent` is used for plain text updates.

### Q32. Why vanilla JavaScript instead of React?

The course is about OOP, not a framework. Vanilla modules keep the class design,
inheritance, and polymorphism visible. There is no build step or hidden state.

---

## 5. Business rule questions

### Q33. When is a product low stock?

When `quantity <= reorderLevel`. If `quantity === 0`, the status is **Out of
Stock** instead. See `Product.isLowStock()` and `getStockStatus()`.

### Q34. How is perishable value calculated?

- Expired: `0`.
- Expiring within 7 days: `unitPrice × quantity × 0.5`.
- Otherwise: `unitPrice × quantity`.

See `PerishableProduct.calculateStockValue()`.

### Q35. Why does Fresh Milk show ₱380 instead of ₱760?

The seed has 8 units at ₱95, expiring in 5 days. The perishable class applies the
50% markdown: `8 × 95 × 0.5 = 380`.

### Q36. Why does Corned Beef show ₱0?

It is expired. Expired perishable stock is treated as zero value. Its quantity is
also 0 in the seed.

### Q37. How do you know the seed is consistent?

The 15 seed transactions net to the current quantity of every product: 12 `IN`
records establish stock, and 3 `OUT` records consume it. `npm run db:setup`
prints the counts and type breakdown.

### Q38. What happens if a Stock Out request is too large?

The client shows a friendly message immediately. The server repeats the check
inside the transaction and returns HTTP 400. The quantity is unchanged because
the update never runs. This was tested in both the API suite and the browser suite.

### Q39. Can two stock movements conflict?

SQLite executes the synchronous transaction serially in this single-process
server. For a multi-user production system, the same pattern should be reviewed
with row locking or a database that supports higher concurrency.

---

## 6. Testing and documentation questions

### Q40. What tests did you run?

- `npm run test:models` — **45 passed**.
- `npm run test:api` — **37 passed** against the running server.
- End-to-end browser script — **30 passed**, including theme, filters, CRUD,
  movements, errors, dashboard/report refresh, cascade delete, and console errors.
- Manual test table in `docs/TESTING.md`.

### Q41. How do you reset the demo data?

`npm run db:setup`. It drops and recreates the tables and reloads the seed in one
transaction.

### Q42. Where are the diagrams and source listings?

- Class diagram: `docs/DOCUMENTATION.md` and `docs/OOP-MATRIX.md`.
- ER diagram: `docs/DOCUMENTATION.md`.
- Full source: `docs/SOURCE-LISTINGS.md` (generated with `npm run docs:source`).
- Screenshots: `docs/screenshots/` and `docs/SCREENSHOTS.md`.

---

## 7. “Why did you choose…” questions

### Q43. Why custom CSS?

It is fully offline, has no CDN dependency, and gives complete control over the
theme, responsive layout, and print styles. The project does not need a component
framework.

### Q44. Why Express?

It is small, widely documented, and enough for a REST API plus static files. The
project needs routing and JSON parsing, not a large framework.

### Q45. Why `better-sqlite3`?

It is synchronous, fast, and simple for a local classroom project. Prepared
statements and transactions are straightforward, and there is no callback or
promise overhead for every query.

### Q46. Why separate services from models?

Models answer business questions (“what is the value?”, “is this low stock?”).
Services coordinate use cases (“load all products”, “save a product”, “record a
movement”). The UI only talks to services. This makes each layer easier to test
and explain.

---

## 8. Questions you may not know — how to answer honestly

Use this structure:

> “I did not implement that in this version. The closest part is [file/method].
> In a future version I would [specific improvement], because [reason].”

Examples:

- **Authentication?** Not implemented; it is listed as future work. I would add
  login, sessions, and role-based permissions before exposing it on a network.
- **Concurrency?** The current server is single-process. I would review SQLite
  locking or move to PostgreSQL for multiple simultaneous writers.
- **Automated UI tests in the repo?** The browser checks were run with a Chrome
  DevTools Protocol script; the project includes model and API suites. I would add
  Playwright as a permanent CI test.
- **Accessibility audit?** I used semantic HTML, labels, `aria-live`, focusable
  native dialogs, and keyboard-friendly controls, but I have not run a full
  screen-reader audit.

---

## 9. Quick file map for the panel

| Topic | File |
| --- | --- |
| Base product / encapsulation | `js/models/Product.js` |
| Perishable rules | `js/models/PerishableProduct.js` |
| Electronic rules | `js/models/ElectronicProduct.js` |
| General rules | `js/models/GeneralProduct.js` |
| Supplier model | `js/models/Supplier.js` |
| Transaction model | `js/models/StockTransaction.js` |
| Composition / filters / valuation | `js/models/Inventory.js` |
| Factory | `js/models/ProductFactory.js` |
| Services | `js/services/*.js` |
| HTTP client | `js/database/ApiClient.js` |
| UI rendering | `js/ui/*.js` |
| Validation | `js/utils/Validator.js`, `server/validation.js` |
| Schema | `database/schema.sql` |
| Seed data | `database/seed.sql` |
| Atomic stock movement | `server/routes/transactions.js` |
| Error middleware | `server/server.js` |
| Tests | `scripts/model-test.js`, `scripts/smoke-test.js` |
| OOP matrix | `docs/OOP-MATRIX.md` |
| Full report | `docs/DOCUMENTATION.md` |
| Source listings | `docs/SOURCE-LISTINGS.md` |

---

## 10. Final reminders

- Speak in terms of **what the user can do**, then **which class/method makes it work**.
- If asked for proof, open the file and point to the exact method.
- Do not claim features that are not implemented; use the future-work list.
- Run `npm run db:setup` before the defense so the numbers match the report.
- Keep the demo under seven minutes; leave time for questions.
