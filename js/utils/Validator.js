// Small, reusable validation rules shared by models, services, and the UI.
// Every method throws a friendly Error that the UI can show in a toast or field message.
export class Validator {
  static text(value, label, { required = true, min = 0, max = 255 } = {}) {
    const clean = String(value ?? '').trim();

    if (!clean) {
      if (required) throw new Error(`${label} is required.`);
      return '';
    }
    if (clean.length < min) throw new Error(`${label} must be at least ${min} characters.`);
    if (clean.length > max) throw new Error(`${label} must be at most ${max} characters.`);

    return clean;
  }

  static number(value, label, { required = true, min = 0, max = Number.MAX_SAFE_INTEGER, integer = false } = {}) {
    if (value === '' || value === null || value === undefined) {
      if (required) throw new Error(`${label} is required.`);
      return 0;
    }

    const parsed = Number(value);
    if (!Number.isFinite(parsed)) throw new Error(`${label} must be a valid number.`);
    if (integer && !Number.isInteger(parsed)) throw new Error(`${label} must be a whole number.`);
    if (parsed < min) throw new Error(`${label} must be ${min} or greater.`);
    if (parsed > max) throw new Error(`${label} cannot be more than ${max}.`);

    return parsed;
  }

  static positiveInteger(value, label) {
    return Validator.number(value, label, { min: 1, max: 1000000, integer: true });
  }

  static oneOf(value, allowed, label) {
    const clean = String(value ?? '').trim().toLowerCase();
    if (!allowed.includes(clean)) {
      throw new Error(`${label} must be one of: ${allowed.join(', ')}.`);
    }
    return clean;
  }

  static sku(value) {
    const clean = String(value ?? '').trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{2,29}$/.test(clean)) {
      throw new Error('SKU must be 3-30 characters using letters, numbers, or hyphens.');
    }
    return clean;
  }

  static email(value) {
    const clean = String(value ?? '').trim();
    if (!clean) return '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      throw new Error('Email address format is invalid.');
    }
    return clean;
  }

  static phone(value) {
    const clean = String(value ?? '').trim();
    if (!clean) return '';
    if (!/^\+?[0-9][0-9\s-]{5,19}$/.test(clean)) {
      throw new Error('Phone must contain 6-20 digits (spaces, dashes, and + are allowed).');
    }
    return clean;
  }

  static dateString(value, label) {
    const clean = String(value ?? '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      throw new Error(`${label} must use YYYY-MM-DD.`);
    }

    const date = new Date(`${clean}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== clean) {
      throw new Error(`${label} is not a real date.`);
    }

    return clean;
  }
}
