// Illustrations for «Бордо на чёрном»: dahlias, peony garlands, chandelier tags
// with tassels, velvet drapes, a silk bow and a painted night scene. All SVG.

let seed = 11;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const f = (n) => n.toFixed(1);
let uid = 0;
const id = (p) => `${p}${++uid}`;

// ---------- Dahlia: rings of pointed petals, dark heart → pink tips ----------
function dahlia({ size = 200, cls = '', hue = 'wine' } = {}) {
  const g = id('dg');
  const tones = hue === 'pink'
    ? ['#5a0f22', '#b9476a', '#f2b9c8']
    : ['#2a0410', '#8c1d3a', '#e7a3b6'];
  const petal = (len, w) => `M0 0C${f(w)} ${f(-len * .3)} ${f(w * .7)} ${f(-len * .8)} 0 ${f(-len)}C${f(-w * .7)} ${f(-len * .8)} ${f(-w)} ${f(-len * .3)} 0 0Z`;
  const rings = [
    { n: 16, len: 92, w: 20, off: 0 },
    { n: 14, len: 76, w: 19, off: 11 },
    { n: 12, len: 58, w: 17, off: 4 },
    { n: 10, len: 40, w: 14, off: 17 },
    { n: 8, len: 24, w: 10, off: 9 },
  ];
  const parts = [];
  rings.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {
      const a = (360 / r.n) * i + r.off + (rnd() - .5) * 6;
      const s = 0.9 + rnd() * 0.2;
      parts.push(`<path d="${petal(r.len * s, r.w)}" fill="url(#${g})" stroke="${tones[0]}" stroke-width=".6" stroke-opacity=".5" transform="rotate(${f(a)})"/>`);
      if (ri < 3) parts.push(`<path d="M0 ${f(-r.len * .15)}L0 ${f(-r.len * .85 * s)}" stroke="${tones[0]}" stroke-width=".7" opacity=".35" transform="rotate(${f(a)})"/>`);
    }
  });
  return `<svg class="dahlia ${cls}" viewBox="-100 -100 200 200" width="${size}" aria-hidden="true">
    <defs><linearGradient id="${g}" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="${tones[0]}"/><stop offset=".55" stop-color="${tones[1]}"/><stop offset="1" stop-color="${tones[2]}"/>
    </linearGradient></defs>
    ${parts.join('')}
    <circle r="9" fill="${tones[0]}"/>
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${f(Math.cos(i) * 5)}" cy="${f(Math.sin(i * 1.7) * 5)}" r="1.6" fill="#e8c07a"/>`).join('')}
  </svg>`;
}

// ---------- Monochrome crimson peonies, roses and leaves (toile style) ----------
function rose(x, y, r, rot = 0) {
  const p = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 51 + rot;
    p.push(`<path transform="rotate(${a})" d="M0 ${f(-r * .2)}C${f(r * .8)} ${f(-r * .5)} ${f(r * .9)} ${f(-r * 1.1)} 0 ${f(-r)}C${f(-r * .5)} ${f(-r * 1.05)} ${f(-r * .7)} ${f(-r * .4)} 0 ${f(-r * .2)}Z"/>`);
  }
  return `<g class="rose" transform="translate(${f(x)} ${f(y)}) rotate(${rot})">
    <circle r="${f(r)}" class="rose-bg"/>${p.join('')}
    <path class="rose-in" d="M${f(-r * .45)} 0C${f(-r * .4)} ${f(-r * .5)} ${f(r * .4)} ${f(-r * .5)} ${f(r * .45)} 0C${f(r * .3)} ${f(r * .3)} ${f(-r * .2)} ${f(r * .35)} ${f(-r * .1)} 0C0 ${f(-r * .2)} ${f(r * .2)} ${f(-r * .15)} ${f(r * .15)} ${f(r * .05)}"/>
  </g>`;
}
function leafAt(x, y, len, rot) {
  return `<path class="lf" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" d="M0 0C${f(len * .3)} ${f(-len * .25)} ${f(len * .75)} ${f(-len * .2)} ${len} 0C${f(len * .75)} ${f(len * .2)} ${f(len * .3)} ${f(len * .25)} 0 0Z M2 0H${f(len * .9)}"/>`;
}
// A spray of flowers along the bottom of a card, width 300.
function garland({ cls = '', width = 300, s: sd = 3 } = {}) {
  seed = sd * 101;
  const parts = [];
  for (let i = 0; i < 16; i++) {
    const x = rnd() * width, y = 40 + rnd() * 34;
    parts.push(leafAt(x, y, 18 + rnd() * 14, -160 + rnd() * 140));
  }
  const flowers = [[width * .5, 52, 22], [width * .3, 60, 15], [width * .7, 58, 17], [width * .12, 66, 11], [width * .88, 64, 12], [width * .42, 72, 9], [width * .6, 74, 8]];
  flowers.forEach(([x, y, r], i) => parts.push(rose(x, y, r, i * 37)));
  for (let i = 0; i < 18; i++) parts.push(`<circle class="bud" cx="${f(rnd() * width)}" cy="${f(30 + rnd() * 50)}" r="${f(1.5 + rnd() * 2.2)}"/>`);
  return `<svg class="garland ${cls}" viewBox="0 0 ${width} 90" aria-hidden="true">${parts.join('')}</svg>`;
}
// Corner spray (top-left); mirror with CSS.
function cornerSpray({ cls = '' } = {}) {
  seed = 77;
  const parts = [];
  for (let i = 0; i < 12; i++) parts.push(leafAt(10 + rnd() * 110, 10 + rnd() * 80, 16 + rnd() * 14, rnd() * 360));
  [[38, 34, 20], [84, 22, 13], [20, 80, 13], [70, 62, 10], [112, 46, 7]].forEach(([x, y, r], i) => parts.push(rose(x, y, r, i * 50)));
  for (let i = 0; i < 12; i++) parts.push(`<circle class="bud" cx="${f(rnd() * 140)}" cy="${f(rnd() * 110)}" r="${f(1.4 + rnd() * 2)}"/>`);
  return `<svg class="spray ${cls}" viewBox="0 0 140 110" aria-hidden="true">${parts.join('')}</svg>`;
}

