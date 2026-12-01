// Products page: table rendering, search/filter, CRUD dialog, and draft storage.
import { Product } from '../models/Product.js';
import { Notifier } from '../utils/Notifier.js';
import { StorageHelper } from '../utils/StorageHelper.js';
import { escapeHtml, formatPeso, formatQty } from '../utils/formatters.js';
import {
  $,
  askConfirmation,
  closeDialog,
  openDialog,
  setBusy,
  setFormError,
  setText,
  showEmptyRow
} from './dom.js';

const DRAFT_KEY = 'productDraft';
const FILTER_KEY = 'productFilters';

let productService = null;
let supplierService = null;
let onDataChanged = null;
let editingId = null;
let initialized = false;

export function initProducts({ productService: productApi, supplierService: supplierApi, onDataChanged: changed }) {
  productService = productApi;
  supplierService = supplierApi;
  onDataChanged = changed;

  if (initialized) return;
  initialized = true;

  bindEvents();
  restoreFilters();
}

// ---------- Rendering ----------
export function renderProducts() {
  const tbody = $('#products-body');
  if (!tbody || !productService) return;

  const inventory = productService.getInventory();
  const filters = readFilters();

  refreshSupplierFilter();
  const visible = inventory.filterBy(filters);

  setText('#product-result-count', `Showing ${visible.length} of ${inventory.size} product(s)`);

  if (visible.length === 0) {
    showEmptyRow(
      tbody,
      9,
      inventory.size === 0
        ? 'No products yet. Click "Add product" to create the first one.'
        : 'No products match the current search and filters.'
    );
    return;
  }

  tbody.innerHTML = visible.map(productRow).join('');
}

