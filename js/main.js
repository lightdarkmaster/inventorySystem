// Application entry point.
// Wires services, UI modules, tabs, theme, and the initial data load together.
import { apiClient } from './database/ApiClient.js';
import { ProductService } from './services/ProductService.js';
import { SupplierService } from './services/SupplierService.js';
import { TransactionService } from './services/TransactionService.js';
import { Notifier } from './utils/Notifier.js';
import { StorageHelper } from './utils/StorageHelper.js';
import { initDashboard, renderDashboard } from './ui/dashboardUI.js';
import { initDialogs } from './ui/dom.js';
import { initMovements, renderMovementProducts, renderMovements } from './ui/movementsUI.js';
import { initProducts, renderProducts } from './ui/productsUI.js';
import { initReports, renderReports } from './ui/reportsUI.js';
import { initSuppliers, renderSuppliers } from './ui/suppliersUI.js';

const THEME_KEY = 'theme';

const productService = new ProductService();
const supplierService = new SupplierService();
const transactionService = new TransactionService(productService);

// ---------- Theme ----------
function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  const button = document.querySelector('#theme-toggle');
  if (button) button.textContent = next === 'dark' ? 'Light mode' : 'Dark mode';
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  StorageHelper.set(THEME_KEY, next);
  applyTheme(next);
}

// ---------- Tabs ----------
function switchTab(name) {
  const tabExists = Boolean(document.querySelector(`.tab[data-tab="${name}"]`));
  if (!tabExists) return;

  for (const tab of document.querySelectorAll('.tab[data-tab]')) {
    tab.classList.toggle('is-active', tab.dataset.tab === name);
  }

  for (const panel of document.querySelectorAll('.panel[data-panel]')) {
    panel.classList.toggle('is-active', panel.dataset.panel === name);
  }
}

function bindNavigation() {
  document.querySelector('.tabs')?.addEventListener('click', (event) => {
    const tab = event.target.closest('.tab[data-tab]');
    if (tab) switchTab(tab.dataset.tab);
  });

  // Buttons such as "View all" and "Restock" can jump to another section.
  document.addEventListener('click', (event) => {
    const jump = event.target.closest('[data-go-tab]');
    if (jump) switchTab(jump.dataset.goTab);
  });
}

// ---------- Database status ----------
function setDbStatus(isOnline, text) {
  const status = document.querySelector('#db-status');
  const label = document.querySelector('#db-status-text');
  if (!status || !label) return;

  status.classList.toggle('is-online', isOnline);
  status.classList.toggle('is-offline', !isOnline);
  label.textContent = text;
}

async function checkHealth() {
  try {
    const health = await apiClient.get('/health');
    setDbStatus(true, `Online · ${health.counts.products} products`);
  } catch {
    setDbStatus(false, 'Offline');
  }
}

// ---------- Rendering ----------
function renderAll() {
  renderProducts();
  renderSuppliers();
  renderMovementProducts();
  renderReports();

  // These two also fetch data, so their errors are handled inside the modules.
  renderDashboard();
  renderMovements();
}

async function refreshAll({ reload = true } = {}) {
  if (reload) {
    await Promise.all([supplierService.loadAll(), productService.loadAll()]);
  }
  renderAll();
}

// Passed to the UI modules: runs after any successful create / update / delete.
async function handleDataChanged() {
  try {
    await refreshAll();
    setDbStatus(true, 'Online · saved');
  } catch (error) {
    setDbStatus(false, 'Offline');
    Notifier.error(error.message);
  }
}

// ---------- Startup ----------
function bindGlobalEvents() {
  applyTheme(StorageHelper.get(THEME_KEY, 'light'));
  document.querySelector('#theme-toggle')?.addEventListener('click', toggleTheme);

  bindNavigation();
  initDialogs();

  initDashboard({ productService, transactionService });
  initSuppliers({ supplierService, onDataChanged: handleDataChanged });
  initMovements({ productService, transactionService, onDataChanged: handleDataChanged });
  initReports({ productService });
}

async function bootstrap() {
  bindGlobalEvents();

  try {
    await Promise.all([supplierService.loadAll(), productService.loadAll()]);
  } catch (error) {
    setDbStatus(false, 'Offline');
    Notifier.error(error.message);

    const productsBody = document.querySelector('#products-body');
    if (productsBody) {
      productsBody.innerHTML =
        '<tr><td class="empty-state" colspan="9">Could not load products. Start the server with npm start, then reload.</td></tr>';
    }
    const suppliersBody = document.querySelector('#suppliers-body');
    if (suppliersBody) {
      suppliersBody.innerHTML =
        '<tr><td class="empty-state" colspan="6">Could not load suppliers. Start the server with npm start, then reload.</td></tr>';
    }
    return;
  }

  // The supplier list must exist before the product filters are restored.
  initProducts({
    productService,
    supplierService,
    onDataChanged: handleDataChanged
  });

  renderAll();
  await checkHealth();
}

bootstrap();
