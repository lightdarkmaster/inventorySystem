# How to Run the Inventory Management System

**IT 233 — Object-Oriented Programming Final Project**
**Project:** Inventory Management System
**Developer:** Joshua B. Palamos
**School:** Eastern Visayas State University
**Guide version:** 1.0 · December 2026

This guide walks you through running the system from a fresh copy of the project
to a working browser session. Follow the steps in order. Every step lists the
exact command, what it does, and what you should see, so you can tell whether it
worked before moving on.

> **Time needed:** about 5 minutes on the first run, under 1 minute on later runs.

---

## 1. What you need before starting

| Requirement | Minimum | How to check |
| --- | --- | --- |
| A computer running Windows, macOS, or Linux | — | — |
| Node.js | Version 20 or newer | `node -v` |
| npm (installed with Node.js) | Any recent version | `npm -v` |
| A modern browser | Chrome, Edge, Firefox, or Safari | Open any website |
| Internet access | Only for the first `npm install` | — |
| The project folder | Complete copy | It contains `package.json` |

The system runs **entirely on your own computer**. It does not need a web host,
a database server, or an account. There is no login screen.

> **Windows PowerShell note:** if PowerShell reports that `npm.ps1 cannot be
> loaded` because of the execution policy, use `npm.cmd` instead of `npm` for
> every command in this guide (for example `npm.cmd install`).

---

## 2. Step 1 — Open a terminal in the project folder

Open **PowerShell** (Windows), **Terminal** (macOS), or **Bash** (Linux), then
move into the project folder.

On Windows:

```powershell
cd C:\Users\devtac\inventorySystem
```

On macOS or Linux (use your own path):

```bash
cd ~/inventorySystem
```

Confirm you are in the right place. The folder listing must include
`package.json`, `index.html`, `server`, and `database`.

On Windows:

```powershell
Get-ChildItem
```

On macOS or Linux:

```bash
ls
```

**Expected result:** you can see `package.json`, `index.html`, `css`, `js`,
`server`, and `database`. Keep this terminal open — you will use it for every
step.

> If the `cd` command fails, the folder is somewhere else. Find the folder that
> contains `package.json`, then run `cd` again with that full path.

---

## 3. Step 2 — Check that Node.js is installed

Run:

```bash
node -v
npm -v
```

**Expected result:** two version numbers, for example:

```text
v22.17.0
10.9.2
```

The `node -v` value must be **20 or higher**. If the command is not recognized,
install the current LTS version of Node.js from <https://nodejs.org>, close the
terminal, open it again, and repeat this step.

> If `npm -v` is blocked only in PowerShell, run `npm.cmd -v` instead.

---

## 4. Step 3 — Install the dependencies

Run:

```bash
npm install
```

On Windows PowerShell, if needed:

```powershell
npm.cmd install
```

This downloads the three runtime packages (`express`, `better-sqlite3`,
`dotenv`) plus the documentation tools used to build PDFs. It creates the
`node_modules` folder.

**Expected result:** the command finishes with a line similar to:

```text
added 150 packages, and audited 151 packages in 12s
found 0 vulnerabilities
```

Notes:

- This step needs internet access, but only the first time.
- You do **not** need to run it again unless `package.json` changes or you delete
  `node_modules`.
- On Windows, `better-sqlite3` may use a prebuilt binary; if it has to compile,
  the install can take a few minutes. Wait for it to finish.
- If install fails, confirm that `node -v` is 20 or newer, then run
  `npm install` again.

---

## 5. Step 4 — Create and load the database

Run:

```bash
npm run db:setup
```

This reads `database/schema.sql` and `database/seed.sql`, then builds the SQLite
file `database/inventory.db` inside a single transaction. If anything fails,
nothing is changed.

**Expected result:**

```text
Database setup complete.
  File       : ...\database\inventory.db
  Suppliers  : 4
  Products   : 12 (perishable 4, electronic 4, general 4)
  Transactions: 15 (IN 12, OUT 3)
Next step: npm start
```

