# OOP Matrix — Inventory Management System

**IT 233 Object-Oriented Programming Final Project**
**Developer:** Joshua B. Palamos

This matrix shows exactly where every required object-oriented concept is used.
File paths are relative to the project root.

---

## 1. Class inventory

| # | Class | File | Main responsibility | Key OOP role |
| --- | --- | --- | --- | --- |
| 1 | `Product` | `js/models/Product.js` | Shared product state and stock rules | Abstract-style base class, encapsulation |
| 2 | `PerishableProduct` | `js/models/PerishableProduct.js` | Expiry rules and markdown valuation | Inheritance, polymorphism |
| 3 | `ElectronicProduct` | `js/models/ElectronicProduct.js` | Warranty data and electronic handling notes | Inheritance, polymorphism |
| 4 | `GeneralProduct` | `js/models/GeneralProduct.js` | Standard merchandise behaviour | Inheritance, polymorphism |
| 5 | `Supplier` | `js/models/Supplier.js` | Supplier data and validation | Encapsulation, static factory `fromRow()` |
| 6 | `StockTransaction` | `js/models/StockTransaction.js` | Immutable stock movement record | Encapsulation, immutability |
| 7 | `Inventory` | `js/models/Inventory.js` | Collection of products plus search/filter/valuation | Composition, polymorphism |
| 8 | `ProductFactory` | `js/models/ProductFactory.js` | Creates the correct `Product` subclass | Abstraction, factory pattern |
| 9 | `ProductService` | `js/services/ProductService.js` | Product use cases and API coordination | Abstraction, composition |
| 10 | `SupplierService` | `js/services/SupplierService.js` | Supplier use cases and API coordination | Abstraction, composition |
| 11 | `TransactionService` | `js/services/TransactionService.js` | Stock In/Out use cases | Composition, exception handling |
| 12 | `ApiClient` | `js/database/ApiClient.js` | HTTP communication | Encapsulation, abstraction |
| 13 | `Validator` | `js/utils/Validator.js` | Reusable validation rules | Static utility class |
| 14 | `Notifier` | `js/utils/Notifier.js` | Toast notifications | Static members, encapsulation |
| 15 | `StorageHelper` | `js/utils/StorageHelper.js` | Safe `localStorage` wrapper | Static utility class, encapsulation |

The eight required model classes are items **1–8**. The remaining classes show
clean layering (service, transport, utility) and are explained later in this file.

---

## 2. Class relationships

| Relationship | Type | Evidence |
| --- | --- | --- |
| `PerishableProduct` → `Product` | Inheritance | `extends Product`, `super({ ...data, productType: 'perishable' })` |
| `ElectronicProduct` → `Product` | Inheritance | `extends Product`, `super(...)` |
| `GeneralProduct` → `Product` | Inheritance | `extends Product`, `super(...)` |
| `Product` → `Supplier` | Composition / association | A product stores one `Supplier` in `#supplier`; constructor rejects non-`Supplier` values |
| `Inventory` → `Product` | Composition (has-many) | `#products = []`; `addProduct()` only accepts `Product` instances |
| `ProductFactory` → `Product` subclasses | Dependency / creation | `fromRow()` and `fromForm()` switch on type and return the correct subclass |
| `ProductService` → `Inventory` | Composition | `#inventory = new Inventory()` |
| `TransactionService` → `ProductService` | Composition | Constructor requires a `ProductService` instance |
| `ApiClient` ← all services | Dependency | Services receive `apiClient` as a constructor argument |
| UI modules → services | Dependency | `initProducts()` receives `productService` and `supplierService` |

Mermaid class diagram (also used in the main report):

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
    <<abstract>>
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

---

## 3. Required OOP concepts

### 3.1 Encapsulation

**Definition:** hide internal state and allow changes only through controlled
methods that enforce the rules.

