// Style «Бордо на чёрном»: crimson stationery laid out on black velvet —
// dahlias, crimson peonies, chandelier tags with tassels, theatre drapes,
// a silk bow and an envelope lined with a painted night scene.

const h = require('../../shared/helpers');
const art = require('./art');

const { esc } = h;

// Picture slots: a file named in data.assets replaces the drawn version.
// Put PNG (transparent) or JPG files in the invitation's folder.
function withAssets(d) {
  const A = d.assets || {};
  const pic = (key, cls, size) => {
    const list = Array.isArray(A[key]) ? A[key] : [A[key]];
    const n = (pic.i = (pic.i || 0) + 1);
    const src = list[n % list.length];
    return `<img class="asset ${cls}" src="${esc(src)}" alt=""${size ? ` style="width:${size}px"` : ''} loading="lazy">`;
  };
  return {
    A,
    dahlia: (o) => {
      const key = o.hue === 'pink' && A.flowerPink ? 'flowerPink' : 'flower';
      return A[key] ? pic(key, o.cls, Math.round(o.size * (A.kit ? 1.05 : 1.35))) : art.dahlia(o);
    },
    roses: (cls) => (A.roses ? pic('roses', cls) : ''),
    chandelier: () => (A.chandelier ? pic('chandelier', 'chandelier') : art.chandelier()),
    bow: (o) => (A.bow ? pic('bow', o.cls) : art.bow(o)),
    scene: () => (A.scene || A.lining ? `<img src="${esc(A.scene || A.lining)}" alt="" loading="lazy">` : art.nightScene()),
    seal: () => (A.seal ? pic('seal', 'gold-seal') : art.goldSeal()),
    garland: (o) => (A.garland ? pic('garland', o.cls) : art.garland(o)),
    spray: (o) => (A.corner ? pic('corner', o.cls) : art.cornerSpray(o)),
    // Textures: rules written into the page itself, so file paths resolve
    // next to index.html (a url() inside an external stylesheet would not).
    css: [
      ['background', (u) => `.page{background:linear-gradient(rgba(10,2,5,.25),rgba(10,2,5,.45)),url('${u}') center top/100% auto repeat-y}.lining{background:radial-gradient(60% 42% at 50% 48%,rgba(214,170,100,.3),transparent 70%),url('${u}') center/cover}`],
      ['lights', (u) => `.bokeh{background:url('${u}') center/auto 70% repeat-x;mix-blend-mode:screen;opacity:.07;animation:drift 40s linear infinite alternate}.bokeh i{display:none}`],
      ['velvet', (u) => `.arch,.stage-card,.strip span{background:linear-gradient(rgba(70,0,18,.35),rgba(30,0,8,.55)),url('${u}') center/cover}`],
      ['envelope', (u) => `.oe-back,.oe-back::before,.oe-front{background:url('${u}') center/cover}.flap-in,.flap--t .flap-in,.flap--l .flap-in,.flap--r .flap-in{background:url('${u}') center/cover}.flap-in::after{opacity:.12}`],
      ['paper', (u) => `.cal-card,.pink-card,.mono-card,.form-card,.tag-oval,.intro-card{background:linear-gradient(rgba(255,240,244,.35),rgba(255,240,244,.15)),url('${u}') center/cover}`],
    ].filter(([k]) => A[k]).map(([k, rule]) => rule(esc(A[k]))).join(''),
  };
}

