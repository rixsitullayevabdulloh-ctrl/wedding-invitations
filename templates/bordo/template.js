// Style «Классика бордо»: burgundy velvet, gold script, cream paper, lace.
// render(data, ctx) returns the full HTML page for one couple.

const h = require('../../shared/helpers');

const { esc } = h;

function section(cls, inner, attrs = '') {
  return `<section class="block ${cls}" ${attrs}>${inner}</section>`;
}

function render(d, ctx) {
  const names = `${d.couple.groom} &amp; ${d.couple.bride}`;
  const namesPlain = `${d.couple.groom} & ${d.couple.bride}`;
  const [m1, m2] = d.couple.monogram || [d.couple.groom[0], d.couple.bride[0]];
  const dateDots = h.formatDate(d.date, 'dots');
  const dateLong = h.formatDate(d.date);
  const weekday = h.formatDate(d.date, 'weekday');
  const startIso = `${d.date}T${d.time || '00:00'}:00${d.timezone || '+05:00'}`;
  const title = d.seo?.title || `${namesPlain} · ${dateLong}`;
  const description = d.seo?.description || 'Приглашение на свадьбу';
  const ogImage = d.seo?.image ? ctx.absUrl(d.seo.image) : '';
  const pageUrl = ctx.absUrl('');

  /* 2. Envelope intro */
  const envelope = d.envelope?.enabled === false ? '' : `
  <div id="envelope" class="envelope" role="button" tabindex="0" aria-label="Открыть приглашение">
    <div class="env-body">
      <div class="env-back"></div>
      <div class="env-letter">
        <span class="script">${names}</span>
        <small>${dateDots}</small>
      </div>
      <div class="env-front"></div>
      <div class="env-flap"></div>
      <div class="env-seal"><span>${esc(m1)}${esc(m2)}</span></div>
    </div>
    <p class="env-hint">${esc(d.envelope?.hint || 'Нажмите, чтобы открыть')}</p>
  </div>`;

  /* 1. Cover */
  const cover = section('dark cover', `
    <p class="script kicker reveal">${esc(d.cover?.kicker || 'Save the Date')}</p>
    <div class="monogram reveal">
      ${h.laurelWreath()}
      <span class="mono-rings">${h.icon('rings')}</span>
      <span class="mono-letters script">${esc(m1)}<i>${esc(m2)}</i></span>
    </div>
    <h1 class="script names reveal">${names}</h1>
    <p class="caps date-dots reveal">${dateDots}</p>
    <a class="scroll-hint" href="#greeting" aria-label="Листать вниз"><span></span></a>`);

  /* 3. Greeting + 4. Calendar */
  const greeting = section('light greeting', `
    <h2 class="script reveal">${esc(d.greeting.title)}</h2>
    ${d.greeting.text.map((p) => `<p class="caps-text reveal">${esc(p)}</p>`).join('')}
    <div class="divider reveal"><span></span>${h.icon('heart')}<span></span></div>
    <p class="caps-text reveal">Ждём вас</p>
    <p class="script big-date reveal">${esc(dateLong)}</p>
    <p class="caps-text weekday reveal">${esc(weekday)}, ${esc(d.time)}</p>
    <div class="reveal">${h.calendar(d.date)}</div>`, 'id="greeting"');

  /* 11. Countdown */
  const countdown = section('dark countdown', `
    <h2 class="script gold reveal">${esc(d.countdown?.title || 'До свадьбы осталось')}</h2>
    <div class="timer reveal" data-countdown="${esc(startIso)}">
      <div><b data-unit="days">0</b><span>дней</span></div>
      <div><b data-unit="hours">00</b><span>часов</span></div>
      <div><b data-unit="minutes">00</b><span>минут</span></div>
      <div><b data-unit="seconds">00</b><span>секунд</span></div>
      <p class="timer-done script">Этот день настал!</p>
    </div>`);

  /* 5. Location */
  const venue = section('light venue', `
    <h2 class="script reveal">${esc(d.venue.title || 'Место проведения')}</h2>
    <p class="caps-text reveal">Будем рады видеть вас<br>в ресторане <b>${esc(d.venue.name.replace(/^Ресторан\s*/i, ''))}</b><br>по адресу: ${esc(d.venue.address)}</p>
    <div class="reveal">${d.venue.photo ? `<img class="venue-photo" src="${esc(d.venue.photo)}" alt="${esc(d.venue.name)}" loading="lazy">` : h.venueSketch()}</div>
    <a class="btn reveal" href="${esc(d.venue.mapUrl)}" target="_blank" rel="noopener">${esc(d.venue.mapLabel || 'Открыть карту')}</a>`);

  /* 6. Program */
  const program = section('dark program', `
    <div class="lace-card reveal" data-lace>
      <h2 class="script">${esc(d.program.title || 'Программа дня')}</h2>
      <ol class="timeline">
        ${d.program.items.map((it) => `
        <li><span class="script t-time">${esc(it.time)}</span><span class="caps t-title">${esc(it.title)}</span></li>`).join('')}
      </ol>
    </div>`);

  /* 7. Dress code */
  const dress = section('light dress', `
    <h2 class="script reveal">${esc(d.dressCode.title || 'Дресс-код')}</h2>
    <p class="caps-text reveal">${esc(d.dressCode.text)}</p>
    <ul class="swatches reveal">
      ${d.dressCode.colors.map((c) => `<li><span class="swatch" style="--c:${esc(c.hex)}"></span><small>${esc(c.name || '')}</small></li>`).join('')}
    </ul>
    ${d.dressCode.images?.length ? `<div class="dress-refs reveal">${d.dressCode.images.map((src) => `<img src="${esc(src)}" alt="" loading="lazy">`).join('')}</div>` : ''}
    ${d.dressCode.note ? `<p class="note reveal">${esc(d.dressCode.note)}</p>` : ''}`);

  /* 8. Wishes */
  const wishes = section('light wishes', `
    <h2 class="script reveal">${esc(d.wishes.title || 'Пожелания')}</h2>
    ${d.wishes.items.map((w) => `
    <div class="wish reveal">
      <span class="wish-icon">${h.icon(w.icon)}</span>
      <p class="caps-text">${esc(w.text)}</p>
    </div>`).join('')}`);

  /* 9. RSVP */
  const rsvpOn = !!(d.rsvp && d.rsvp.enabled !== false);
  const r = d.rsvp || {};
  const rsvp = section('dark rsvp', `
    <h2 class="script gold reveal">${esc(r.title || 'Анкета гостя')}</h2>
    <p class="caps-text reveal">${esc(r.text)}${r.deadline ? `<br>до ${esc(h.formatDate(r.deadline))}` : ''}</p>
    <div class="paper-card reveal">
      <form id="rsvp-form" novalidate data-endpoint="${esc(r.endpoint || '')}" data-slug="${esc(d.slug)}">
        <label class="field">
          <span>Ваше имя и фамилия</span>
          <input name="name" type="text" autocomplete="name" required placeholder="Например, Анна Иванова">
          <em class="err">Напишите, пожалуйста, имя</em>
        </label>
        <fieldset class="field">
          <legend>Сможете ли вы прийти?</legend>
          <label class="choice"><input type="radio" name="attend" value="yes" required> <span>С радостью приду</span></label>
          <label class="choice"><input type="radio" name="attend" value="plus" required> <span>Приду с парой</span></label>
          <label class="choice"><input type="radio" name="attend" value="no" required> <span>К сожалению, не смогу</span></label>
          <em class="err">Выберите вариант</em>
        </fieldset>
        <div data-rsvp-extra>
          ${r.drinks?.length ? `
          <fieldset class="field">
            <legend>Что вы предпочитаете пить?</legend>
            <div class="chips">
              ${r.drinks.map((dr) => `<label class="chip"><input type="checkbox" name="drinks" value="${esc(dr)}"><span>${esc(dr)}</span></label>`).join('')}
            </div>
          </fieldset>` : ''}
          ${r.askTransfer ? `
          <fieldset class="field">
            <legend>Нужен ли вам трансфер?</legend>
            <label class="choice"><input type="radio" name="transfer" value="yes"> <span>Да, нужен</span></label>
            <label class="choice"><input type="radio" name="transfer" value="no"> <span>Нет, доберусь сам(а)</span></label>
          </fieldset>` : ''}
          <label class="field">
            <span>Аллергии или пожелания по меню</span>
            <input name="comment" type="text" placeholder="Необязательно">
          </label>
        </div>
        <button class="btn btn--solid" type="submit">Отправить ответ</button>
      </form>
      <div id="rsvp-done" class="rsvp-done" hidden>
        ${h.icon('heart')}
        <p class="script">${esc(r.success || 'Спасибо!')}</p>
        <button type="button" id="rsvp-again" class="link-btn">Изменить ответ</button>
      </div>
    </div>`, 'id="rsvp"');

  /* 10. Contacts */
  const c = d.contacts;
  const tg = h.telegramHref(c.telegram);
  const contacts = section('light contacts', `
    <div class="letter reveal">
      <div class="letter-env"></div>
      <div class="letter-card">
        <span class="clip"></span>
        <h2 class="script">${esc(c.title || 'Контакты')}</h2>
        <p class="caps-text">${esc(c.text)}<br><b>${esc(c.name)}</b></p>
        <a class="phone" href="${esc(h.phoneHref(c.phone))}">${h.icon('phone')} ${esc(c.phone)}</a>
        ${tg ? `<a class="btn btn--small" href="${esc(tg)}" target="_blank" rel="noopener">${h.icon('telegram')} Написать в Telegram</a>` : ''}
      </div>
    </div>`);

  /* 13. Photo chat */
  const g = d.gallery;
  const gallery = !g ? '' : section('light gallery', `
    <div class="polaroids reveal" aria-hidden="true">
      <span class="pol pol--1">${h.icon('camera')}</span>
      <span class="pol pol--2">${h.icon('rings')}</span>
    </div>
    <h2 class="script reveal">${esc(g.title)}</h2>
    <p class="caps-text reveal">${esc(g.text)}</p>
    ${g.url ? `<a class="btn reveal" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.label || 'Открыть')}</a>` : '<p class="note reveal">Ссылка на чат появится ближе к дате свадьбы</p>'}`);

  /* 14. Final */
  const final = section('dark final', `
    <h2 class="script gold reveal">${esc(d.final.title)}</h2>
    ${rsvpOn ? '<a class="btn btn--gold reveal" href="#rsvp">Заполнить анкету</a>' : ''}
    <p class="script names reveal">${names}</p>
    <p class="caps date-dots reveal">${dateDots}</p>`);

  /* 12. Music button (fixed) */
  const musicBtn = `
  <button id="music-toggle" class="vinyl" type="button" aria-pressed="false" aria-label="${esc(d.music?.label || 'Музыка')}" data-src="${esc(d.music?.src || '')}">
    <span class="vinyl-disc"><span class="vinyl-label">${h.icon('heart')}</span></span>
  </button>`;

  return `<!DOCTYPE html>
<html lang="${esc(d.lang || 'ru')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#4a0f1b">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${pageUrl ? `<meta property="og:url" content="${esc(pageUrl)}">` : ''}
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 30'%3E%3Cpath fill='%235e1422' d='M16 28C7 21 2 16 2 9.5 2 5.4 5.2 2 9.2 2c2.8 0 5.1 1.6 6.8 4 1.7-2.4 4-4 6.8-4C26.8 2 30 5.4 30 9.5 30 16 25 21 16 28z'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&display=swap">
<link rel="stylesheet" href="${ctx.asset('style.css')}">
<script src="${ctx.asset('runtime.js')}" defer></script>
</head>
<body>
${envelope}
<main class="page">
${cover}
${greeting}
${countdown}
${venue}
${program}
${dress}
${wishes}
${rsvpOn ? rsvp : ''}
${contacts}
${gallery}
${final}
</main>
${musicBtn}
</body>
</html>
`;
}

