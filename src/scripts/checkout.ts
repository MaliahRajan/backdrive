/** The buy button. Razorpay's script is loaded only when someone presses it. */
import { call, hasSignedIn, me } from './account';
import { site } from '../config';

interface Order { key: string; order: string; amount: number; currency: string; email: string; error?: string }

const loadRazorpay = () => new Promise<void>((resolve, reject) => {
  if ('Razorpay' in window) return resolve();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => resolve();
  s.onerror = () => { s.remove(); reject(new Error('checkout script blocked')); };
  document.head.append(s);
});

export async function setupCheckout() {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-buy]')];
  if (!buttons.length) return;
  const say = (t: string) => document.querySelectorAll('[data-buy-note]').forEach((n) => { n.textContent = t; });
  const [who, config] = await Promise.all([hasSignedIn() ? me() : { user: null, pro: false }, call<{ payments: boolean }>('/api/config')]);
  if (who.pro) {
    buttons.forEach((b) => { b.disabled = true; b.textContent = 'You have full access'; });
    return;
  }
  if (!config.data?.payments) return say('Checkout opens soon.');
  for (const b of buttons) {
    b.disabled = false;
    b.addEventListener('click', async () => {
      if (!who.user) { location.href = '/account?next=/pricing'; return; }
      b.disabled = true;
      say('Opening checkout…');
      try {
        const [{ ok, data }] = await Promise.all([call<Order>('/api/order', 'POST', {}), loadRazorpay()]);
        if (!ok || !data) throw new Error(data?.error ?? 'could not start checkout');
        const Razorpay = (window as any).Razorpay;
        new Razorpay({
          key: data.key, order_id: data.order, amount: data.amount, currency: data.currency,
          name: site.name, description: 'Full access, one-time', prefill: { email: data.email },
          handler: async (r: Record<string, string>) => {
            say('Confirming your payment…');
            const res = await call('/api/verify', 'POST', { order_id: data.order, payment_id: r.razorpay_payment_id, signature: r.razorpay_signature });
            if (res.ok) location.href = '/account?welcome';
            else say('We could not confirm it yet. If money left your account, full access unlocks shortly; refresh this page.');
          },
          modal: { ondismiss: () => { b.disabled = false; say(''); } },
        }).open();
        say('');
      } catch (err) {
        b.disabled = false;
        say(err instanceof Error ? err.message : 'Something went wrong.');
      }
    });
  }
}