// ---------- Crystal chandelier (blush & gold) ----------
function chandelier({ cls = '' } = {}) {
  const arms = [-1, 1].map((s) => `
    <path d="M60 52C${60 + s * 10} 64 ${60 + s * 30} 66 ${60 + s * 40} 54" />
    <path d="M60 60C${60 + s * 14} 78 ${60 + s * 44} 80 ${60 + s * 52} 62" />`).join('');
  const candles = [8, 20, 40, 60, 80, 100, 112].map((x, i) => {
    const y = [62, 54, 48, 40, 48, 54, 62][i];
    return `<rect x="${x - 2.2}" y="${y - 14}" width="4.4" height="13" rx="1" class="ch-candle"/><path d="M${x} ${y - 15}c-2-3 0-6 0-7 0 1 2 4 0 7z" class="ch-flame"/><path d="M${x - 5} ${y}h10" />`;
  }).join('');
  const drops = [];
  for (let i = 0; i < 9; i++) {
    const x = 16 + i * 11, y = 74 + Math.sin((i / 8) * Math.PI) * 12;
    drops.push(`<path d="M${x} ${y - 8}V${y}" /><path class="ch-drop" d="M${x} ${y}l3 5-3 6-3-6z"/>`);
  }
  return `<svg class="chandelier ${cls}" viewBox="0 0 120 110" aria-hidden="true">
    <g fill="none" stroke-linecap="round">
      <path d="M60 0V30"/><circle cx="60" cy="4" r="3"/><ellipse cx="60" cy="34" rx="7" ry="5"/><path d="M60 39V64"/>
      <path d="M38 34c8 6 36 6 44 0M30 42c12 9 48 9 60 0"/>
      ${arms}${candles}${drops.join('')}
      <path d="M48 70c4 8 20 8 24 0M60 76v18"/><path class="ch-drop" d="M60 94l5 7-5 9-5-9z"/>
    </g></svg>`;
}

