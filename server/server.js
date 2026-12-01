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
