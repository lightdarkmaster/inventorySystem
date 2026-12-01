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