// ---------- Velvet drape swag (top of an arched card) ----------
function drape({ cls = '' } = {}) {
  const g = id('dr');
  return `<svg class="drape ${cls}" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3a0610"/><stop offset=".08" stop-color="#8e1a2e"/><stop offset=".16" stop-color="#4a0a16"/>
      <stop offset=".25" stop-color="#9c2236"/><stop offset=".35" stop-color="#4a0a16"/><stop offset=".5" stop-color="#a52a3f"/>
      <stop offset=".65" stop-color="#4a0a16"/><stop offset=".75" stop-color="#9c2236"/><stop offset=".84" stop-color="#4a0a16"/>
      <stop offset=".92" stop-color="#8e1a2e"/><stop offset="1" stop-color="#3a0610"/>
    </linearGradient></defs>
    <path d="M0 0H300V30C260 70 200 60 150 34 100 60 40 70 0 30Z" fill="url(#${g})"/>
    <path d="M0 0V112C10 70 24 40 44 20 30 12 14 6 0 0Z" fill="url(#${g})"/>
    <path d="M300 0V112C290 70 276 40 256 20 270 12 286 6 300 0Z" fill="url(#${g})"/>
    <path d="M0 30C40 70 100 60 150 34 200 60 260 70 300 30" fill="none" stroke="#d9b06a" stroke-width="1.4"/>
    <path d="M0 0H300V6H0z" fill="#d9b06a" opacity=".8"/>
    ${[52, 248].map((x) => `<g class="tassel-g"><path d="M${x} 6V${44}" stroke="#d9b06a" stroke-width="1.2"/><circle cx="${x}" cy="46" r="3.4" fill="#d9b06a"/><path d="M${x - 4} 48h8l2 22h-12z" fill="#c69a52"/></g>`).join('')}
  </svg>`;
}

// ---------- Silk ribbon bow ----------
function bow({ cls = '' } = {}) {
  const g = id('rb');
  return `<svg class="bow ${cls}" viewBox="0 0 220 200" aria-hidden="true">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e2232f"/><stop offset=".45" stop-color="#b10f1d"/><stop offset=".7" stop-color="#e0303b"/><stop offset="1" stop-color="#7c0712"/>
    </linearGradient></defs>
    <g fill="url(#${g})" stroke="#6e0610" stroke-width=".8">
      <path d="M104 92C80 60 30 40 14 58 0 76 30 112 104 100Z"/>
      <path d="M116 92C140 54 196 36 208 56 220 78 186 114 116 100Z"/>
      <path d="M100 104C86 130 60 170 40 196L62 190 70 198C86 168 102 138 110 108Z"/>
      <path d="M118 104C132 132 150 160 182 192L188 172 204 176C178 150 150 128 122 106Z"/>
      <path d="M98 88C104 82 118 82 124 88 128 98 124 108 116 110 108 112 98 106 98 98Z"/>
    </g>
    <path d="M30 60C50 62 80 80 100 96M196 60C170 64 140 82 120 96" stroke="#ff8a8f" stroke-width="2" fill="none" opacity=".45"/>
  </svg>`;
}

