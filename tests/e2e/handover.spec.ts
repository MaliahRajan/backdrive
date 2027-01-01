import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { expect, test, type BrowserContext } from '@playwright/test';

const NEW = 'https://barebots.io', OLD = 'https://backdrive.m-maliah-rajan.workers.dev', OTHER = 'https://example.com';
const parcel = `#bb-move=${encodeURIComponent(JSON.stringify({ progress: JSON.stringify({ done: { kicad: '2027-01-01' } }) }))}`;

/** Answers for the real addresses with the local build, so nothing leaves the machine. */
async function local(context: BrowserContext) {
  await context.route(/^https:\/\//, (route) => {
    const url = new URL(route.request().url());
    if (![NEW, OLD, OTHER].includes(url.origin)) return route.fulfill({ status: 200, body: '' });
    const file = join('dist', url.pathname, extname(url.pathname) ? '' : 'index.html');
    return route.fulfill(existsSync(file) ? { path: file } : { status: 404, body: '' });
  });
}

for (const [from, kept] of [[OLD, true], [OTHER, false]] as const) {
  test(`progress in a link from ${from} is ${kept ? 'added' : 'ignored'}`, async ({ context, page }) => {
    await local(context);
    await page.goto(`${from}/terms`);
    await page.evaluate((to) => location.assign(to), `${NEW}/progress${parcel}`);
    await page.waitForURL(`${NEW}/progress`);
    const done = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('backdrive.progress.v1') ?? '{"done":{}}').done));
    if (kept) await expect.poll(done).toEqual(['kicad']);
    else {
      await page.waitForLoadState('networkidle');
      expect(await done()).toEqual([]);
    }
  });
}
