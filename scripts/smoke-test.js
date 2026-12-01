// Run with: npm run test:api
// Requires the server to be running in another terminal: npm start
// The suite creates its own product/supplier, then deletes them, so seed data
// stays intact even when every test passes.
const BASE_URL = (process.env.API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const API = `${BASE_URL}/api`;
const suffix = Date.now().toString(36).toUpperCase().slice(-6);
const testSku = `TST-SMK-${suffix}`;
const testSupplierName = `Smoke Test Supplier ${suffix}`;

let pass = 0;
let fail = 0;

async function check(label, callback) {
  try {
    await callback();
    pass += 1;
    console.log(`PASS  ${label}`);
  } catch (error) {
    fail += 1;
    console.log(`FAIL  ${label} -> ${error.message}`);
  }
}

function equal(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label ?? 'value'}: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

function match(value, pattern, label) {
  if (!pattern.test(String(value))) {
    throw new Error(`${label ?? 'value'}: "${value}" did not match ${pattern}`);
  }
}

async function api(path, { method = 'GET', body, rawBody, headers = {} } = {}) {
  const options = { method, headers: { ...headers } };

  if (rawBody !== undefined) {
    options.body = rawBody;
    options.headers['Content-Type'] = 'application/json';
  } else if (body !== undefined) {
    options.body = JSON.stringify(body);
    options.headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API}${path}`, options);
  const text = await response.text();

  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }

  return { status: response.status, body: parsed, headers: response.headers };
}

// Removes leftovers from a previous interrupted run.
async function cleanup() {
  const products = await api('/products').catch(() => ({ body: [] }));
  for (const product of (products.body ?? []).filter((row) => String(row.sku).startsWith('TST-SMK-'))) {
    await api(`/products/${product.id}`, { method: 'DELETE' }).catch(() => {});
  }

  const suppliers = await api('/suppliers').catch(() => ({ body: [] }));
  for (const supplier of (suppliers.body ?? []).filter((row) =>
    String(row.name).startsWith('Smoke Test Supplier')
  )) {
    await api(`/suppliers/${supplier.id}`, { method: 'DELETE' }).catch(() => {});
  }
}

await cleanup();

let productId = null;
let supplierId = null;

try {
  // ---------- Health and static frontend ----------
  await check('health endpoint reports the database counts', async () => {
    const response = await api('/health');
    equal(response.status, 200);
    equal(response.body.ok, true);
    equal(typeof response.body.counts.products, 'number');
  });

  await check('frontend HTML is served at the root URL', async () => {
    const response = await fetch(BASE_URL);
    const html = await response.text();
    equal(response.status, 200);
    match(html, /Inventory Management System/, 'page title');
    match(html, /\/js\/main\.js/, 'module entry point');
  });

  await check('frontend JavaScript module is served', async () => {
    const response = await fetch(`${BASE_URL}/js/main.js`);
    const script = await response.text();
    equal(response.status, 200);
    match(script, /bootstrap\(\)/, 'main module');
  });

  // ---------- Read endpoints ----------
  await check('GET /api/products returns joined supplier fields', async () => {
    const response = await api('/products');
    equal(response.status, 200);
    const sample = response.body[0];
    equal(typeof sample.supplier_name, 'string');
    equal(typeof sample.product_type, 'string');
  });

  await check('GET /api/suppliers returns product_count', async () => {
    const response = await api('/suppliers');
    equal(response.status, 200);
    equal(typeof response.body[0].product_count, 'number');
  });

  await check('GET /api/transactions returns joined product fields', async () => {
    const response = await api('/transactions');
    equal(response.status, 200);
    equal(typeof response.body[0].product_name, 'string');
    equal(typeof response.body[0].product_sku, 'string');
  });

  // ---------- Create product ----------
  await check('POST /api/products creates a product with initial stock', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: testSku.toLowerCase(),
        name: 'Smoke Test Product',
        productType: 'general',
        category: 'Automated Testing',
        unitPrice: 199.5,
        quantity: 5,
        reorderLevel: 2,
        supplierId: 1
      }
    });

    equal(response.status, 201);
    equal(response.body.sku, testSku);
    equal(response.body.quantity, 5);
    equal(response.body.unit_price, 199.5);
    productId = response.body.id;
  });

  await check('initial quantity creates one IN transaction', async () => {
    const response = await api(`/transactions?productId=${productId}`);
    equal(response.status, 200);
    equal(response.body.length, 1);
    equal(response.body[0].type, 'IN');
    equal(response.body[0].quantity, 5);
    equal(response.body[0].remarks, 'Initial stock');
  });

  await check('GET /api/products/:id returns the created product', async () => {
    const response = await api(`/products/${productId}`);
    equal(response.status, 200);
    equal(response.body.name, 'Smoke Test Product');
  });

  // ---------- Product validation ----------
  await check('duplicate SKU returns 409', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: testSku,
        name: 'Duplicate SKU Product',
        productType: 'general',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 409);
    match(response.body.error, /already used/i);
  });

  await check('blank product name returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: `${testSku}-B`,
        name: ' ',
        productType: 'general',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 400);
    match(response.body.error, /Product name is required/i);
  });

  await check('invalid product type returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: `${testSku}-C`,
        name: 'Bad Type',
        productType: 'frozen',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 400);
    match(response.body.error, /perishable, electronic, or general/i);
  });

  await check('perishable without expiry returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: `${testSku}-D`,
        name: 'No Expiry',
        productType: 'perishable',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 400);
    match(response.body.error, /expiry date/i);
  });

  await check('unknown supplier returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: `${testSku}-E`,
        name: 'Bad Supplier',
        productType: 'general',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 999999
      }
    });
    equal(response.status, 400);
    match(response.body.error, /supplier does not exist/i);
  });

  await check('SKU shorter than 3 characters returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      body: {
        sku: 'AB',
        name: 'Short SKU',
        productType: 'general',
        unitPrice: 10,
        quantity: 1,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 400);
    match(response.body.error, /SKU must be 3-30 characters/i);
  });

  // ---------- Update product ----------
  await check('PUT /api/products/:id updates fields but not quantity', async () => {
    const response = await api(`/products/${productId}`, {
      method: 'PUT',
      body: {
        sku: testSku,
        name: 'Smoke Test Product Updated',
        productType: 'general',
        category: 'Automated Testing',
        unitPrice: 250,
        reorderLevel: 2,
        supplierId: 1
      }
    });
    equal(response.status, 200);
    equal(response.body.name, 'Smoke Test Product Updated');
    equal(response.body.unit_price, 250);
    equal(response.body.quantity, 5);
  });

  await check('PUT unknown product returns 404', async () => {
    const response = await api('/products/999999', {
      method: 'PUT',
      body: {
        sku: `${testSku}-F`,
        name: 'Missing Product',
        productType: 'general',
        unitPrice: 10,
        reorderLevel: 1,
        supplierId: 1
      }
    });
    equal(response.status, 404);
    match(response.body.error, /not found/i);
  });

  // ---------- Stock movements ----------
  await check('stock-out updates quantity and records an OUT row', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId, type: 'OUT', quantity: 2, remarks: 'Smoke test sale' }
    });
    equal(response.status, 201);
    equal(response.body.transaction.type, 'OUT');
    equal(response.body.product.quantity, 3);
  });

  await check('insufficient stock returns 400 and leaves quantity unchanged', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId, type: 'OUT', quantity: 999, remarks: 'Should fail' }
    });
    equal(response.status, 400);
    match(response.body.error, /Insufficient stock/i);

    const product = await api(`/products/${productId}`);
    equal(product.body.quantity, 3);
  });

  await check('stock-in increases quantity', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId, type: 'IN', quantity: 10, remarks: 'Smoke test restock' }
    });
    equal(response.status, 201);
    equal(response.body.product.quantity, 13);
  });

  await check('zero quantity is rejected', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId, type: 'OUT', quantity: 0 }
    });
    equal(response.status, 400);
    match(response.body.error, /1 or greater/i);
  });

  await check('movement for an unknown product returns 404', async () => {
    const response = await api('/transactions', {
      method: 'POST',
      body: { productId: 999999, type: 'IN', quantity: 1 }
    });
    equal(response.status, 404);
    match(response.body.error, /Product not found/i);
  });

  await check('history filters by product and type', async () => {
    const all = await api(`/transactions?productId=${productId}`);
    equal(all.body.length, 3);

    const outs = await api(`/transactions?productId=${productId}&type=OUT`);
    equal(outs.body.length, 1);
    equal(outs.body[0].type, 'OUT');
  });

  await check('history limit returns the newest rows', async () => {
    const response = await api('/transactions?limit=2');
    equal(response.status, 200);
    equal(response.body.length, 2);
  });

  await check('invalid movement type filter returns 400', async () => {
    const response = await api('/transactions?type=MOVE');
    equal(response.status, 400);
    match(response.body.error, /IN or OUT/i);
  });

  await check('invalid date filter returns 400', async () => {
    const response = await api('/transactions?from=2026-13-40');
    equal(response.status, 400);
    match(response.body.error, /YYYY-MM-DD/i);
  });

  // ---------- Suppliers ----------
  await check('POST /api/suppliers creates a supplier', async () => {
    const response = await api('/suppliers', {
      method: 'POST',
      body: {
        name: testSupplierName,
        contactPerson: 'Smoke Tester',
        phone: '0917-000-1234',
        email: 'smoke@example.com',
        address: 'Tacloban City'
      }
    });
    equal(response.status, 201);
    equal(response.body.name, testSupplierName);
    equal(response.body.product_count, 0);
    supplierId = response.body.id;
  });

  await check('duplicate supplier name is case-insensitive', async () => {
    const response = await api('/suppliers', {
      method: 'POST',
      body: { name: testSupplierName.toLowerCase() }
    });
    equal(response.status, 409);
    match(response.body.error, /already exists/i);
  });

  await check('PUT /api/suppliers/:id updates the supplier', async () => {
    const response = await api(`/suppliers/${supplierId}`, {
      method: 'PUT',
      body: {
        name: testSupplierName,
        contactPerson: 'Updated Tester',
        phone: '0917-000-5678',
        email: 'updated@example.com',
        address: 'Palo, Leyte'
      }
    });
    equal(response.status, 200);
    equal(response.body.contact_person, 'Updated Tester');
    equal(response.body.phone, '0917-000-5678');
  });

  await check('invalid supplier email returns 400', async () => {
    const response = await api('/suppliers', {
      method: 'POST',
      body: { name: `${testSupplierName} Bad Email`, email: 'not-an-email' }
    });
    equal(response.status, 400);
    match(response.body.error, /Email address format/i);
  });

  await check('supplier with products cannot be deleted (409)', async () => {
    const response = await api('/suppliers/1', { method: 'DELETE' });
    equal(response.status, 409);
    match(response.body.error, /still linked/i);
  });

  await check('unused supplier can be deleted', async () => {
    const deletedId = supplierId;
    const response = await api(`/suppliers/${deletedId}`, { method: 'DELETE' });
    equal(response.status, 204);
    supplierId = null;

    const missing = await api(`/suppliers/${deletedId}`);
    equal(missing.status, 404);
    match(missing.body.error, /Supplier not found/i);
  });

  // ---------- Delete product ----------
  await check('DELETE /api/products/:id removes product and history', async () => {
    const response = await api(`/products/${productId}`, { method: 'DELETE' });
    equal(response.status, 204);

    const product = await api(`/products/${productId}`);
    equal(product.status, 404);

    const history = await api(`/transactions?productId=${productId}`);
    equal(history.body.length, 0);
    productId = null;
  });

  // ---------- General API errors ----------
  await check('invalid product id returns 400', async () => {
    const response = await api('/products/not-a-number');
    equal(response.status, 400);
    match(response.body.error, /Invalid product id/i);
  });

  await check('unknown product id returns 404', async () => {
    const response = await api('/products/999999');
    equal(response.status, 404);
    match(response.body.error, /Product not found/i);
  });

  await check('malformed JSON returns 400', async () => {
    const response = await api('/products', {
      method: 'POST',
      rawBody: '{"sku": "BROKEN"'
    });
    equal(response.status, 400);
    match(response.body.error, /Invalid JSON/i);
  });

  await check('unknown API route returns 404 JSON', async () => {
    const response = await api('/does-not-exist');
    equal(response.status, 404);
    match(response.body.error, /API route not found/i);
  });

  console.log(`\n${pass} passed, ${fail} failed`);
} catch (error) {
  fail += 1;
  console.error(`\nTest runner crashed: ${error.message}`);
} finally {
  if (productId) await api(`/products/${productId}`, { method: 'DELETE' }).catch(() => {});
  if (supplierId) await api(`/suppliers/${supplierId}`, { method: 'DELETE' }).catch(() => {});
  await cleanup();
  process.exit(fail === 0 ? 0 : 1);
}
