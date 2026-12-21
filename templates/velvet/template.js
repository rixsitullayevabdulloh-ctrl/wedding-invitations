// Style «Бархат»: the invitation is a set of crimson stationery pieces
// laid out on black velvet, one scene per screen. Every piece is a picture
// (data.assets.kit); the couple's text is set on top and scales with it.

const h = require('../../shared/helpers');
const art = require('../noir/art');

const { esc } = h;

function render(d, ctx) {
  const A = d.assets || {};
  const K = A.kit || {};
  const list = (k) => (Array.isArray(K[k]) ? K[k] : K[k] ? [K[k]] : []);
  const img = (src, cls = '', alt = '') => (src ? `<img class="pc ${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">` : '');
  const [flA, flB] = [(A.flower || [])[0], (A.flowerPink || [])[0] || (A.flower || [])[0]];
  const ribbons = list('ribbon');
  let rib = 0;
  const ribbon = (text, cls = '') => `<div class="ribbon ${cls}">${img(ribbons[rib++ % ribbons.length])}<span class="script">${esc(text)}</span></div>`;
  // Paper card: the stationery picture stretched only in its plain middle,
  // so the card grows with its text and the flowers at the bottom stay whole.
  const paper = (inner, cls = '') => `<div class="paper ${cls}" style="border-image-source:url('${esc(K.paper || K.calCard)}')"><div class="paper-in">${inner}</div></div>`;

  const groom = esc(d.couple.groom);
  const bride = esc(d.couple.bride);
  const [m1, m2] = (d.couple.monogram || [d.couple.groom[0], d.couple.bride[0]]).map(esc);
  const dateLong = h.formatDate(d.date);
  const weekday = h.formatDate(d.date, 'weekday');
  const startIso = `${d.date}T${d.time || '00:00'}:00${d.timezone || '+05:00'}`;
  const title = d.seo?.title || `${d.couple.groom} & ${d.couple.bride} · ${dateLong}`;
  const description = d.seo?.description || 'Приглашение на свадьбу';
  const ogImage = d.seo?.image ? ctx.absUrl(d.seo.image) : '';
  const pageUrl = ctx.absUrl('');
  const withEnvelope = d.envelope?.enabled !== false;
  const seal = A.seal ? `<img class="gold-seal" src="${esc(A.seal)}" alt="">` : art.goldSeal();

  const textures = [
    A.background && `.bg-layer{background-image:url('${esc(A.background)}')}`,
    A.envelope && `.flap-in{background:url('${esc(A.envelope)}') center/cover}`,
  ].filter(Boolean).join('');

  /* Opening: the whole screen is the back of a velvet envelope; one tap */
  const envelope = !withEnvelope ? '' : `
  <div id="envelope" class="intro" role="button" tabindex="0" aria-label="Открыть приглашение" data-hide="1700">
    <div class="intro-under"></div>
    <div class="flap flap--t"><div class="flap-in"></div></div>
    <div class="flap flap--b"><div class="flap-in"></div></div>
    <div class="flap flap--l"><div class="flap-in"></div></div>
    <div class="flap flap--r"><div class="flap-in"></div><div class="seal-wrap">${seal}</div></div>
    <p class="intro-hint" data-opening="${esc(d.envelope?.opening || 'Открываем…')}">${esc(d.envelope?.hint || 'Нажмите на печать')}</p>
  </div>`;

  /* 1. Hero: the main card, chandelier tags hang from the top on chains */
  const hero = `
  <section class="scene hero${withEnvelope ? '' : ' is-visible'}" data-scene>
    ${img(flA, 'fl hero-fl1 lay')}
    ${img(flB, 'fl hero-fl2 lay')}
    <div class="arch lay">${img(K.arch, 'arch-img')}
      <div class="arch-text">
        <p class="lead">${esc(d.cover?.lead || 'приглашаем вас на нашу свадьбу')}</p>
        <h1 class="names"><span class="script">${groom}</span><span class="amp script">&amp;</span><span class="script">${bride}</span></h1>
        <p class="when">${esc(dateLong)}</p>
      </div>
    </div>
    ${list('tag').length ? `
    <div class="hang hang--l lay" style="--chain:10svh"><div class="swing">${img(list('tag')[0])}<span class="script">${groom}</span></div></div>
    <div class="hang hang--r lay" style="--chain:2svh"><div class="swing">${img(list('tag')[1] || list('tag')[0])}<span class="script">${bride}</span></div></div>` : ''}
  </section>`;

  /* 2. Greeting */
  const greeting = `
  <section class="scene greeting reveal" data-scene>
    ${img(flB, 'fl greet-fl lay')}
    <div class="stack lay" style="--r:-1.5deg">
      ${ribbon(d.greeting.title, 'ribbon--over')}
      ${paper(`${d.greeting.subtitle ? `<p class="script sub">${esc(d.greeting.subtitle)}</p>` : ''}${d.greeting.text.map((p) => `<p>${esc(p)}</p>`).join('')}`)}
    </div>
  </section>`;

  /* 3. Date: calendar card and the countdown written on it */
  const date = `
  <section class="scene date reveal" data-scene>
    ${img(flA, 'fl date-fl lay')}
    <div class="stack lay" style="--r:1.5deg">
      ${ribbon(d.calendarTitle || 'Наш день', 'ribbon--over')}
      ${paper(`${h.calendar(d.date)}
        <p class="note">${esc(weekday)}, начало в ${esc(d.time)}</p>
        <p class="left" data-countdown="${esc(startIso)}">
          <span class="left-label">${esc(d.countdown?.title || 'До свадьбы осталось')}</span>
          <span class="left-nums"><b data-unit="days">0</b> дн. <b data-unit="hours">00</b> ч <b data-unit="minutes">00</b> мин <b data-unit="seconds">00</b> с</span>
          <span class="timer-done script">Этот день настал!</span>
        </p>`, 'paper--cal')}
    </div>
  </section>`;

  /* 4. Venue: tap the envelope and the letter with the address slides out */
  const v = d.venue;
  const venue = `
  <section class="scene venue reveal" data-scene>
    ${ribbon(v.title || 'Место проведения', 'ribbon--title lay')}
    <div class="letter-env lay" data-letter>
      <div class="letter">
        <p class="script letter-name">${esc(v.name)}</p>
        <p>${esc(v.address)}</p>
        <a class="btn" href="${esc(v.mapUrl)}" target="_blank" rel="noopener">${esc(v.mapLabel || 'Открыть карту')}</a>
      </div>
      <button type="button" class="env-btn" aria-expanded="false" aria-label="Показать адрес">${img(K.envelope || A.envelopePic, 'env-img')}</button>
    </div>
    <p class="hint">нажмите на конверт</p>
  </section>`;

  /* 5. Program on the card with the silk bow */
  const program = `
  <section class="scene program reveal" data-scene>
    <div class="bowcard lay">${img(K.bowCard)}
      <div class="bow-text">
        <p class="script bow-title">${esc(d.program.title || 'Программа дня')}</p>
        <ol>${d.program.items.map((p) => `<li><b class="script">${esc(p.time)}</b><span>${esc(p.title)}</span></li>`).join('')}</ol>
      </div>
    </div>
  </section>`;

  /* 6. Dress code: colours as little wax drops */
  const dc = d.dressCode;
  const dress = `
  <section class="scene dress reveal" data-scene>
    ${img(flB, 'fl dress-fl lay')}
    <div class="stack lay" style="--r:-1deg">
      ${ribbon(dc.title || 'Дресс-код', 'ribbon--over')}
      ${paper(`<p>${esc(dc.text)}</p>
        <ul class="drops">${dc.colors.map((c) => `<li><i style="--c:${esc(c.hex)}"></i><small>${esc(c.name || '')}</small></li>`).join('')}</ul>
        ${dc.note ? `<p class="note">${esc(dc.note)}</p>` : ''}`)}
    </div>
  </section>`;

  /* 7. Wishes */
  const wishes = `
  <section class="scene wishes reveal" data-scene>
    <div class="stack lay" style="--r:1deg">
      <div class="headcard">${img(K.cardTop)}<p class="script">${esc(d.wishes.title || 'Пожелания')}</p></div>
      ${paper(d.wishes.items.map((w) => `<p>${esc(w.text)}</p>`).join('<span class="orn" aria-hidden="true">❦</span>'), 'paper--under')}
    </div>
  </section>`;

  /* 8. Contacts + photo chat */
  const c = d.contacts;
  const tg = h.telegramHref(c.telegram);
  const g = d.gallery;
  const contacts = `
  <section class="scene contacts reveal" data-scene>
    <div class="monocard lay">${img(K.monoCard)}
      <div class="mono-text">
        <p class="script mono"><span>${m1}</span><span>${m2}</span></p>
        <p>${esc(c.text)}</p>
        <p class="who">${esc(c.name)}</p>
        <a class="tel" href="${esc(h.phoneHref(c.phone))}">${esc(c.phone)}</a>
      </div>
    </div>
    ${tg ? `<a class="btn lay" href="${esc(tg)}" target="_blank" rel="noopener">Написать в Telegram</a>` : ''}
    ${g ? `<div class="chat lay">${ribbon(g.title)}<p>${esc(g.text)}</p>${g.url ? `<a class="btn" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.label || 'Открыть чат')}</a>` : '<p class="note">Ссылка на чат появится ближе к свадьбе</p>'}</div>` : ''}
  </section>`;

  /* 9. Final */
  const final = `
  <section class="scene final reveal" data-scene>
    ${img(flA, 'fl fin-fl1 lay')}
    ${img(flB, 'fl fin-fl2 lay')}
    <p class="script fin-title lay">${esc(d.final.title)}</p>
    ${ribbon(`${d.couple.groom} & ${d.couple.bride}`, 'ribbon--names lay')}
    <div class="fin-seal lay">${seal}</div>
    <p class="when lay">${esc(dateLong)}</p>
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
<meta name="theme-color" content="#080304">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${pageUrl ? `<meta property="og:url" content="${esc(pageUrl)}">` : ''}
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 30'%3E%3Cpath fill='%237a1a2c' d='M16 28C7 21 2 16 2 9.5 2 5.4 5.2 2 9.2 2c2.8 0 5.1 1.6 6.8 4 1.7-2.4 4-4 6.8-4C26.8 2 30 5.4 30 9.5 30 16 25 21 16 28z'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Great+Vibes&display=swap">
${K.arch ? `<link rel="preload" as="image" href="${esc(K.arch)}">` : ''}
<link rel="stylesheet" href="${ctx.asset('style.css')}">
<style>:root{--emboss:${art.embossTile()}}${textures}${A.paper ? `.letter{background-image:url('${esc(A.paper)}')}` : ''}</style>
<script src="${ctx.asset('runtime.js')}" defer></script>
</head>
<body>
<div class="bg-layer" aria-hidden="true"></div>
${envelope}
<main class="velvet">
${hero}
${greeting}
${date}
${venue}
${program}
${dress}
${wishes}
${contacts}
${final}
</main>
${musicBtn}
<script>
/* the envelope in «Место проведения»: tap to slide the letter out */
document.querySelectorAll('[data-letter]').forEach(function (box) {
  var btn = box.querySelector('.env-btn');
  btn.addEventListener('click', function () {
    var open = box.classList.toggle('is-open');
    // once the letter is out, make sure its top is on screen
    if (open) setTimeout(function () {
      var top = box.querySelector('.letter').getBoundingClientRect().top;
      if (top < 16) window.scrollBy({ top: top - 24, behavior: 'smooth' });
    }, 950);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Спрятать адрес' : 'Показать адрес');
  });
});
</script>
</body>
</html>
`;
}

