// Illustrations for «Винтажная Италия»: lemons, olive sprigs, baroque frame,
// majolica tiles, arcade facade, postmark. All drawn in code (no image files).

let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const LEMON = 'M-30 0C-27-3-25-12-14-16-4-19 8-19 17-15 25-12 28-5 31-1 32 0 32 1 31 2 28 6 25 13 17 16 8 20-4 20-14 16-25 12-27 3-30 1-31 0-31 0-30 0Z';
const LEAF = 'M0 0C8-9 26-12 46-2 47-1 47 1 46 2 26 12 8 9 0 0Z';

const defs = `
  <defs>
    <radialGradient id="lemonG" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="#fff3a8"/><stop offset=".45" stop-color="#f3cf3e"/><stop offset="1" stop-color="#c98f12"/>
    </radialGradient>
    <linearGradient id="leafG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a9548"/><stop offset="1" stop-color="#4b5a26"/>
    </linearGradient>
  </defs>`;

function lemon(x, y, rot = 0, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="${LEMON}" fill="url(#lemonG)" stroke="#8a5d0c" stroke-width=".8"/>
    <ellipse cx="-8" cy="-7" rx="9" ry="3.5" fill="#fff" opacity=".35" transform="rotate(-12)"/>
    <path d="M31 0l4-1" stroke="#7a5a10" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

function leaf(x, y, rot = 0, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="${LEAF}" fill="url(#leafG)" stroke="#3d4a1c" stroke-width=".6"/>
    <path d="M2 0C16 0 30 0 44 0" stroke="#c8cf9a" stroke-width=".7" fill="none" opacity=".8"/>
  </g>`;
}

// A lemon branch, roughly 260×150. flip mirrors it.
function lemonBranch({ flip = false, cls = '' } = {}) {
  const t = flip ? 'translate(260 0) scale(-1 1)' : '';
  return `<svg class="lemons ${cls}" viewBox="0 0 260 150" aria-hidden="true">${defs}
  <g transform="${t}">
    <path d="M4 18C50 22 96 40 132 62S200 108 252 118" fill="none" stroke="#5b4320" stroke-width="3" stroke-linecap="round"/>
    <path d="M96 42c6 14 8 26 6 40M170 88c-2 12-8 22-16 30" fill="none" stroke="#5b4320" stroke-width="2" stroke-linecap="round"/>
    ${leaf(26, 20, -24, .9)}${leaf(40, 23, 28, .85)}${leaf(70, 30, -40, .95)}
    ${leaf(118, 54, -50, .9)}${leaf(140, 66, 34, 1)}${leaf(196, 98, -36, .9)}
    ${leaf(214, 108, 30, .8)}${leaf(232, 114, -20, .7)}${leaf(60, 28, 40, .7)}
    ${lemon(104, 98, 70, 1)}${lemon(152, 126, 20, .95)}${lemon(186, 54, -30, .7)}
    ${leaf(160, 80, -70, .8)}${leaf(84, 36, 60, .7)}
  </g></svg>`;
}

function oliveSprig({ cls = '' } = {}) {
  const leaves = [];
  for (let i = 0; i < 9; i++) {
    const x = 20 + i * 22;
    const side = i % 2 ? 1 : -1;
    leaves.push(`<g transform="translate(${x} ${60 - Math.sin(i / 3) * 6}) rotate(${side * 38 - 8}) scale(.62)"><path d="${LEAF}" fill="#7d8a45" stroke="#46521f" stroke-width=".8"/></g>`);
  }
  return `<svg class="olive ${cls}" viewBox="0 0 230 110" aria-hidden="true">
    <path d="M10 64C70 58 150 58 222 52" fill="none" stroke="#5b4a2a" stroke-width="2" stroke-linecap="round"/>
    ${leaves.join('')}
    <ellipse cx="88" cy="76" rx="6" ry="8" fill="#3d3a2a"/><ellipse cx="150" cy="70" rx="6" ry="8" fill="#4d4a2e"/>
    <ellipse cx="86" cy="73" rx="1.8" ry="2.5" fill="#fff" opacity=".4"/><ellipse cx="148" cy="67" rx="1.8" ry="2.5" fill="#fff" opacity=".4"/>
  </svg>`;
}

// Oval cartouche with beads and scrolls, like an engraved picture frame.
function baroqueFrame() {
  const cx = 150, cy = 190, rx = 112, ry = 150;
  const beads = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    beads.push(`<circle cx="${(cx + (rx - 11) * Math.cos(a)).toFixed(1)}" cy="${(cy + (ry - 11) * Math.sin(a)).toFixed(1)}" r="1.9"/>`);
  }
  const scroll = (x, y, s, r) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C-10-14-34-14-36 2-37 14-24 20-18 10-14 3-22-2-26 4M0 0C10-14 34-14 36 2 37 14 24 20 18 10 14 3 22-2 26 4M0 0V-18M-6-26a6 6 0 1 0 12 0a6 6 0 1 0-12 0"/>`;
  return `<svg class="frame" viewBox="0 0 300 380" aria-hidden="true">
    <g class="frame-ink" fill="none" stroke-linecap="round">
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke-width="2.2"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 5}" ry="${ry - 5}" stroke-width=".8"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 18}" ry="${ry - 18}" stroke-width="1.2"/>
      ${scroll(cx, cy - ry - 4, 1, 0)}
      ${scroll(cx, cy + ry + 4, 1, 180)}
      <path d="M${cx - 70} ${cy - ry + 18}c-20-6-36 4-34 20M${cx + 70} ${cy - ry + 18}c20-6 36 4 34 20M${cx - 70} ${cy + ry - 18}c-20 6-36-4-34-20M${cx + 70} ${cy + ry - 18}c20 6 36-4 34-20" stroke-width="1.2"/>
    </g>
    <g class="frame-beads">${beads.join('')}</g>
  </svg>`;
}

// Majolica tile (Italian painted ceramic) as a data-URI pattern for CSS.
function majolicaTile() {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'>
    <rect width='56' height='56' fill='#f3ead6'/>
    <path d='M0 0h14a14 14 0 0 1-14 14zM56 0v14a14 14 0 0 1-14-14zM56 56h-14a14 14 0 0 1 14-14zM0 56v-14a14 14 0 0 1 14 14z' fill='#2b5288'/>
    <path d='M28 8c5 8 5 12 0 20-5-8-5-12 0-20zM28 48c5-8 5-12 0-20-5 8-5 12 0 20zM8 28c8-5 12-5 20 0-8 5-12 5-20 0zM48 28c-8-5-12-5-20 0 8 5 12 5 20 0z' fill='#2b5288'/>
    <circle cx='28' cy='28' r='5' fill='#e7b52c' stroke='#b5651d' stroke-width='1'/>
    <path d='M14 14l6 6M42 14l-6 6M14 42l6-6M42 42l-6-6' stroke='#6f8a3c' stroke-width='2.4' stroke-linecap='round'/>
    <rect x='.5' y='.5' width='55' height='55' fill='none' stroke='#c9b48a' stroke-width='1'/>
  </svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' '))}")`;
}

