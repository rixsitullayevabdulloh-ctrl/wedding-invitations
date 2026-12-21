#!/usr/bin/env node
// Makes invitations/<slug>/og.jpg — the picture shown when the link is sent in a messenger.
// Run on your computer once per invitation (needs Playwright: npm i -D playwright):
//   node scripts/og.js demo-bordo
// Without a name it makes pictures for every invitation.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

async function main() {
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch {
    console.error('Нужен Playwright: npm i -D playwright && npx playwright install chromium');
    process.exit(1);
  }
  const only = process.argv.slice(2);
  const dir = path.join(ROOT, 'invitations');
  const slugs = fs.readdirSync(dir).filter((s) => fs.existsSync(path.join(dir, s, 'data.json')))
    .filter((s) => !only.length || only.includes(s));

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const slug of slugs) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, slug, 'data.json'), 'utf8'));
    const styleDir = path.join(ROOT, 'templates', data.style);
    const tpl = require(path.join(styleDir, 'template.js'));
    if (!tpl.renderOg) { console.log(`- ${slug}: стиль без картинки-превью`); continue; }
    const css = fs.readFileSync(path.join(styleDir, 'style.css'), 'utf8');
    // render from a file inside the invitation folder so its pictures resolve
    const tmp = path.join(dir, slug, '.og-tmp.html');
    fs.writeFileSync(tmp, tpl.renderOg(data, css));
    await page.goto('file://' + tmp, { waitUntil: 'networkidle' });
    fs.unlinkSync(tmp);
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(dir, slug, 'og.jpg');
    await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
    console.log(`✓ ${path.relative(ROOT, out)}`);
  }
  await browser.close();
}

main();