The sample data includes low-stock items, one expired product, one expiring
product, and a full stock-movement history, so every screen has something to
show.

> **Important:** `npm run db:setup` **drops and recreates** the tables. Any data
> you entered in the browser is erased. Do not run it on data you want to keep.
> To reset the demo at any time, see Section 12.

---

## 6. Step 5 — Configure the port (optional)

The defaults work without any configuration. Change them only if port `3000` is
already used on your machine, or if you want the database somewhere else.

1. Copy the example file to `.env`.

   Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   macOS or Linux:

   ```bash
   cp .env.example .env
   ```

2. Open `.env` in any text editor and adjust the values:

   ```dotenv
   PORT=3000
   DB_PATH=./database/inventory.db
   ```

   | Setting | Meaning | Default |
   | --- | --- | --- |
   | `PORT` | Port the web server listens on | `3000` |
   | `DB_PATH` | SQLite database file, relative to the project root | `./database/inventory.db` |

3. Save the file.

If `.env` is missing, the application silently uses the defaults above, so this
step is safe to skip.

---

## 7. Step 6 — Start the server

Run:

```bash
npm start
```

**Expected result:**

```text
Inventory Management System running at http://localhost:3000
Database: ...\database\inventory.db
Press Ctrl+C to stop.
```

The terminal now stays busy while the server runs. **Leave this terminal open.**
If you close it, the website stops working.

Optional: for development, `npm run dev` starts the server with auto-restart
whenever a server file changes. Use `npm start` for a normal demonstration.

If you see `Port 3000 is already in use`, another program is using the port.
Stop that program, or set `PORT=3001` in `.env` (Step 5) and open
<http://localhost:3001> instead.

---

## 8. Step 7 — Open the system in your browser

Open a browser and go to:

```text
http://localhost:3000
```

If you changed the port, use that number instead, for example
`http://localhost:3001`.

**Expected result:** the Inventory Management System opens with a header, five
tabs — **Dashboard**, **Products**, **Suppliers**, **Stock Movements**, and
**Reports** — and a status badge in the footer or header that reads:

```text
Online · 12 products
```

That badge proves the browser reached the server and the database. If it says
**Offline**, the server is not running: return to Step 6, confirm the terminal
still shows the running server, then reload the page.

![Dashboard after a successful start](screenshots/dashboard.png)

*Figure 1. The dashboard after a successful first run: 12 products and live
database totals.*

---

## 9. Step 8 — Take a first tour of the system

Use the five tabs in this order to confirm everything works.

### 9.1 Dashboard

1. Click **Dashboard**.
2. Check the summary cards: total products, units on hand, total stock value,
   low-stock count, and expiring/expired count.
3. Look at **Low-stock alerts** and **Recent transactions**.

The seed data should show 12 products, 237 units on hand, a total value of
₱86,287.00, 5 low-stock items, and 2 expiring/expired items. These numbers are
calculated from the database, not hard-coded.

### 9.2 Products

1. Click **Products**.
2. Type `milk` in the search box. The table narrows to **Fresh Milk 1L**.
3. Click **Clear filters** to restore all 12 rows.
4. Set **Type** to `Electronic` to confirm filtering by product type.
5. Click **Add product** to see the form. Fill in the fields, then click
   **Save product**.

When adding a product:

| Field | Rule |
| --- | --- |
| SKU | 3–30 letters, numbers, or hyphens; must be unique |
| Product name | 2–80 characters |
| Type | Perishable, Electronic, or General |
| Unit price | Zero or a positive amount |
| Initial quantity | Whole number, zero or more |
| Reorder level | Whole number, zero or more |
| Supplier | Must already exist |

If the initial quantity is greater than zero, the system automatically records
an **IN** stock movement with the remark **Initial stock**. Adding a product is
the only time quantity is entered directly; later changes go through **Stock
Movements**.

