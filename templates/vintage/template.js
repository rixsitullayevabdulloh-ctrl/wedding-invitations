// Style «Винтажная Италия»: aged paper, lemons and olives, majolica tiles,
// stamps and postmarks, a sealed letter that opens into the invitation.

const h = require('../../shared/helpers');
const art = require('./art');

const { esc } = h;

function render(d, ctx) {
  const groom = esc(d.couple.groom);
  const bride = esc(d.couple.bride);
  const namesPlain = `${d.couple.groom} & ${d.couple.bride}`;
  const [m1, m2] = (d.couple.monogram || [d.couple.groom[0], d.couple.bride[0]]).map(esc);
  const { y, m, d: day } = h.parseDate(d.date);
  const dateRoman = `${art.roman(day)} · ${art.roman(m)} · ${art.roman(y)}`;
  const dateLong = h.formatDate(d.date);
  const dateDots = `${h.pad(day)}.${h.pad(m)}.${y}`;
  const weekday = h.formatDate(d.date, 'weekday');
  const startIso = `${d.date}T${d.time || '00:00'}:00${d.timezone || '+05:00'}`;
  const city = esc(d.city || '');
  const it = d.italian || {};
  const title = d.seo?.title || `${namesPlain} · ${dateLong}`;
  const description = d.seo?.description || 'Приглашение на свадьбу';
  const ogImage = d.seo?.image ? ctx.absUrl(d.seo.image) : '';
  const pageUrl = ctx.absUrl('');
  const torn = (n) => `style="clip-path:${art.tornPolygon(n)}"`;
  const label = (txt) => (txt ? `<p class="it reveal">${esc(txt)}</p>` : '');

  /* 2. Sealed letter intro */
  const envelope = d.envelope?.enabled === false ? '' : `
  <div id="envelope" class="intro" role="button" tabindex="0" aria-label="Открыть приглашение" data-hide="2900">
    <div class="intro-tiles"></div>
    <div class="env">
      <div class="env-back"></div>
      <div class="env-letter">
        <p class="it">${esc(it.kicker || 'Ci sposiamo')}</p>
        <p class="script">${groom} <i>&amp;</i> ${bride}</p>
        <p class="roman">${dateRoman}</p>
      </div>
      <div class="env-front">
        <div class="env-address">
          <span class="script">Дорогим гостям</span>
          <span class="line"></span><span class="line"></span>
        </div>
        <div class="stamp stamp--env"><div class="stamp-in">${art.lemonBranch({ cls: 'stamp-art' })}<b>${h.pad(day)}.${h.pad(m)}</b></div></div>
        <div class="env-postmark">${art.postmark(`${(d.city || 'CON AMORE').toUpperCase()} · ${dateDots} · `)}</div>
      </div>
      <div class="env-flap"><div class="env-flap-in"></div></div>
      <div class="seal">
        <span class="seal-half seal-half--l"></span><span class="seal-half seal-half--r"></span>
        <span class="seal-mono">${m1}${m2}</span>
      </div>
    </div>
    <p class="intro-hint">${esc(d.envelope?.hint || 'Нажмите на печать, чтобы открыть письмо')}</p>
  </div>`;

  /* 1. Cover */
  const cover = `
  <section class="block paper cover">
    <div class="tiles"></div>
    ${art.lemonBranch({ cls: 'cover-lemons cover-lemons--l sway' })}
    ${art.lemonBranch({ flip: true, cls: 'cover-lemons cover-lemons--r sway sway--slow' })}
    <p class="it reveal">${esc(it.kicker || 'Ci sposiamo')}</p>
    <p class="caps reveal">${esc(d.cover?.kicker || 'Мы женимся')}</p>
    <div class="cartouche reveal">
      ${art.baroqueFrame()}
      <div class="cartouche-in">
        <span class="mono script">${m1}<i>&amp;</i>${m2}</span>
        <span class="since">${y}</span>
      </div>
    </div>
    <h1 class="names reveal"><span class="script">${groom}</span><span class="amp">&amp;</span><span class="script">${bride}</span></h1>
    <p class="roman reveal">${dateRoman}</p>
    <p class="caps small reveal">${esc(dateLong)}${city ? ` · ${city}` : ''}</p>
    <a class="scroll-hint" href="#greeting" aria-label="Листать вниз">${art.lemonBranch({ cls: 'mini' })}</a>
  </section>`;

  /* 3. Greeting as a letter */
  const [first, ...rest] = d.greeting.text;
  const greeting = `
  <section class="block paper greeting" id="greeting">
    <div class="letter-sheet reveal">
      <h2 class="script">${esc(d.greeting.title)}</h2>
      <p class="dropcap">${esc(first)}</p>
      ${rest.map((p) => `<p>${esc(p)}</p>`).join('')}
      <p class="sign"><span>С любовью,</span><span class="script">${groom} &amp; ${bride}</span></p>
    </div>
  </section>`;

  /* 4. Calendar as a tear-off sheet */
  const calendar = `
  <section class="block paper calendar">
    ${label(it.calendar || 'Il giorno')}
    <h2 class="script reveal">${esc(d.calendarTitle || 'Сохраните дату')}</h2>
    <div class="cal-sheet reveal">
      <span class="ring"></span><span class="ring"></span>
      ${h.calendar(d.date, { marker: 'circle' })}
      <p class="cal-note"><b>${esc(weekday)}</b>, начало в ${esc(d.time)}</p>
    </div>
  </section>`;

  /* 11. Countdown with flip cards */
  const countdown = `
  <section class="block wine countdown" ${torn(2)}>
    ${art.oliveSprig({ cls: 'reveal light' })}
    ${label(it.countdown || 'Il conto alla rovescia')}
    <h2 class="script reveal">${esc(d.countdown?.title || 'До свадьбы осталось')}</h2>
    <div class="timer reveal" data-countdown="${esc(startIso)}">
      <div class="flip"><b data-unit="days">0</b><span>дней</span></div>
      <div class="flip"><b data-unit="hours">00</b><span>часов</span></div>
      <div class="flip"><b data-unit="minutes">00</b><span>минут</span></div>
      <div class="flip"><b data-unit="seconds">00</b><span>секунд</span></div>
      <p class="timer-done script">Этот день настал!</p>
    </div>
  </section>`;

  /* 5. Venue as a postcard */
  const venue = `
  <section class="block paper venue">
    ${label(it.venue || 'Il luogo')}
    <h2 class="script reveal">${esc(d.venue.title || 'Место проведения')}</h2>
    <div class="postcard reveal">
      <div class="postcard-pic">${d.venue.photo ? `<img src="${esc(d.venue.photo)}" alt="${esc(d.venue.name)}" loading="lazy">` : art.villa()}</div>
      <div class="stamp stamp--card"><div class="stamp-in">${art.lemonBranch({ cls: 'stamp-art' })}<b>${esc(it.stamp || 'Amore')}</b></div></div>
      <div class="postcard-mark">${art.postmark(`${(d.city || 'CON AMORE').toUpperCase()} · ${dateDots} · `)}</div>
    </div>
    <p class="venue-name reveal">${esc(d.venue.name)}</p>
    <p class="caps small reveal">${esc(d.venue.address)}</p>
    <a class="btn reveal" href="${esc(d.venue.mapUrl)}" target="_blank" rel="noopener">${esc(d.venue.mapLabel || 'Открыть карту')}</a>
  </section>`;

  /* 6. Program as a menu card */
  const program = `
  <section class="block tiles-bg program">
    <div class="menu-card reveal">
      ${art.oliveSprig({ cls: 'menu-olive' })}
      <p class="it">${esc(it.program || 'Programma')}</p>
      <h2 class="script">${esc(d.program.title || 'Программа дня')}</h2>
      <ol class="menu">
        ${d.program.items.map((p) => `<li><span class="m-time">${esc(p.time)}</span><span class="m-dots"></span><span class="m-title">${esc(p.title)}</span></li>`).join('')}
      </ol>
      <p class="menu-foot">${art.roman(day)} · ${art.roman(m)} · ${art.roman(y)}</p>
    </div>
  </section>`;

  /* 7. Dress code as fabric / paint chips */
  const dress = `
  <section class="block paper dress">
    ${label(it.dress || 'Il dress code')}
    <h2 class="script reveal">${esc(d.dressCode.title || 'Дресс-код')}</h2>
    <p class="lead reveal">${esc(d.dressCode.text)}</p>
    <ul class="chips-fan reveal">
      ${d.dressCode.colors.map((c, i, all) => `<li style="--c:${esc(c.hex)};--r:${((i - (all.length - 1) / 2) * 6).toFixed(1)}deg;--y:${(((i - (all.length - 1) / 2) ** 2) * 5).toFixed(1)}px"><span class="chip-color"></span><span class="chip-name">${esc(c.name || '')}</span></li>`).join('')}
    </ul>
    ${d.dressCode.images?.length ? `<div class="dress-refs reveal">${d.dressCode.images.map((src) => `<img src="${esc(src)}" alt="" loading="lazy">`).join('')}</div>` : ''}
    ${d.dressCode.note ? `<p class="note reveal">${esc(d.dressCode.note)}</p>` : ''}
  </section>`;

  /* 8. Wishes on stamps */
  const wishes = `
  <section class="block paper wishes">
    ${label(it.wishes || 'I desideri')}
    <h2 class="script reveal">${esc(d.wishes.title || 'Пожелания')}</h2>
    <div class="wish-list">
      ${d.wishes.items.map((w, i) => `
      <div class="wish reveal" style="--r:${[-3, 2.5, -1.5][i % 3]}deg">
        <div class="stamp stamp--wish"><div class="stamp-in">${h.icon(w.icon)}</div></div>
        <p>${esc(w.text)}</p>
      </div>`).join('')}
    </div>
  </section>`;

  /* 9. RSVP */
  const rsvpOn = !!(d.rsvp && d.rsvp.enabled !== false);
  const r = d.rsvp || {};
  const rsvp = `
  <section class="block wine rsvp" id="rsvp" ${torn(5)}>
    ${art.lemonBranch({ cls: 'rsvp-lemons sway' })}
    ${label(it.rsvp || 'R.S.V.P.')}
    <h2 class="script reveal">${esc(r.title || 'Анкета гостя')}</h2>
    <p class="lead reveal">${esc(r.text)}${r.deadline ? `<br>до ${esc(h.formatDate(r.deadline))}` : ''}</p>
    <div class="form-card reveal">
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
        <button class="btn btn--wine" type="submit">Отправить ответ</button>
      </form>
      <div id="rsvp-done" class="rsvp-done" hidden>
        <div class="seal seal--small"><span class="seal-mono">${m1}${m2}</span></div>
        <p class="script">${esc(r.success || 'Grazie! Ваш ответ получен.')}</p>
        <button type="button" id="rsvp-again" class="link-btn">Изменить ответ</button>
      </div>
    </div>
  </section>`;

  /* 10. Contacts as a calling card */
  const c = d.contacts;
  const tg = h.telegramHref(c.telegram);
  const contacts = `
  <section class="block paper contacts">
    ${label(it.contacts || 'I contatti')}
    <h2 class="script reveal">${esc(c.title || 'Контакты')}</h2>
    <div class="calling-card reveal">
      ${art.oliveSprig({ cls: 'card-olive' })}
      <p class="lead">${esc(c.text)}</p>
      <p class="card-name">${esc(c.name)}</p>
      <a class="phone" href="${esc(h.phoneHref(c.phone))}">${h.icon('phone')} ${esc(c.phone)}</a>
      ${tg ? `<a class="btn btn--small" href="${esc(tg)}" target="_blank" rel="noopener">${h.icon('telegram')} Написать в Telegram</a>` : ''}
    </div>
  </section>`;

  /* 13. Photo chat */
  const g = d.gallery;
  const gallery = !g ? '' : `
  <section class="block paper gallery">
    <div class="polaroids reveal" aria-hidden="true">
      <figure class="pol pol--1"><div>${art.villa()}</div><figcaption class="script">la festa</figcaption></figure>
      <figure class="pol pol--2"><div class="pol-lemon">${art.lemonBranch()}</div><figcaption class="script">amore</figcaption></figure>
    </div>
    <h2 class="script reveal">${esc(g.title)}</h2>
    <p class="lead reveal">${esc(g.text)}</p>
    ${g.url ? `<a class="btn reveal" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.label || 'Открыть')}</a>` : '<p class="note reveal">Ссылка на чат появится ближе к дате свадьбы</p>'}
  </section>`;

  /* 14. Final */
  const final = `
  <section class="block wine final" ${torn(9)}>
    ${art.lemonBranch({ cls: 'final-lemons final-lemons--l sway' })}
    ${art.lemonBranch({ flip: true, cls: 'final-lemons final-lemons--r sway sway--slow' })}
    <p class="script a-presto reveal">${esc(it.final || 'A presto!')}</p>
    <h2 class="caps reveal">${esc(d.final.title)}</h2>
    ${rsvpOn ? '<a class="btn btn--light reveal" href="#rsvp">Заполнить анкету</a>' : ''}
    <p class="names reveal"><span class="script">${groom}</span><span class="amp">&amp;</span><span class="script">${bride}</span></p>
    <p class="roman reveal">${dateRoman}</p>
    <div class="tiles tiles--bottom"></div>
  </section>`;

  /* 12. Music: a record */
  const musicBtn = `
  <button id="music-toggle" class="vinyl" type="button" aria-pressed="false" aria-label="${esc(d.music?.label || 'Музыка')}" data-src="${esc(d.music?.src || '')}">
    <span class="vinyl-disc"><span class="vinyl-label"></span></span>
  </button>`;

  return `<!DOCTYPE html>
<html lang="${esc(d.lang || 'ru')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#6e1b26">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${pageUrl ? `<meta property="og:url" content="${esc(pageUrl)}">` : ''}
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-32 -20 64 40'%3E%3Cpath fill='%23e9bf2f' d='M-30 0C-27-3-25-12-14-16-4-19 8-19 17-15 25-12 28-5 31-1 32 0 32 1 31 2 28 6 25 13 17 16 8 20-4 20-14 16-25 12-27 3-30 1z'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap">
<link rel="stylesheet" href="${ctx.asset('style.css')}">
<style>:root{--tile:${art.majolicaTile()}}</style>
<script src="${ctx.asset('runtime.js')}" defer></script>
</head>
<body>
${envelope}
<main class="page">
${cover}
${greeting}
${calendar}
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

// 1200×630 picture for link previews.
function renderOg(d, css) {
  const { y, m, d: day } = h.parseDate(d.date);
  const [m1, m2] = (d.couple.monogram || [d.couple.groom[0], d.couple.bride[0]]).map(esc);
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Great+Vibes&family=Playfair+Display:ital@0;1&display=swap">
<style>${css}
:root{--tile:${art.majolicaTile()}}
body{width:1200px;height:630px;margin:0;overflow:hidden}
.og{width:1200px;height:630px;min-height:0;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:60px;padding:60px 90px 0;position:relative}
.og .names{flex-direction:row;align-items:baseline;gap:18px;white-space:nowrap}
.og .names .script{font-size:92px}
.og .tiles{position:absolute;top:0;left:0;right:0}
.og .cartouche{width:250px;margin:0;flex:none}
.og .txt{text-align:center}
.og .names{font-size:96px;margin:0}
.og .names .amp{font-size:50px}
.og .roman{font-size:30px}
.og .cover-lemons--l{top:50px;left:-30px;width:300px}
.og-r{position:absolute;right:-20px;bottom:-10px;width:300px;height:180px;transform:rotate(180deg)}
.og .cover-lemons--r{position:static;width:300px}
</style></head><body>
<section class="block paper cover og">
  <div class="tiles"></div>
  ${art.lemonBranch({ cls: 'cover-lemons cover-lemons--l' })}
  <div class="og-r">${art.lemonBranch({ flip: true, cls: 'cover-lemons cover-lemons--r' })}</div>
  <div class="cartouche">${art.baroqueFrame()}<div class="cartouche-in"><span class="mono script">${m1}<i>&amp;</i>${m2}</span><span class="since">${y}</span></div></div>
  <div class="txt">
    <p class="it">${esc(d.italian?.kicker || 'Ci sposiamo')}</p>
    <p class="names"><span class="script">${esc(d.couple.groom)}</span><span class="amp">&amp;</span><span class="script">${esc(d.couple.bride)}</span></p>
    <p class="roman">${art.roman(day)} · ${art.roman(m)} · ${art.roman(y)}</p>
  </div>
</section></body></html>`;
}

module.exports = { render, renderOg, name: 'Винтажная Италия' };
