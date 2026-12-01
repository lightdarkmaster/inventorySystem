// Small wrapper around localStorage.
// JSON.stringify/parse are used so objects (filters, drafts) can be stored.
export class StorageHelper {
  static PREFIX = 'ims:';

  static #key(key) {
    return `${StorageHelper.PREFIX}${key}`;
  }

  static get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(StorageHelper.#key(key));
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  static set(key, value) {
    try {
      window.localStorage.setItem(StorageHelper.#key(key), JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  static remove(key) {
    try {
      window.localStorage.removeItem(StorageHelper.#key(key));
    } catch {
      // Storage can be blocked (private mode); the app still works without it.
    }
  }
}
