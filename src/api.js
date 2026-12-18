import { buildQuery, getSavedServerUrl } from './config.js';

export async function apiRequest(path, options = {}) {
  const baseUrl = getSavedServerUrl();
  const headers = { Accept: 'application/json', ...options.headers };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new Error(`Не удалось связаться с сервером ${baseUrl}. Проверьте, что сервер запущен и адрес указан верно.`);
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof data.detail === 'string' ? data.detail : `Ошибка сервера (${response.status})`;
    throw new Error(detail);
  }
  return data;
}

export const api = {
  health: () => apiRequest('/health'),
  getItems: (filters = {}) => apiRequest(`/items${buildQuery(filters)}`),
  createItem: (payload) => apiRequest('/items', { method: 'POST', body: payload }),
  updateItem: (id, payload) => apiRequest(`/items/${id}`, { method: 'PATCH', body: payload }),
  deleteItem: (id) => apiRequest(`/items/${id}`, { method: 'DELETE' }),
  createRequest: (itemId, payload) => apiRequest(`/items/${itemId}/requests`, { method: 'POST', body: payload }),
  getRequests: () => apiRequest('/requests'),
  updateRequestStatus: (id, status) => apiRequest(`/requests/${id}/status`, { method: 'PATCH', body: { status } }),
  finishExchange: (id) => apiRequest(`/items/${id}/status`, { method: 'PATCH', body: { status: 'exchanged' } }),
};
