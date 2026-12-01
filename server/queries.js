// Reusable SQL fragments used by more than one route file.
import db from './db.js';
import { httpError } from './validation.js';

export const PRODUCT_SELECT = `
  SELECT p.*,
         s.name           AS supplier_name,
         s.contact_person AS supplier_contact,
         s.phone          AS supplier_phone,
         s.email          AS supplier_email,
         s.address        AS supplier_address
  FROM products p
  LEFT JOIN suppliers s ON s.id = p.supplier_id
`;

export const SUPPLIER_SELECT = `
  SELECT s.*, COUNT(p.id) AS product_count
  FROM suppliers s
  LEFT JOIN products p ON p.supplier_id = s.id
`;

export function getProductRow(id) {
  const row = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id);
  if (!row) throw httpError(404, 'Product not found.');
  return row;
}

export function getSupplierRow(id) {
  const row = db.prepare(`${SUPPLIER_SELECT} WHERE s.id = ? GROUP BY s.id`).get(id);
  if (!row) throw httpError(404, 'Supplier not found.');
  return row;
}
