import { Product } from './Product.js';
import { PerishableProduct } from './PerishableProduct.js';
import { ElectronicProduct } from './ElectronicProduct.js';
import { GeneralProduct } from './GeneralProduct.js';
import { Supplier } from './Supplier.js';
import { Validator } from '../utils/Validator.js';

// Abstraction: the rest of the app asks the factory for a Product and never
// has to know which subclass to construct.
export class ProductFactory {
  // Builds the right subclass from a database row (snake_case columns).
  static fromRow(row) {
    if (!row) throw new Error('Cannot build a product from an empty row.');

    const supplier = Supplier.fromRow({
      id: row.supplier_id,
      name: row.supplier_name,
      contact_person: row.supplier_contact,
      phone: row.supplier_phone,
      email: row.supplier_email,
      address: row.supplier_address
    });

    const base = {
      id: row.id,
      sku: row.sku,
      name: row.name,
      productType: row.product_type,
      category: row.category,
      unitPrice: row.unit_price,
      quantity: row.quantity,
      reorderLevel: row.reorder_level,
      supplier,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };

    switch (row.product_type) {
      case 'perishable':
        return new PerishableProduct({ ...base, expiryDate: row.expiry_date });
      case 'electronic':
        return new ElectronicProduct({ ...base, warrantyMonths: row.warranty_months });
      case 'general':
        return new GeneralProduct(base);
      default:
        throw new Error(`Unknown product type: ${row.product_type}`);
    }
  }

  // Builds a product from the values typed into the product form.
  static fromForm(form) {
    if (!form || typeof form !== 'object') {
      throw new Error('Product form data is required.');
    }

    const productType = Validator.oneOf(form.productType ?? 'general', Product.TYPES, 'Product type');

    const supplier = new Supplier({
      id: form.supplierId,
      name: form.supplierName || 'Selected supplier'
    });

    // Empty number inputs mean "use the default", which matches the API rules.
    const numberOrDefault = (value, fallback) =>
      value === '' || value === null || value === undefined ? fallback : value;

    const base = {
      sku: form.sku,
      name: form.name,
      productType,
      category: form.category,
      unitPrice: form.unitPrice,
      quantity: numberOrDefault(form.quantity, 0),
      reorderLevel: numberOrDefault(form.reorderLevel, Product.LOW_STOCK_DEFAULT),
      supplier
    };

    switch (productType) {
      case 'perishable':
        return new PerishableProduct({ ...base, expiryDate: form.expiryDate });
      case 'electronic':
        return new ElectronicProduct({ ...base, warrantyMonths: form.warrantyMonths });
      case 'general':
        return new GeneralProduct(base);
      default:
        throw new Error('Unknown product type.');
    }
  }
}