function render(d, ctx) {
  const P = withAssets(d);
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
  // Kit: ready-made pieces of stationery (cut-out PNG/WebP) from data.assets.kit
  const K = P.A.kit || {};
  const kimg = (src, cls) => `<img class="kit ${cls}" src="${esc(src)}" alt="" loading="lazy">`;
  const kpick = (key, i) => (Array.isArray(K[key]) ? K[key][i % K[key].length] : K[key]);
  const tornStyle = (n, depth) => `style="clip-path:${art.torn(n, depth)}"`;
  let stripN = 0;
  const strip = (txt, n, r) => K.ribbon ? `<div class="kit-ribbon reveal" style="--r:${r}deg">${kimg(kpick('ribbon', stripN++), 'kr-img')}<i class="script">${esc(txt)}</i></div>` : `<div class="strip reveal" style="--r:${r}deg"><span ${tornStyle(n, 5)}><i class="script">${esc(txt)}</i></span></div>`;
  const tag = (txt, side) => K.tag ? `
    <div class="kit-tag kit-tag--${side} reveal">${kimg(kpick('tag', side === 'l' ? 0 : 1), 'kt-img')}<b class="script">${txt}</b></div>` : `
    <div class="ch-tag ch-tag--${side} reveal">
      ${P.chandelier()}
      <span class="tassel"><i></i></span>
      <span class="tag-oval">${P.spray({ cls: 'tag-spray' })}<b class="script">${txt}</b></span>
    </div>`;

  /* 2. Intro: the whole screen is the back of a velvet envelope */
  const envelope = d.envelope?.enabled === false ? '' : `
  <div id="envelope" class="intro" role="button" tabindex="0" aria-label="Открыть приглашение" data-hide="1900">
    <div class="lining"></div>
    <div class="flap flap--t"><div class="flap-in"></div></div>
    <div class="flap flap--b"><div class="flap-in"></div></div>
    <div class="flap flap--l"><div class="flap-in"></div></div>
    <div class="flap flap--r"><div class="flap-in"></div>
      <div class="seal-wrap">${P.seal()}</div>
    </div>
    <p class="intro-hint" data-opening="${esc(d.envelope?.opening || 'Подождите, приглашение открывается…')}">${esc(d.envelope?.hint || 'Нажмите, чтобы открыть приглашение')}</p>
  </div>`;

  /* 1. Cover: arched theatre card */
  let cover = `
  <section class="block cover">
    ${P.dahlia({ size: 170, cls: 'fl fl--c1 spin-slow' })}
    ${P.dahlia({ size: 120, cls: 'fl fl--c2 spin-slow', hue: 'pink' })}
    ${K.arch ? `<div class="kit-arch reveal">${kimg(K.arch, 'ka-img')}
      <div class="ka-in">
        <p class="caps">${esc(d.cover?.kicker || 'Приглашение на свадьбу')}</p>
        <h1 class="names"><span class="script">${groom}</span><span class="amp script">&amp;</span><span class="script">${bride}</span></h1>
        <p class="caps date">${dateDots}</p>
      </div>
    </div>` : `<div class="arch reveal">
      ${art.drape({ cls: 'arch-drape' })}
      <div class="arch-in">
        <p class="caps">${esc(d.cover?.kicker || 'Приглашение на свадьбу')}</p>
        <h1 class="names"><span class="script">${groom}</span><span class="amp script">&amp;</span><span class="script">${bride}</span></h1>
        <p class="caps date">${dateDots}</p>
        <p class="mono-mark"><b>${m1}</b><b>${m2}</b></p>
      </div>
      ${P.garland({ cls: 'arch-garland', s: 2 })}
    </div>`}
    <div class="tags">
      ${tag(groom, 'l')}
      ${tag(bride, 'r')}
    </div>
  </section>`;

  /* 3. Greeting */
  let greeting = `
  <section class="block greeting" id="greeting">
    ${strip(d.greeting.title, 1, -2)}
    ${strip(d.greeting.subtitle || 'в нашей новой главе', 2, 1.5)}
    <div class="text-col">
      ${d.greeting.text.map((p) => `<p class="reveal">${esc(p)}</p>`).join('')}
    </div>
  </section>`;

  /* 4. Calendar card */
  let calendar = `
  <section class="block calendar">
    ${P.dahlia({ size: 130, cls: 'fl fl--cal spin-slow' })}
    <div class="cal-card reveal${K.calCard ? ' cal-card--kit' : ''}" ${K.calCard ? '' : tornStyle(4, 7)}>${K.calCard ? kimg(K.calCard, 'kc-img') : ''}
      <p class="script cal-title">${esc(d.calendarTitle || 'Наш день')}</p>
      ${h.calendar(d.date)}
      <p class="cal-note">${esc(weekday)} · ${esc(d.time)}</p>
      ${K.calCard ? '' : P.garland({ cls: 'cal-garland', s: 5 })}
    </div>
  </section>`;

  /* 11. Countdown */
  const countdown = `
  <section class="block countdown">
    <p class="script sec-title reveal">${esc(d.countdown?.title || 'До свадьбы осталось')}</p>
    <div class="timer reveal" data-countdown="${esc(startIso)}">
      <div class="t-oval"><b data-unit="days">0</b><span>дней</span></div>
      <div class="t-oval"><b data-unit="hours">00</b><span>часов</span></div>
      <div class="t-oval"><b data-unit="minutes">00</b><span>минут</span></div>
      <div class="t-oval"><b data-unit="seconds">00</b><span>секунд</span></div>
      <p class="timer-done script">Этот день настал!</p>
    </div>
  </section>`;

  /* 5. Venue: open envelope with the painted scene */
  let venue = `
  <section class="block venue">
    <p class="script sec-title reveal">${esc(d.venue.title || 'Место проведения')}</p>
    ${P.roses('photo-roses photo-roses--venue')}
    ${K.envelope && !d.venue.photo ? `<div class="kit-env reveal">${kimg(K.envelope, 'ke-img')}</div>` : `<div class="open-env reveal">
      <div class="oe-back"></div>
      <div class="oe-liner">${d.venue.photo ? `<img src="${esc(d.venue.photo)}" alt="${esc(d.venue.name)}" loading="lazy">` : P.scene()}</div>
      <div class="oe-front"></div>
      <div class="oe-seal"><b class="script">${m1}${m2}</b></div>
    </div>`}
    <p class="venue-name reveal">${esc(d.venue.name)}</p>
    <p class="muted reveal">${esc(d.venue.address)}</p>
    <a class="btn reveal" href="${esc(d.venue.mapUrl)}" target="_blank" rel="noopener">${esc(d.venue.mapLabel || 'Открыть карту')}</a>
  </section>`;

  /* 6. Program: curtain card with a silk bow */
  let program = `
  <section class="block program">
    ${K.bowCard ? `<div class="kit-bow reveal">${kimg(K.bowCard, 'kb-img')}
      <div class="kb-in">
        <p class="script kb-title">${esc(d.program.title || 'Программа дня')}</p>
        <ol class="kb-list">
          ${d.program.items.map((p) => `<li><span class="script">${esc(p.time)}</span><small>${esc(p.title)}</small></li>`).join('')}
        </ol>
      </div>
    </div>` : `<div class="stage-card reveal">
      ${art.drape({ cls: 'stage-drape' })}
      <p class="script sec-title">${esc(d.program.title || 'Программа дня')}</p>
      <ol class="timeline">
        ${d.program.items.map((p) => `<li><span class="script t-time">${esc(p.time)}</span><span class="t-title">${esc(p.title)}</span></li>`).join('')}
      </ol>
      <p class="caps year">${y}</p>
      ${P.bow({ cls: 'stage-bow' })}
    </div>`}
  </section>`;

  /* 7. Dress code */
  let dress = `
  <section class="block dress">
    ${strip(d.dressCode.title || 'Дресс-код', 6, -1.5)}
    <p class="lead reveal">${esc(d.dressCode.text)}</p>
    <ul class="swatches reveal">
      ${d.dressCode.colors.map((c) => `<li><span class="sw" style="--c:${esc(c.hex)}"></span><small>${esc(c.name || '')}</small></li>`).join('')}
    </ul>
    ${d.dressCode.images?.length ? `<div class="dress-refs reveal">${d.dressCode.images.map((src) => `<img src="${esc(src)}" alt="" loading="lazy">`).join('')}</div>` : ''}
    ${d.dressCode.note ? `<p class="muted note reveal">${esc(d.dressCode.note)}</p>` : ''}
  </section>`;

  /* 8. Wishes */
  let wishes = `
  <section class="block wishes">
    ${P.dahlia({ size: 110, cls: 'fl fl--w spin-slow', hue: 'pink' })}
    ${K.cardTop ? `<div class="kit-wish reveal">${kimg(K.cardTop, 'kw-img')}<p class="script kw-title">${esc(d.wishes.title || 'Пожелания')}</p></div>
    <div class="kw-text reveal">${d.wishes.items.map((w, i) => `${i ? '<span class="sep">❦</span>' : ''}<p>${esc(w.text)}</p>`).join('')}</div>` : `<div class="pink-card reveal">
      ${P.spray({ cls: 'pc-spray pc-spray--tl' })}
      ${P.spray({ cls: 'pc-spray pc-spray--br' })}
      <p class="script sec-title">${esc(d.wishes.title || 'Пожелания')}</p>
      ${d.wishes.items.map((w, i) => `${i ? '<span class="sep">❦</span>' : ''}<p>${esc(w.text)}</p>`).join('')}
    </div>`}
  </section>`;

  /* 9. RSVP */
  const rsvpOn = !!(d.rsvp && d.rsvp.enabled !== false);
  const r = d.rsvp || {};
  const rsvp = `
  <section class="block rsvp" id="rsvp">
    <p class="script sec-title reveal">${esc(r.title || 'Анкета гостя')}</p>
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
        <button class="btn btn--solid" type="submit">Отправить ответ</button>
      </form>
      <div id="rsvp-done" class="rsvp-done" hidden>
        <div class="oe-seal oe-seal--static"><b class="script">${m1}${m2}</b></div>
        <p class="script">${esc(r.success || 'Спасибо! Ваш ответ получен.')}</p>
        <button type="button" id="rsvp-again" class="link-btn">Изменить ответ</button>
      </div>
    </div>
  </section>`;

  /* 10. Contacts: blush monogram card */
  const c = d.contacts;
  const tg = h.telegramHref(c.telegram);
  let contacts = `
  <section class="block contacts">
    ${K.monoCard ? `<div class="kit-mono reveal">${kimg(K.monoCard, 'km-img')}
      <div class="km-in">
        <p class="big-mono script"><span>${m1}</span><span>${m2}</span></p>
        <p class="script mc-title">${esc(c.title || 'Контакты')}</p>
        <p class="mc-name">${esc(c.name)}</p>
        <a class="phone" href="${esc(h.phoneHref(c.phone))}">${h.icon('phone')} ${esc(c.phone)}</a>
      </div>
    </div>
    <p class="lead reveal">${esc(c.text)}</p>
    ${tg ? `<a class="btn reveal" href="${esc(tg)}" target="_blank" rel="noopener">Написать в Telegram</a>` : ''}` : `<div class="mono-card reveal" style="--r:2deg">
      ${P.spray({ cls: 'mc-spray mc-spray--tl' })}
      ${P.spray({ cls: 'mc-spray mc-spray--br' })}
      <p class="big-mono script"><span>${m1}</span><span>${m2}</span></p>
      <p class="script mc-title">${esc(c.title || 'Контакты')}</p>
      <p>${esc(c.text)}</p>
      <p class="mc-name">${esc(c.name)}</p>
      <a class="phone" href="${esc(h.phoneHref(c.phone))}">${h.icon('phone')} ${esc(c.phone)}</a>
      ${tg ? `<a class="btn btn--small" href="${esc(tg)}" target="_blank" rel="noopener">Написать в Telegram</a>` : ''}
    </div>`}
  </section>`;

  /* 13. Photo chat */
  const g = d.gallery;
  let gallery = !g ? '' : `
  <section class="block gallery">
    ${strip(g.title, 8, 1.5)}
    <p class="lead reveal">${esc(g.text)}</p>
    ${g.url ? `<a class="btn reveal" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.label || 'Открыть')}</a>` : '<p class="muted note reveal">Ссылка на чат появится ближе к дате свадьбы</p>'}
  </section>`;

  /* 14. Final */
  let final = `
  <section class="block final">
    ${art.drape({ cls: 'final-drape' })}
    ${P.dahlia({ size: 150, cls: 'fl fl--f1 spin-slow' })}
    ${P.dahlia({ size: 110, cls: 'fl fl--f2 spin-slow', hue: 'pink' })}
    ${P.roses('photo-roses photo-roses--final')}
    <p class="script final-title reveal">${esc(d.final.title)}</p>
    ${rsvpOn ? '<a class="btn btn--gold reveal" href="#rsvp">Заполнить анкету</a>' : ''}
    <p class="names reveal"><span class="script">${groom}</span><span class="amp script">&amp;</span><span class="script">${bride}</span></p>
    <p class="caps date reveal">${dateDots}</p>
  </section>`;

  /* ---------- Kit layout: every text sits on a real stationery piece ---------- */
  if (K.arch) {
    const paper = (title, inner, cls = '') => `
    <div class="kp ${cls} reveal" style="border-image-source:url('${esc(K.paper || K.calCard)}')">
      ${title ? `<div class="kp-ribbon">${kimg(kpick('ribbon', stripN++), 'kr-img')}<i class="script">${esc(title)}</i></div>` : ''}
      <div class="kp-in">${inner}</div>
    </div>`;
    const flower = (k, cls) => (k ? kimg(k, `kfl ${cls}`) : '');
    const fA = (P.A.flower || [])[0];
    const fB = (P.A.flowerPink || [])[0] || fA;
    const names3 = `<span class="script">${groom}</span><span class="amp script">&amp;</span><span class="script">${bride}</span>`;

    cover = `
  <section class="block kcover">
    <div class="kc-stage">
      ${flower(fA, 'kfl--c1')}
      ${flower(fB, 'kfl--c2')}
      <div class="kit-arch reveal">${kimg(K.arch, 'ka-img')}
        <div class="ka-in">
          <p class="caps">${esc(d.cover?.kicker || 'Приглашение на свадьбу')}</p>
          <h1 class="names">${names3}</h1>
          <p class="caps date">${dateDots}</p>
        </div>
      </div>
      ${K.tag ? `<div class="kit-tag kit-tag--l reveal">${kimg(kpick('tag', 0), 'kt-img')}<b class="script">${groom}</b></div>
      <div class="kit-tag kit-tag--r reveal">${kimg(kpick('tag', 1), 'kt-img')}<b class="script">${bride}</b></div>` : ''}
    </div>
  </section>`;

    greeting = `
  <section class="block kgreet" id="greeting">
    ${paper(d.greeting.title, `
      ${d.greeting.subtitle ? `<p class="script kp-sub">${esc(d.greeting.subtitle)}</p>` : ''}
      ${d.greeting.text.map((p) => `<p>${esc(p)}</p>`).join('')}`, 'kp--tilt-l')}
  </section>`;

    calendar = `
  <section class="block kcal">
    ${flower(fB, 'kfl--cal')}
    ${paper(d.calendarTitle || 'Наш день', `${h.calendar(d.date)}<p class="kp-note">${esc(weekday)} · ${esc(d.time)}</p>`, 'kp--cal kp--tilt-r')}
  </section>`;

    venue = `
  <section class="block kvenue">
    <div class="kit-ribbon reveal" style="--r:-1.5deg">${kimg(kpick('ribbon', stripN++), 'kr-img')}<i class="script">${esc(d.venue.title || 'Место проведения')}</i></div>
    ${K.envelope && !d.venue.photo ? `<div class="kit-env reveal">${kimg(K.envelope, 'ke-img')}</div>` : `<div class="kit-env reveal"><img class="kit" src="${esc(d.venue.photo)}" alt="${esc(d.venue.name)}" loading="lazy"></div>`}
    ${paper('', `
      <p class="kp-venue">${esc(d.venue.name)}</p>
      <p>${esc(d.venue.address)}</p>
      <a class="btn btn--gold" href="${esc(d.venue.mapUrl)}" target="_blank" rel="noopener">${esc(d.venue.mapLabel || 'Открыть карту')}</a>`, 'kp--short')}
  </section>`;

    if (K.bowCard) program = `
  <section class="block kprog">
    <div class="kit-bow reveal">${kimg(K.bowCard, 'kb-img')}
      <div class="kb-in">
        <p class="script kb-title">${esc(d.program.title || 'Программа дня')}</p>
        <ol class="kb-list">
          ${d.program.items.map((p) => `<li><span class="script">${esc(p.time)}</span><small>${esc(p.title)}</small></li>`).join('')}
        </ol>
      </div>
    </div>
  </section>`;

    dress = `
  <section class="block kdress">
    ${paper(d.dressCode.title || 'Дресс-код', `
      <p>${esc(d.dressCode.text)}</p>
      <ul class="swatches">
        ${d.dressCode.colors.map((c) => `<li><span class="sw" style="--c:${esc(c.hex)}"></span><small>${esc(c.name || '')}</small></li>`).join('')}
      </ul>
      ${d.dressCode.note ? `<p class="kp-note">${esc(d.dressCode.note)}</p>` : ''}`, 'kp--tilt-l')}
  </section>`;

    wishes = `
  <section class="block kwish">
    ${K.cardTop ? `<div class="kit-wish reveal">${kimg(K.cardTop, 'kw-img')}<p class="script kw-title">${esc(d.wishes.title || 'Пожелания')}</p></div>` : ''}
    ${paper('', d.wishes.items.map((w, i) => `${i ? '<span class="sep">❦</span>' : ''}<p>${esc(w.text)}</p>`).join(''), 'kp--under')}
  </section>`;

    if (K.monoCard) contacts = `
  <section class="block kcontacts">
    <div class="kit-mono reveal">${kimg(K.monoCard, 'km-img')}
      <div class="km-in">
        <p class="big-mono script"><span>${m1}</span><span>${m2}</span></p>
        <p class="script km-title">${esc(c.title || 'Контакты')}</p>
        <p class="km-text">${esc(c.text)}</p>
        <p class="km-name">${esc(c.name)}</p>
        <a class="phone" href="${esc(h.phoneHref(c.phone))}">${esc(c.phone)}</a>
      </div>
    </div>
    ${tg ? `<a class="btn btn--gold reveal" href="${esc(tg)}" target="_blank" rel="noopener">Написать в Telegram</a>` : ''}
  </section>`;

    if (g) gallery = `
  <section class="block kgallery">
    ${paper(g.title, `<p>${esc(g.text)}</p>
      ${g.url ? `<a class="btn btn--gold" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.label || 'Открыть')}</a>` : '<p class="kp-note">Ссылка на чат появится ближе к дате свадьбы</p>'}`, 'kp--tilt-r')}
  </section>`;

    final = `
  <section class="block kfinal">
    ${flower(fA, 'kfl--f1')}
    ${flower(fB, 'kfl--f2')}
    <p class="script kf-title reveal">${esc(d.final.title)}</p>
    <div class="kit-ribbon kit-ribbon--names reveal" style="--r:-1deg">${kimg(kpick('ribbon', stripN++), 'kr-img')}<i class="script">${groom} &amp; ${bride}</i></div>
    <p class="caps date reveal">${dateDots}</p>
  </section>`;
  }

  /* 12. Music */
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
<meta name="theme-color" content="#070405">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${pageUrl ? `<meta property="og:url" content="${esc(pageUrl)}">` : ''}
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 30'%3E%3Cpath fill='%23a3122c' d='M16 28C7 21 2 16 2 9.5 2 5.4 5.2 2 9.2 2c2.8 0 5.1 1.6 6.8 4 1.7-2.4 4-4 6.8-4C26.8 2 30 5.4 30 9.5 30 16 25 21 16 28z'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&display=swap">
<link rel="stylesheet" href="${ctx.asset('style.css')}">
<style>:root{--emboss:${art.embossTile()};--emboss-in:${art.embossTile({ base: '#f2cdd5', light: 'rgba(255,255,255,.7)', dark: 'rgba(140,40,70,.25)' })}}</style>
${P.css ? `<style>${P.css}</style>` : ''}
<script src="${ctx.asset('runtime.js')}" defer></script>
</head>
<body>
<div class="bokeh" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--y:${(i * 53) % 100}%;--s:${4 + (i * 7) % 9}px;--d:${3 + (i % 5)}s"></i>`).join('')}</div>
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

