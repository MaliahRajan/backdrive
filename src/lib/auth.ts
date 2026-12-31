/** Sign-in with Google, through Firebase Authentication. */
import { GoogleAuthProvider, deleteUser, getAdditionalUserInfo, getAuth, onAuthStateChanged, signInWithPopup, signOut as leave } from 'firebase/auth';
import { identify, track } from '../scripts/analytics';
import { app } from './firebase';

export interface User { name: string }

/** Browser tests stand in for a signed-in reader with this key. It is read on localhost only. */
const TEST_KEY = 'barebots.test-user';
function testUser(): User | null {
  if (location.hostname !== 'localhost') return null;
  const name = localStorage.getItem(TEST_KEY);
  return name ? { name } : null;
}

const listeners: ((user: User | null) => void)[] = [];

/** Calls `fn` once it is known who is reading, and again on every change. */
export function watchUser(fn: (user: User | null) => void): void {
  const test = testUser();
  if (test) { listeners.push(fn); fn(test); return; }
  onAuthStateChanged(getAuth(app), (u) => {
    identify(u?.uid ?? null);
    fn(u && { name: u.displayName || u.email || 'Signed in' });
  });
}

/** What to tell the reader when something fails. Nothing, if they closed the window themselves. */
function explain(err: unknown): string {
  const code = (err as { code?: string }).code ?? '';
  track('sign_in_error', { code });
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
  if (code === 'auth/popup-blocked') return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
  if (code === 'auth/network-request-failed') return 'No connection. Check your network and try again.';
  if (code === 'auth/requires-recent-login') return 'For safety, sign out, sign in again and then delete the account.';
  console.error(err);
  return 'That did not work. Please try again later.';
}

/** Returns a message for the reader, empty if there is nothing to say. */
export async function signIn(): Promise<string> {
  track('sign_in_start', { method: 'google' });
  try {
    const result = await signInWithPopup(getAuth(app), new GoogleAuthProvider());
    track(getAdditionalUserInfo(result)?.isNewUser ? 'sign_up' : 'login', { method: 'google' });
    return '';
  } catch (err) { return explain(err); }
}

export async function signOut(): Promise<string> {
  if (testUser()) {
    localStorage.removeItem(TEST_KEY);
    listeners.forEach((fn) => fn(null));
    return '';
  }
  try { await leave(getAuth(app)); track('logout'); return ''; } catch (err) { return explain(err); }
}

export async function deleteAccount(): Promise<string> {
  const user = getAuth(app).currentUser;
  if (!user) return '';
  try { await deleteUser(user); track('account_delete'); return 'Your account is deleted.'; } catch (err) { return explain(err); }
}
