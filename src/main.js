import { api } from './api.js';
import { getSavedServerUrl, saveServerUrl } from './config.js';
import './style.css';

const $ = (selector) => document.querySelector(selector);
const itemsList = $('#items-list');
const requestsList = $('#requests-list');
const toast = $('#toast');
let toastTimer;

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function statusLabel(status) {
  return ({ available: 'Доступно', reserved: 'Обмен согласован', exchanged: 'Обмен завершён', pending: 'Ожидает решения', accepted: 'Принята', rejected: 'Отклонена' })[status] ?? status;
}

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle('toast-error', isError);
  toast.classList.add('toast-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('toast-visible'), 3800);
}

function setConnection(online) {
  $('#connection-dot').classList.toggle('is-online', online);
  $('#server-label').textContent = online ? 'Сервер подключён' : 'Нет соединения';
}

function showError(container, message) {
  container.innerHTML = `<div class="empty-state error-state">${escapeHtml(message)}<br /><button class="text-button retry-button" type="button">Попробовать ещё раз ↻</button></div>`;
}

function renderItems(items) {
  if (!items.length) {
    itemsList.innerHTML = '<div class="empty-state">Пока здесь нет объявлений. Возможно, самое время добавить первое!</div>';
    return;
  }

  itemsList.innerHTML = items.map((item, index) => `
    <article class="item-card" style="--card-index:${index % 4}">
      <div class="item-card-top"><span class="category-label">${escapeHtml(item.category)}</span><span class="status-pill status-${escapeHtml(item.status)}">${escapeHtml(statusLabel(item.status))}</span></div>
      <div class="item-symbol" aria-hidden="true">${['✳', '⌂', '◈', '✿'][index % 4]}</div>
      <h3>${escapeHtml(item.title)}</h3>
      <p class="item-description">${escapeHtml(item.description || 'Описание не добавлено.')}</p>
      <div class="item-meta"><span>Состояние: <b>${escapeHtml(item.condition)}</b></span><span>От: <b>${escapeHtml(item.owner_name)}</b></span></div>
      <div class="item-actions">
        ${item.status === 'available' ? `<details class="request-details"><summary class="button button-accent button-small">Предложить обмен</summary><form class="request-form" data-item-id="${item.id}"><label>Ваше имя<input name="requester_name" required minlength="2" maxlength="80" placeholder="Как к вам обращаться" /></label><label>Сообщение<textarea name="message" rows="2" maxlength="1000" placeholder="Расскажите, что предлагаете взамен"></textarea></label><button class="button button-dark button-small" type="submit">Отправить заявку</button></form></details>` : ''}
        <details class="more-details"><summary aria-label="Действия с объявлением">•••</summary><div class="more-menu"><button type="button" data-action="edit-item" data-id="${item.id}" ${item.status !== 'available' ? 'disabled' : ''}>Редактировать</button><button type="button" data-action="delete-item" data-id="${item.id}">Удалить</button>${item.status === 'reserved' ? `<button type="button" data-action="finish-exchange" data-id="${item.id}">Обмен завершён</button>` : ''}</div></details>
      </div>
    </article>
  `).join('');
}

function renderRequests(requests) {
  if (!requests.length) {
    requestsList.innerHTML = '<div class="empty-state">Заявок пока нет. Когда кто-нибудь заинтересуется вещью, заявка появится здесь.</div>';
    return;
  }

  requestsList.innerHTML = requests.map((request) => `
    <article class="request-row">
      <div class="request-avatar" aria-hidden="true">${escapeHtml((request.requester_name || '?').trim().charAt(0).toUpperCase())}</div>
      <div class="request-info"><h3>${escapeHtml(request.requester_name)}</h3><p>${escapeHtml(request.message || 'Без сообщения')}</p><span>Объявление №${request.item_id} · заявка №${request.id}</span></div>
      <div class="request-controls"><span class="status-pill status-${escapeHtml(request.status)}">${escapeHtml(statusLabel(request.status))}</span>${request.status === 'pending' ? `<div class="request-buttons"><button type="button" class="button button-accept" data-action="accept-request" data-id="${request.id}">Принять</button><button type="button" class="button button-reject" data-action="reject-request" data-id="${request.id}">Отклонить</button></div>` : ''}</div>
    </article>
  `).join('');
}

