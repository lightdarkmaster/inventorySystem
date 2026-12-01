import { Validator } from '../utils/Validator.js';

// A supplier is a real-world company that delivers products to the store.
export class Supplier {
  #id;
  #name;
  #contactPerson;
  #phone;
  #email;
  #address;
  #createdAt;
  #productCount;

  constructor(data = {}) {
    this.#id =
      data.id === null || data.id === undefined
        ? null
        : Validator.number(data.id, 'Supplier id', { min: 1, integer: true });

    this.name = data.name;
    this.contactPerson = data.contactPerson;
    this.phone = data.phone;
    this.email = data.email;
    this.address = data.address;

    this.#createdAt = data.createdAt ?? null;
    this.#productCount =
      data.productCount === null || data.productCount === undefined
        ? 0
        : Validator.number(data.productCount, 'Product count', { min: 0, integer: true });
  }

  get id() {
    return this.#id;
  }

  get name() {
    return this.#name;
  }

  set name(value) {
    this.#name = Validator.text(value, 'Supplier name', { min: 2, max: 80 });
  }

  get contactPerson() {
    return this.#contactPerson;
  }

  set contactPerson(value) {
    this.#contactPerson = Validator.text(value, 'Contact person', { required: false, max: 80 });
  }

  get phone() {
    return this.#phone;
  }

  set phone(value) {
    this.#phone = Validator.phone(value);
  }

  get email() {
    return this.#email;
  }

  set email(value) {
    this.#email = Validator.email(value);
  }

  get address() {
    return this.#address;
  }

  set address(value) {
    this.#address = Validator.text(value, 'Address', { required: false, max: 150 });
  }

  get createdAt() {
    return this.#createdAt;
  }

  get productCount() {
    return this.#productCount;
  }

  // Flat object used as the request body for create/update.
  toJSON() {
    return {
      name: this.#name,
      contactPerson: this.#contactPerson,
      phone: this.#phone,
      email: this.#email,
      address: this.#address
    };
  }

  // Converts a database row (snake_case) into a Supplier instance.
  static fromRow(row) {
    if (!row) throw new Error('Cannot build a supplier from an empty row.');

    return new Supplier({
      id: row.id,
      name: row.name,
      contactPerson: row.contact_person,
      phone: row.phone,
      email: row.email,
      address: row.address,
      createdAt: row.created_at,
      productCount: row.product_count
    });
  }
}
