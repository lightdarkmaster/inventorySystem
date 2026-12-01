import { apiClient } from '../database/ApiClient.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { Validator } from '../utils/Validator.js';
import { ProductService } from './ProductService.js';

// Stock In / Stock Out business logic. It composes a ProductService so it can
// validate the movement against the live Product objects before calling the API.
export class TransactionService {
  #api;
  #productService;

  constructor(productService, api = apiClient) {
    if (!(productService instanceof ProductService)) {
      throw new Error('TransactionService requires a ProductService.');
    }

    this.#productService = productService;
    this.#api = api;
  }

  stockIn(productId, quantity, remarks = '') {
    return this.#record('IN', productId, quantity, remarks);
  }

  stockOut(productId, quantity, remarks = '') {
    return this.#record('OUT', productId, quantity, remarks);
  }

  async #record(type, productId, quantity, remarks) {
    const amount = Validator.positiveInteger(quantity, 'Quantity');
    const product = this.#productService.findById(productId);

    if (!product) throw new Error('Product not found.');

    // Fast friendly message on the client; the server repeats this check
    // inside a database transaction so data can never go negative.
    if (type === 'OUT' && product.quantity < amount) {
      throw new Error(
        `Insufficient stock: only ${product.quantity} unit(s) of "${product.name}" available.`
      );
    }

    try {
      const result = await this.#api.post('/transactions', {
        productId: product.id,
        type,
        quantity: amount,
        remarks
      });

      // Keep the in-memory Product objects in sync (addStock/removeStock
      // are the same methods that validate stock on the client).
      if (type === 'IN') {
        product.addStock(amount);
      } else {
        product.removeStock(amount);
      }

      return {
        transaction: StockTransaction.fromRow(result.transaction),
        product
      };
    } catch (error) {
      throw new Error(`Could not record stock movement: ${error.message}`);
    }
  }

  async list(filters = {}) {
    try {
      const params = new URLSearchParams();

      if (filters.productId) params.set('productId', filters.productId);
      if (filters.type) params.set('type', filters.type);
      if (filters.from) params.set('from', filters.from);
      if (filters.to) params.set('to', filters.to);
      if (filters.limit) params.set('limit', filters.limit);

      const query = params.toString();
      const rows = await this.#api.get(`/transactions${query ? `?${query}` : ''}`);
      return rows.map((row) => StockTransaction.fromRow(row));
    } catch (error) {
      throw new Error(`Could not load stock movements: ${error.message}`);
    }
  }

  recent(limit = 5) {
    return this.list({ limit });
  }
}