| Evidence | File and member | What it protects |
| --- | --- | --- |
| Private fields | `Product.#id`, `#sku`, `#name`, `#unitPrice`, `#quantity`, `#reorderLevel`, `#supplier` | Callers cannot assign invalid values directly. |
| Private fields | `Supplier.#id`, `#name`, `#email`, `#productCount` | Supplier data stays valid. |
| Private fields | `StockTransaction.#type`, `#quantity`, `#productId` and `Object.freeze(this)` | Recorded movements cannot be edited or deleted in memory. |
| Private field | `Inventory.#products` | Internal array is only exposed through the `products` getter, which returns a copy. |
| Private fields | `ProductService.#api`, `#inventory`; `TransactionService.#api`, `#productService` | Services cannot be tampered with from the UI. |
| Private fields | `ApiClient.#baseUrl`; `Notifier.#container`; `StorageHelper.#key()` | Implementation details stay internal. |
| Validated setters | `set unitPrice()`, `set quantity()`, `set reorderLevel()` in `Product` | Rejects negative numbers and non-integers. |
| Validated setters | `set sku()`, `set name()`, `set supplier()` | Rejects blank names, invalid SKUs, and non-`Supplier` objects. |
| Guard clauses | `Inventory.addProduct()` | Throws unless the argument is a `Product`; prevents duplicate ids. |
| Guard clauses | `TransactionService` constructor | Throws unless it receives a real `ProductService`. |
| Read-only getters | `get isStockIn()`, `get expiryDate()`, `get warrantyMonths()` | Expose data without writable public fields. |

The only way to change stock quantity is through `addStock()` and
`removeStock()` (or the model constructor). `removeStock()` throws when the
requested amount is greater than the quantity on hand.

### 3.2 Inheritance

**Definition:** a child class reuses and extends a parent class.

| Parent | Child | How `super` is used | Inherited members |
| --- | --- | --- | --- |
| `Product` | `PerishableProduct` | `super({ ...data, productType: 'perishable' })` forces the correct type and initializes all base fields. | `sku`, `name`, `unitPrice`, `quantity`, `reorderLevel`, `supplier`, `addStock()`, `removeStock()`, `isLowStock()` |
| `Product` | `ElectronicProduct` | `super({ ...data, productType: 'electronic' })` | Same base members plus warranty-specific members |
| `Product` | `GeneralProduct` | `super({ ...data, productType: 'general' })` | Same base members |

The subclasses do not duplicate validation code. They add only their own
fields and override only the methods whose behaviour changes.

### 3.3 Polymorphism

**Definition:** the same method call produces type-appropriate behaviour.

| Method | Base behaviour | `PerishableProduct` | `ElectronicProduct` | `GeneralProduct` |
| --- | --- | --- | --- | --- |
| `calculateStockValue()` | `price × quantity` | 50% markdown when expiring within 7 days; 0 when expired | Standard value | Standard value |
| `getStockStatus()` | In Stock / Low Stock / Out of Stock | Appends `• Expiring Soon` or `• Expired` | Base behaviour | Base behaviour |
| `getExpiryStatus()` | `null` | Fresh / Expiring Soon / Expired | `null` | `null` |
| `isExpired()` | `false` | Compares expiry date with today | `false` | `false` |
| `isExpiringSoon()` | `false` | True within 7 days | `false` | `false` |
| `getHandlingNotes()` | Generic storage note | FEFO and expired-item rule | Moisture/static/warranty note | Dry shelf/rotation note |
| `getDisplayDetails()` | Reorder level + standard valuation note | Adds expiry date, days, markdown note | Adds warranty badge and note | Adds item class |
| `getExtraPayload()` | Expiry `null`, warranty `null` | Sends `expiryDate` | Sends `warrantyMonths` | Sends both as `null` |

**Where polymorphism is exercised in a loop:**

- `Inventory.getTotalValue()` calls `calculateStockValue()` on every product.
- `Inventory.getValueByType()` does the same and groups the totals.
- `Inventory.getExpiringProducts()` calls `isExpired()` and `isExpiringSoon()`.
- `js/ui/productsUI.js` calls `getDisplayDetails()` without checking the class.
- `js/ui/reportsUI.js` calls `calculateStockValue()` for the valuation report.
- `scripts/oop-demo.js` prints the same calls for four different subclasses.

