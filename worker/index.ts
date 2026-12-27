import { betterAuth } from 'better-auth';
import { gate, PRICE } from '../src/lib/access';
import { empty, merge, parse } from '../src/lib/progress';
import { hmac, same } from './sign';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  BETTER_AUTH_SECRET: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
  /** Launch gate: nothing can be bought until this is '1'. Refunds and webhooks still work. */
  SALES_OPEN?: string;
  /** How many different paid pages one account may open in a day. */
  DAILY_PRO_PAGES?: string;
  /** Local testing only; both are ignored unless the request is to localhost. */
  ALLOW_PASSWORD?: string;
  RAZORPAY_API?: string;
}

const local = (url: URL) => url.hostname === 'localhost' || url.hostname === '127.0.0.1';
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const paymentsOn = (env: Env) => !!(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET && env.RAZORPAY_WEBHOOK_SECRET);

function auth(env: Env, url: URL) {
  if (!env.BETTER_AUTH_SECRET) throw new Error('BETTER_AUTH_SECRET is not set');
  return betterAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: url.origin,
    emailAndPassword: { enabled: local(url) && env.ALLOW_PASSWORD === '1' },
    socialProviders: env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
      : {},
  });
}

type User = { id: string; email: string; name: string };
async function currentUser(request: Request, env: Env, url: URL): Promise<User | null> {
  if (!request.headers.get('cookie')) return null;
  const session = await auth(env, url).api.getSession({ headers: request.headers });
  return session?.user ?? null;
}

const isPro = async (env: Env, userId: string) =>
  !!(await env.DB.prepare('SELECT 1 FROM entitlements WHERE user_id = ?').bind(userId).first());

/** Mark an order paid and unlock Pro. Safe to call twice (checkout and webhook both do). */
async function grant(env: Env, orderId: string, paymentId: string) {
  const order = await env.DB.prepare('SELECT user_id, status FROM orders WHERE id = ?').bind(orderId).first<{ user_id: string; status: string }>();
  if (!order || order.status === 'refunded') return false;
  await env.DB.batch([
    env.DB.prepare("UPDATE orders SET status = 'paid', payment_id = ? WHERE id = ?").bind(paymentId, orderId),
    env.DB.prepare('INSERT OR IGNORE INTO entitlements (user_id, order_id, granted_at) SELECT id, ?, ? FROM user WHERE id = ?').bind(orderId, Date.now(), order.user_id),
  ]);
  return true;
}

async function webhook(request: Request, env: Env) {
  const raw = await request.text();
  if (!paymentsOn(env) || !same(request.headers.get('x-razorpay-signature') ?? '', await hmac(env.RAZORPAY_WEBHOOK_SECRET!, raw))) {
    return json({ error: 'bad signature' }, 400);
  }
  const event = JSON.parse(raw);
  const payment = event.payload?.payment?.entity;
  if (event.event === 'order.paid') {
    const order = event.payload?.order?.entity;
    if (order && payment && order.amount_paid >= PRICE.amount) await grant(env, order.id, payment.id);
  } else if (event.event === 'refund.processed') {
    const refund = event.payload?.refund?.entity;
    const paymentId: string | undefined = payment?.id ?? refund?.payment_id;
    const refunded: number = payment?.amount_refunded ?? refund?.amount ?? 0;
    if (paymentId && refunded >= PRICE.amount) { // only a full refund takes Pro away
      const order = await env.DB.prepare('SELECT id FROM orders WHERE payment_id = ?').bind(paymentId).first<{ id: string }>();
      if (order) await env.DB.batch([
        env.DB.prepare("UPDATE orders SET status = 'refunded' WHERE id = ?").bind(order.id),
        env.DB.prepare('DELETE FROM entitlements WHERE order_id = ?').bind(order.id),
      ]);
    }
  }
  return json({ ok: true });
}

/** A reader works through a few lessons a day; a copier wants all of them at once.
 *  Only today's rows are kept, and reopening a page costs nothing. */
async function withinDailyLimit(env: Env, userId: string, page: string) {
  const day = new Date().toISOString().slice(0, 10);
  const seen = await env.DB.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(page = ?3), 0) AS again FROM reads WHERE user_id = ?1 AND day = ?2')
    .bind(userId, day, page).first<{ n: number; again: number }>();
  if (seen!.again) return true;
  if (seen!.n >= Number(env.DAILY_PRO_PAGES || 60)) return false;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM reads WHERE user_id = ? AND day < ?').bind(userId, day),
    env.DB.prepare('INSERT OR IGNORE INTO reads (user_id, day, page) VALUES (?, ?, ?)').bind(userId, day, page),
  ]);
  return true;
}

/** An opaque reference for one account, printed on its paid pages so a leaked copy can be traced.
 *  `node scripts/trace-ref.mjs` turns it back into a user id. It reveals nothing about the person. */
export const readerRef = async (secret: string, userId: string) => (await hmac(secret, `reader:${userId}`)).slice(0, 12);

const mark = (res: Response, ref: string) => new HTMLRewriter()
  .on('head', { element: (e) => { e.append(`<meta name="licence-ref" content="${ref}">`, { html: true }); } })
  .on('main', { element: (e) => { e.append(`<p class="licence">Licensed to one reader, reference ${ref}. Copying or sharing paid lessons is not allowed.</p>`, { html: true }); } })
  .transform(res);

function secured(res: Response, url: URL) {
  const out = new Response(res.body, res);
  out.headers.set('X-Content-Type-Options', 'nosniff');
  out.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  out.headers.set('X-Frame-Options', 'DENY');
  out.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  if (url.protocol === 'https:') out.headers.set('Strict-Transport-Security', 'max-age=31536000');
  return out;
}

