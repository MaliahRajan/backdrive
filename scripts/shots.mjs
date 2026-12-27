// node scripts/shots.mjs <outDir> [baseUrl]  — screenshots of the main pages.
import { chromium } from '@playwright/test';
const [out, base = 'http://localhost:4330'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
const shot = async (name, path, { width = 1440, height = 900, theme = 'light', full = false, at } = {}) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.addInitScript((t) => localStorage.setItem('backdrive.theme', t), theme);
  await page.goto(base + path, { waitUntil: 'networkidle' });
  if (at) await page.locator(at).first().evaluate((e) => e.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  await page.close();
};
await Promise.all([
  shot('home', '/'),
  shot('home-full', '/', { full: true }),
  shot('home-phone', '/', { width: 390, height: 844 }),
  shot('learn', '/learn'),
  shot('lesson', '/lessons/mujoco'),
  shot('lab', '/lessons/dynamixel', { at: '.lab' }),
  shot('lab-dark', '/lessons/mujoco', { at: '.lab', theme: 'dark' }),
  shot('lesson-phone', '/lessons/kicad', { width: 390, height: 844, at: '.lab' }),
]);
await browser.close();