Encapsulation demo from `npm run demo:oop`:

```text
Setter rejected the value -> Unit price must be 0 or greater.
```

### 3.4 Abstraction

**Definition:** expose a simple interface and hide the implementation details.

| Abstraction | File | What it hides |
| --- | --- | --- |
| `ProductFactory.fromRow()` / `fromForm()` | `js/models/ProductFactory.js` | The UI never uses a `switch` to decide which subclass to instantiate. |
| `ProductService` | `js/services/ProductService.js` | The UI calls `create()`, `update()`, `remove()` and does not know about HTTP. |
| `SupplierService` | `js/services/SupplierService.js` | Same for suppliers. |
| `TransactionService` | `js/services/TransactionService.js` | The UI calls `stockIn()` / `stockOut()` and does not build SQL or URLs. |
| `ApiClient` | `js/database/ApiClient.js` | Hides `fetch`, JSON parsing, headers, and HTTP error mapping. |
| `Inventory.filterBy()` | `js/models/Inventory.js` | Hides the combination of search, type, supplier, stock, and expiry filters. |
| UI modules | `js/ui/*.js` | Main bootstrap only calls `renderProducts()`, `renderDashboard()`, etc. |

The frontend contains **zero SQL statements**. The only frontend `fetch()` call
is inside `ApiClient.#request()`.

### 3.5 Composition

**Definition:** an object is built from other objects ("has-a").

| Owner | Part | Code evidence |
| --- | --- | --- |
| `Product` | `Supplier` | `#supplier`; constructor throws if `data.supplier` is not a `Supplier` |
| `Inventory` | many `Product` objects | `#products = []`; `addProduct()` enforces the type |
| `ProductService` | `Inventory` | `#inventory = new Inventory()` |
| `ProductService` | `ApiClient` | Constructor parameter `api = apiClient` |
| `SupplierService` | `ApiClient` | Constructor parameter `api = apiClient` |
| `TransactionService` | `ProductService` + `ApiClient` | Constructor requires a `ProductService` and stores the API client |
| `Inventory` | `StockTransaction` history (via service) | `TransactionService.list()` returns `StockTransaction` objects |
| UI modules | services + DOM helpers | `initProducts({ productService, supplierService, ... })` |

Composition is tested directly:

- `new Inventory([milk, rice, beef, mouse, pens])`
- `inventory.getTotalValue()` totals all five products.
- `inventory.findById(5) === mouse`
- `inventory.removeProduct(10)` removes only that product.

### 3.6 Static members

| Static member | File | Purpose |
| --- | --- | --- |
| `Product.LOW_STOCK_DEFAULT = 5` | `js/models/Product.js` | Default reorder level shared by forms, models, and tests. |
| `Product.TYPES` | `js/models/Product.js` | Allowed product types, used by validation and the factory. |
| `Product.TYPE_LABELS` | `js/models/Product.js` | Human-readable type names. |
| `Product.PREFIX_BY_TYPE` | `js/models/Product.js` | SKU prefixes (`PRD`, `ELP`, `GEN`). |
| `Product.generateSku(prefix)` | `js/models/Product.js` | Generates a unique-looking SKU for the form. |
| `PerishableProduct.EXPIRING_SOON_DAYS = 7` | `js/models/PerishableProduct.js` | Central definition of "expiring soon". |
| `PerishableProduct.MARKDOWN_RATE = 0.5` | `js/models/PerishableProduct.js` | Central definition of the markdown. |
| `StockTransaction.TYPES = ['IN', 'OUT']` | `js/models/StockTransaction.js` | Valid movement types. |
| `StorageHelper.PREFIX = 'ims:'` | `js/utils/StorageHelper.js` | Namespaces browser storage keys. |
| `Notifier.success()`, `.error()`, `.info()` | `js/utils/Notifier.js` | Static toast API; `#container` is shared by all calls. |
| `ProductFactory.fromRow()`, `.fromForm()` | `js/models/ProductFactory.js` | Static factory methods. |
| `Supplier.fromRow()`, `StockTransaction.fromRow()` | model files | Static row-to-object mappers. |

