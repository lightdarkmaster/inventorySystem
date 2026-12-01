// Supplier CRUD endpoints.
import { Router } from 'express';
import db from '../db.js';
import { getSupplierRow, SUPPLIER_SELECT } from '../queries.js';
import { httpError, parseId, validateSupplierPayload } from '../validation.js';

const router = Router();

function assertUniqueName(name, excludeId = 0) {
  const existing = db
    .prepare('SELECT id FROM suppliers WHERE name = ? COLLATE NOCASE AND id <> ?')
    .get(name, excludeId);
  if (existing) throw httpError(409, `Supplier "${name}" already exists.`);
}

// GET /api/suppliers - includes how many products each supplier has.
router.get('/', (req, res, next) => {
  try {
    const rows = db
      .prepare(`${SUPPLIER_SELECT} GROUP BY s.id ORDER BY s.name COLLATE NOCASE`)
      .all();
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /api/suppliers/:id
router.get('/:id', (req, res, next) => {
  try {
    res.json(getSupplierRow(parseId(req.params.id, 'supplier')));
  } catch (error) {
    next(error);
  }
});

// POST /api/suppliers
router.post('/', (req, res, next) => {
  try {
    const data = validateSupplierPayload(req.body);
    assertUniqueName(data.name);

    const result = db.prepare(`
      INSERT INTO suppliers (name, contact_person, phone, email, address)
      VALUES (@name, @contactPerson, @phone, @email, @address)
    `).run(data);

    res.status(201).json(getSupplierRow(Number(result.lastInsertRowid)));
  } catch (error) {
    next(error);
  }
});

// PUT /api/suppliers/:id
router.put('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id, 'supplier');
    getSupplierRow(id);

    const data = validateSupplierPayload(req.body);
    assertUniqueName(data.name, id);

    db.prepare(`
      UPDATE suppliers
      SET name = @name,
          contact_person = @contactPerson,
          phone = @phone,
          email = @email,
          address = @address
      WHERE id = @id
    `).run({ id, ...data });

    res.json(getSupplierRow(id));
  } catch (error) {
    next(error);
  }
});

// DELETE /api/suppliers/:id - blocked while products still reference it.
router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id, 'supplier');
    const supplier = getSupplierRow(id);

    if (supplier.product_count > 0) {
      throw httpError(
        409,
        `Cannot delete "${supplier.name}": ${supplier.product_count} product(s) are still linked to this supplier.`
      );
    }

    db.prepare('DELETE FROM suppliers WHERE id = ?').run(id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
