import { apiClient } from '../database/ApiClient.js';
import { Supplier } from '../models/Supplier.js';

// Supplier business logic: validation happens in the Supplier model,
// persistence happens through the API client.
export class SupplierService {
  #api;
  #suppliers = [];

  constructor(api = apiClient) {
    this.#api = api;
  }

  async loadAll() {
    try {
      const rows = await this.#api.get('/suppliers');
      this.#suppliers = rows.map((row) => Supplier.fromRow(row));
      return this.getAll();
    } catch (error) {
      throw new Error(`Could not load suppliers: ${error.message}`);
    }
  }

  getAll() {
    return [...this.#suppliers];
  }

  findById(id) {
    return this.#suppliers.find((supplier) => supplier.id === Number(id)) ?? null;
  }

  async create(form) {
    try {
      const supplier = new Supplier({
        name: form.name,
        contactPerson: form.contactPerson,
        phone: form.phone,
        email: form.email,
        address: form.address
      });

      const row = await this.#api.post('/suppliers', supplier.toJSON());
      const created = Supplier.fromRow(row);

      this.#suppliers.push(created);
      this.#suppliers.sort((a, b) => a.name.localeCompare(b.name));
      return created;
    } catch (error) {
      throw new Error(`Could not save supplier: ${error.message}`);
    }
  }

  async update(id, form) {
    try {
      if (!this.findById(id)) throw new Error('Supplier not found.');

      const supplier = new Supplier({
        id,
        name: form.name,
        contactPerson: form.contactPerson,
        phone: form.phone,
        email: form.email,
        address: form.address
      });

      const row = await this.#api.put(`/suppliers/${id}`, supplier.toJSON());
      const updated = Supplier.fromRow(row);
      const index = this.#suppliers.findIndex((item) => item.id === updated.id);
      this.#suppliers[index] = updated;
      this.#suppliers.sort((a, b) => a.name.localeCompare(b.name));
      return updated;
    } catch (error) {
      throw new Error(`Could not update supplier: ${error.message}`);
    }
  }

  async remove(id) {
    try {
      await this.#api.del(`/suppliers/${id}`);
      this.#suppliers = this.#suppliers.filter((supplier) => supplier.id !== Number(id));
    } catch (error) {
      throw new Error(`Could not delete supplier: ${error.message}`);
    }
  }
}
