import { Product } from './Product.js';

// Standard retail merchandise with no expiry date or warranty.
export class GeneralProduct extends Product {
  constructor(data = {}) {
    super({ ...data, productType: 'general' });
  }

  calculateStockValue() {
    return super.calculateStockValue();
  }

  getHandlingNotes() {
    return 'Store on dry shelves and rotate older stock first.';
  }

  getDisplayDetails() {
    const details = super.getDisplayDetails();

    return {
      ...details,
      typeLabel: 'General',
      attributes: [...details.attributes, { label: 'Item class', value: 'General merchandise' }],
      valuationNote: 'Standard valuation (unit price × quantity)'
    };
  }
}