### 3.7 Exception handling (`try` / `catch` / `throw`)

| Layer | File | Behaviour |
| --- | --- | --- |
| Model validation | `js/utils/Validator.js` | Throws friendly `Error`s such as `"Product name is required."` |
| Model guard clauses | `js/models/Product.js`, `Supplier.js`, `Inventory.js`, `StockTransaction.js` | Throws on invalid supplier, duplicate id, unknown type, bad movement type, insufficient stock. |
| Services | `js/services/ProductService.js`, `SupplierService.js`, `TransactionService.js` | Wraps API/model errors with a readable prefix (`Could not save product: ...`). |
| API client | `js/database/ApiClient.js` | Catches network failure and throws a friendly "server not reachable" message; reads the JSON `error` field for HTTP errors. |
| UI | `js/ui/productsUI.js`, `suppliersUI.js`, `movementsUI.js` | `try/catch/finally` around submits; shows inline form error + toast; restores the button state in `finally`. |
| UI startup | `js/main.js` | Catches initial load failure, marks the database offline, shows an empty-state message. |
| Server validation | `server/validation.js` | `httpError(status, message)` creates errors with an HTTP status. |
| Server routes | `server/routes/*.js` | Every handler calls `next(error)` so the middleware handles it consistently. |
| Server middleware | `server/server.js` | Maps invalid JSON to 400, SQLite conflicts to 409, unknown failures to 500. |
| Database atomicity | `server/routes/transactions.js` | `db.transaction(() => { ... })` rolls back the quantity update if the history insert fails. |
| Database setup | `database/setup.js` | Reads SQL files with `try/catch`; runs schema + seed in one transaction. |

UI error example (insufficient stock):

```text
Insufficient stock: only 2 unit(s) of "UI Test Product" available.
```

The message appears in `#movement-error` **and** as an error toast. The quantity
in SQLite does not change because the check runs before the update inside the
transaction.

### 3.8 HTTP status mapping

| Status | When it is returned | Example file/method |
| --- | --- | --- |
| **400 Bad Request** | Invalid input, invalid id, bad date, insufficient stock, malformed JSON | `server/validation.js` → `httpError(400, ...)`; `server/routes/transactions.js` |
| **404 Not Found** | Missing product/supplier or unknown API route | `server/queries.js` → `getProductRow()` / `getSupplierRow()`; `server/server.js` |
| **409 Conflict** | Duplicate SKU, duplicate supplier name, supplier still has products, SQLite unique/foreign-key conflict | `server/routes/products.js` → `assertUniqueSku()`; `server/routes/suppliers.js` → `assertUniqueName()` and delete check |
| **500 Internal Server Error** | Unexpected exception (the real error is logged server-side, a generic message is returned) | `server/server.js` → error middleware |

The frontend `ApiClient` converts any non-2xx response into an `Error` using the
server's `error` message. The UI then shows that message instead of a raw status code.

---

## 4. Model-by-model notes

### `Product` (`js/models/Product.js`)
- Base class for all product types.
- Holds the private fields that every product shares.
- Constructor requires a real `Supplier`.
- Validates through setters; no public writable fields exist.
- Provides default "hook" methods (`getExpiryStatus`, `isExpired`, `getHandlingNotes`,
  `getDisplayDetails`, `getExtraPayload`) so subclasses can override them.
- `toPayload()` produces the exact JSON shape expected by the API.
- `generateSku()` is a static helper used by the product form.

### `PerishableProduct`
- Adds `#expiryDate` and validates it with `Validator.dateString()`.
- `getDaysUntilExpiry()` compares midnight today with the expiry date.
- `calculateStockValue()` applies `MARKDOWN_RATE` when expiring soon and returns
  `0` when expired.
- `getStockStatus()` adds the expiry note to the base stock label.
- `getDisplayDetails()` adds the expiry date, days remaining/overdue, and valuation rule.