async function page(request: Request, env: Env, url: URL): Promise<Response> {
  const need = gate(url.pathname);
  if (need === 'bad') return new Response('Bad request', { status: 400 });
  if (need === 'open') return env.ASSETS.fetch(request);
  const user = await currentUser(request, env, url);
  const allowed = !!user && (await isPro(env, user.id));
  // Lab scripts do not count: they arrive with a page that already has.
  const lab = url.pathname.startsWith('/_astro/');
  if (allowed && !lab && !(await withinDailyLimit(env, user.id, url.pathname.replace(/(index)?\.html$|\/$/g, '').toLowerCase()))) {
    return new Response('You have opened a great many lessons today. They will open again tomorrow.', { status: 429, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  // Fetch without the visitor's cache headers, so a paid page is never answered from a cache.
  const res = await env.ASSETS.fetch(new Request(allowed ? url : new URL('/pro/', url), { method: request.method }));
  const headers = new Headers(res.headers);
  headers.set('Cache-Control', 'private, no-store');
  headers.delete('ETag');
  const out = new Response(res.body, { status: allowed ? res.status : 403, headers });
  if (!allowed || !res.headers.get('content-type')?.includes('text/html')) return out;
  return mark(out, await readerRef(env.BETTER_AUTH_SECRET, user.id));
}

async function api(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname;
  const method = request.method;
  if (path === '/api/webhook' && method === 'POST') return webhook(request, env);
  if (path.startsWith('/api/auth/')) return auth(env, url).handler(request);
  if (path === '/api/config') {
    return json({ google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET), password: local(url) && env.ALLOW_PASSWORD === '1', payments: paymentsOn(env) && env.SALES_OPEN === '1' });
  }
  // Writes must come from our own pages.
  if (method !== 'GET' && request.headers.get('origin') !== url.origin) return json({ error: 'wrong origin' }, 403);

  const user = await currentUser(request, env, url);
  if (path === '/api/me') return json({ user: user && { id: user.id, email: user.email, name: user.name }, pro: user ? await isPro(env, user.id) : false });
  if (!user) return json({ error: 'sign in first' }, 401);

  if (path === '/api/progress') {
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM progress WHERE user_id = ?').bind(user.id).run();
      return json({ ok: true });
    }
    const row = await env.DB.prepare('SELECT data FROM progress WHERE user_id = ?').bind(user.id).first<{ data: string }>();
    const stored = parse(row?.data ?? null);
    if (method === 'GET') return json(stored);
    if (method === 'PUT') {
      const body = await request.text();
      if (body.length > 100_000) return json({ error: 'too large' }, 413);
      const next = merge(parse(body), row ? stored : empty());
      await env.DB.prepare('INSERT INTO progress (user_id, data, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(user_id) DO UPDATE SET data = ?2, updated_at = ?3')
        .bind(user.id, JSON.stringify(next), Date.now()).run();
      return json(next);
    }
  }

  if (path === '/api/order' && method === 'POST') {
    if (!paymentsOn(env) || env.SALES_OPEN !== '1') return json({ error: 'checkout is not open yet' }, 503);
    if (await isPro(env, user.id)) return json({ error: 'you already have full access' }, 409);
    const base = (local(url) && env.RAZORPAY_API) || 'https://api.razorpay.com';
    const res = await fetch(`${base}/v1/orders`, {
      method: 'POST',
      headers: { Authorization: `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: PRICE.amount, currency: PRICE.currency, notes: { user: user.id } }),
    });
    if (!res.ok) {
      console.error('razorpay order failed', res.status);
      return json({ error: 'could not start checkout' }, 502);
    }
    const order = await res.json<{ id: string }>();
    await env.DB.prepare("INSERT INTO orders (id, user_id, amount, currency, status, created_at) VALUES (?, ?, ?, ?, 'created', ?)")
      .bind(order.id, user.id, PRICE.amount, PRICE.currency, Date.now()).run();
    return json({ key: env.RAZORPAY_KEY_ID, order: order.id, amount: PRICE.amount, currency: PRICE.currency, email: user.email });
  }

  if (path === '/api/verify' && method === 'POST') {
    if (!paymentsOn(env)) return json({ error: 'checkout is not open yet' }, 503);
    const body = await request.json<Record<string, string>>().catch(() => ({}) as Record<string, string>);
    const { order_id = '', payment_id = '', signature = '' } = body;
    const mine = await env.DB.prepare('SELECT 1 FROM orders WHERE id = ? AND user_id = ?').bind(order_id, user.id).first();
    if (!mine || !same(signature, await hmac(env.RAZORPAY_KEY_SECRET!, `${order_id}|${payment_id}`))) return json({ error: 'payment could not be verified' }, 400);
    await grant(env, order_id, payment_id);
    return json({ pro: await isPro(env, user.id) });
  }

  if (path === '/api/account' && method === 'DELETE') {
    // Order rows stay: they are the payment records.
    await env.DB.batch(['DELETE FROM progress WHERE user_id = ?', 'DELETE FROM reads WHERE user_id = ?', 'DELETE FROM entitlements WHERE user_id = ?', 'DELETE FROM session WHERE userId = ?', 'DELETE FROM account WHERE userId = ?', 'DELETE FROM user WHERE id = ?']
      .map((sql) => env.DB.prepare(sql).bind(user.id)));
    return json({ ok: true });
  }
  return json({ error: 'not found' }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    try {
      return secured(url.pathname.startsWith('/api/') ? await api(request, env, url) : await page(request, env, url), url);
    } catch (err) {
      console.error(err);
      return url.pathname.startsWith('/api/') ? json({ error: 'something went wrong' }, 500) : new Response('Something went wrong', { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;
