// Shared DOM helpers used by every UI module.
import { escapeHtml } from '../utils/formatters.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function setText(selector, value) {
  const element = $(selector);
  if (element) element.textContent = value;
}

export function showEmptyRow(tbody, columns, message) {
  if (!tbody) return;
  tbody.innerHTML = `<tr><td class="empty-state" colspan="${columns}">${escapeHtml(message)}</td></tr>`;
}

export function setFormError(element, message) {
  if (!element) return;
  element.textContent = message ?? '';
  element.hidden = !message;
}

export function setBusy(button, isBusy, busyLabel = 'Saving…') {
  if (!button) return;

  if (isBusy) {
    button.dataset.originalLabel = button.textContent;
    button.textContent = busyLabel;
    button.disabled = true;
  } else {
    if (button.dataset.originalLabel) {
      button.textContent = button.dataset.originalLabel;
      delete button.dataset.originalLabel;
    }
    button.disabled = false;
  }
}

export function openDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog && !dialog.open) dialog.showModal();
}

export function closeDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog?.open) dialog.close();
}

// Shared confirmation dialog. onConfirm runs after the dialog closes.
let confirmHandler = null;

export function askConfirmation({ title, message, confirmLabel = 'Confirm', onConfirm }) {
  setText('#confirm-title', title);
  setText('#confirm-message', message);

  const acceptButton = $('#confirm-accept');
  if (acceptButton) acceptButton.textContent = confirmLabel;

  confirmHandler = onConfirm;
  openDialog('confirm-dialog');
}

export function initDialogs() {
  $('#confirm-cancel')?.addEventListener('click', () => closeDialog('confirm-dialog'));

  $('#confirm-accept')?.addEventListener('click', async () => {
    const handler = confirmHandler;
    confirmHandler = null;
    closeDialog('confirm-dialog');
    if (handler) await handler();
  });
}
