import { existsSync, readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const lessons = readdirSync('src/content/lessons').map((f) => f.replace('.mdx', ''));
const bench = ['/workbench', ...['rover', 'arm', 'dog', 'drone', 'board', 'reach', 'paths', 'mapping', 'gripping'].map((id) => `/workbench/${id}`)];
const routes = [...bench, '/', '/learn', '/path', '/modules/control', '/modules/toolkit', '/modules/basics', '/practice', '/projects', '/progress', '/lab', '/lab/duck', '/lab/rover', '/lab/arm', '/lab/balance', '/lab/drone', '/glossary', '/terms', '/privacy', '/settings', ...lessons.map((l) => `/lessons/${l}`), ...lessons.filter((l) => existsSync(`src/content/projects/${l}.mdx`)).map((l) => `/projects/${l}`)];

function watch(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/api\.fontshare\.com/.test(m.location().url)) errors.push(m.text()); });
  return errors;
}

for (const route of routes) {
  test(`${route} loads cleanly and fits a phone`, async ({ page }) => {
    const errors = watch(page);
    await page.setViewportSize({ width: 390, height: 844 });
    const res = await page.goto(route);
    expect(res!.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    if (/^\/(lessons\/|workbench\/|lab\/(?!duck))/.test(route)) await expect(page.locator('[data-lab][data-ready]')).toHaveCount(await page.locator('[data-lab]').count());
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, 'sideways scroll').toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

for (const route of [...bench, '/', '/learn', '/path', '/modules/control', '/practice', '/projects/mujoco', '/progress', '/lab', '/lab/duck', '/lab/rover', '/lab/arm', '/lab/balance', '/lab/drone', '/glossary', '/terms', '/privacy', '/settings', ...lessons.map((l) => `/lessons/${l}`)]) {
  for (const theme of route === '/' ? ['light'] : ['light', 'dark']) {
    test(`axe: ${route} (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('backdrive.theme', t), theme);
      await page.goto(route);
      if (/^\/(lessons\/|workbench\/|lab\/(?!duck))/.test(route)) await page.locator('[data-lab][data-ready]').first().waitFor();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    });
  }
}
