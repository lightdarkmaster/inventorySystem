-- Inventory Management System - sample data
-- Dates are relative to "today" so the expiry demo never becomes stale.
-- The 15 transactions explain the current quantity of every product.

INSERT INTO suppliers (name, contact_person, phone, email, address) VALUES
  ('Cebu Grocers Trading', 'Maria Santos', '0917-555-0101', 'sales@cebugrocers.ph', 'Brgy. 12, Tacloban City, Leyte'),
  ('Leyte Electronics Hub', 'Jose Ramirez', '0918-555-0202', 'support@leyteelectronics.ph', 'Real St., Tacloban City, Leyte'),
  ('Tacloban General Merchandise', 'Ana Lim', '0919-555-0303', 'orders@taclobangm.ph', 'Justice Romualdez St., Tacloban City'),
  ('Eastern Visayas Agri Supply', 'Pedro Abella', '0920-555-0404', 'agri@evsupply.ph', 'Palo, Leyte');

INSERT INTO products
  (sku, name, product_type, category, unit_price, quantity, reorder_level, supplier_id, expiry_date, warranty_months)
VALUES
  -- Perishable products (suppliers 1 and 4)
  ('PRD-2026-001', 'Fresh Milk 1L',           'perishable', 'Dairy',             95.00,   8, 10, 1, date('now', 'localtime', '+5 days'),   NULL),
  ('PRD-2026-002', 'Jasmine Rice 5kg',        'perishable', 'Grains',           320.00,  40, 15, 4, date('now', 'localtime', '+180 days'), NULL),
  ('PRD-2026-003', 'Corned Beef 260g',        'perishable', 'Canned Goods',      65.50,   0, 20, 1, date('now', 'localtime', '-3 days'),   NULL),
  ('PRD-2026-004', 'Brown Eggs (30 pcs)',     'perishable', 'Poultry',          240.00,  25, 10, 4, date('now', 'localtime', '+12 days'),  NULL),

  -- Electronic products (supplier 2)
  ('ELP-2026-001', 'Wireless Mouse',          'electronic', 'Computer Accessories', 550.00, 18, 5, 2, NULL, 12),
  ('ELP-2026-002', 'USB-C Charger 65W',       'electronic', 'Chargers',        1299.00,   3,  6, 2, NULL, 18),
  ('ELP-2026-003', 'Bluetooth Speaker',       'electronic', 'Audio',           1850.00,  12,  4, 2, NULL, 12),
  ('ELP-2026-004', 'LED Desk Lamp',           'electronic', 'Home Electronics',  899.00,   0,  5, 2, NULL, 6),

  -- General products (supplier 3)
  ('GEN-2026-001', 'A4 Bond Paper (ream)',    'general', 'Office Supplies',     235.00,  60, 20, 3, NULL, NULL),
  ('GEN-2026-002', 'Ballpoint Pen (box of 12)', 'general', 'Office Supplies',   180.00,  14, 15, 3, NULL, NULL),
  ('GEN-2026-003', 'Plastic Storage Box 20L', 'general', 'Storage',             420.00,  22,  8, 3, NULL, NULL),
  ('GEN-2026-004', 'Hand Sanitizer 500ml',    'general', 'Hygiene',             150.00,  35, 12, 3, NULL, NULL);

-- 12 "IN" transactions establish stock; 3 "OUT" transactions consume it.
-- Net result per product equals the quantity set above.
INSERT INTO stock_transactions (product_id, type, quantity, remarks, created_at) VALUES
  (1,  'IN',  20, 'Initial stock from Cebu Grocers Trading', datetime('now', 'localtime', '-20 days')),
  (2,  'IN',  40, 'Initial stock from Eastern Visayas Agri Supply', datetime('now', 'localtime', '-18 days')),
  (3,  'IN',  20, 'Initial stock from Cebu Grocers Trading', datetime('now', 'localtime', '-17 days')),
  (4,  'IN',  25, 'Initial stock from Eastern Visayas Agri Supply', datetime('now', 'localtime', '-16 days')),
  (5,  'IN',  18, 'Initial stock from Leyte Electronics Hub', datetime('now', 'localtime', '-15 days')),
  (6,  'IN',   3, 'Initial stock from Leyte Electronics Hub', datetime('now', 'localtime', '-14 days')),
  (7,  'IN',  12, 'Initial stock from Leyte Electronics Hub', datetime('now', 'localtime', '-13 days')),
  (8,  'IN',  10, 'Initial stock from Leyte Electronics Hub', datetime('now', 'localtime', '-12 days')),
  (9,  'IN',  60, 'Initial stock from Tacloban General Merchandise', datetime('now', 'localtime', '-11 days')),
  (10, 'IN',  14, 'Initial stock from Tacloban General Merchandise', datetime('now', 'localtime', '-10 days')),
  (11, 'IN',  22, 'Initial stock from Tacloban General Merchandise', datetime('now', 'localtime', '-9 days')),
  (12, 'IN',  35, 'Initial stock from Tacloban General Merchandise', datetime('now', 'localtime', '-8 days')),
  (1,  'OUT', 12, 'Counter sales', datetime('now', 'localtime', '-6 days')),
  (3,  'OUT', 20, 'Expired stock pulled out', datetime('now', 'localtime', '-4 days')),
  (8,  'OUT', 10, 'Defective units returned to supplier', datetime('now', 'localtime', '-2 days'));