async function loadItems(filters = {}) {
  itemsList.innerHTML = '<div class="empty-state">Загружаем объявления…</div>';
  try {
    const items = await api.getItems(filters);
    renderItems(items);
    setConnection(true);
  } catch (error) {
    showError(itemsList, error.message);
    setConnection(false);
  }
}

async function loadRequests() {
  requestsList.innerHTML = '<div class="empty-state">Загружаем заявки…</div>';
  try {
    renderRequests(await api.getRequests());
    setConnection(true);
  } catch (error) {
    showError(requestsList, error.message);
    setConnection(false);
  }
}

async function refreshAll() {
  const filterData = new FormData($('#filter-form'));
  const filters = Object.fromEntries(filterData.entries());
  await Promise.all([loadItems(filters), loadRequests()]);
}

$('#server-url').value = getSavedServerUrl();
$('#server-toggle').addEventListener('click', () => {
  const panel = $('#server-panel');
  const opening = panel.hidden;
  panel.hidden = !opening;
  $('#server-toggle').setAttribute('aria-expanded', String(opening));
});

$('#server-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const url = saveServerUrl($('#server-url').value);
    $('#server-url').value = url;
    $('#server-panel').hidden = true;
    $('#server-toggle').setAttribute('aria-expanded', 'false');
    showToast('Адрес сервера сохранён. Проверяем подключение…');
    await refreshAll();
    if ($('#connection-dot').classList.contains('is-online')) showToast('Подключение к серверу успешно.');
  } catch (error) {
    showToast(error.message, true);
  }
});

$('#item-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form).entries());
  try {
    await api.createItem(payload);
    form.reset();
    showToast('Объявление опубликовано!');
    await loadItems(Object.fromEntries(new FormData($('#filter-form')).entries()));
    $('#items-section').scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    showToast(error.message, true);
  }
});

$('#filter-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  await loadItems(Object.fromEntries(new FormData(event.currentTarget).entries()));
});

$('#refresh-button').addEventListener('click', refreshAll);
$('#refresh-requests').addEventListener('click', loadRequests);

// Обработка форм заявок и кнопок действий внутри карточек и списка заявок.
document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!form.matches('.request-form')) return;
  event.preventDefault();
  const itemId = form.dataset.itemId;
  const payload = Object.fromEntries(new FormData(form).entries());
  try {
    await api.createRequest(itemId, payload);
    showToast('Заявка отправлена!');
    await refreshAll();
  } catch (error) {
    showToast(error.message, true);
  }
});

document.addEventListener('click', async (event) => {
  const retry = event.target.closest('.retry-button');
  if (retry) { await refreshAll(); return; }

  const button = event.target.closest('[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  try {
    if (action === 'accept-request' || action === 'reject-request') {
      await api.updateRequestStatus(id, action === 'accept-request' ? 'accepted' : 'rejected');
      showToast(action === 'accept-request' ? 'Заявка принята. Остальные ожидающие заявки отклонены.' : 'Заявка отклонена.');
    } else if (action === 'delete-item') {
      if (!confirm('Удалить это объявление?')) return;
      await api.deleteItem(id);
      showToast('Объявление удалено.');
    } else if (action === 'finish-exchange') {
      await api.finishExchange(id);
      showToast('Обмен отмечен как завершённый.');
    } else if (action === 'edit-item') {
      const card = button.closest('.item-card');
      const currentTitle = card.querySelector('h3').textContent;
      const currentDescription = card.querySelector('.item-description').textContent;
      const title = prompt('Название вещи:', currentTitle);
      if (title === null) return;
      const description = prompt('Описание:', currentDescription === 'Описание не добавлено.' ? '' : currentDescription);
      if (description === null) return;
      await api.updateItem(id, { title, description });
      showToast('Объявление обновлено.');
    }
    await refreshAll();
  } catch (error) {
    showToast(error.message, true);
  }
});

refreshAll();
