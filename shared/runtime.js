/* Runtime shared by every invitation style: reveal on scroll, envelope, music,
   countdown, lace frames and the guest form. No dependencies. */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Reveal blocks while scrolling ---------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- Countdown ---------- */
  function initCountdown() {
    $$('[data-countdown]').forEach((box) => {
      const target = new Date(box.dataset.countdown).getTime();
      const units = {
        days: $('[data-unit="days"]', box),
        hours: $('[data-unit="hours"]', box),
        minutes: $('[data-unit="minutes"]', box),
        seconds: $('[data-unit="seconds"]', box),
      };
      // Changing digits get a short "flip" class for styles that animate it.
      const set = (el, val) => {
        if (!el || el.textContent === val) return;
        el.textContent = val;
        const card = el.parentElement;
        card.classList.remove('is-flip');
        void card.offsetWidth;
        card.classList.add('is-flip');
      };
      const tick = () => {
        let diff = Math.max(0, target - Date.now());
        if (diff === 0) {
          box.classList.add('is-done');
          return;
        }
        const d = Math.floor(diff / 864e5); diff -= d * 864e5;
        const h = Math.floor(diff / 36e5); diff -= h * 36e5;
        const m = Math.floor(diff / 6e4); diff -= m * 6e4;
        const s = Math.floor(diff / 1e3);
        set(units.days, String(d));
        set(units.hours, String(h).padStart(2, '0'));
        set(units.minutes, String(m).padStart(2, '0'));
        set(units.seconds, String(s).padStart(2, '0'));
        setTimeout(tick, 1000 - (Date.now() % 1000));
      };
      tick();
    });
  }

  /* ---------- Music ---------- */
  // With a file in data.music.src we play it. Without one we play a soft
  // generated music-box waltz, so the demo still has sound.
  const music = {
    playing: false,
    audio: null,
    ctx: null,
    timer: null,
    nextTime: 0,
    step: 0,
  };

  const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // F – Dm – B♭ – C, arpeggiated in 3/4.
  const CHORDS = [
    [53, 65, 69, 72], [50, 62, 65, 69], [46, 62, 65, 70], [48, 60, 64, 67],
    [53, 65, 69, 72], [50, 62, 65, 69], [46, 62, 65, 70], [48, 64, 67, 72],
  ];
  const MELODY = [81, 79, 77, 77, 76, 74, 74, 72, 74, 76, 77, 79, 81, 84, 81, 79, 77, 76, 74, 72, 74, 72, 76, 77];

  function boxNote(ctx, out, freq, time, len, gain) {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.value = freq;
    osc2.frequency.value = freq * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.18;
    osc.connect(g);
    osc2.connect(g2).connect(g);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(gain, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, time + len);
    g.connect(out);
    osc.start(time);
    osc2.start(time);
    osc.stop(time + len + 0.05);
    osc2.stop(time + len + 0.05);
  }

  function startSynth() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!music.ctx) {
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0.5;
      const delay = ctx.createDelay();
      delay.delayTime.value = 0.32;
      const fb = ctx.createGain();
      fb.gain.value = 0.28;
      master.connect(ctx.destination);
      master.connect(delay);
      delay.connect(fb).connect(delay);
      delay.connect(ctx.destination);
      music.ctx = ctx;
      music.out = master;
    }
    music.ctx.resume();
    music.nextTime = music.ctx.currentTime + 0.1;
    const beat = 0.42;
    const schedule = () => {
      const ctx = music.ctx;
      while (music.nextTime < ctx.currentTime + 1.2) {
        const bar = Math.floor(music.step / 3) % CHORDS.length;
        const beatInBar = music.step % 3;
        const chord = CHORDS[bar];
        if (beatInBar === 0) boxNote(ctx, music.out, NOTE(chord[0]), music.nextTime, 2.2, 0.16);
        boxNote(ctx, music.out, NOTE(chord[1 + beatInBar]), music.nextTime, 1.4, 0.07);
        const mel = MELODY[music.step % MELODY.length];
        boxNote(ctx, music.out, NOTE(mel), music.nextTime + 0.02, 1.8, 0.11);
        music.nextTime += beat;
        music.step++;
      }
      music.timer = setTimeout(schedule, 300);
    };
    schedule();
  }

  function stopSynth() {
    clearTimeout(music.timer);
    if (music.ctx) music.ctx.suspend();
  }

  function setMusic(on) {
    const btn = $('#music-toggle');
    const src = btn && btn.dataset.src;
    if (on === music.playing) return;
    music.playing = on;
    if (btn) {
      btn.classList.toggle('is-playing', on);
      btn.setAttribute('aria-pressed', String(on));
    }
    if (src) {
      if (!music.audio) {
        music.audio = new Audio(src);
        music.audio.loop = true;
      }
      if (on) music.audio.play().catch(() => setMusic(false));
      else music.audio.pause();
    } else if (on) {
      startSynth();
    } else {
      stopSynth();
    }
  }

  function initMusic() {
    const btn = $('#music-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => setMusic(!music.playing));
  }

  /* ---------- Envelope intro ---------- */
  function initEnvelope() {
    const env = $('#envelope');
    if (!env) return;
    document.documentElement.classList.add('is-locked');
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      env.classList.add('is-gone');
      document.documentElement.classList.remove('is-locked');
      document.documentElement.classList.add('is-opened');
      setTimeout(() => env.remove(), 1200);
    };
    const open = () => {
      // a tap while it is already opening skips straight to the invitation
      if (env.classList.contains('is-open')) return finish();
      env.classList.add('is-open');
      const hint = env.querySelector('[data-opening]');
      if (hint) hint.textContent = hint.dataset.opening;
      setMusic(true);
      setTimeout(finish, Number(env.dataset.hide) || 1500);
    };
    env.addEventListener('click', open);
    env.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  }

  /* ---------- Lace frames ---------- */
  function circle(cx, cy, r) {
    return `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  }

  // Points every `gap` px along a rectangle (inset by `inset`), clockwise.
  function ringPoints(w, h, inset, gap) {
    const pts = [];
    const sides = [
      [inset, inset, w - inset, inset],
      [w - inset, inset, w - inset, h - inset],
      [w - inset, h - inset, inset, h - inset],
      [inset, h - inset, inset, inset],
    ];
    sides.forEach(([x1, y1, x2, y2]) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const n = Math.max(1, Math.round(len / gap));
      for (let i = 0; i < n; i++) pts.push([x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n]);
    });
    return pts;
  }

  function lacePath(w, h) {
    const R = 9; // scallop radius
    const x0 = R, y0 = R, x1 = w - R, y1 = h - R;
    let d = `M${x0} ${y0}`;
    const side = (len, dx, dy) => {
      const n = Math.max(1, Math.round(len / (2 * R)));
      const r = len / (2 * n);
      for (let i = 0; i < n; i++) d += `a${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(dx * 2 * r).toFixed(2)} ${(dy * 2 * r).toFixed(2)}`;
    };
    side(x1 - x0, 1, 0);
    side(y1 - y0, 0, 1);
    side(x1 - x0, -1, 0);
    side(y1 - y0, 0, -1);
    d += 'z';
    // Eyelets: one in every scallop and a finer row further in.
    ringPoints(w, h, R + 1, 2 * R).forEach(([x, y]) => { d += circle(x, y, 2.4); });
    ringPoints(w, h, 24, 9).forEach(([x, y]) => { d += circle(x, y, 1.5); });
    return d;
  }

  function drawLace(el) {
    const w = Math.round(el.clientWidth);
    const h = Math.round(el.clientHeight);
    if (!w || !h) return;
    let svg = el.querySelector(':scope > svg.lace-bg');
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'lace-bg');
      svg.setAttribute('aria-hidden', 'true');
      el.prepend(svg);
    }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `
      <path class="lace-fill" fill-rule="evenodd" d="${lacePath(w, h)}"/>
      <rect class="lace-line" x="15" y="15" width="${w - 30}" height="${h - 30}" rx="2"/>
      <rect class="lace-line lace-line--dots" x="31" y="31" width="${w - 62}" height="${h - 62}"/>
      <rect class="lace-paper" x="36" y="36" width="${w - 72}" height="${h - 72}"/>`;
  }

  function initLace() {
    const items = $$('[data-lace]');
    items.forEach(drawLace);
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver((entries) => entries.forEach((e) => drawLace(e.target)));
      items.forEach((el) => ro.observe(el));
    }
  }

  /* ---------- Guest form (RSVP) ---------- */
  function initRsvp() {
    const form = $('#rsvp-form');
    if (!form) return;
    const extra = $('[data-rsvp-extra]', form);
    const done = $('#rsvp-done');
    const key = 'rsvp:' + location.pathname;

    const sync = () => {
      const val = (new FormData(form).get('attend') || '');
      if (extra) extra.hidden = val === 'no';
    };
    form.addEventListener('change', sync);
    sync();

    if (localStorage.getItem(key)) {
      form.hidden = true;
      done.hidden = false;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      if (!data.get('name') || !data.get('attend')) {
        form.classList.add('was-validated');
        return;
      }
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      const payload = new URLSearchParams();
      payload.append('invitation', form.dataset.slug || '');
      payload.append('sent_at', new Date().toISOString());
      for (const [k, v] of data.entries()) payload.append(k, v);

      const endpoint = form.dataset.endpoint;
      try {
        if (endpoint) {
          // Google Apps Script web app: no-cors keeps it simple, response is opaque.
          await fetch(endpoint, { method: 'POST', mode: 'no-cors', body: payload });
        }
        localStorage.setItem(key, '1');
        form.hidden = true;
        done.hidden = false;
        done.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (err) {
        btn.disabled = false;
        alert('Не получилось отправить. Проверьте интернет и попробуйте ещё раз.');
      }
    });

    const again = $('#rsvp-again');
    if (again) {
      again.addEventListener('click', () => {
        localStorage.removeItem(key);
        form.hidden = false;
        done.hidden = true;
        $('button[type="submit"]', form).disabled = false;
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initCountdown();
    initMusic();
    initEnvelope();
    initLace();
    initRsvp();
  });
})();
