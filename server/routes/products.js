// Product CRUD endpoints.
import { Router } from 'express';
import db from '../db.js';
import { getProductRow, PRODUCT_SELECT } from '../queries.js';
import { httpError, parseId, validateProductPayload } from '../validation.js';

const router = Router();

function assertUniqueSku(sku, excludeId = 0) {
  const existing = db
    .prepare('SELECT id FROM products WHERE sku = ? COLLATE NOCASE AND id <> ?')
    .get(sku, excludeId);
  if (existing) throw httpError(409, `SKU "${sku}" is already used by another product.`);
}

function assertSupplierExists(supplierId) {
  const supplier = db.prepare('SELECT id FROM suppliers WHERE id = ?').get(supplierId);
  if (!supplier) throw httpError(400, 'Selected supplier does not exist.');
}

// GET /api/products
router.get('/', (req, res, next) => {
  try {
    const rows = db.prepare(`${PRODUCT_SELECT} ORDER BY p.name COLLATE NOCASE`).all();
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id
router.get('/:id', (req, res, next) => {
  try {
    res.json(getProductRow(parseId(req.params.id, 'product')));
  } catch (error) {
    next(error);
  }
});

// POST /api/products - creates the product and, if needed, its initial stock IN record.
router.post('/', (req, res, next) => {
  try {
    const data = validateProductPayload(req.body, { includeQuantity: true });
    assertUniqueSku(data.sku);
    assertSupplierExists(data.supplierId);

    const createProduct = db.transaction(() => {
      const result = db
        .prepare(`
          INSERT INTO products
            (sku, name, product_type, category, unit_price, quantity,
             reorder_level, supplier_id, expiry_date, warranty_months)
          VALUES
            (@sku, @name, @productType, @category, @unitPrice, @quantity,
             @reorderLevel, @supplierId, @expiryDate, @warrantyMonths)
        `)
        .run({
          sku: data.sku,
          name: data.name,
          productType: data.productType,
          category: data.category,
          unitPrice: data.unitPrice,
          quantity: data.quantity,
          reorderLevel: data.reorderLevel,
          supplierId: data.supplierId,
          expiryDate: data.expiryDate,
          warrantyMonths: data.warrantyMonths
        });

      const productId = Number(result.lastInsertRowid);

      if (data.quantity > 0) {
        db.prepare(`
          INSERT INTO stock_transactions (product_id, type, quantity, remarks)
          VALUES (?, 'IN', ?, 'Initial stock')
        `).run(productId, data.quantity);
      }

      return getProductRow(productId);
    });

    res.status(201).json(createProduct());
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id - quantity is intentionally not editable here.
router.put('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id, 'product');
    getProductRow(id);

    const data = validateProductPayload(req.body);
    assertUniqueSku(data.sku, id);
    assertSupplierExists(data.supplierId);

    db.prepare(`
      UPDATE products
      SET sku = @sku,
          name = @name,
          product_type = @productType,
          category = @category,
          unit_price = @unitPrice,
          reorder_level = @reorderLevel,
          supplier_id = @supplierId,
          expiry_date = @expiryDate,
          warranty_months = @warrantyMonths,
          updated_at = datetime('now', 'localtime')
      WHERE id = @id
    `).run({
      id,
      sku: data.sku,
      name: data.name,
      productType: data.productType,
      category: data.category,
      unitPrice: data.unitPrice,
      reorderLevel: data.reorderLevel,
      supplierId: data.supplierId,
      expiryDate: data.expiryDate,
      warrantyMonths: data.warrantyMonths
    });

    res.json(getProductRow(id));
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - its stock transactions are removed by ON DELETE CASCADE.
router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id, 'product');
    getProductRow(id);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
