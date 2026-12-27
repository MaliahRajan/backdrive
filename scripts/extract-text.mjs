// Every string a reader can see, page by page, for review. Build and start a preview first:
//   node scripts/extract-text.mjs http://localhost:4330 <out-dir>
import { chromium } from 'playwright';
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const [base = 'http://localhost:4330', out = 'review-text'] = process.argv.slice(2);
const pages = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? pages(p) : p.endsWith('.html') ? [p] : [];
});
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const routes = pages('dist').map((p) => `/${relative('dist', p).replace(/(index)?\.html$/, '')}`);
for (let i = 0; i < routes.length; i += 6) {
  await Promise.all(routes.slice(i, i + 6).map(async (route) => {
    const page = await browser.newPage();
    await page.goto(base + route, { waitUntil: 'networkidle' });
    for (const lab of await page.locator('[data-lab]').all()) await lab.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const text = await page.evaluate(() => {
      const lines = [`TITLE: ${document.title}`, `DESCRIPTION: ${document.querySelector('meta[name=description]')?.content ?? ''}`];
      const walk = (node) => {
        if (node.nodeType === 3) { const t = node.textContent.replace(/\s+/g, ' ').trim(); if (t) lines.push(t); return; }
        if (node.nodeType !== 1 || ['SCRIPT', 'STYLE'].includes(node.tagName)) return;
        for (const a of ['alt', 'aria-label', 'title', 'placeholder', 'data-words']) if (node.getAttribute(a)) lines.push(`[${a}] ${node.getAttribute(a)}`);
        node.childNodes.forEach(walk);
      };
      walk(document.body);
      return lines.join('\n');
    });
    writeFileSync(join(out, `${route.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home'}.txt`), text);
    await page.close();
  }));
}
await browser.close();
console.log(`${routes.length} pages`);
