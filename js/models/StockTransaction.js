import { Validator } from '../utils/Validator.js';

// An immutable-style record of one stock movement.
// There are no setters: a movement that already happened must never be edited.
export class StockTransaction {
  static TYPES = ['IN', 'OUT'];

  #id;
  #productId;
  #productName;
  #productSku;
  #type;
  #quantity;
  #remarks;
  #createdAt;

  constructor(data = {}) {
    this.#id =
      data.id === null || data.id === undefined
        ? null
        : Validator.number(data.id, 'Transaction id', { min: 1, integer: true });

    this.#productId = Validator.number(data.productId, 'Product id', { min: 1, integer: true });

    const type = String(data.type ?? '').trim().toUpperCase();
    if (!StockTransaction.TYPES.includes(type)) {
      throw new Error('Transaction type must be IN or OUT.');
    }
    this.#type = type;

    this.#quantity = Validator.positiveInteger(data.quantity, 'Transaction quantity');
    this.#productName = String(data.productName ?? '').trim();
    this.#productSku = String(data.productSku ?? '').trim();
    this.#remarks = String(data.remarks ?? '').trim();
    this.#createdAt = data.createdAt ?? null;

    Object.freeze(this);
  }

  get id() {
    return this.#id;
  }

  get productId() {
    return this.#productId;
  }

  get productName() {
    return this.#productName;
  }

  get productSku() {
    return this.#productSku;
  }

  get type() {
    return this.#type;
  }

  get quantity() {
    return this.#quantity;
  }

  get remarks() {
    return this.#remarks;
  }

  get createdAt() {
    return this.#createdAt;
  }

  get isStockIn() {
    return this.#type === 'IN';
  }

  // Converts a joined database row into a record.
  static fromRow(row) {
    if (!row) throw new Error('Cannot build a transaction from an empty row.');

    return new StockTransaction({
      id: row.id,
      productId: row.product_id,
      productName: row.product_name,
      productSku: row.product_sku,
      type: row.type,
      quantity: row.quantity,
      remarks: row.remarks,
      createdAt: row.created_at
    });
  }
}
