export const DEFAULT_API_URL = 'http://127.0.0.1:8000';
export const API_URL_KEY = 'neighbor-exchange-api-url';

export function normalizeServerUrl(value) {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) throw new Error('Укажите адрес сервера.');

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Введите корректный адрес, например http://127.0.0.1:8000.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Адрес сервера должен начинаться с http:// или https://.');
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('В адресе сервера не должно быть логина, пароля, параметров или якоря.');
  }

  return parsed.href.replace(/\/+$/, '');
}

export function buildQuery(params = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      query.set(key, String(value).trim());
    }
  }
  const result = query.toString();
  return result ? `?${result}` : '';
}

export function getSavedServerUrl(storage = globalThis.localStorage) {
  try {
    const saved = storage?.getItem(API_URL_KEY);
    return saved ? normalizeServerUrl(saved) : DEFAULT_API_URL;
  } catch {
    return DEFAULT_API_URL;
  }
}

export function saveServerUrl(value, storage = globalThis.localStorage) {
  const normalized = normalizeServerUrl(value);
  storage?.setItem(API_URL_KEY, normalized);
  return normalized;
}