### 9.3 Suppliers

1. Click **Suppliers**.
2. Review the four seeded suppliers and their product counts.
3. Click **Add supplier**, enter a name and contact details, then save.
4. Try **Delete** on a supplier that still has products.

Deleting a supplier with products is refused on purpose with a friendly message,
because the products still reference it. Delete an unused supplier to confirm
that deletion works normally.

### 9.4 Stock Movements

1. Click **Stock Movements**.
2. Select a product, choose **Stock In**, enter quantity `5`, add remarks, then
   click **Record movement**.
3. Repeat with **Stock Out** and quantity `2`.

Every movement appears in the history with the date, product, type, quantity,
and remarks. If you try to take out more than is on hand, the system refuses the
movement and does not change the quantity:

```text
Insufficient stock: only 2 unit(s) of "Demo Product" available.
```

### 9.5 Reports

1. Click **Reports**.
2. Review valuation by product type and per product, the low-stock report, and
   the expiring/expired report.
3. Click **Print report** to preview a clean, print-friendly page.

The **Rule applied** column explains the valuation: perishables get a 50%
markdown within seven days and zero value when expired, while electronics and
general products use price × quantity.

---

## 10. Step 9 — Use the system day to day

For normal use you only repeat three actions:

```bash
# 1. Open the project folder
cd C:\Users\devtac\inventorySystem

# 2. Start the server
npm start

# 3. Open the browser
#    http://localhost:3000
```

Then work in the tabs. Data is saved in `database/inventory.db`, so it is still
there after you close the browser or restart the computer.

When you are finished, stop the server (Step 10). You do **not** need to run
`npm install` or `npm run db:setup` again.

---

## 11. Step 10 — Stop the server

1. Click the terminal window that is running the server.
2. Press **Ctrl + C**.
3. If asked to confirm, type `Y` and press **Enter**.

**Expected result:** the server stops and the command prompt returns. The
website will now show **Offline** until you start the server again.

Closing the terminal window also stops the server.

---

## 12. Reset the sample data

Use this whenever you want the original 4 suppliers, 12 products, and 15 stock
transactions back — for example before a demonstration.

1. Stop the server with **Ctrl + C** (Step 11). This avoids a `database is
   locked` error on Windows.
2. Run:

   ```bash
   npm run db:setup
   ```

3. Start the server again:

   ```bash
   npm start
   ```

4. Reload <http://localhost:3000>.

**Warning:** this permanently deletes all data entered through the browser,
including products, suppliers, and movements.

### Back up your data instead of resetting

The whole database is one file. To keep a copy, stop the server and copy
`database/inventory.db` somewhere safe. To restore it, stop the server and copy
the file back.

---

## 13. Optional — Verify the installation

These checks are not required to use the system, but they confirm that the code
and API work correctly.

### 13.1 Model checks (no server needed)

```bash
npm test
```

**Expected result:** the model test script prints a series of PASS/FAIL lines
and exits with no failures. This checks the OOP classes, validation, and
valuation rules.

### 13.2 API checks (server must be running)

1. Leave `npm start` running in the first terminal.
2. Open a **second** terminal in the same project folder.
3. Run:

   ```bash
   npm run test:api
   ```

**Expected result:** the API smoke test creates its own temporary supplier and
product, exercises the endpoints, then deletes them. The seed data is unchanged
when the suite passes.

### 13.3 OOP demonstration (no browser needed)

```bash
npm run demo:oop
```

**Expected result:** the console prints the three product subclasses and shows
that the same method call produces different values and handling notes for each
type. This is a useful fallback if the browser is unavailable during a
demonstration.

---

## 14. Troubleshooting

