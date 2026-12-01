// Toast notifications. Success and error messages used throughout the UI.
export class Notifier {
  static #container = null;

  static success(message) {
    Notifier.#show('success', message, 4000);
  }

  static error(message) {
    Notifier.#show('error', message, 6500);
  }

  static info(message) {
    Notifier.#show('info', message, 4000);
  }

  static #getContainer() {
    if (Notifier.#container?.isConnected) return Notifier.#container;

    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.append(container);
    }

    Notifier.#container = container;
    return container;
  }

  static #show(type, message, duration) {
    const container = Notifier.#getContainer();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = type === 'success' ? '✓' : type === 'error' ? '!' : 'i';

    const text = document.createElement('p');
    text.textContent = message;

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast-close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';
    close.addEventListener('click', () => Notifier.#dismiss(toast));

    toast.append(icon, text, close);
    container.append(toast);

    const timer = window.setTimeout(() => Notifier.#dismiss(toast), duration);
    toast.addEventListener('mouseenter', () => window.clearTimeout(timer), { once: true });
  }

  static #dismiss(toast) {
    if (!toast.isConnected || toast.classList.contains('is-leaving')) return;
    toast.classList.add('is-leaving');
    window.setTimeout(() => toast.remove(), 220);
  }
}
