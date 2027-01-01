import type { Reason } from '../lib/sign-in-rule';
import { track } from './analytics';

/** Keeps a lesson closed until the reader signs in. The pages are static, so this asks; it cannot enforce. */
export async function gate(article: HTMLElement, why: Reason, opened: () => void) {
  const card = article.querySelector<HTMLElement>('#signin')!;
  const button = card.querySelector<HTMLButtonElement>('[data-sign-in]')!;
  const msg = card.querySelector<HTMLElement>('[data-sign-msg]')!;
  try {
    const { signIn, watchUser } = await import('../lib/auth');
    button.addEventListener('click', async () => {
      msg.textContent = '';
      msg.textContent = await signIn();
    });
    let shown = false, asked = false;
    watchUser((user) => {
      article.toggleAttribute('data-locked', !user);
      button.disabled = !!user;
      if (!user && !asked) { asked = true; track('sign_in_wall_view', { reason: why }); }
      if (!user || shown) return;
      shown = true;
      opened();
      // A link to a section could not scroll there while it was hidden.
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
  } catch (err) {
    console.error(err);
    msg.textContent = 'Sign-in could not load. Check your connection, then reload the page.';
  }
}
