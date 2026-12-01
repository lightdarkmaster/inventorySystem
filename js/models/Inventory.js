import { Product } from './Product.js';

// Composition: the Inventory HAS-A collection of Product objects.
// It also owns the search, filter, and valuation behaviour for that collection.
export class Inventory {
  #products = [];

  constructor(products = []) {
    products.forEach((product) => this.addProduct(product));
  }

  // Defensive copy so callers cannot modify the internal array directly.
  get products() {
    return [...this.#products];
  }

  get size() {
    return this.#products.length;
  }

  addProduct(product) {
    if (!(product instanceof Product)) {
      throw new Error('Inventory can only contain Product objects.');
    }
    if (product.id !== null && this.findById(product.id)) {
      throw new Error(`Product #${product.id} is already in the inventory.`);
    }

    this.#products.push(product);
    return product;
  }

  replaceProduct(product) {
    const index = this.#products.findIndex((item) => item.id === product.id);
    if (index === -1) throw new Error('Product not found in the inventory.');

    this.#products[index] = product;
    return product;
  }

  removeProduct(id) {
    const index = this.#products.findIndex((product) => product.id === Number(id));
    if (index === -1) throw new Error('Product not found in the inventory.');

    return this.#products.splice(index, 1)[0];
  }

  findById(id) {
    return this.#products.find((product) => product.id === Number(id)) ?? null;
  }

  // Matches product name, SKU, category, or supplier name.
  search(keyword) {
    const term = String(keyword ?? '').trim().toLowerCase();
    if (!term) return this.products;

    return this.#products.filter((product) =>
      [product.name, product.sku, product.category, product.supplier.name].some((value) =>
        String(value ?? '').toLowerCase().includes(term)
      )
    );
  }

  filterBy(criteria = {}) {
    let results = criteria.keyword ? this.search(criteria.keyword) : this.products;

    if (criteria.productType) {
      results = results.filter((product) => product.productType === criteria.productType);
    }
    if (criteria.supplierId) {
      results = results.filter((product) => product.supplier.id === Number(criteria.supplierId));
    }
    if (criteria.stockStatus) {
      // Perishables append an expiry note, so compare only the leading status.
      results = results.filter((product) => product.getStockStatus().startsWith(criteria.stockStatus));
    }
    if (criteria.expiryStatus) {
      results = results.filter((product) => product.getExpiryStatus() === criteria.expiryStatus);
    }

    return results;
  }

  getLowStockProducts() {
    return this.#products.filter((product) => product.isLowStock());
  }

  getExpiringProducts() {
    return this.#products
      .filter((product) => product.isExpired() || product.isExpiringSoon())
      .sort((a, b) => String(a.expiryDate).localeCompare(String(b.expiryDate)));
  }

  // Polymorphic loop: each subclass answers calculateStockValue() differently.
  getTotalValue() {
    return this.#products.reduce((total, product) => total + product.calculateStockValue(), 0);
  }

  getTotalUnits() {
    return this.#products.reduce((total, product) => total + product.quantity, 0);
  }

  getCountsByType() {
    return this.#products.reduce(
      (counts, product) => {
        counts[product.productType] = (counts[product.productType] ?? 0) + 1;
        return counts;
      },
      { perishable: 0, electronic: 0, general: 0 }
    );
  }

  getValueByType() {
    return this.#products.reduce(
      (totals, product) => {
        totals[product.productType] = (totals[product.productType] ?? 0) + product.calculateStockValue();
        return totals;
      },
      { perishable: 0, electronic: 0, general: 0 }
    );
  }
}