function productRow(product) {
  const status = product.getStockStatus();
  const statusClass = status.startsWith('Out of Stock')
    ? 'danger'
    : status.startsWith('Low Stock')
      ? 'warning'
      : 'success';

  const details = product.getDisplayDetails();
  const badgeClass = detailBadgeClass(product);

  const attributes = details.attributes
    .map(
      (attribute) =>
        `<div class="detail-pair"><span>${escapeHtml(attribute.label)}</span><strong>${escapeHtml(attribute.value)}</strong></div>`
    )
    .join('');

  const badge = details.badge
    ? `<span class="badge ${badgeClass}">${escapeHtml(details.badge)}</span>`
    : '';

  return `
    <tr>
      <td>
        <div class="cell-title">${escapeHtml(product.name)}</div>
        <div class="cell-sub">
          <span>${escapeHtml(product.sku)}</span>
          <span class="type-tag">${escapeHtml(product.typeLabel)}</span>
        </div>
      </td>
      <td>${escapeHtml(product.category || '—')}</td>
      <td>${escapeHtml(product.supplier.name)}</td>
      <td class="num">${formatPeso(product.unitPrice)}</td>
      <td class="num">${formatQty(product.quantity)}</td>
      <td><span class="badge ${statusClass}">${escapeHtml(status)}</span></td>
      <td><div class="details-list">${badge}${attributes}</div></td>
      <td class="num">${formatPeso(product.calculateStockValue())}</td>
      <td class="actions-col">
        <div class="row-actions">
          <button class="button small ghost" type="button" data-action="edit" data-id="${product.id}">Edit</button>
          <button class="button small danger-ghost" type="button" data-action="delete" data-id="${product.id}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function detailBadgeClass(product) {
  if (product.productType !== 'perishable') return 'info';

  const expiry = product.getExpiryStatus();
  if (expiry === 'Expired') return 'danger';
  if (expiry === 'Expiring Soon') return 'warning';
  return 'success';
}

function refreshSupplierFilter() {
  const select = $('#filter-supplier');
  if (!select || !supplierService) return;

  const selected = select.value;
  select.innerHTML = supplierOptions(selected, true);
  select.value = selected;
}

function supplierOptions(selectedId, includeAll) {
  const firstOption = includeAll
    ? '<option value="">All suppliers</option>'
    : '<option value="">Select a supplier…</option>';

  const options = (supplierService?.getAll() ?? [])
    .map(
      (supplier) =>
        `<option value="${supplier.id}" data-name="${escapeHtml(supplier.name)}"${
          String(supplier.id) === String(selectedId) ? ' selected' : ''
        }>${escapeHtml(supplier.name)}</option>`
    )
    .join('');

  return firstOption + options;
}

// ---------- Search / filters ----------
function readFilters() {
  return {
    keyword: $('#product-search')?.value ?? '',
    productType: $('#filter-type')?.value ?? '',
    supplierId: $('#filter-supplier')?.value ?? '',
    stockStatus: $('#filter-status')?.value ?? '',
    expiryStatus: $('#filter-expiry')?.value ?? ''
  };
}

function handleFilterChange() {
  StorageHelper.set(FILTER_KEY, readFilters());
  renderProducts();
}

function restoreFilters() {
  const saved = StorageHelper.get(FILTER_KEY, null);
  if (!saved || typeof saved !== 'object') return;

  $('#product-search').value = saved.keyword ?? '';
  setSelectValue('#filter-type', saved.productType);
  setSelectValue('#filter-status', saved.stockStatus);
  setSelectValue('#filter-expiry', saved.expiryStatus);

  // Supplier options must exist before the saved value can be selected.
  const supplierFilter = $('#filter-supplier');
  supplierFilter.innerHTML = supplierOptions(saved.supplierId, true);
  supplierFilter.value = saved.supplierId ?? '';
}

function setSelectValue(selector, value) {
  const select = $(selector);
  if (!select || value === undefined || value === null) return;

  const exists = [...select.options].some((option) => option.value === String(value));
  if (exists) select.value = String(value);
}

function clearFilters() {
  $('#product-search').value = '';
  for (const selector of ['#filter-type', '#filter-supplier', '#filter-status', '#filter-expiry']) {
    const element = $(selector);
    if (element) element.value = '';
  }

  StorageHelper.remove(FILTER_KEY);
  renderProducts();
}

// ---------- Product dialog ----------
function openProductDialog(product = null) {
  editingId = product?.id ?? null;

  const form = $('#product-form');
  form.reset();
  setFormError($('#product-form-error'), '');
  $('#draft-note').hidden = true;

  const supplierSelect = $('#product-supplier');
  supplierSelect.innerHTML = supplierOptions(product?.supplier.id ?? '', false);

  setText('#product-dialog-title', product ? 'Edit product' : 'Add product');
  setText('#product-save', product ? 'Save changes' : 'Save product');

  const quantityInput = $('#product-quantity');
  quantityInput.disabled = Boolean(product);
  setText(
    '#quantity-hint',
    product
      ? 'Use Stock Movements to change quantity.'
      : 'Initial stock is recorded as a stock-in transaction.'
  );

  if (product) {
    $('#product-sku').value = product.sku;
    $('#product-name').value = product.name;
    $('#product-type').value = product.productType;
    $('#product-category').value = product.category;
    $('#product-price').value = product.unitPrice;
    $('#product-quantity').value = product.quantity;
    $('#product-reorder').value = product.reorderLevel;
    $('#product-expiry').value = product.expiryDate ?? '';
    $('#product-warranty').value = product.warrantyMonths ?? 0;
  } else {
    $('#product-type').value = 'general';
    $('#product-reorder').value = String(Product.LOW_STOCK_DEFAULT);
    $('#product-quantity').value = '0';
    $('#product-warranty').value = '0';

    const draft = StorageHelper.get(DRAFT_KEY, null);
    if (draft && typeof draft === 'object') {
      applyDraft(draft);
      $('#draft-note').hidden = false;
    }
  }

  toggleTypeFields();
  openDialog('product-dialog');
  $('#product-sku').focus();
}

function applyDraft(draft) {
  $('#product-sku').value = draft.sku ?? '';
  $('#product-name').value = draft.name ?? '';
  $('#product-type').value = draft.productType ?? 'general';
  $('#product-category').value = draft.category ?? '';
  $('#product-price').value = draft.unitPrice ?? '';
  $('#product-quantity').value = draft.quantity ?? '0';
  $('#product-reorder').value = draft.reorderLevel ?? String(Product.LOW_STOCK_DEFAULT);
  $('#product-expiry').value = draft.expiryDate ?? '';
  $('#product-warranty').value = draft.warrantyMonths ?? '0';

  const supplierSelect = $('#product-supplier');
  const exists = [...supplierSelect.options].some((option) => option.value === String(draft.supplierId));
  supplierSelect.value = exists ? String(draft.supplierId) : '';
}

function closeProductDialog() {
  closeDialog('product-dialog');
  StorageHelper.remove(DRAFT_KEY);
  editingId = null;
  setFormError($('#product-form-error'), '');
  $('#draft-note').hidden = true;
  $('#product-form').reset();
}

function discardDraft() {
  StorageHelper.remove(DRAFT_KEY);
  $('#draft-note').hidden = true;
  $('#product-form').reset();
  $('#product-type').value = 'general';
  $('#product-quantity').value = '0';
  $('#product-reorder').value = String(Product.LOW_STOCK_DEFAULT);
  $('#product-warranty').value = '0';
  toggleTypeFields();
  setFormError($('#product-form-error'), '');
  Notifier.info('Draft cleared.');
}

function toggleTypeFields() {
  const type = $('#product-type').value;
  $('#expiry-field').hidden = type !== 'perishable';
  $('#warranty-field').hidden = type !== 'electronic';
}

function readProductForm() {
  const supplierSelect = $('#product-supplier');
  const selectedOption = supplierSelect.selectedOptions[0];

  return {
    sku: $('#product-sku').value,
    name: $('#product-name').value,
    productType: $('#product-type').value,
    category: $('#product-category').value,
    unitPrice: $('#product-price').value,
    quantity: $('#product-quantity').value,
    reorderLevel: $('#product-reorder').value,
    supplierId: supplierSelect.value,
    supplierName: selectedOption?.dataset.name ?? '',
    expiryDate: $('#product-expiry').value,
    warrantyMonths: $('#product-warranty').value
  };
}

function saveDraft() {
  if (editingId) return;

  const data = readProductForm();
  const hasContent =
    ['sku', 'name', 'category', 'unitPrice', 'supplierId', 'expiryDate'].some(
      (key) => String(data[key] ?? '').trim() !== ''
    ) ||
    Number(data.quantity) > 0 ||
    Number(data.reorderLevel) !== Product.LOW_STOCK_DEFAULT ||
    data.productType !== 'general';

  if (hasContent) {
    StorageHelper.set(DRAFT_KEY, data);
  } else {
    StorageHelper.remove(DRAFT_KEY);
  }
}

async function handleSubmit(event) {
  event.preventDefault();

  const errorElement = $('#product-form-error');
  const saveButton = $('#product-save');
  setFormError(errorElement, '');
  setBusy(saveButton, true, editingId ? 'Saving…' : 'Creating…');

  try {
    const formData = readProductForm();

    if (editingId) {
      await productService.update(editingId, formData);
      Notifier.success('Product updated successfully.');
    } else {
      await productService.create(formData);
      StorageHelper.remove(DRAFT_KEY);
      Notifier.success('Product added successfully.');
    }

    editingId = null;
    closeDialog('product-dialog');
    $('#draft-note').hidden = true;
    onDataChanged?.();
  } catch (error) {
    setFormError(errorElement, error.message);
    Notifier.error(error.message);
  } finally {
    setBusy(saveButton, false);
  }
}

// ---------- Table actions ----------
function handleTableClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const product = productService.findById(Number(button.dataset.id));
  if (!product) {
    Notifier.error('Product not found. Reload the page and try again.');
    return;
  }

  if (button.dataset.action === 'edit') {
    openProductDialog(product);
    return;
  }

  askConfirmation({
    title: 'Delete product?',
    message: `Delete "${product.name}" (${product.sku})? Its stock movement history will also be removed.`,
    confirmLabel: 'Delete product',
    onConfirm: async () => {
      try {
        await productService.remove(product.id);
        Notifier.success(`"${product.name}" deleted.`);
        onDataChanged?.();
      } catch (error) {
        Notifier.error(error.message);
      }
    }
  });
}

// ---------- Event wiring ----------
function bindEvents() {
  $('#product-search')?.addEventListener('input', handleFilterChange);

  for (const selector of ['#filter-type', '#filter-supplier', '#filter-status', '#filter-expiry']) {
    $(selector)?.addEventListener('change', handleFilterChange);
  }

  $('#clear-filters')?.addEventListener('click', clearFilters);
  $('#add-product-button')?.addEventListener('click', () => openProductDialog());

  $('#products-body')?.addEventListener('click', handleTableClick);

  $('#product-form')?.addEventListener('submit', handleSubmit);
  $('#product-form')?.addEventListener('input', saveDraft);
  $('#product-type')?.addEventListener('change', toggleTypeFields);

  $('#generate-sku')?.addEventListener('click', () => {
    const prefix = Product.PREFIX_BY_TYPE[$('#product-type').value] ?? 'GEN';
    $('#product-sku').value = Product.generateSku(prefix);
    saveDraft();
  });

  $('#product-cancel')?.addEventListener('click', closeProductDialog);
  $('#product-dialog .icon-button')?.addEventListener('click', closeProductDialog);
  $('#discard-draft')?.addEventListener('click', discardDraft);

  $('#product-dialog')?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeProductDialog();
  });
}

// Reuse the supplier list when it changes (called by main after supplier edits).
export function refreshProductSupplierOptions() {
  refreshSupplierFilter();
}
