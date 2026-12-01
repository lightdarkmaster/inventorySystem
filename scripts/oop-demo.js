// Run with: npm run demo:oop
// Shows the same method calls producing different results for each subclass.
import { ProductFactory } from '../js/models/ProductFactory.js';
import { Inventory } from '../js/models/Inventory.js';
import { formatPeso } from '../js/utils/formatters.js';

const isoDate = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
};

const supplier = {
  supplier_id: 1,
  supplier_name: 'Cebu Grocers Trading',
  supplier_contact: 'Maria Santos',
  supplier_phone: '0917-555-0101',
  supplier_email: 'sales@cebugrocers.ph',
  supplier_address: 'Tacloban City'
};

// Rows shaped like the API response, converted by the factory into the
// correct subclass (perishable / electronic / general).
const rows = [
  {
    ...supplier,
    id: 1, sku: 'PRD-2026-001', name: 'Fresh Milk 1L', product_type: 'perishable',
    category: 'Dairy', unit_price: 95, quantity: 8, reorder_level: 10,
    expiry_date: isoDate(5), warranty_months: null
  },
  {
    ...supplier,
    id: 2, sku: 'PRD-2026-003', name: 'Corned Beef 260g', product_type: 'perishable',
    category: 'Canned Goods', unit_price: 65.5, quantity: 10, reorder_level: 20,
    expiry_date: isoDate(-3), warranty_months: null
  },
  {
    ...supplier,
    id: 3, sku: 'ELP-2026-001', name: 'Wireless Mouse', product_type: 'electronic',
    category: 'Accessories', unit_price: 550, quantity: 18, reorder_level: 5,
    expiry_date: null, warranty_months: 12
  },
  {
    ...supplier,
    id: 4, sku: 'GEN-2026-002', name: 'Ballpoint Pen (box of 12)', product_type: 'general',
    category: 'Office Supplies', unit_price: 180, quantity: 14, reorder_level: 15,
    expiry_date: null, warranty_months: null
  }
];

const inventory = new Inventory(rows.map((row) => ProductFactory.fromRow(row)));

console.log('=== Polymorphism demo: one array, same calls, different behaviour ===\n');
console.log(
  'CLASS'.padEnd(19),
  'PRODUCT'.padEnd(26),
  'STATUS'.padEnd(28),
  'VALUE'.padStart(12)
);

inventory.products.forEach((product) => {
  // Every product answers these methods, but each subclass answers differently.
  console.log(
    product.constructor.name.padEnd(19),
    product.name.padEnd(26),
    product.getStockStatus().padEnd(28),
    formatPeso(product.calculateStockValue()).padStart(12)
  );
  console.log(`  valuation rule : ${product.getDisplayDetails().valuationNote}`);
  console.log(`  handling notes : ${product.getHandlingNotes()}`);
});

console.log(`\nTotal inventory value (polymorphic loop): ${formatPeso(inventory.getTotalValue())}`);
console.log(`Low-stock products: ${inventory.getLowStockProducts().length}`);
console.log(`Expiring / expired products: ${inventory.getExpiringProducts().length}`);

console.log('\n=== Encapsulation demo: invalid values are rejected ===\n');
try {
  inventory.products[0].unitPrice = -99;
} catch (error) {
  console.log(`Setter rejected the value -> ${error.message}`);
}
