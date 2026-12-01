import { Product } from './Product.js';
import { Validator } from '../utils/Validator.js';

// Electronic stock keeps its standard value; the warranty is tracked separately.
export class ElectronicProduct extends Product {
  #warrantyMonths;

  constructor(data = {}) {
    super({ ...data, productType: 'electronic' });
    this.warrantyMonths =
      data.warrantyMonths === '' || data.warrantyMonths === null || data.warrantyMonths === undefined
        ? 0
        : data.warrantyMonths;
  }

  get warrantyMonths() {
    return this.#warrantyMonths;
  }

  set warrantyMonths(value) {
    this.#warrantyMonths = Validator.number(value, 'Warranty months', {
      min: 0,
      max: 120,
      integer: true
    });
  }

  getWarrantyLabel() {
    return `${this.#warrantyMonths} month(s)`;
  }

  // Same formula as the parent, but each type owns its valuation rule so it
  // can evolve independently (for example, adding a restocking fee later).
  calculateStockValue() {
    return super.calculateStockValue();
  }

  getHandlingNotes() {
    return 'Handle with care. Keep away from moisture and static; warranty is void if damaged.';
  }

  getExtraPayload() {
    return { expiryDate: null, warrantyMonths: this.#warrantyMonths };
  }

  getDisplayDetails() {
    const details = super.getDisplayDetails();

    return {
      ...details,
      typeLabel: 'Electronic',
      badge: `${this.#warrantyMonths}-month warranty`,
      attributes: [
        ...details.attributes,
        { label: 'Warranty', value: this.getWarrantyLabel() }
      ],
      valuationNote: 'Standard valuation (unit price × quantity); warranty tracked separately'
    };
  }
}
