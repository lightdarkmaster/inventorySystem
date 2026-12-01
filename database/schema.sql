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
