import { freeSlugs } from '../data/curriculum';

/** What is free: the first lessons of every module. The server enforces this; pages only use it for labels. */
export const FREE_LESSONS = freeSlugs;
export const PRICE = { amount: 29900, currency: 'INR', label: '₹299' }; // amount is in paise

export type Gate = 'open' | 'pro' | 'bad';

/** Which pages need Pro. Deny by default: anything under /lessons or /projects that is not
 *  a listed free page is paid. The path is decoded first so encoding cannot slip past. */
export function gate(pathname: string): Gate {
  let path: string;
  try { path = decodeURIComponent(pathname); } catch { return 'bad'; }
  if (path.includes('%') || path.includes('\\') || /(^|\/)\.\.?(\/|$)/.test(path)) return 'bad';
  const parts = path.toLowerCase().split('/').filter(Boolean);
  const [area, page] = parts;
  // Lab code that only paid lessons use is built into /_astro/pro/ (see astro.config.mjs).
  if (area === '_astro') return page === 'pro' ? 'pro' : 'open';
  if (area !== 'lessons' && area !== 'projects') return 'open';
  if (!page || page === 'index.html') return 'open';
  return FREE_LESSONS.includes(page.replace(/\.html$/, '')) ? 'open' : 'pro';
}