// 1200×630 picture for link previews in Telegram / WhatsApp (scripts/og.js screenshots it).
function renderOg(d, css) {
  const [m1, m2] = d.couple.monogram || [d.couple.groom[0], d.couple.bride[0]];
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Great+Vibes&display=swap">
<style>${css}
  body { width: 1200px; height: 630px; margin: 0; background: none; }
  .og { width: 1200px; height: 630px; display: flex; align-items: center; justify-content: center; gap: 70px; padding: 0 80px; }
  .og .monogram { width: 300px; margin: 0; flex: none; }
  .og .mono-letters { font-size: 100px; }
  .og .mono-rings { top: 58px; width: 46px; }
  .og .txt { text-align: center; }
  .og .kicker { font-size: 60px; }
  .og .names { font-size: 92px; white-space: nowrap; animation: none; }
  .og .date-dots { font-size: 26px; }
</style></head><body>
<section class="block dark og">
  <div class="monogram">${h.laurelWreath()}<span class="mono-rings">${h.icon('rings')}</span><span class="mono-letters script">${esc(m1)}<i>${esc(m2)}</i></span></div>
  <div class="txt">
    <p class="script kicker">${esc(d.cover?.kicker || 'Save the Date')}</p>
    <p class="script names">${esc(d.couple.groom)} &amp; ${esc(d.couple.bride)}</p>
    <p class="caps date-dots">${h.formatDate(d.date, 'dots')}</p>
  </div>
</section></body></html>`;
}

module.exports = { render, renderOg, name: 'Классика бордо' };
