// Shared validation for every write request.
// The API is the source of truth, so it re-checks everything it receives.

const PRODUCT_TYPES = ['perishable', 'electronic', 'general'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Creates an Error carrying an HTTP status code for the error middleware. */
export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

/** Converts route params/query ids into positive whole numbers. */
export function parseId(value, label = 'record') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw httpError(400, `Invalid ${label} id.`);
  }
  return id;
}

export function isValidDateString(value) {
  if (!DATE_PATTERN.test(String(value ?? ''))) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function readText(value, field, { required = true, min = 0, max = 255 } = {}) {
  const clean = String(value ?? '').trim();
  if (!clean) {
    if (required) throw httpError(400, `${field} is required.`);
    return null;
  }
  if (clean.length < min) throw httpError(400, `${field} must be at least ${min} characters.`);
  if (clean.length > max) throw httpError(400, `${field} must be at most ${max} characters.`);
  return clean;
}

function readNumber(value, field, { required = true, min = 0, max = Number.MAX_SAFE_INTEGER, integer = false } = {}) {
  if (value === '' || value === null || value === undefined) {
    if (required) throw httpError(400, `${field} is required.`);
    return null;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw httpError(400, `${field} must be a valid number.`);
  if (integer && !Number.isInteger(parsed)) throw httpError(400, `${field} must be a whole number.`);
  if (parsed < min) throw httpError(400, `${field} must be ${min} or greater.`);
  if (parsed > max) throw httpError(400, `${field} is too large.`);
  return parsed;
}

export function validateProductPayload(body, { includeQuantity = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Product data is required.');
  }

  const sku = String(body.sku ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{2,29}$/.test(sku)) {
    throw httpError(400, 'SKU must be 3-30 characters using letters, numbers, or hyphens.');
  }

  const name = readText(body.name, 'Product name', { min: 2, max: 80 });
  const productType = String(body.productType ?? '').trim().toLowerCase();
  if (!PRODUCT_TYPES.includes(productType)) {
    throw httpError(400, 'Product type must be perishable, electronic, or general.');
  }

  const category = readText(body.category, 'Category', { required: false, max: 50 });
  const unitPrice = readNumber(body.unitPrice, 'Unit price', { min: 0 });
  const reorderLevel = readNumber(body.reorderLevel || 0, 'Reorder level', { min: 0, integer: true, max: 1000000 });
  const supplierId = readNumber(body.supplierId, 'Supplier', { min: 1, integer: true });

  const quantity = includeQuantity
    ? readNumber(body.quantity ?? 0, 'Quantity', { min: 0, integer: true, max: 1000000 })
    : 0;

  let expiryDate = null;
  if (productType === 'perishable') {
    expiryDate = String(body.expiryDate ?? '').trim();
    if (!isValidDateString(expiryDate)) {
      throw httpError(400, 'A valid expiry date (YYYY-MM-DD) is required for perishable products.');
    }
  }

  let warrantyMonths = null;
  if (productType === 'electronic') {
    warrantyMonths = readNumber(body.warrantyMonths ?? 0, 'Warranty months', { min: 0, integer: true, max: 120 });
  }

  return { sku, name, productType, category, unitPrice, quantity, reorderLevel, supplierId, expiryDate, warrantyMonths };
}

export function validateSupplierPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Supplier data is required.');
  }

  const name = readText(body.name, 'Supplier name', { min: 2, max: 80 });
  const contactPerson = readText(body.contactPerson, 'Contact person', { required: false, max: 80 });
  const phone = readText(body.phone, 'Phone', { required: false, max: 20 });
  const email = readText(body.email, 'Email', { required: false, max: 100 });
  const address = readText(body.address, 'Address', { required: false, max: 150 });

  if (phone && !/^\+?[0-9][0-9\s-]{5,19}$/.test(phone)) {
    throw httpError(400, 'Phone must contain 6-20 digits (spaces, dashes, and + are allowed).');
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw httpError(400, 'Email address format is invalid.');
  }

  return { name, contactPerson, phone, email, address };
}

export function validateTransactionPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Stock movement data is required.');
  }

  const productId = readNumber(body.productId, 'Product', { min: 1, integer: true });
  const type = String(body.type ?? '').trim().toUpperCase();
  if (!['IN', 'OUT'].includes(type)) {
    throw httpError(400, 'Movement type must be IN or OUT.');
  }

  const quantity = readNumber(body.quantity, 'Quantity', { min: 1, max: 1000000, integer: true });
  const remarks = readText(body.remarks, 'Remarks', { required: false, max: 200 });

  return { productId, type, quantity, remarks };
}
