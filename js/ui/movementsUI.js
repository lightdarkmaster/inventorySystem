// Stock Movements page: record Stock In / Stock Out and browse the history.
import { Notifier } from '../utils/Notifier.js';
import { escapeHtml, formatDateTime, formatQty } from '../utils/formatters.js';
import { $, setBusy, setFormError, setText, showEmptyRow } from './dom.js';

let productService = null;
let transactionService = null;
let onDataChanged = null;
let initialized = false;

export function initMovements({
  productService: productApi,
  transactionService: transactionApi,
  onDataChanged: changed
}) {
  productService = productApi;
  transactionService = transactionApi;
  onDataChanged = changed;

  if (initialized) return;
  initialized = true;
  bindEvents();
  updateSummary();
}

// Rebuilds the product dropdowns after products are added, edited, or deleted.
export function renderMovementProducts() {
  if (!productService) return;

  const products = productService.getInventory().products;

  for (const selector of ['#movement-product', '#filter-movement-product']) {
    const select = $(selector);
    if (!select) continue;

    const selected = select.value;
    const allOption =
      selector === '#movement-product'
        ? '<option value="">Select a product…</option>'
        : '<option value="">All products</option>';

    select.innerHTML =
      allOption +
      products
        .map(
          (product) =>
            `<option value="${product.id}">${escapeHtml(product.name)} (${escapeHtml(product.sku)}) — ${formatQty(product.quantity)} in stock</option>`
        )
        .join('');

    const exists = [...select.options].some((option) => option.value === selected);
    select.value = exists ? selected : '';
  }

  updateSummary();
}

export async function renderMovements(filters = readFilters()) {
  if (!transactionService) return;

  const tbody = $('#movements-body');
  if (!tbody) return;

  setText('#movement-result-count', 'Loading movements…');

  try {
    const movements = await transactionService.list(filters);

    setText('#movement-result-count', `Showing ${movements.length} movement(s)`);

    if (movements.length === 0) {
      showEmptyRow(
        tbody,
        5,
        'No stock movements match these filters. Record one using the form above.'
      );
      return;
    }

    tbody.innerHTML = movements.map(movementRow).join('');
  } catch (error) {
    setText('#movement-result-count', 'Could not load movements.');
    showEmptyRow(tbody, 5, error.message);
    Notifier.error(error.message);
  }
}

function movementRow(movement) {
  const isIn = movement.isStockIn;
  const badgeClass = isIn ? 'success' : 'danger';
  const sign = isIn ? '+' : '−';

  return `
    <tr>
      <td>${escapeHtml(formatDateTime(movement.createdAt))}</td>
      <td>
        <div class="cell-title">${escapeHtml(movement.productName)}</div>
        <div class="cell-sub">${escapeHtml(movement.productSku)}</div>
      </td>
      <td><span class="badge ${badgeClass}">${movement.type}</span></td>
      <td class="num">${sign}${formatQty(movement.quantity)}</td>
      <td>${escapeHtml(movement.remarks || '—')}</td>
    </tr>
  `;
}

function readFilters() {
  return {
    productId: $('#filter-movement-product')?.value ?? '',
    type: $('#filter-movement-type')?.value ?? '',
    from: $('#filter-movement-from')?.value ?? '',
    to: $('#filter-movement-to')?.value ?? ''
  };
}

function clearFilters() {
  for (const selector of [
    '#filter-movement-product',
    '#filter-movement-type',
    '#filter-movement-from',
    '#filter-movement-to'
  ]) {
    const element = $(selector);
    if (element) element.value = '';
  }

  renderMovements();
}

function selectedType() {
  return document.querySelector('input[name="movement-type"]:checked')?.value ?? 'IN';
}

function updateSummary() {
  const summary = $('#movement-summary');
  if (!summary) return;

  const productId = $('#movement-product')?.value;
  const product = productId ? productService?.findById(productId) : null;

  if (!product) {
    summary.textContent = 'Select a product to see its current stock.';
    summary.classList.remove('form-error');
    return;
  }

  const type = selectedType();
  const quantity = Number($('#movement-quantity')?.value ?? 0);

  let text = `${product.name} · ${product.getStockStatus()} · ${formatQty(product.quantity)} unit(s) on hand`;

  if (type === 'OUT' && Number.isFinite(quantity) && quantity > 0) {
    const remaining = product.quantity - quantity;
    text += ` · after stock-out: ${formatQty(remaining)}`;
    summary.classList.toggle('form-error', remaining < 0);
  } else {
    summary.classList.remove('form-error');
  }

  summary.textContent = text;
}

async function handleSubmit(event) {
  event.preventDefault();

  const errorElement = $('#movement-error');
  const submitButton = $('#movement-submit');
  const productId = $('#movement-product').value;
  const quantity = $('#movement-quantity').value;
  const remarks = $('#movement-remarks').value;
  const type = selectedType();

  setFormError(errorElement, '');
  setBusy(submitButton, true, 'Recording…');

  try {
    if (!productId) throw new Error('Select a product first.');

    if (type === 'IN') {
      await transactionService.stockIn(productId, quantity, remarks);
      Notifier.success('Stock-in recorded successfully.');
    } else {
      await transactionService.stockOut(productId, quantity, remarks);
      Notifier.success('Stock-out recorded successfully.');
    }

    $('#movement-quantity').value = '';
    $('#movement-remarks').value = '';
    updateSummary();

    // Reload products, suppliers, dashboard, and the movement history.
    await onDataChanged?.();
  } catch (error) {
    setFormError(errorElement, error.message);
    Notifier.error(error.message);
  } finally {
    setBusy(submitButton, false);
  }
}

function bindEvents() {
  $('#movement-form')?.addEventListener('submit', handleSubmit);
  $('#movement-product')?.addEventListener('change', updateSummary);
  $('#movement-quantity')?.addEventListener('input', updateSummary);

  for (const radio of document.querySelectorAll('input[name="movement-type"]')) {
    radio.addEventListener('change', updateSummary);
  }

  $('#movement-filter-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    renderMovements();
  });

  $('#clear-movement-filters')?.addEventListener('click', clearFilters);
}