// Arcaded villa facade with cypress trees, used on the venue postcard.
function villa() {
  const arches = [0, 1, 2, 3, 4].map((i) => {
    const x = 52 + i * 40;
    return `<path d="M${x} 196v-34a16 16 0 0 1 32 0v34" fill="#3b2a22" opacity=".18"/><path d="M${x} 196v-34a16 16 0 0 1 32 0v34" fill="none"/>`;
  }).join('');
  const windows = [0, 1, 2, 3, 4].map((i) => {
    const x = 60 + i * 40;
    return `<rect x="${x}" y="98" width="16" height="26" fill="#3b2a22" opacity=".15"/><rect x="${x}" y="98" width="16" height="26"/><path d="M${x - 3} 96h22M${x + 8} 98v26"/>`;
  }).join('');
  const cypress = (x, h) => `<path d="M${x} 200c-9-20-10-${h - 30}-0-${h}c10 ${h - 30} 9 ${h - 20} 0 ${h}z" fill="#4f5a2a" stroke="#2f3818"/>`;
  return `<svg class="villa" viewBox="0 0 300 220" aria-hidden="true">
    <rect width="300" height="220" fill="#f1d9a8"/>
    <path d="M0 0h300v150H0z" fill="url(#sky)"/>
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9b98a"/><stop offset="1" stop-color="#f6e3bf"/></linearGradient></defs>
    <circle cx="232" cy="52" r="20" fill="#f7d68a" opacity=".9"/>
    <path d="M0 150c40-14 80-18 120-10s90 4 180-12v92H0z" fill="#b9a46a" opacity=".55"/>
    <g fill="#e8c9a0" stroke="#3b2a22" stroke-width="1.3" stroke-linejoin="round">
      <rect x="40" y="84" width="220" height="116"/>
      <path d="M32 84h236l-16-18H48z" fill="#b5532f"/>
      <rect x="128" y="34" width="44" height="34" />
      <path d="M122 34h56l-12-12h-32z" fill="#b5532f"/>
      <rect x="140" y="42" width="8" height="16" fill="#3b2a22" opacity=".2"/><rect x="152" y="42" width="8" height="16" fill="#3b2a22" opacity=".2"/>
      <path d="M40 140h220"/>
    </g>
    <g fill="none" stroke="#3b2a22" stroke-width="1.3">${windows}${arches}</g>
    ${cypress(22, 110)}${cypress(282, 120)}${cypress(8, 80)}
    <path d="M0 200h300v20H0z" fill="#cbb07a"/>
    <path d="M100 220l20-20h60l20 20" fill="#e2cfa3" stroke="#3b2a22" stroke-width="1"/>
  </svg>`;
}

