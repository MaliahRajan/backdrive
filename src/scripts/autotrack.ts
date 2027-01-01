/** Records clicks, choices, searches inside labs, scroll depth and errors, on every page.
 *  What a reader types is never read here. */
import { sender, track } from './analytics';

/** The part of the page something happened in. */
function area(el: Element): string {
  const lab = el.closest<HTMLElement>('[data-lab]');
  if (lab) return `lab:${lab.dataset.lab}`;
  const found = ([['[data-quiz]', 'quiz'], ['[data-walk]', 'walkthrough'], ['#search', 'search'], ['#toc', 'sections'], ['#signin', 'sign_in'],
    ['.rail, .nav, .menu, header.top', 'navigation'], ['footer', 'footer']] as const).find(([sel]) => el.closest(sel));
  return found ? found[1] : 'content';
}

export function autotrack() {
  void sender();

  // Listening before the page's own handlers, so that a control it then disables or removes is still seen.
  addEventListener('click', (e) => {
    const el = (e.target as Element).closest?.<HTMLElement>('a, button, summary, [role="button"], label.btn');
    if (!el) return;
    const link = el instanceof HTMLAnchorElement ? el : null;
    if (el.hasAttribute('data-donate')) track('donate_click', { area: area(el) });
    track('ui_click', {
      element_text: el.getAttribute('aria-label') || el.querySelector('.letter + span')?.textContent || el.textContent || '',
      element_id: el.id || el.dataset.go || el.dataset.drive || el.dataset.v || '',
      element_type: el.tagName.toLowerCase(),
      area: area(el),
      ...(link && { link_url: link.origin === location.origin ? link.pathname + link.hash : link.href.split('?')[0]! }),
    });
  }, true);

  addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    const kind = el.type;
    if (!['range', 'checkbox', 'radio', 'select-one', 'number'].includes(kind)) return; // never typed text or files
    track('ui_change', { element_id: el.id || el.name, element_type: kind, value: kind === 'checkbox' ? String(el.checked) : el.value, area: area(el) });
  }, true);

  const used = new Set<string>();
  for (const type of ['pointerdown', 'keydown'] as const) {
    addEventListener(type, (e) => {
      const lab = (e.target as Element).closest?.<HTMLElement>('[data-lab]')?.dataset.lab;
      if (!lab || used.has(lab)) return;
      used.add(lab);
      track('lab_start', { lab_id: lab });
    }, true);
  }

  const marks = [25, 50, 75, 100];
  addEventListener('scroll', () => {
    const room = document.documentElement.scrollHeight - innerHeight;
    if (room <= 0) return;
    const at = (scrollY / room) * 100;
    while (marks.length && at >= marks[0]! - 1) track('scroll_depth', { percent: marks.shift()! });
  }, { passive: true });

  let errors = 0;
  const failed = (what: unknown) => { if (errors++ < 5) track('exception', { description: String(what), fatal: false }); };
  addEventListener('error', (e) => failed(e.message));
  addEventListener('unhandledrejection', (e) => failed(e.reason));
}