// ---------- Painted night scene: castle over a lake (envelope liner) ----------
function nightScene({ cls = '' } = {}) {
  seed = 5;
  const sky = id('sk'), glow = id('gl'), water = id('wt');
  const windows = [];
  for (let i = 0; i < 26; i++) windows.push(`<rect x="${f(110 + rnd() * 120)}" y="${f(80 + rnd() * 50)}" width="2.2" height="3.4" fill="#ffcf73"/>`);
  const stars = Array.from({ length: 30 }, () => `<circle cx="${f(rnd() * 300)}" cy="${f(rnd() * 70)}" r="${f(.4 + rnd() * .8)}" fill="#ffe9c0" opacity="${f(.4 + rnd() * .6)}"/>`).join('');
  return `<svg class="scene ${cls}" viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1424"/><stop offset=".55" stop-color="#3a2a3a"/><stop offset=".8" stop-color="#8a4a3a"/><stop offset="1" stop-color="#2a1a22"/></linearGradient>
      <radialGradient id="${glow}" cx=".62" cy=".55" r=".45"><stop offset="0" stop-color="#ffb35c" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
      <linearGradient id="${water}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2630"/><stop offset="1" stop-color="#0c0a12"/></linearGradient>
    </defs>
    <rect width="300" height="220" fill="url(#${sky})"/>${stars}
    <rect width="300" height="220" fill="url(#${glow})"/>
    <path d="M0 132L40 96 70 112 110 70 150 104 190 76 240 108 270 92 300 104V150H0Z" fill="#241826"/>
    <g fill="#140c16">
      <path d="M110 140V96h8V84l5-8 5 8v12h10V74l6-12 6 12v22h10V86l5-9 5 9v10h8v-14l6-10 6 10v24h10V100l5-8 5 8v40z"/>
      <path d="M150 62l3-14 3 14z"/>
    </g>
    ${windows.join('')}
    <rect y="140" width="300" height="80" fill="url(#${water})"/>
    ${Array.from({ length: 22 }, () => `<rect x="${f(110 + rnd() * 120)}" y="${f(146 + rnd() * 40)}" width="${f(4 + rnd() * 14)}" height="1.2" fill="#ffb35c" opacity="${f(.2 + rnd() * .5)}"/>`).join('')}
    <g transform="translate(70 120)">
      <path d="M0 100C2 60 8 30 22 16 30 8 40 10 44 20 52 40 56 70 60 100Z" fill="#8c0f1f"/>
      <path d="M22 16C26 4 40 2 42 14" fill="#2a1414"/><circle cx="33" cy="6" r="7" fill="#2a1414"/>
      <path d="M8 60C18 54 40 54 54 62" stroke="#c4223a" stroke-width="2" fill="none" opacity=".7"/>
      <circle cx="44" cy="36" r="6" fill="#b3192d"/><circle cx="50" cy="40" r="4" fill="#d02a40"/>
    </g>
  </svg>`;
}

// ---------- Torn paper edge polygon (deterministic) ----------
function torn(s = 1, depth = 8) {
  seed = s * 7919;
  const top = [], bottom = [], left = [], right = [];
  for (let x = 0; x <= 100; x += 2) top.push(`${x}% ${f(rnd() * depth)}px`);
  for (let y = 0; y <= 100; y += 4) right.push(`calc(100% - ${f(rnd() * depth * .6)}px) ${y}%`);
  for (let x = 100; x >= 0; x -= 2) bottom.push(`${x}% calc(100% - ${f(rnd() * depth)}px)`);
  for (let y = 100; y >= 0; y -= 4) left.push(`${f(rnd() * depth * .6)}px ${y}%`);
  return `polygon(${[...top, ...right, ...bottom, ...left].join(',')})`;
}

module.exports = { dahlia, garland, cornerSpray, chandelier, drape, bow, nightScene, torn };

// ---------- Embossed floral tile (relief drawn as light/dark offsets) ----------
function embossTile({ base = '#6a0c1f', light = 'rgba(255,190,200,.22)', dark = 'rgba(0,0,0,.45)', size = 240 } = {}) {
  seed = 31;
  const shapes = [];
  const flower = (x, y, r, rot) => {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = ((i * 60 + rot) * Math.PI) / 180;
      const px = x + Math.cos(a) * r * .55, py = y + Math.sin(a) * r * .55;
      d += `M${f(px)} ${f(py)}m${f(-r * .42)} 0a${f(r * .42)} ${f(r * .42)} 0 1 0 ${f(r * .84)} 0a${f(r * .42)} ${f(r * .42)} 0 1 0 ${f(-r * .84)} 0`;
    }
    d += `M${f(x - r * .3)} ${f(y)}a${f(r * .3)} ${f(r * .3)} 0 1 0 ${f(r * .6)} 0a${f(r * .3)} ${f(r * .3)} 0 1 0 ${f(-r * .6)} 0`;
    return d;
  };
  const leaf = (x, y, l, rot) => {
    const a = (rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => `${f(x + u * c - v * s)} ${f(y + u * s + v * c)}`;
    return `M${P(0, 0)}C${P(l * .3, -l * .28)} ${P(l * .75, -l * .22)} ${P(l, 0)}C${P(l * .75, l * .22)} ${P(l * .3, l * .28)} ${P(0, 0)}Z`;
  };
  const stem = [];
  [[60, 70, 26, 10], [180, 40, 18, 40], [150, 170, 30, 20], [40, 200, 16, 0], [220, 220, 14, 30]].forEach(([x, y, r, rot]) => {
    shapes.push(flower(x, y, r, rot));
    for (let i = 0; i < 4; i++) shapes.push(leaf(x, y, r * 1.5 + rnd() * 10, rot + 40 + i * 90 + rnd() * 30));
    stem.push(`M${x} ${y}c${f(rnd() * 60 - 30)} ${f(30 + rnd() * 20)} ${f(rnd() * 60 - 30)} ${f(50 + rnd() * 20)} ${f(rnd() * 40 - 20)} ${f(80)}`);
  });
  const d = shapes.join('');
  const st = stem.join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 240 240'>
    <g fill='none' stroke-width='2.4' stroke-linecap='round'>
      <path d='${st}' stroke='${light}' transform='translate(-1 -1)'/><path d='${st}' stroke='${dark}' transform='translate(1.2 1.2)'/>
    </g>
    <path d='${d}' fill='${light}' transform='translate(-1.2 -1.2)'/>
    <path d='${d}' fill='${dark}' transform='translate(1.4 1.4)'/>
    <path d='${d}' fill='${base}'/>
  </svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' '))}")`;
}

