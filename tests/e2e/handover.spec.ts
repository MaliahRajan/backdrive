import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';

const NEW = 'https://barebots.io', OLD = 'https://backdrive.m-maliah-rajan.workers.dev', OTHER = 'https://example.com', WWW = 'https://www.barebots.io';
const parcel = `#bb-move=${encodeURIComponent(JSON.stringify({ progress: JSON.stringify({ done: { kicad: '2027-01-01' } }) }))}`;

/** Answers for the real addresses with the local build, so nothing leaves the machine. */
async function local(context: BrowserContext) {
  await context.route(/^https:\/\//, (route) => {
    const url = new URL(route.request().url());
    if (![NEW, OLD, WWW, OTHER].includes(url.origin)) return route.fulfill({ status: 200, body: '' });
    // A blank page on an address, to set it up before any of the site's scripts run there.
    if (url.pathname === '/seed') return route.fulfill({ contentType: 'text/html', body: '<p>seed</p>' });
    const file = join('dist', url.pathname, extname(url.pathname) ? '' : 'index.html');
    return route.fulfill(existsSync(file) ? { path: file } : { status: 404, body: '' });
  });
}

const done = (page: Page) => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('backdrive.progress.v1') ?? '{"done":{}}').done));

for (const from of [OLD, WWW]) {
  test(`a visit to ${from} moves to the new address with its progress`, async ({ context, page }) => {
    await local(context);
    await page.goto(`${from}/seed`);
    await page.evaluate(() => localStorage.setItem('backdrive.progress.v1', JSON.stringify({ done: { kicad: '2027-01-01' } })));
    await page.goto(`${from}/lessons/kicad/#check`);
    await page.waitForURL(`${NEW}/lessons/kicad/#check`);
    await expect.poll(() => done(page)).toEqual(['kicad']);
    await expect(page.locator('#done-btn')).toHaveAttribute('aria-pressed', 'true');
  });
}

test('progress in a link from somewhere else is ignored', async ({ context, page }) => {
  await local(context);
  await page.goto(`${OTHER}/seed`);
  await page.evaluate((to) => location.assign(to), `${NEW}/progress${parcel}`);
  await page.waitForURL(`${NEW}/progress`);
  await page.waitForLoadState('networkidle');
  expect(await done(page)).toEqual([]);
});