### `ElectronicProduct`
- Adds `#warrantyMonths` (0–120, whole number).
- Empty warranty input becomes `0`, which matches the API default.
- `getWarrantyLabel()` and `getDisplayDetails()` show the warranty.
- `calculateStockValue()` explicitly delegates to `super`, documenting that the
  valuation rule is intentionally standard and can be changed independently later.

### `GeneralProduct`
- No extra fields.
- Documents the standard valuation rule and general handling notes.
- Demonstrates that a subclass can be small and still participate in polymorphism.

### `Supplier`
- Validates name, optional contact person, phone, email, and address.
- `toJSON()` returns the flat request body used by the API.
- `fromRow()` maps snake_case database columns to camelCase properties.
- `productCount` is read-only and comes from the API's `COUNT(p.id)`.

### `StockTransaction`
- Represents one movement.
- Constructor validates `productId`, `type` (`IN`/`OUT`), and a positive integer quantity.
- `Object.freeze(this)` prevents later edits.
- `isStockIn` is a computed getter.
- `fromRow()` maps a joined API row to the object.

### `Inventory`
- Owns an array of `Product` objects (composition).
- `products` getter returns a copy, so external code cannot `push`/`splice` the internal array.
- `addProduct()` rejects non-products and duplicate ids.
- `search()` matches name, SKU, category, and supplier name, case-insensitively.
- `filterBy()` combines keyword, type, supplier, stock status, and expiry status.
- `getLowStockProducts()` and `getExpiringProducts()` provide report lists.
- `getTotalValue()`, `getTotalUnits()`, `getCountsByType()`, and `getValueByType()`
  are polymorphic aggregations.

### `ProductFactory`
- The single place that decides which subclass to build.
- `fromRow()` is used after API reads.
- `fromForm()` is used after form input; it normalizes empty optional numbers.
- Both methods delegate validation to the model constructors.

---

## 5. Clean layering (not required, but good practice)

```text
Browser
  index.html
    └─ js/main.js
         ├─ js/ui/*.js                (DOM only)
         ├─ js/services/*.js          (use cases)
         │    ├─ js/models/*.js       (business rules)
         │    └─ js/database/ApiClient.js
         │         └─ fetch('/api/...')
         └─ js/utils/*.js             (validation, formatting, storage, toasts)

Node.js / Express
  server/server.js
    ├─ routes/products.js
    ├─ routes/suppliers.js
    ├─ routes/transactions.js
    ├─ validation.js
    ├─ queries.js
    └─ db.js ── SQLite (database/inventory.db)
```

Rules enforced by the structure:

1. **UI never calls `fetch()` or SQL.** It calls service methods.
2. **Services never touch the DOM.** They return model objects.
3. **Models never call the network.** They only validate and compute.
4. **The server re-validates everything.** Client validation is for UX only.
5. **SQL is only in `server/`.** The frontend only knows JSON shapes.

---

## 6. OOP self-check

| Requirement | Status | Evidence |
| --- | --- | --- |
| At least 8 model classes | ✅ | 8 classes listed in section 1, plus services and utilities |
| Factory pattern | ✅ | `ProductFactory.fromRow()` / `fromForm()` |
| `#private` encapsulation | ✅ | All model state, service state, `ApiClient`, `Notifier`, `StorageHelper` |
| `extends` and `super` | ✅ | Three product subclasses |
| Polymorphism | ✅ | Valuation, status, expiry, details, handling notes |
| Abstraction | ✅ | Factory, services, `ApiClient`, `Inventory.filterBy()` |
| Composition | ✅ | `Inventory`–`Product`, `Product`–`Supplier`, service–service |
| Static members | ✅ | Constants and static methods listed in section 3.6 |
| `try` / `catch` / `throw` | ✅ | Every layer; section 3.7 |
| Real CRUD | ✅ | Products, suppliers, movements; persistence in SQLite |
| HTTP 400/404/409/500 | ✅ | Section 3.8 |
| Toasts, validation messages, empty states | ✅ | `Notifier`, `.form-error`, `showEmptyRow()` |
| Persistence | ✅ | SQLite + `localStorage` for theme/filters/draft |
| No secrets in frontend | ✅ | Only public config and API calls |
