// Reports: inventory valuation, low-stock list, and expiry list.
import { escapeHtml, formatDate, formatPeso, formatQty } from '../utils/formatters.js';
import { $, setText, showEmptyRow } from './dom.js';

let productService = null;

export function initReports({ productService: productApi }) {
  productService = productApi;
}

export function renderReports() {
  if (!productService) return;

  const inventory = productService.getInventory();
  const totals = inventory.getValueByType();

  setText('#report-total-value', formatPeso(inventory.getTotalValue()));
  setText('#report-perishable-value', formatPeso(totals.perishable));
  setText('#report-electronic-value', formatPeso(totals.electronic));
  setText('#report-general-value', formatPeso(totals.general));

  renderValuation(inventory.products);
  renderLowStock(inventory.getLowStockProducts());
  renderExpiring(inventory.getExpiringProducts());
}

function renderValuation(products) {
  const tbody = $('#valuation-body');
  if (!tbody) return;

  setText('#valuation-count', formatQty(products.length));

  if (products.length === 0) {
    showEmptyRow(tbody, 6, 'No products to value yet.');
    return;
  }

  tbody.innerHTML = products
    .map((product) => {
      const details = product.getDisplayDetails();

      return `
        <tr>
          <td>
            <div class="cell-title">${escapeHtml(product.name)}</div>
            <div class="cell-sub">${escapeHtml(product.sku)}</div>
          </td>
          <td><span class="type-tag">${escapeHtml(product.typeLabel)}</span></td>
          <td class="num">${formatQty(product.quantity)}</td>
          <td class="num">${formatPeso(product.unitPrice)}</td>
          <td class="num">${formatPeso(product.calculateStockValue())}</td>
          <td class="cell-sub">${escapeHtml(details.valuationNote)}</td>
        </tr>
      `;
    })
    .join('');
}

function renderLowStock(lowStock) {
  const tbody = $('#report-low-stock-body');
  if (!tbody) return;

  setText('#report-low-stock-count', formatQty(lowStock.length));

  if (lowStock.length === 0) {
    showEmptyRow(tbody, 4, 'No products are at or below their reorder level.');
    return;
  }

  tbody.innerHTML = lowStock
    .map(
      (product) => `
        <tr>
          <td>
            <div class="cell-title">${escapeHtml(product.name)}</div>
            <div class="cell-sub">${escapeHtml(product.sku)}</div>
          </td>
          <td class="num">${formatQty(product.quantity)}</td>
          <td class="num">${formatQty(product.reorderLevel)}</td>
          <td>${escapeHtml(product.supplier.name)}</td>
        </tr>
      `
    )
    .join('');
}

function renderExpiring(expiring) {
  const tbody = $('#report-expiring-body');
  if (!tbody) return;

  setText('#report-expiring-count', formatQty(expiring.length));

  if (expiring.length === 0) {
    showEmptyRow(tbody, 4, 'No perishable products are expired or expiring soon.');
    return;
  }

  tbody.innerHTML = expiring
    .map((product) => {
      const status = product.getExpiryStatus();
      const badgeClass = status === 'Expired' ? 'danger' : 'warning';

      return `
        <tr>
          <td>
            <div class="cell-title">${escapeHtml(product.name)}</div>
            <div class="cell-sub">${escapeHtml(product.sku)}</div>
          </td>
          <td>${escapeHtml(formatDate(product.expiryDate))}</td>
          <td><span class="badge ${badgeClass}">${escapeHtml(status)}</span></td>
          <td class="num">${formatQty(product.quantity)}</td>
        </tr>
      `;
    })
    .join('');
}