// Round postmark with the city and date.
function postmark(text) {
  const id = 'pm' + Math.floor(rnd() * 1e6);
  return `<svg class="postmark" viewBox="0 0 220 110" aria-hidden="true">
    <defs><path id="${id}" d="M20 55a35 35 0 1 1 70 0a35 35 0 1 1-70 0"/></defs>
    <g fill="none" stroke="currentColor" stroke-width="1.6">
      <circle cx="55" cy="55" r="44"/><circle cx="55" cy="55" r="28"/>
      <path d="M104 34c14-8 26 8 40 0s26 8 40 0 26 8 32 4M104 50c14-8 26 8 40 0s26 8 40 0 26 8 32 4M104 66c14-8 26 8 40 0s26 8 40 0 26 8 32 4M104 82c14-8 26 8 40 0s26 8 40 0 26 8 32 4"/>
    </g>
    <text font-size="10" letter-spacing="2" fill="currentColor"><textPath href="#${id}">${text}</textPath></text>
    <text x="55" y="60" text-anchor="middle" font-size="14" fill="currentColor" font-style="italic">♥</text>
  </svg>`;
}

// Jagged "torn paper" edge for clip-path, deterministic per seed.
function tornPolygon(s = 3) {
  seed = s * 7919;
  const top = [];
  const bottom = [];
  for (let x = 0; x <= 100; x += 2.5) top.push(`${x}% ${(rnd() * 14).toFixed(1)}px`);
  for (let x = 100; x >= 0; x -= 2.5) bottom.push(`${x}% calc(100% - ${(rnd() * 14).toFixed(1)}px)`);
  return `polygon(${top.join(',')},${bottom.join(',')})`;
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
function roman(n) {
  const map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}

module.exports = {
  lemonBranch, oliveSprig, baroqueFrame, majolicaTile, villa, postmark, tornPolygon, roman, ROMAN, lemon, defs,
};
