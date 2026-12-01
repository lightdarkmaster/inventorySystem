// Run with: npm run test:models
// Verifies the OOP model layer without starting the server or touching SQLite.
import { Product } from '../js/models/Product.js';
import { PerishableProduct } from '../js/models/PerishableProduct.js';
import { ElectronicProduct } from '../js/models/ElectronicProduct.js';
import { GeneralProduct } from '../js/models/GeneralProduct.js';
import { Supplier } from '../js/models/Supplier.js';
import { StockTransaction } from '../js/models/StockTransaction.js';
import { Inventory } from '../js/models/Inventory.js';
import { ProductFactory } from '../js/models/ProductFactory.js';

let pass = 0;
let fail = 0;

function check(label, condition, extra = '') {
  if (condition) {
    pass += 1;
    console.log(`PASS  ${label}`);
  } else {
    fail += 1;
    console.log(`FAIL  ${label}${extra ? ` -> ${extra}` : ''}`);
  }
}

// Local date formatting, so the expiry checks match the app in every timezone.
const iso = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const supplier = new Supplier({
  id: 1,
  name: 'Cebu Grocers Trading',
  phone: '0917-555-0101',
  email: 'sales@cebugrocers.ph'
});

const milk = new PerishableProduct({
  id: 1, sku: 'PRD-2026-001', name: 'Fresh Milk 1L', category: 'Dairy',
  unitPrice: 95, quantity: 8, reorderLevel: 10, supplier, expiryDate: iso(5)
});
const rice = new PerishableProduct({
  id: 2, sku: 'PRD-2026-002', name: 'Jasmine Rice 5kg', category: 'Grains',
  unitPrice: 320, quantity: 40, reorderLevel: 15, supplier, expiryDate: iso(180)
});
const beef = new PerishableProduct({
  id: 3, sku: 'PRD-2026-003', name: 'Corned Beef 260g', category: 'Canned Goods',
  unitPrice: 65.5, quantity: 10, reorderLevel: 20, supplier, expiryDate: iso(-3)
});
const mouse = new ElectronicProduct({
  id: 5, sku: 'ELP-2026-001', name: 'Wireless Mouse', category: 'Accessories',
  unitPrice: 550, quantity: 18, reorderLevel: 5, supplier, warrantyMonths: 12
});
const pens = new GeneralProduct({
  id: 10, sku: 'GEN-2026-002', name: 'Ballpoint Pen', category: 'Office',
  unitPrice: 180, quantity: 14, reorderLevel: 15, supplier
});

// ---------- Inheritance ----------
check(
  'subclasses inherit from Product',
  milk instanceof Product &&
  mouse instanceof ElectronicProduct &&
  mouse instanceof GeneralProduct === false &&
  pens instanceof GeneralProduct
);

// ---------- Polymorphism: expiry ----------
check(
  'perishable expiring soon status',
  milk.getExpiryStatus() === 'Expiring Soon' && milk.getStockStatus() === 'Low Stock • Expiring Soon',
  milk.getStockStatus()
);
check(
  'perishable expired status',
  beef.getExpiryStatus() === 'Expired' && beef.getStockStatus() === 'Low Stock • Expired',
  beef.getStockStatus()
);
check('fresh perishable status', rice.getExpiryStatus() === 'Fresh' && rice.getStockStatus() === 'In Stock');
check('non-perishable has no expiry status', mouse.getExpiryStatus() === null && mouse.isExpired() === false);

// ---------- Polymorphism: valuation ----------
check('perishable markdown value (50%)', milk.calculateStockValue() === 380, String(milk.calculateStockValue()));
check('expired value is zero', beef.calculateStockValue() === 0);
check('electronic standard value', mouse.calculateStockValue() === 9900);
check('general standard value', pens.calculateStockValue() === 2520);

