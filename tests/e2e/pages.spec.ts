import { existsSync, readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const lessons = readdirSync('src/content/lessons').map((f) => f.replace('.mdx', ''));
const routes = ['/', '/learn', '/modules/control', '/modules/toolkit', '/modules/basics', '/practice', '/projects', '/progress', '/pricing', '/lab', '/glossary', '/account', '/pro', '/terms', '/privacy', '/refunds', '/settings', ...lessons.map((l) => `/lessons/${l}`), ...lessons.filter((l) => existsSync(`src/content/projects/${l}.mdx`)).map((l) => `/projects/${l}`)];

function watch(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // The static preview has no server, so account calls 404 here; tests/server covers them for real.
  page.on('console', (m) => { if (m.type() === 'error' && !/\/api\/|api\.fontshare\.com/.test(m.location().url)) errors.push(m.text()); });
  return errors;
}

for (const route of routes) {
  test(`${route} loads cleanly and fits a phone`, async ({ page }) => {
    const errors = watch(page);
    await page.setViewportSize({ width: 390, height: 844 });
    const res = await page.goto(route);
    expect(res!.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    if (route.startsWith('/lessons/')) await expect(page.locator('[data-lab][data-ready]')).toHaveCount(await page.locator('[data-lab]').count());
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, 'sideways scroll').toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

for (const route of ['/', '/learn', '/modules/control', '/practice', '/projects/mujoco', '/progress', '/pricing', '/lab', '/glossary', '/account', '/pro', '/terms', '/privacy', '/refunds', '/settings', ...lessons.map((l) => `/lessons/${l}`)]) {
  for (const theme of route === '/' ? ['light'] : ['light', 'dark']) {
    test(`axe: ${route} (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('backdrive.theme', t), theme);
      await page.goto(route);
      if (route.startsWith('/lessons/')) await page.locator('[data-lab][data-ready]').first().waitFor();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    });
  }
}
