// Dashboard: headline statistics, low-stock alerts, and recent movements.
import { escapeHtml, formatDateTime, formatPeso, formatQty } from '../utils/formatters.js';
import { $, setText, showEmptyRow } from './dom.js';

let productService = null;
let transactionService = null;

export function initDashboard({
  productService: productApi,
  transactionService: transactionApi
}) {
  productService = productApi;
  transactionService = transactionApi;
}

export async function renderDashboard() {
  if (!productService) return;

  const inventory = productService.getInventory();
  const lowStock = inventory.getLowStockProducts();
  const expiring = inventory.getExpiringProducts();

  setText('#stat-products', formatQty(inventory.size));
  setText('#stat-products-meta', `${formatQty(inventory.getTotalUnits())} unit(s) on hand`);
  setText('#stat-total-value', formatPeso(inventory.getTotalValue()));
  setText('#stat-low-stock', formatQty(lowStock.length));
  setText('#stat-expiring', formatQty(expiring.length));

  renderLowStock(lowStock);
  await renderRecentMovements();
}

function renderLowStock(lowStock) {
  const list = $('#low-stock-list');
  if (!list) return;

  setText('#low-stock-count', formatQty(lowStock.length));

  if (lowStock.length === 0) {
    list.innerHTML = '<li class="empty-state">Every product is above its reorder level.</li>';
    return;
  }

  list.innerHTML = lowStock
    .map(
      (product) => `
        <li class="alert-item">
          <div>
            <strong>${escapeHtml(product.name)}</strong>
            <span class="alert-meta">
              ${escapeHtml(product.sku)} · ${formatQty(product.quantity)} left · reorder at ${formatQty(product.reorderLevel)}
            </span>
          </div>
          <button class="button small ghost" type="button" data-go-tab="movements">Restock</button>
        </li>
      `
    )
    .join('');
}

async function renderRecentMovements() {
  const tbody = $('#recent-transactions-body');
  if (!tbody || !transactionService) return;

  try {
    const movements = await transactionService.recent(6);

    if (movements.length === 0) {
      showEmptyRow(tbody, 4, 'No stock movements recorded yet.');
      return;
    }

    tbody.innerHTML = movements
      .map(
        (movement) => `
          <tr>
            <td>${escapeHtml(formatDateTime(movement.createdAt))}</td>
            <td>${escapeHtml(movement.productName)}</td>
            <td><span class="badge ${movement.isStockIn ? 'success' : 'danger'}">${movement.type}</span></td>
            <td class="num">${formatQty(movement.quantity)}</td>
          </tr>
        `
      )
      .join('');
  } catch (error) {
    showEmptyRow(tbody, 4, error.message);
  }
}
