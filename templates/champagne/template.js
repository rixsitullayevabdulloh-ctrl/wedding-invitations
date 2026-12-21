// Style «Шампань»: ivory and champagne stationery on black velvet. Every
// picture is a cut-out from the client's own sheet (data.assets.kit) with the
// original lettering removed; the couple's text is laid over each piece and
// sized in container units, so it keeps its place on any phone width.

const h = require('../../shared/helpers');

const { esc } = h;

function render(d, ctx) {
  const A = d.assets || {};
  const K = A.kit || {};
  const img = (src, cls = '', alt = '') => (src ? `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">` : '');
  let ribbonN = 0;
  const ribbonSrc = () => (Array.isArray(K.ribbon) ? K.ribbon[ribbonN++ % K.ribbon.length] : K.ribbon);
  const ribbon = (txt, r = 0) => `<div class="ribbon reveal" style="--r:${r}deg">${img(ribbonSrc(), 'piece')}<span class="script">${esc(txt)}</span></div>`;

  const groom = esc(d.couple.groom);
  const bride = esc(d.couple.bride);
  const namesPlain = `${d.couple.groom} & ${d.couple.bride}`;
  const [m1, m2] = (d.couple.monogram || [d.couple.groom[0], d.couple.bride[0]]).map(esc);
  const { y, m, d: day } = h.parseDate(d.date);
  const dateDots = `${h.pad(day)} · ${h.pad(m)} · ${y}`;
  const dateLong = h.formatDate(d.date);
  const weekday = h.formatDate(d.date, 'weekday');
  const startIso = `${d.date}T${d.time || '00:00'}:00${d.timezone || '+05:00'}`;
  const title = d.seo?.title || `${namesPlain} · ${dateLong}`;
  const description = d.seo?.description || 'Приглашение на свадьбу';
  const ogImage = d.seo?.image ? ctx.absUrl(d.seo.image) : '';
  const pageUrl = ctx.absUrl('');

  // Real photo textures, written into the page so paths resolve next to index.html.
  const css = [
    A.background && `.velvet{background:linear-gradient(rgba(8,6,5,.3),rgba(8,6,5,.55)),url('${esc(A.background)}') center/cover}.backdrop{background:radial-gradient(60% 40% at 50% 45%,rgba(230,200,150,.22),transparent 70%),linear-gradient(rgba(8,6,5,.4),rgba(8,6,5,.7)),url('${esc(A.background)}') center/cover}`,
    A.lights && `.lights{background:url('${esc(A.lights)}') center/auto 60% repeat-x}`,
    A.paper && `.flap i{background-image:linear-gradient(rgba(249,243,232,.5),rgba(249,243,232,.5)),url('${esc(A.paper)}')}`,
  ].filter(Boolean).join('');

  /* Intro: the whole screen is the back of an ivory envelope, sealed with wax */
  const intro = d.envelope?.enabled === false ? '' : `
  <div id="envelope" class="intro" role="button" tabindex="0" aria-label="Открыть приглашение" data-hide="2600">
    <div class="backdrop">
      <div class="ic">
        ${img(K.arch, 'piece')}
        <div class="ic-in">
          <p class="ic-names script">${groom}<em>&amp;</em>${bride}</p>
          <p class="caps">${dateDots}</p>
        </div>
      </div>
      <p class="caps ic-kicker">${esc(d.intro?.kicker || 'Вы приглашены')}</p>
    </div>
    <div class="flap flap--t"><i></i></div>
    <div class="flap flap--b"><i></i></div>
    <div class="flap flap--l"><i></i></div>
    <div class="flap flap--r"><i></i></div>
    ${img(K.sprig, 'env-sprig env-sprig--l')}${img(K.sprig, 'env-sprig env-sprig--r')}
    <div class="seal">${img(K.seal, '', 'Восковая печать')}</div>
    <p class="intro-hint" data-opening="${esc(d.envelope?.opening || 'Подождите, приглашение открывается…')}">${esc(d.envelope?.hint || 'Нажмите, чтобы открыть приглашение')}</p>
  </div>`;

  /* Cover: arched card with roses, monogram tag and satin bow */
  const cover = `
  <section class="block cover">
    <p class="caps cover-kicker reveal">${esc(d.cover?.kicker || 'Приглашение на свадьбу')}</p>
    <div class="stage">
      ${img(K.sprig, 'deco cv-sprig')}
      ${img(K.bow, 'deco cv-bow sway')}
      <div class="card cv-arch reveal">${img(K.arch, 'piece')}
        <div class="txt cv-txt">
          <h1 class="names script"><span>${groom}</span><em>&amp;</em><span>${bride}</span></h1>
          <p class="line"><i></i>♡<i></i></p>
          <p class="caps date">${dateDots}</p>
        </div>
      </div>
      ${img(K.rose, 'deco cv-rose reveal')}
    </div>
  </section>`;

  /* Greeting on the scalloped oval card */
  const greeting = `
  <section class="block greeting" id="greeting">
    ${ribbon(d.greeting.title, -1.5)}
    <div class="card oval reveal">${img(K.oval, 'piece')}
      <div class="txt ov-txt">
        ${d.greeting.text.map((p) => `<p>${esc(p)}</p>`).join('')}
        ${d.greeting.subtitle ? `<p class="script ov-sub">${esc(d.greeting.subtitle)}</p>` : ''}
      </div>
    </div>
  </section>`;

  /* Calendar card */
  const calendar = `
  <section class="block calendar">
    <div class="card calc reveal" style="--r:1.2deg">${img(K.calCard, 'piece')}
      <p class="txt cal-title script">${esc(d.calendarTitle || 'Наш день')}</p>
      <div class="txt cal-box">${h.calendar(d.date)}<p class="cal-note">${esc(weekday)} · ${esc(d.time)}</p></div>
    </div>
  </section>`;

  /* Countdown in pearl medallions */
  const units = [['days', 'дней', '0'], ['hours', 'часов', '00'], ['minutes', 'минут', '00'], ['seconds', 'секунд', '00']];
  const countdown = `
  <section class="block countdown">
    <p class="script sec-title reveal">${esc(d.countdown?.title || 'До свадьбы осталось')}</p>
    <div class="timer reveal" data-countdown="${esc(startIso)}">
      ${units.map(([u, label, z]) => `<div class="medal">${img(K.medal, 'piece')}<b data-unit="${u}">${z}</b><span>${label}</span></div>`).join('')}
      <p class="timer-done script">Этот день настал!</p>
    </div>
  </section>`;

  /* Venue: the open envelope with gypsophila */
  const venue = `
  <section class="block venue">
    ${ribbon(d.venue.title || 'Место проведения', 1.2)}
    <div class="venue-pic reveal">${d.venue.photo ? img(d.venue.photo, 'photo', d.venue.name) : img(K.envelope, 'piece')}</div>
    <p class="venue-name reveal">${esc(d.venue.name)}</p>
    <p class="muted reveal">${esc(d.venue.address)}</p>
    <a class="btn reveal" href="${esc(d.venue.mapUrl)}" target="_blank" rel="noopener">${esc(d.venue.mapLabel || 'Открыть карту')}</a>
  </section>`;

  /* Program on the tall card with a gold bow */
  const program = `
  <section class="block program">
    <div class="card prog reveal" style="--r:-1deg">${img(K.bowCard, 'piece')}
      <div class="txt pg-txt">
        <p class="script pg-title">${esc(d.program.title || 'Программа дня')}</p>
        <ol>${d.program.items.map((p) => `<li><b>${esc(p.time)}</b><span>${esc(p.title)}</span></li>`).join('')}</ol>
      </div>
    </div>
  </section>`;

  /* Dress code */
  const dc = d.dressCode;
  const dress = `
  <section class="block dress">
    ${img(K.pearlBow, 'deco dr-bow reveal')}
    <p class="script sec-title reveal">${esc(dc.title || 'Дресс-код')}</p>
    <p class="lead reveal">${esc(dc.text)}</p>
    <ul class="swatches reveal">
      ${dc.colors.map((c) => `<li><span class="sw" style="--c:${esc(c.hex)}"></span><small>${esc(c.name || '')}</small></li>`).join('')}
    </ul>
    ${dc.note ? `<p class="muted note reveal">${esc(dc.note)}</p>` : ''}
  </section>`;

  /* Wishes */
  const wishes = `
  <section class="block wishes">
    ${ribbon(d.wishes.title || 'Пожелания', -1)}
    <div class="wish-list">
      ${d.wishes.items.map((w, i) => `${i ? img(K.sprig, 'wsep reveal') : ''}<p class="reveal">${esc(w.text)}</p>`).join('')}
    </div>
  </section>`;

  /* Contacts on the hanging tag */
  const c = d.contacts;
  const tg = h.telegramHref(c.telegram);
  const contacts = `
  <section class="block contacts">
    <div class="contact-row">
      <div class="card tag reveal" style="--r:-4deg">${img(K.tag, 'piece')}
        <p class="txt tg-mono script">${m1}<em>&amp;</em>${m2}</p>
      </div>
      <div class="contact-txt reveal">
        <p class="script sec-title">${esc(c.title || 'Контакты')}</p>
        <p>${esc(c.text)}</p>
        <p class="c-name">${esc(c.name)}</p>
        <a class="phone" href="${esc(h.phoneHref(c.phone))}">${esc(c.phone)}</a>
      </div>
    </div>
    ${tg ? `<a class="btn reveal" href="${esc(tg)}" target="_blank" rel="noopener">Написать в Telegram</a>` : ''}
  </section>`;

  /* Shared photo chat */
  const g = d.gallery;
  const gallery = !g ? '' : `
  <section class="block gallery">
    ${ribbon(g.title, 1)}
    <p class="lead reveal">${esc(g.text)}</p>
    ${g.url ? `<a class="btn reveal" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.label || 'Открыть')}</a>` : '<p class="muted note reveal">Ссылка на чат появится ближе к дате свадьбы</p>'}
  </section>`;

  /* Final */
  const final = `
  <section class="block final">
    ${img(K.flower, 'deco fn-flower reveal')}
    <p class="script final-title reveal">${esc(d.final.title)}</p>
    <div class="card medal-big reveal">${img(K.medal, 'piece')}<p class="txt mb-mono script">${m1}<em>&amp;</em>${m2}</p></div>
    <p class="caps date reveal">${dateDots}</p>
    ${img(K.branch, 'deco fn-branch reveal')}
  </section>`;

  const musicBtn = `
  <button id="music-toggle" class="vinyl" type="button" aria-pressed="false" aria-label="${esc(d.music?.label || 'Музыка')}" data-src="${esc(d.music?.src || '')}">
    <span class="vinyl-disc"><span class="vinyl-label"></span></span>
  </button>`;

  return `<!DOCTYPE html>
<html lang="${esc(d.lang || 'ru')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0b0907">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${pageUrl ? `<meta property="og:url" content="${esc(pageUrl)}">` : ''}
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 30'%3E%3Cpath fill='%23c9a77a' d='M16 28C7 21 2 16 2 9.5 2 5.4 5.2 2 9.2 2c2.8 0 5.1 1.6 6.8 4 1.7-2.4 4-4 6.8-4C26.8 2 30 5.4 30 9.5 30 16 25 21 16 28z'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&display=swap">
${K.seal ? `<link rel="preload" as="image" href="${esc(K.seal)}">` : ''}
${A.paper ? `<link rel="preload" as="image" href="${esc(A.paper)}">` : ''}
<link rel="stylesheet" href="${ctx.asset('style.css')}">
${css ? `<style>${css}</style>` : ''}
<script src="${ctx.asset('runtime.js')}" defer></script>
</head>
<body>
<div class="velvet" aria-hidden="true"></div>
<div class="lights" aria-hidden="true"></div>
${intro}
<main class="page">
${cover}
${greeting}
${calendar}
${countdown}
${venue}
${program}
${dress}
${wishes}
${contacts}
${gallery}
${final}
</main>
${musicBtn}
</body>
</html>
`;
}