| Problem | Cause | Fix |
| --- | --- | --- |
| `npm` is not recognized | Node.js is not installed, or the terminal was opened before installation | Install Node.js 20+, then open a new terminal. In PowerShell, try `npm.cmd`. |
| `npm.ps1 cannot be loaded` | PowerShell execution policy | Use `npm.cmd` for every command. |
| `better-sqlite3` install fails | Unsupported Node version or incomplete download | Confirm `node -v` is 20+, delete `node_modules`, run `npm install` again. |
| `Database tables were not found` | Database was never created or was deleted | Run `npm run db:setup`, then `npm start`. |
| `Port 3000 is already in use` | Another program or a previous server is using the port | Close the old server, or set `PORT=3001` in `.env` and open the new port. |
| Page shows **Offline** | The server is not running or the port is wrong | Start `npm start`, confirm the URL port matches `PORT`, reload the page. |
| `database is locked` during setup | The server still has the file open | Stop the server with Ctrl + C, then run `npm run db:setup` again. |
| Changes do not appear | The browser kept an old page, or you edited a different database | Reload the page (Ctrl + F5). Check `DB_PATH` in `.env`. |
| Website works but data is missing | `npm run db:setup` was run and reset the data | Re-enter the data, or restore your backup of `inventory.db`. |
| The product form is empty but a draft note appears | An unsaved product draft was restored from `localStorage` | Click **Clear draft** in the form. |
| Fonts, icons, or styles look wrong | Browser cache | Hard reload with Ctrl + F5. |

If a problem is not listed here, read the error shown in the terminal. The
server prints the failing route and a short explanation before it exits.

---

## 15. Quick reference

| Task | Command |
| --- | --- |
| Install dependencies (first time) | `npm install` |
| Create or reset the database | `npm run db:setup` |
| Start the server | `npm start` |
| Start with auto-restart (development) | `npm run dev` |
| Open the system | <http://localhost:3000> |
| Stop the server | `Ctrl + C` |
| Run model checks | `npm test` |
| Run API checks (server running) | `npm run test:api` |
| Show the OOP demonstration | `npm run demo:oop` |
| Regenerate source listings | `npm run docs:source` |
| Build the documentation PDF | `npm run docs:pdf` |
| Build this guide as a PDF | `npm run docs:guide` |

**Folder map**

| Path | What it is |
| --- | --- |
| `index.html` | The single-page user interface |
| `css/style.css` | Light/dark themes, layout, and print styles |
| `js/` | Browser code: models, services, UI modules, utilities |
| `server/` | Express API and SQLite connection |
| `database/inventory.db` | Your live data (created by `npm run db:setup`) |
| `.env` | Optional local settings for port and database path |
| `docs/` | Reports, test results, and this guide |

---

## 16. First-run checklist

Use this checklist to confirm the system is ready.

- [ ] Terminal opened in the project folder.
- [ ] `node -v` shows **20** or newer.
- [ ] `npm install` completed without errors.
- [ ] `npm run db:setup` printed **4 suppliers, 12 products, 15 transactions**.
- [ ] `npm start` printed the local URL and is still running.
- [ ] <http://localhost:3000> opens in the browser.
- [ ] The status badge shows **Online · 12 products**.
- [ ] All five tabs open without error.
- [ ] Adding a product shows a success message and a new row.
- [ ] Recording a stock movement updates the product quantity.
- [ ] **Reports** shows valuation, low-stock, and expiry sections.
- [ ] `Ctrl + C` stops the server cleanly.

When every box is checked, the system is installed and running correctly.

---

## 17. Important notes

- **No login:** this is a classroom project. Anyone who can open the URL can use
  the system.
- **Local only:** by default the server listens on your computer. Do not expose
  it to the internet without adding authentication, HTTPS, and backups.
- **One server at a time:** running two copies against the same database can
  cause locking errors. Stop the old server first.
- **Data lives in SQLite:** deleting `database/inventory.db` deletes all data.
  Recreate it with `npm run db:setup`.
- **Browser storage is limited to preferences:** the theme, saved product
  filters, and an unsaved product draft use `localStorage`. No database records
  or credentials are stored in the browser.