// ---------- Gold wax seal with a relief rose and the couple's initials ----------
function goldSeal({ letters = '', cls = '' } = {}) {
  const g = id('gs'), r = id('gr');
  const rim = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const rr = 92 + Math.sin(i * 2.3) * 4 + Math.cos(i * 1.1) * 3;
    rim.push(`${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)}`);
  }
  const petals = [];
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 6; i++) {
      const rad = 34 - k * 10;
      petals.push(`<path transform="rotate(${i * 60 + k * 25})" d="M0 ${-rad * .2}C${rad * .8} ${-rad * .5} ${rad * .9} ${-rad * 1.1} 0 ${-rad}C${-rad * .5} ${-rad * 1.05} ${-rad * .7} ${-rad * .4} 0 ${-rad * .2}Z"/>`);
    }
  }
  return `<svg class="gold-seal ${cls}" viewBox="-100 -100 200 200" aria-hidden="true">
    <defs>
      <radialGradient id="${g}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff1cf"/><stop offset=".35" stop-color="#e4c48c"/><stop offset=".75" stop-color="#b48b52"/><stop offset="1" stop-color="#7d5a2c"/></radialGradient>
      <radialGradient id="${r}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e9d1a3"/><stop offset="1" stop-color="#a47b44"/></radialGradient>
    </defs>
    <path d="M${rim.join('L')}Z" fill="url(#${g})" stroke="#7a5528" stroke-width="1.2"/>
    <circle r="70" fill="url(#${r})" stroke="#8a6232" stroke-width="2"/>
    <circle r="66" fill="none" stroke="#fff1cf" stroke-width="1.2" opacity=".6"/>
    <g fill="#c9a266" stroke="#6d4a20" stroke-width="2.2" transform="translate(-6 -6) scale(1.25)">${petals.join('')}</g>
    <g fill="none" stroke="#fff3d6" stroke-width="1.2" opacity=".7" transform="translate(-7.5 -7.5) scale(1.25)">${petals.join('')}</g>
    <circle cx="-6" cy="-6" r="6" fill="#a47b44" stroke="#6d4a20" stroke-width="1.5"/>
    <path d="M-44 40c10-12 26-16 40-10M34 44c-6-14-2-28 10-36" fill="none" stroke="#6d4a20" stroke-width="2.4"/>
    <path d="M-46 38c12-8 20-8 26-4-8 8-18 8-26 4zM40 20c6 8 6 18 2 24-6-6-6-16-2-24z" fill="#b48b52" stroke="#6d4a20" stroke-width="1.5"/>
    ${letters ? `<text y="52" text-anchor="middle" font-family="Great Vibes, cursive" font-size="30" fill="#6d4a20" opacity=".85">${letters}</text>` : ''}
  </svg>`;
}

module.exports.embossTile = embossTile;
module.exports.goldSeal = goldSeal;
