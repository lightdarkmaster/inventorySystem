import { Product } from './Product.js';
import { Validator } from '../utils/Validator.js';
import { formatDate, roundMoney } from '../utils/formatters.js';

// Perishable stock loses value over time:
// - 50% markdown when expiring within 7 days
// - zero value once expired
export class PerishableProduct extends Product {
  static EXPIRING_SOON_DAYS = 7;
  static MARKDOWN_RATE = 0.5;

  #expiryDate;

  constructor(data = {}) {
    super({ ...data, productType: 'perishable' });
    this.expiryDate = data.expiryDate;
  }

  get expiryDate() {
    return this.#expiryDate;
  }

  set expiryDate(value) {
    this.#expiryDate = Validator.dateString(value, 'Expiry date');
  }

  getDaysUntilExpiry() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(`${this.#expiryDate}T00:00:00`);
    return Math.round((expiry.getTime() - today.getTime()) / 86400000);
  }

  isExpired() {
    return this.getDaysUntilExpiry() < 0;
  }

  isExpiringSoon() {
    const days = this.getDaysUntilExpiry();
    return days >= 0 && days <= PerishableProduct.EXPIRING_SOON_DAYS;
  }

  getExpiryStatus() {
    if (this.isExpired()) return 'Expired';
    if (this.isExpiringSoon()) return 'Expiring Soon';
    return 'Fresh';
  }

  // Overrides the parent valuation rule.
  calculateStockValue() {
    if (this.isExpired()) return 0;

    const standardValue = super.calculateStockValue();
    if (this.isExpiringSoon()) {
      return roundMoney(standardValue * (1 - PerishableProduct.MARKDOWN_RATE));
    }
    return standardValue;
  }

  // Adds the expiry state to the stock label shown in the table.
  getStockStatus() {
    const status = super.getStockStatus();
    if (this.isExpired()) return `${status} • Expired`;
    if (this.isExpiringSoon()) return `${status} • Expiring Soon`;
    return status;
  }

  getHandlingNotes() {
    return 'Follow first-expiry-first-out (FEFO). Pull out expired items immediately.';
  }

  getExtraPayload() {
    return { expiryDate: this.#expiryDate, warrantyMonths: null };
  }

  getDisplayDetails() {
    const details = super.getDisplayDetails();
    const expiryStatus = this.getExpiryStatus();
    const days = this.getDaysUntilExpiry();

    let valuationNote = 'Standard valuation (unit price × quantity)';
    if (expiryStatus === 'Expired') {
      valuationNote = 'Expired stock has zero value';
    } else if (expiryStatus === 'Expiring Soon') {
      valuationNote = `Expiring soon: ${PerishableProduct.MARKDOWN_RATE * 100}% markdown applied`;
    }

    return {
      ...details,
      typeLabel: 'Perishable',
      badge: expiryStatus,
      attributes: [
        ...details.attributes,
        { label: 'Expiry date', value: formatDate(this.#expiryDate) },
        {
          label: 'Days to expiry',
          value: days < 0 ? `${Math.abs(days)} day(s) overdue` : `${days} day(s)`
        }
      ],
      valuationNote
    };
  }
}
