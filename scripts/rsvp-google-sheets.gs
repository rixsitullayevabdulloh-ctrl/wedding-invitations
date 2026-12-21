/**
 * Анкета гостей → Google Таблица.
 *
 * 1. Создайте Google Таблицу. Меню «Расширения» → «Apps Script».
 * 2. Вставьте этот код, сохраните.
 * 3. «Начать развёртывание» → «Новое развёртывание» → тип «Веб-приложение».
 *    Выполнять как: «Я». Доступ: «Все». Нажмите «Развернуть» и скопируйте URL.
 * 4. Вставьте URL в data.json приглашения: "rsvp": { "endpoint": "https://script.google.com/macros/s/.../exec" }
 *
 * Одна таблица может принимать ответы от всех приглашений: колонка «invitation»
 * показывает, к какой паре относится ответ. Можно сделать фильтр для каждой пары.
 */
const COLUMNS = ['sent_at', 'invitation', 'name', 'attend', 'drinks', 'transfer', 'comment'];
const ATTEND = { yes: 'Придёт', plus: 'Придёт с парой', no: 'Не придёт' };

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
  const p = e.parameters || {};
  const get = (k) => (p[k] || []).join(', ');
  const row = COLUMNS.map((k) => (k === 'attend' ? ATTEND[get(k)] || get(k) : get(k)));
  sheet.appendRow(row);
  return ContentService.createTextOutput('ok');
}
