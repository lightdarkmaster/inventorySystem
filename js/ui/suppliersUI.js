// Suppliers page: table rendering and add / edit / delete dialogs.
import { Notifier } from '../utils/Notifier.js';
import { escapeHtml } from '../utils/formatters.js';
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

let supplierService = null;
let onDataChanged = null;
let editingId = null;
let initialized = false;

export function initSuppliers({ supplierService: supplierApi, onDataChanged: changed }) {
  supplierService = supplierApi;
  onDataChanged = changed;

  if (initialized) return;
  initialized = true;
  bindEvents();
}

export function renderSuppliers() {
  const tbody = $('#suppliers-body');
  if (!tbody || !supplierService) return;

  const suppliers = supplierService.getAll();
  setText('#supplier-result-count', `${suppliers.length} supplier(s)`);

  if (suppliers.length === 0) {
    showEmptyRow(tbody, 6, 'No suppliers yet. Click "Add supplier" to create the first one.');
    return;
  }

  tbody.innerHTML = suppliers.map(supplierRow).join('');
}

function supplierRow(supplier) {
  const count = supplier.productCount;
  const countBadge = count === 0
    ? '<span class="badge neutral">None</span>'
    : `<span class="badge info">${count}</span>`;

  return `
    <tr>
      <td>
        <div class="cell-title">${escapeHtml(supplier.name)}</div>
        <div class="cell-sub">${escapeHtml(supplier.address || 'No address recorded')}</div>
      </td>
      <td>${escapeHtml(supplier.contactPerson || '—')}</td>
      <td>${escapeHtml(supplier.phone || '—')}</td>
      <td>${escapeHtml(supplier.email || '—')}</td>
      <td class="num">${countBadge}</td>
      <td class="actions-col">
        <div class="row-actions">
          <button class="button small ghost" type="button" data-action="edit" data-id="${supplier.id}">Edit</button>
          <button class="button small danger-ghost" type="button" data-action="delete" data-id="${supplier.id}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function openSupplierDialog(supplier = null) {
  editingId = supplier?.id ?? null;

  $('#supplier-form').reset();
  setFormError($('#supplier-form-error'), '');

  setText('#supplier-dialog-title', supplier ? 'Edit supplier' : 'Add supplier');
  setText('#supplier-save', supplier ? 'Save changes' : 'Save supplier');

  if (supplier) {
    $('#supplier-name').value = supplier.name;
    $('#supplier-contact').value = supplier.contactPerson;
    $('#supplier-phone').value = supplier.phone;
    $('#supplier-email').value = supplier.email;
    $('#supplier-address').value = supplier.address;
  }

  openDialog('supplier-dialog');
  $('#supplier-name').focus();
}

function closeSupplierDialog() {
  closeDialog('supplier-dialog');
  $('#supplier-form').reset();
  setFormError($('#supplier-form-error'), '');
  editingId = null;
}

function readSupplierForm() {
  return {
    name: $('#supplier-name').value,
    contactPerson: $('#supplier-contact').value,
    phone: $('#supplier-phone').value,
    email: $('#supplier-email').value,
    address: $('#supplier-address').value
  };
}

async function handleSubmit(event) {
  event.preventDefault();

  const errorElement = $('#supplier-form-error');
  const saveButton = $('#supplier-save');
  setFormError(errorElement, '');
  setBusy(saveButton, true, editingId ? 'Saving…' : 'Creating…');

  try {
    const form = readSupplierForm();

    if (editingId) {
      await supplierService.update(editingId, form);
      Notifier.success('Supplier updated successfully.');
    } else {
      await supplierService.create(form);
      Notifier.success('Supplier added successfully.');
    }

    closeSupplierDialog();
    await onDataChanged?.();
  } catch (error) {
    setFormError(errorElement, error.message);
    Notifier.error(error.message);
  } finally {
    setBusy(saveButton, false);
  }
}

function handleTableClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const supplier = supplierService.findById(Number(button.dataset.id));
  if (!supplier) {
    Notifier.error('Supplier not found. Reload the page and try again.');
    return;
  }

  if (button.dataset.action === 'edit') {
    openSupplierDialog(supplier);
    return;
  }

  askConfirmation({
    title: 'Delete supplier?',
    message: `Delete "${supplier.name}"? Suppliers that still have products cannot be deleted.`,
    confirmLabel: 'Delete supplier',
    onConfirm: async () => {
      try {
        await supplierService.remove(supplier.id);
        Notifier.success(`"${supplier.name}" deleted.`);
        await onDataChanged?.();
      } catch (error) {
        // The server returns 409 with a friendly explanation when products exist.
        Notifier.error(error.message);
      }
    }
  });
}

function bindEvents() {
  $('#add-supplier-button')?.addEventListener('click', () => openSupplierDialog());
  $('#suppliers-body')?.addEventListener('click', handleTableClick);
  $('#supplier-form')?.addEventListener('submit', handleSubmit);
  $('#supplier-cancel')?.addEventListener('click', closeSupplierDialog);

  $('#supplier-dialog .icon-button')?.addEventListener('click', closeSupplierDialog);
  $('#supplier-dialog')?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeSupplierDialog();
  });
}
