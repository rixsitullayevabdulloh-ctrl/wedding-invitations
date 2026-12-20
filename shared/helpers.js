// Build-time helpers shared by every style template.
// Everything here returns plain strings, so templates stay simple.

const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const WEEK_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

const pad = (n) => String(n).padStart(2, '0');

function formatDate(iso, kind = 'long') {
  const { y, m, d, weekday } = parseDate(iso);
  if (kind === 'dots') return `${pad(d)} . ${pad(m)} . ${y}`;
  if (kind === 'weekday') return WEEKDAYS[weekday];
  if (kind === 'month') return MONTHS_NOM[m - 1];
  return `${d} ${MONTHS_GEN[m - 1]} ${y}`;
}

// Month grid, Monday first. The wedding day gets a heart.
function calendar(iso, { marker = 'heart' } = {}) {
  const { y, m, d } = parseDate(iso);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const offset = (first + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push('<span class="cal-empty"></span>');
  for (let day = 1; day <= days; day++) {
    if (day === d && marker === 'circle') {
      cells.push(`<span class="cal-day cal-day--wedding"><svg class="ink-circle" viewBox="0 0 60 50" aria-hidden="true"><path pathLength="1" d="M33 6C18 4 5 12 5 26s13 20 27 19 24-9 23-21C54 12 43 5 28 7 22 8 17 11 14 14"/></svg><b>${day}</b></span>`);
    } else if (day === d) {
      cells.push(`<span class="cal-day cal-day--wedding"><svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C7 21 2 16 2 9.5 2 5.4 5.2 2 9.2 2c2.8 0 5.1 1.6 6.8 4 1.7-2.4 4-4 6.8-4C26.8 2 30 5.4 30 9.5 30 16 25 21 16 28z"/></svg><b>${day}</b></span>`);
    } else {
      cells.push(`<span class="cal-day">${day}</span>`);
    }
  }
  return `
    <div class="cal" role="img" aria-label="${esc(formatDate(iso))}">
      <div class="cal-head">${MONTHS_NOM[m - 1]} <span>${y}</span></div>
      <div class="cal-grid">
        ${WEEK_SHORT.map((w) => `<span class="cal-wd">${w}</span>`).join('')}
        ${cells.join('')}
      </div>
    </div>`;
}

// Oval laurel wreath, drawn from code so it can be recoloured per style.
function laurelWreath({ width = 220, height = 280 } = {}) {
  const cx = width / 2;
  const cy = height / 2 + 6;
  const rx = width / 2 - 26;
  const ry = height / 2 - 30;
  const leaf = 'M0 0C4.5-5 4.5-12 0-17C-4.5-12-4.5-5 0 0Z';
  const parts = [];

  const branch = (from, to) => {
    const steps = 15;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = (from + ((to - from) * i) / steps) * (Math.PI / 180);
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
    }
    parts.push(`<path class="wr-stem" d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}"/>`);
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i];
      const [px, py] = pts[i - 1];
      const dir = (Math.atan2(y - py, x - px) * 180) / Math.PI;
      const scale = (1.05 - (i / pts.length) * 0.45).toFixed(2);
      for (const side of [-1, 1]) {
        const rot = dir + 90 + side * 48;
        parts.push(`<path class="wr-leaf" d="${leaf}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale})"/>`);
      }
      if (i % 4 === 2) {
        const nx = x + Math.cos(((dir - 90) * Math.PI) / 180) * 5;
        const ny = y + Math.sin(((dir - 90) * Math.PI) / 180) * 5;
        parts.push(`<circle class="wr-berry" cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="2.2"/>`);
      }
    }
  };

  branch(98, 252); // left side, bottom → top
  branch(82, -72); // right side, bottom → top

  // Little bow where the branches meet.
  const by = cy + ry + 4;
  parts.push(`<path class="wr-stem" d="M${cx} ${by}c-10-8-20-6-18 2 2 6 12 2 18-2zM${cx} ${by}c10-8 20-6 18 2-2 6-12 2-18-2zM${cx} ${by}l-8 14M${cx} ${by}l8 14"/>`);
  parts.push(`<circle class="wr-berry" cx="${cx}" cy="${by}" r="2.6"/>`);

  return `<svg class="wreath" viewBox="0 0 ${width} ${height}" aria-hidden="true">${parts.join('')}</svg>`;
}