function renderOg(d, css) {
  const [m1, m2] = (d.couple.monogram || [d.couple.groom[0], d.couple.bride[0]]).map(esc);
  const { y, m, d: day } = h.parseDate(d.date);
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Great+Vibes&display=swap">
<style>${css}
body{width:1200px;height:630px;margin:0;overflow:hidden}
.og{width:1200px;height:630px;position:relative;display:flex;align-items:center;justify-content:center}
.og .arch{width:360px;margin:0;text-align:center}
.og .fl--o1{position:absolute;left:150px;top:40px}
.og .fl--o2{position:absolute;right:150px;bottom:30px}
.og .fl--o3{position:absolute;right:230px;top:70px}
.og .fl--o4{position:absolute;left:220px;bottom:60px}
</style></head><body>
<div class="og">
  ${art.dahlia({ size: 200, cls: 'fl--o1' })}${art.dahlia({ size: 170, cls: 'fl--o2', hue: 'pink' })}
  ${art.dahlia({ size: 110, cls: 'fl--o3', hue: 'pink' })}${art.dahlia({ size: 90, cls: 'fl--o4' })}
  <div class="arch">${art.drape({ cls: 'arch-drape' })}<div class="arch-in">
    <p class="caps">${esc(d.cover?.kicker || 'Приглашение на свадьбу')}</p>
    <h1 class="names"><span class="script">${esc(d.couple.groom)}</span><span class="amp script">&amp;</span><span class="script">${esc(d.couple.bride)}</span></h1>
    <p class="caps date">${h.pad(day)} · ${h.pad(m)} · ${y}</p>
  </div></div>
</div></body></html>`;
}

module.exports = { render, renderOg, name: 'Бордо на чёрном' };
