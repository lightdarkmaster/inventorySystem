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
