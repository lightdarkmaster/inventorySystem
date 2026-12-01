import { Supplier } from './Supplier.js';
import { Validator } from '../utils/Validator.js';

// Parent class for every product in the store.
// Shared state and behaviour live here; subclasses add type-specific rules.
export class Product {
  static LOW_STOCK_DEFAULT = 5;
  static TYPES = ['perishable', 'electronic', 'general'];
  static TYPE_LABELS = { perishable: 'Perishable', electronic: 'Electronic', general: 'General' };
  static PREFIX_BY_TYPE = { perishable: 'PRD', electronic: 'ELP', general: 'GEN' };

  #id;
  #sku;
  #name;
  #productType;
  #category;
  #unitPrice;
  #quantity;
  #reorderLevel;
  #supplier;
  #createdAt;
  #updatedAt;

  constructor(data = {}) {
    if (!(data.supplier instanceof Supplier)) {
      throw new Error('A product must have a valid supplier.');
    }

    this.#id =
      data.id === null || data.id === undefined
        ? null
        : Validator.number(data.id, 'Product id', { min: 1, integer: true });

    this.#productType = Validator.oneOf(data.productType ?? 'general', Product.TYPES, 'Product type');
    this.#supplier = data.supplier;
    this.#createdAt = data.createdAt ?? null;
    this.#updatedAt = data.updatedAt ?? null;

    // Setters validate every value before it is stored.
    this.sku = data.sku;
    this.name = data.name;
    this.category = data.category;
    this.unitPrice = data.unitPrice;
    this.quantity = data.quantity ?? 0;
    this.reorderLevel = data.reorderLevel ?? Product.LOW_STOCK_DEFAULT;
  }

  // ---------- Getters ----------
  get id() {
    return this.#id;
  }

  get sku() {
    return this.#sku;
  }

  get name() {
    return this.#name;
  }

  get productType() {
    return this.#productType;
  }

  get typeLabel() {
    return Product.TYPE_LABELS[this.#productType];
  }

  get category() {
    return this.#category;
  }

  get unitPrice() {
    return this.#unitPrice;
  }

  get quantity() {
    return this.#quantity;
  }

  get reorderLevel() {
    return this.#reorderLevel;
  }

  get supplier() {
    return this.#supplier;
  }

  get createdAt() {
    return this.#createdAt;
  }

  get updatedAt() {
    return this.#updatedAt;
  }

  // Hooks that subclasses override. They let the rest of the app read
  // type-specific data without checking the class name.
  get expiryDate() {
    return null;
  }

  get warrantyMonths() {
    return null;
  }

  // ---------- Setters with validation ----------
  set sku(value) {
    this.#sku = Validator.sku(value);
  }

  set name(value) {
    this.#name = Validator.text(value, 'Product name', { min: 2, max: 80 });
  }

  set category(value) {
    this.#category = Validator.text(value, 'Category', { required: false, max: 50 });
  }

  set unitPrice(value) {
    this.#unitPrice = Validator.number(value, 'Unit price', { min: 0 });
  }

  set quantity(value) {
    this.#quantity = Validator.number(value, 'Quantity', { min: 0, integer: true });
  }

  set reorderLevel(value) {
    this.#reorderLevel = Validator.number(value, 'Reorder level', { min: 0, integer: true });
  }

  set supplier(value) {
    if (!(value instanceof Supplier)) throw new Error('A valid supplier is required.');
    this.#supplier = value;
  }

  // ---------- Stock behaviour ----------
  addStock(quantity) {
    const amount = Validator.positiveInteger(quantity, 'Stock-in quantity');
    this.quantity = this.#quantity + amount;
    return this;
  }

  removeStock(quantity) {
    const amount = Validator.positiveInteger(quantity, 'Stock-out quantity');

    if (amount > this.#quantity) {
      throw new Error(`Insufficient stock: only ${this.#quantity} unit(s) of "${this.#name}" available.`);
    }

    this.quantity = this.#quantity - amount;
    return this;
  }

  isLowStock() {
    return this.#quantity <= this.#reorderLevel;
  }

  getStockStatus() {
    if (this.#quantity === 0) return 'Out of Stock';
    if (this.isLowStock()) return 'Low Stock';
    return 'In Stock';
  }

  // ---------- Type-specific hooks ----------
  getExpiryStatus() {
    return null;
  }

  isExpired() {
    return false;
  }

  isExpiringSoon() {
    return false;
  }

  getHandlingNotes() {
    return 'Keep the storage area clean, dry, and organized.';
  }

  calculateStockValue() {
    return this.#unitPrice * this.#quantity;
  }

  getDisplayDetails() {
    return {
      typeLabel: this.typeLabel,
      badge: null,
      attributes: [{ label: 'Reorder level', value: `${this.#reorderLevel} unit(s)` }],
      handlingNotes: this.getHandlingNotes(),
      valuationNote: 'Standard valuation (unit price × quantity)'
    };
  }

  // Extra fields that only some subclasses send to the API.
  getExtraPayload() {
    return { expiryDate: null, warrantyMonths: null };
  }

  toPayload() {
    return {
      sku: this.#sku,
      name: this.#name,
      productType: this.#productType,
      category: this.#category || null,
      unitPrice: this.#unitPrice,
      quantity: this.#quantity,
      reorderLevel: this.#reorderLevel,
      supplierId: this.#supplier.id,
      ...this.getExtraPayload()
    };
  }

  // Static helper used by the "Generate SKU" button in the product form.
  static generateSku(prefix = 'GEN') {
    const cleanPrefix = String(prefix ?? '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 3) || 'GEN';

    const year = new Date().getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${cleanPrefix}-${year}-${random}`;
  }
}
