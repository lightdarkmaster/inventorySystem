import { apiClient } from '../database/ApiClient.js';
import { Inventory } from '../models/Inventory.js';
import { ProductFactory } from '../models/ProductFactory.js';

// Business logic for products. It keeps a local Inventory of Product objects
// in sync with the database and never touches the DOM.
export class ProductService {
  #api;
  #inventory = new Inventory();

  constructor(api = apiClient) {
    this.#api = api;
  }

  async loadAll() {
    try {
      const rows = await this.#api.get('/products');
      this.#inventory = new Inventory(rows.map((row) => ProductFactory.fromRow(row)));
      return this.#inventory;
    } catch (error) {
      throw new Error(`Could not load products: ${error.message}`);
    }
  }

  getInventory() {
    return this.#inventory;
  }

  findById(id) {
    return this.#inventory.findById(id);
  }

  async create(form) {
    try {
      // The model validates first, so bad data never reaches the API.
      const product = ProductFactory.fromForm(form);
      const row = await this.#api.post('/products', product.toPayload());
      const created = ProductFactory.fromRow(row);
      this.#inventory.addProduct(created);
      return created;
    } catch (error) {
      throw new Error(`Could not save product: ${error.message}`);
    }
  }

  async update(id, form) {
    try {
      const product = ProductFactory.fromForm(form);
      const row = await this.#api.put(`/products/${id}`, product.toPayload());
      const updated = ProductFactory.fromRow(row);
      this.#inventory.replaceProduct(updated);
      return updated;
    } catch (error) {
      throw new Error(`Could not update product: ${error.message}`);
    }
  }

  async remove(id) {
    try {
      await this.#api.del(`/products/${id}`);
      this.#inventory.removeProduct(id);
    } catch (error) {
      throw new Error(`Could not delete product: ${error.message}`);
    }
  }
}
