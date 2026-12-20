#!/usr/bin/env node
// Builds every invitation in invitations/<slug>/data.json into dist/<slug>/.
//
//   node build.js            → dist/ (for Vercel / Netlify / any static host)
//   node build.js --single   → dist-single/<slug>.html, one self-contained file per invitation
//
// The public address is taken from SITE_URL, or from Vercel's own variables,
// so link previews (Open Graph) get absolute URLs.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SINGLE = process.argv.includes('--single');
const OUT = path.join(ROOT, SINGLE ? 'dist-single' : 'dist');
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith('--'));

function siteUrl() {
  const raw = process.env.SITE_URL
    || (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL)
    || process.env.VERCEL_BRANCH_URL
    || process.env.VERCEL_URL
    || process.env.URL // Netlify
    || '';
  if (!raw) return '';
  return (raw.startsWith('http') ? raw : `https://${raw}`).replace(/\/$/, '');
}

function copyDir(from, to, skip = () => false) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (skip(entry.name)) continue;
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

function loadInvitations() {
  const dir = path.join(ROOT, 'invitations');
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'data.json')))
    .filter((e) => !ONLY.length || ONLY.includes(e.name))
    .map((e) => {
      const file = path.join(dir, e.name, 'data.json');
      let data;
      try {
        data = JSON.parse(fs.readFileSync(file, 'utf8'));
      } catch (err) {
        throw new Error(`${path.relative(ROOT, file)}: ${err.message}`);
      }
      data.slug = data.slug || e.name;
      return { dir: path.join(dir, e.name), data };
    });
}

function validate(d, where) {
  const need = ['style', 'couple.groom', 'couple.bride', 'date', 'venue.name', 'venue.address', 'program.items'];
  for (const key of need) {
    const val = key.split('.').reduce((o, k) => (o ? o[k] : undefined), d);
    if (val === undefined || val === '') throw new Error(`${where}: не заполнено поле "${key}"`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) throw new Error(`${where}: дата должна быть в формате ГГГГ-ММ-ДД`);
}

function main() {
  const base = siteUrl();
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  const invitations = loadInvitations();
  const styles = new Set();
  const built = [];

  for (const { dir, data } of invitations) {
    validate(data, `invitations/${data.slug}`);
    const styleDir = path.join(ROOT, 'templates', data.style);
    if (!fs.existsSync(styleDir)) throw new Error(`invitations/${data.slug}: нет стиля "${data.style}"`);
    const template = require(path.join(styleDir, 'template.js'));
    styles.add(data.style);

    const ctx = {
      absUrl: (p) => (base ? `${base}/${data.slug}/${p}` : p),
      asset: (name) => (name === 'runtime.js' ? '../assets/runtime.js' : `../assets/${data.style}/${name}`),
    };

    let html = template.render(data, ctx);

    if (SINGLE) {
      const css = fs.readFileSync(path.join(styleDir, 'style.css'), 'utf8');
      const js = fs.readFileSync(path.join(ROOT, 'shared', 'runtime.js'), 'utf8');
      html = html
        .replace(/<link rel="stylesheet" href="[^"]*style\.css">/, () => `<style>\n${css}\n</style>`)
        .replace(/<script src="[^"]*runtime\.js" defer><\/script>/, () => `<script>\n${js}\n</script>`);
      fs.writeFileSync(path.join(OUT, `${data.slug}.html`), html);
    } else {
      const out = path.join(OUT, data.slug);
      copyDir(dir, out, (name) => name === 'data.json');
      fs.writeFileSync(path.join(out, 'index.html'), html);
    }
    built.push({ slug: data.slug, data, styleName: template.name });
    console.log(`✓ ${data.slug} (${data.style})`);
  }

  if (!SINGLE) {
    fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
    fs.copyFileSync(path.join(ROOT, 'shared', 'runtime.js'), path.join(OUT, 'assets', 'runtime.js'));
    for (const style of styles) {
      copyDir(path.join(ROOT, 'templates', style), path.join(OUT, 'assets', style), (n) => n.endsWith('.js'));
    }
    fs.writeFileSync(path.join(OUT, 'index.html'), showcase(built));
  }
  console.log(`Готово: ${built.length} приглашений → ${path.relative(ROOT, OUT)}/${base ? `  (адрес: ${base})` : ''}`);
}

// Landing page listing every invitation: the studio's showcase of styles.
function showcase(items) {
  const { esc, formatDate } = require('./shared/helpers');
  const cards = items.map(({ slug, data, styleName }) => `
    <a class="card" href="./${esc(slug)}/">
      <span class="style">${esc(styleName)}</span>
      <span class="names">${esc(data.couple.groom)} &amp; ${esc(data.couple.bride)}</span>
      <span class="date">${esc(formatDate(data.date))}</span>
    </a>`).join('');
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Свадебные приглашения · стили</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Great+Vibes&display=swap">
<style>
  body { margin: 0; min-height: 100vh; background: #f4ede1; color: #3a2a2a; font-family: 'Cormorant Garamond', serif; display: flex; flex-direction: column; align-items: center; padding: 48px 20px; box-sizing: border-box; }
  h1 { font: 52px/1 'Great Vibes', cursive; margin: 0 0 8px; color: #5c1322; }
  p { margin: 0 0 32px; letter-spacing: .14em; text-transform: uppercase; font-size: 13px; }
  .grid { display: grid; gap: 16px; width: 100%; max-width: 420px; }
  .card { display: flex; flex-direction: column; gap: 4px; padding: 22px 24px; text-decoration: none; color: inherit; background: #fbf7ef; border: 1px solid #e0d2b8; box-shadow: 0 8px 20px rgba(0,0,0,.06); }
  .style { font-size: 12px; letter-spacing: .2em; text-transform: uppercase; color: #8a5a3a; }
  .names { font: 34px/1.2 'Great Vibes', cursive; color: #5c1322; }
  .date { font-size: 16px; }
</style>
</head>
<body>
<h1>Приглашения</h1>
<p>Выберите стиль</p>
<div class="grid">${cards}</div>
</body>
</html>
`;
}

try {
  main();
} catch (err) {
  console.error('Ошибка сборки: ' + err.message);
  process.exit(1);
}
