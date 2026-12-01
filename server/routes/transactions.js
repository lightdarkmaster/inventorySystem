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