// Link preview picture (1200×630), rendered by scripts/og.js.
function renderOg(d, css) {
  const K = (d.assets || {}).kit || {};
  const { y, m, d: day } = h.parseDate(d.date);
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Great+Vibes&display=swap">
<style>${css}
body{width:1200px;height:630px;margin:0;overflow:hidden;background:#0b0907}
.og{width:1200px;height:630px;position:relative;display:flex;align-items:center;justify-content:center}
.og .card{width:420px}
.og .r{position:absolute;left:150px;bottom:40px;width:300px}
.og .b{position:absolute;right:150px;top:60px;width:300px}
</style></head><body>
<div class="og">
  <img class="b" src="${esc(K.bow)}" alt="">
  <div class="card cv-arch"><img class="piece" src="${esc(K.arch)}" alt="">
    <div class="txt cv-txt"><p class="caps">${esc(d.cover?.kicker || 'Приглашение на свадьбу')}</p>
    <h1 class="names script"><span>${esc(d.couple.groom)}</span><em>&amp;</em><span>${esc(d.couple.bride)}</span></h1>
    <p class="caps date">${h.pad(day)} · ${h.pad(m)} · ${y}</p></div>
  </div>
  <img class="r" src="${esc(K.rose)}" alt="">
</div></body></html>`;
}

module.exports = { render, renderOg, name: 'Шампань' };