// Line drawing of a venue facade, used when the couple has no photo of the place.
function venueSketch() {
  const windows = [62, 112, 162, 212].map((x) => `
      <path d="M${x} 118v-26a12 12 0 0 1 24 0v26z"/><path d="M${x + 12} 80v38M${x} 100h24"/>
      <path d="M${x - 3} 121h30"/>`).join('');
  const lower = [56, 92, 184, 220].map((x) => `
      <rect x="${x}" y="150" width="24" height="34"/><path d="M${x + 12} 150v34M${x} 166h24"/>`).join('');
  return `
  <svg class="sketch" viewBox="0 0 300 250" aria-hidden="true">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M40 228V70h220v158"/>
      <path d="M30 70h240M34 62h232l-8-12H42z"/>
      <path d="M120 50c0-18 60-18 60 0"/><path d="M150 32v-8"/><circle cx="150" cy="21" r="3"/>
      <path d="M40 132h220M40 138h220"/>
      ${windows}
      ${lower}
      <path d="M134 228v-62a16 16 0 0 1 32 0v62"/><path d="M150 152v76M141 196h2M157 196h2"/>
      <path d="M126 228v-4h48v4M120 234h60"/>
      <path d="M20 234h260"/>
      <path d="M22 228c-8-10-6-26 4-30-4-12 6-22 14-16 6-8 20-2 16 10 10 6 6 24-6 26"/><path d="M34 234v-26"/>
      <path d="M262 228c-6-10-2-24 8-26-2-12 10-18 16-10 8-2 14 10 6 18 6 8-2 20-12 18"/><path d="M272 234v-22"/>
      <path d="M58 228v-14h12v14M230 228v-14h12v14"/>
    </g>
  </svg>`;
}

const ICONS = {
  envelope: '<svg viewBox="0 0 48 40" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="42" height="28" rx="2"/><path d="M3 9l21 15L45 9"/><path d="M3 35l15-13M45 35L30 22"/><circle cx="24" cy="24" r="4"/></g></svg>',
  flowers: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="17" cy="13" r="5"/><circle cx="29" cy="10" r="5"/><circle cx="31" cy="21" r="5"/><circle cx="20" cy="23" r="4"/><path d="M22 27l2 16M26 26l-2 17M17 18l6 9M30 26l-5 4"/><path d="M18 34l12-2M16 46h16"/><path d="M8 40l32-30" stroke-dasharray="2 3"/></g></svg>',
  heart: '<svg viewBox="0 0 48 44" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M24 40C12 31 5 24 5 15.5 5 10 9.3 6 14.6 6c3.8 0 7 2 9.4 5.2C26.4 8 29.6 6 33.4 6 38.7 6 43 10 43 15.5 43 24 36 31 24 40z"/><path d="M15 15c1-3 3-4 6-4"/></g></svg>',
  rings: '<svg viewBox="0 0 48 40" aria-hidden="true"><g fill="none"><circle cx="18" cy="24" r="11"/><circle cx="30" cy="24" r="11"/><path d="M15 9l3-5 3 5"/></g></svg>',
  camera: '<svg viewBox="0 0 48 40" aria-hidden="true"><g fill="none" stroke-linejoin="round"><rect x="4" y="10" width="40" height="26" rx="3"/><path d="M16 10l3-5h10l3 5"/><circle cx="24" cy="23" r="8"/><circle cx="24" cy="23" r="3"/></g></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke-linejoin="round" d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  telegram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke-linejoin="round" d="M21 4L3 11l6 2 2 6 3-4 5 4z M9 13l12-9"/></svg>',
};

function icon(name) {
  return ICONS[name] || ICONS.heart;
}

function phoneHref(phone) {
  return 'tel:' + String(phone).replace(/[^\d+]/g, '');
}

function telegramHref(handle) {
  if (!handle) return '';
  if (/^https?:\/\//.test(handle)) return handle;
  return 'https://t.me/' + handle.replace(/^@/, '');
}

module.exports = {
  esc, parseDate, formatDate, calendar, laurelWreath, venueSketch, icon, phoneHref, telegramHref, pad,
};