// ---------- Polymorphism: display details ----------
check(
  'polymorphic display details differ',
  milk.getDisplayDetails().typeLabel === 'Perishable' &&
  mouse.getDisplayDetails().typeLabel === 'Electronic' &&
  pens.getDisplayDetails().typeLabel === 'General'
);
check(
  'electronic details include warranty',
  mouse.getDisplayDetails().attributes.some((item) => item.label === 'Warranty') &&
  mouse.getDisplayDetails().badge.includes('12')
);
check(
  'perishable details include expiry',
  milk.getDisplayDetails().attributes.some((item) => item.label === 'Expiry date') &&
  milk.getDisplayDetails().badge === 'Expiring Soon'
);

// ---------- Encapsulation: validated setters ----------
const before = milk.quantity;
milk.addStock(2);
check('addStock updates quantity', milk.quantity === before + 2);
milk.removeStock(5);
check('removeStock updates quantity', milk.quantity === before - 3);

let insufficient = '';
try {
  milk.removeStock(9999);
} catch (error) {
  insufficient = error.message;
}
check('removeStock rejects insufficient stock', /Insufficient stock/.test(insufficient), insufficient);

let negative = '';
try {
  mouse.unitPrice = -1;
} catch (error) {
  negative = error.message;
}
check('price setter rejects negative values', /0 or greater/.test(negative), negative);

let blankName = '';
try {
  const broken = new GeneralProduct({
    sku: 'GEN-X-01', name: ' ', unitPrice: 1, quantity: 1, reorderLevel: 1, supplier
  });
  broken.name = ' ';
} catch (error) {
  blankName = error.message;
}
check('name setter rejects blank values', /required/.test(blankName));

// ---------- Composition + search/filter ----------
const inventory = new Inventory([milk, rice, beef, mouse, pens]);
check(
  'inventory size and polymorphic total value',
  inventory.size === 5 && inventory.getTotalValue() === 237.5 + 12800 + 0 + 9900 + 2520,
  String(inventory.getTotalValue())
);
check('search by name', inventory.search('milk').length === 1);
check('search by SKU is case-insensitive', inventory.search('elp-2026').length === 1);
check('search by supplier name', inventory.search('cebu').length === 5);
check('filter by type', inventory.filterBy({ productType: 'perishable' }).length === 3);
check('filter by supplier', inventory.filterBy({ supplierId: 1 }).length === 5);
check(
  'filter by stock status',
  inventory.filterBy({ stockStatus: 'Low Stock' }).length === 3,
  String(inventory.filterBy({ stockStatus: 'Low Stock' }).length)
);
check('filter by expiry status', inventory.filterBy({ expiryStatus: 'Expired' }).length === 1);
check('low stock list', inventory.getLowStockProducts().length === 3);
check('expiring list includes expired + soon', inventory.getExpiringProducts().length === 2);
check(
  'value by type',
  inventory.getValueByType().perishable === 13037.5 && inventory.getValueByType().electronic === 9900
);
check('counts by type', inventory.getCountsByType().perishable === 3);

check('findById', inventory.findById(5) === mouse && inventory.findById(999) === null);

const replacement = new GeneralProduct({
  id: 10, sku: 'GEN-2026-002', name: 'Ballpoint Pen Updated',
  unitPrice: 200, quantity: 14, reorderLevel: 15, supplier
});
inventory.replaceProduct(replacement);
check('replaceProduct', inventory.findById(10).name === 'Ballpoint Pen Updated');
inventory.removeProduct(10);
check('removeProduct', inventory.findById(10) === null);

// ---------- Factory ----------
const row = {
  id: 1, sku: 'PRD-2026-001', name: 'Fresh Milk 1L', product_type: 'perishable',
  category: 'Dairy', unit_price: 95, quantity: 8, reorder_level: 10,
  supplier_id: 1, expiry_date: iso(5), warranty_months: null,
  created_at: '2026-01-01 08:00:00', updated_at: '2026-01-01 08:00:00',
  supplier_name: 'Cebu Grocers Trading', supplier_contact: 'Maria Santos',
  supplier_phone: '0917-555-0101', supplier_email: 'sales@cebugrocers.ph',
  supplier_address: 'Tacloban'
};