function renderOg(d, css) {
  const K = d.assets?.kit || {};
  const A = d.assets || {};
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500&family=Great+Vibes&display=swap">
<style>${css}
body{width:1200px;height:630px;margin:0;overflow:hidden;background:#080304}
.og{position:relative;width:1200px;height:630px;background:#080304 ${A.background ? `url('${esc(A.background)}') center/cover` : ''}}
.og .arch{position:absolute;left:450px;top:28px;width:300px;container-type:inline-size;transform:rotate(-2deg)}
.og .ogfl{position:absolute;filter:drop-shadow(0 14px 20px rgba(0,0,0,.7))}.og .ogfl span{position:absolute;transform:translate(-50%,-50%);color:#6b1426;white-space:nowrap}
.og .t1{left:170px;top:130px;width:240px}.og .t2{right:150px;top:60px;width:230px}
.og .ogd1{left:90px;bottom:-60px;width:220px}.og .ogd2{right:80px;bottom:-40px;width:200px}
</style></head><body><div class="og">
  ${(A.flower || [])[0] ? `<img class="ogfl ogd1" src="${esc(A.flower[0])}">` : ''}
  ${(A.flowerPink || [])[0] ? `<img class="ogfl ogd2" src="${esc(A.flowerPink[0])}">` : ''}
  ${K.tag ? `<div class="ogfl t1"><img class="pc" src="${esc(K.tag[0])}"><span class="script" style="left:66%;top:46%;font-size:23px">${esc(d.couple.groom)}</span></div><div class="ogfl t2"><img class="pc" src="${esc(K.tag[1] || K.tag[0])}"><span class="script" style="left:74%;top:47%;font-size:28px">${esc(d.couple.bride)}</span></div>` : ''}
  <div class="arch"><img class="pc arch-img" src="${esc(K.arch || '')}">
    <div class="arch-text"><p class="lead">приглашаем вас на нашу свадьбу</p>
    <h1 class="names"><span class="script">${esc(d.couple.groom)}</span><span class="amp script">&amp;</span><span class="script">${esc(d.couple.bride)}</span></h1>
    <p class="when">${esc(h.formatDate(d.date))}</p></div></div>
</div></body></html>`;
}

module.exports = { render, renderOg, name: 'Бархат' };
