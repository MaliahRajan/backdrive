import { createHmac } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const ORIGIN = { origin: 'http://localhost:8799' };
const sign = (secret: string, text: string) => createHmac('sha256', secret).update(text).digest('hex');

async function signUp(page: Page, email: string) {
  await page.goto('/account');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('a-long-test-password');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
}
const order = async (page: Page) => (await (await page.request.post('/api/order', { headers: ORIGIN, data: {} })).json()) as { order: string; amount: number };
const verify = (page: Page, id: string, signature = sign('fake_key_secret', `${id}|pay_${id}`)) =>
  page.request.post('/api/verify', { headers: ORIGIN, data: { order_id: id, payment_id: `pay_${id}`, signature } });
const hook = (page: Page, body: object, secret = 'fake_hook_secret') => {
  const raw = JSON.stringify(body);
  return page.request.post('/api/webhook', { headers: { 'x-razorpay-signature': sign(secret, raw), 'content-type': 'application/json' }, data: raw });
};

test('a visitor gets free lessons and a paywall for the rest, however the path is written', async ({ page }) => {
  expect((await page.goto('/lessons/mujoco'))!.status()).toBe(200);
  for (const path of ['/lessons/walking', '/lessons/walking/index.html', '/%6Cessons/walking', '/lessons%2Fwalking', '//lessons/walking', '/projects/microduck']) {
    const res = await page.request.get(`http://localhost:8799${path}`);
    expect(await res.text(), path).not.toContain('data-lesson="walking"');
    expect([403, 400, 404], path).toContain(res.status());
  }
  await page.goto('/lessons/walking');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('full access');
  expect((await page.request.post('/api/order', { headers: ORIGIN, data: {} })).status()).toBe(401);
});

test('buying unlocks Pro only with a real signature, and a full refund removes it', async ({ page }) => {
  await signUp(page, 'buyer@example.test');
  const made = await order(page);
  expect(made.amount).toBe(29900);
  expect((await verify(page, made.order, 'f'.repeat(64))).status()).toBe(400);
  expect((await page.request.get('/lessons/walking')).status()).toBe(403);

  expect((await verify(page, made.order)).ok()).toBe(true);
  const res = await page.request.get('/lessons/walking');
  expect(res.status()).toBe(200);
  expect(res.headers()['cache-control']).toContain('no-store');
  expect((await page.request.post('/api/order', { headers: ORIGIN, data: {} })).status()).toBe(409);

  const refund = (amount: number) => ({ event: 'refund.processed', payload: { payment: { entity: { id: `pay_${made.order}`, amount_refunded: amount } } } });
  expect((await hook(page, refund(29900), 'wrong')).status()).toBe(400);
  await hook(page, refund(100));
  expect((await page.request.get('/lessons/walking')).status(), 'part refund keeps Pro').toBe(200);
  await hook(page, refund(29900));
  expect((await page.request.get('/lessons/walking')).status()).toBe(403);
});

test('the webhook alone unlocks Pro, and one account cannot claim another’s order', async ({ page, browser }) => {
  await signUp(page, 'first@example.test');
  const made = await order(page);
  const other = await (await browser.newContext({ baseURL: 'http://localhost:8799' })).newPage();
  await signUp(other, 'second@example.test');
  expect((await verify(other, made.order)).status()).toBe(400);
  await hook(page, { event: 'order.paid', payload: { order: { entity: { id: made.order, amount_paid: 29900 } }, payment: { entity: { id: 'pay_hook' } } } });
  expect((await page.request.get('/lessons/walking')).status()).toBe(200);
  expect((await other.request.get('/lessons/walking')).status()).toBe(403);
});

test('progress follows the account, and does not leak to the next one', async ({ page, browser }) => {
  await signUp(page, 'sync@example.test');
  await page.goto('/lessons/mujoco');
  await page.getByRole('button', { name: 'Mark lesson as done' }).click();
  await expect.poll(async () => Object.keys((await (await page.request.get('/api/progress')).json()).done)).toEqual(['mujoco']);

  const laptop = await (await browser.newContext({ baseURL: 'http://localhost:8799' })).newPage();
  await laptop.goto('/account');
  await laptop.getByLabel('Email').fill('sync@example.test');
  await laptop.getByLabel('Password').fill('a-long-test-password');
  await laptop.getByRole('button', { name: 'Sign in' }).click();
  await expect(laptop.getByText('Signed in as sync@example.test')).toBeVisible();
  await expect(laptop.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await laptop.goto('/progress');
  await expect.poll(() => laptop.evaluate(() => localStorage.getItem('backdrive.progress.v1'))).toContain('mujoco');

  await laptop.goto('/account');
  await laptop.getByRole('button', { name: 'Sign out' }).click();
  await signUp(laptop, 'someone-else@example.test');
  expect((await (await laptop.request.get('/api/progress')).json()).done).toEqual({});
});

test('writes from other sites are refused and an account can be deleted', async ({ page }) => {
  await signUp(page, 'leaver@example.test');
  expect((await page.request.put('/api/progress', { headers: { origin: 'https://evil.example' }, data: {} })).status()).toBe(403);
  page.on('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Delete account' }).click();
  await expect(page.getByText('You are not signed in.')).toBeVisible();
});

test('the pricing page offers checkout once signed in', async ({ page }) => {
  await signUp(page, 'shopper@example.test');
  await page.goto('/pricing');
  await expect(page.getByRole('button', { name: 'Get full access' })).toBeEnabled();
});

test('paid lab code and questions are refused to visitors; buyers get a traceable page and a daily limit', async ({ page }) => {
  const lab = `/_astro/pro/${readdirSync('dist/_astro/pro').find((f) => f.startsWith('lqr-weights'))}`;
  for (const path of [lab, '/lessons/question-bank/']) expect((await page.request.get(path)).status(), path).toBe(403);
  const front = await page.request.get('/learn');
  expect(front.headers()['x-frame-options']).toBe('DENY');
  expect(front.headers()['x-content-type-options']).toBe('nosniff');

  await signUp(page, 'reader@example.test');
  const made = await order(page);
  expect((await verify(page, made.order)).ok()).toBe(true);
  expect((await page.request.get(lab)).headers()['content-type']).toContain('javascript');

  const me = (await (await page.request.get('/api/me')).json()) as { user: { id: string; email: string } };
  const ref = sign('test-only-secret-0123456789abcdefghij', `reader:${me.user.id}`).slice(0, 12);
  const body = await (await page.request.get('/lessons/walking')).text();
  expect(body).toContain(`reference ${ref}`);
  expect(body).not.toContain(me.user.email);

  // The test server allows three different paid pages a day.
  for (const path of ['/lessons/onnx', '/lessons/question-bank/']) expect((await page.request.get(path)).status(), path).toBe(200);
  expect((await page.request.get('/lessons/lqr')).status()).toBe(429);
  expect((await page.request.get('/lessons/walking/')).status(), 'an opened page stays open').toBe(200);
  expect((await page.request.get('/lessons/mujoco')).status(), 'free lessons never count').toBe(200);
});