const fromRow = ProductFactory.fromRow(row);
check(
  'factory builds perishable subclass',
  fromRow instanceof PerishableProduct && fromRow.supplier.name === 'Cebu Grocers Trading'
);
check(
  'factory builds payload fields',
  fromRow.toPayload().supplierId === 1 &&
  fromRow.toPayload().expiryDate === iso(5) &&
  fromRow.toPayload().warrantyMonths === null
);
check(
  'factory builds electronic subclass',
  ProductFactory.fromRow({ ...row, product_type: 'electronic', expiry_date: null, warranty_months: 12 })
    instanceof ElectronicProduct
);
check(
  'factory builds general subclass',
  ProductFactory.fromRow({ ...row, product_type: 'general', expiry_date: null, warranty_months: null })
    instanceof GeneralProduct
);

const formProduct = ProductFactory.fromForm({
  sku: 'GEN-2026-099', name: 'Form Product', productType: 'general', category: 'Test',
  unitPrice: '99.50', quantity: '3', reorderLevel: '2',
  supplierId: '3', supplierName: 'Tacloban General Merchandise'
});
check(
  'factory accepts string numbers from the form',
  formProduct instanceof GeneralProduct && formProduct.unitPrice === 99.5 && formProduct.quantity === 3
);

const blankFormProduct = ProductFactory.fromForm({
  sku: 'ELP-2026-099', name: 'Blank Number Product', productType: 'electronic',
  unitPrice: '10', quantity: '', reorderLevel: '', warrantyMonths: '',
  supplierId: '2', supplierName: 'Leyte Electronics Hub'
});
check(
  'blank optional numbers use defaults',
  blankFormProduct.quantity === 0 &&
  blankFormProduct.reorderLevel === Product.LOW_STOCK_DEFAULT &&
  blankFormProduct.warrantyMonths === 0
);

let missingExpiry = '';
try {
  ProductFactory.fromForm({
    sku: 'PRD-2026-099', name: 'No Expiry Product', productType: 'perishable',
    unitPrice: '10', quantity: '1', reorderLevel: '1',
    supplierId: '1', supplierName: 'Cebu Grocers Trading', expiryDate: ''
  });
} catch (error) {
  missingExpiry = error.message;
}
check('factory requires expiry for perishables', /Expiry date/.test(missingExpiry), missingExpiry);

check('static generateSku format', /^ELP-\d{4}-\d{4}$/.test(Product.generateSku('ELP')), Product.generateSku('ELP'));
check(
  'static LOW_STOCK_DEFAULT is used',
  new GeneralProduct({ sku: 'GEN-2026-098', name: 'Default Reorder', unitPrice: 1, quantity: 1, supplier })
    .reorderLevel === 5
);

// ---------- Immutable transaction ----------
const transaction = StockTransaction.fromRow({
  id: 1, product_id: 1, product_name: 'Fresh Milk 1L', product_sku: 'PRD-2026-001',
  type: 'OUT', quantity: 12, remarks: 'Sold', created_at: '2026-01-02 09:00:00'
});
check(
  'transaction getters',
  transaction.type === 'OUT' &&
  transaction.quantity === 12 &&
  transaction.isStockIn === false &&
  transaction.productName === 'Fresh Milk 1L'
);
check('transaction is frozen', Object.isFrozen(transaction));

let badTransaction = '';
try {
  new StockTransaction({ productId: 1, type: 'MOVE', quantity: 1 });
} catch (error) {
  badTransaction = error.message;
}
check('transaction rejects bad type', /IN or OUT/.test(badTransaction));

let badSupplier = '';
try {
  new Supplier({ name: 'A', email: 'not-an-email' });
} catch (error) {
  badSupplier = error.message;
}
check(
  'supplier validates name and email',
  /2 characters/.test(badSupplier) || /invalid/i.test(badSupplier),
  badSupplier
);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
