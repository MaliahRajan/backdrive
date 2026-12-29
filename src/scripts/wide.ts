/** Keeps the labels in a drawing readable on a narrow screen.
 *  A drawing that would shrink too far keeps a readable width and scrolls sideways, with a button to see it whole. */

/** Below this share of its own width a drawing counts as too small. */
const TOO_SMALL = 0.85;
/** The share it is given instead: the smallest labels, 11.5 units, come out at 10 px. */
const READABLE = 0.87;

interface View { whole: boolean; left: number }
/** The frames of a walk share one view, so stepping keeps the place the reader swiped to. */
const views = new WeakMap<Element, View>();
const viewOf = (box: HTMLElement) => {
  const key = box.closest('[data-walk]') ?? box;
  let view = views.get(key);
  if (!view) views.set(key, (view = { whole: false, left: 0 }));
  return view;
};
const buttons = new WeakMap<HTMLElement, HTMLButtonElement>();

function fade(box: HTMLElement) {
  const room = box.scrollWidth - box.clientWidth;
  const on = box.classList.contains('wide');
  box.classList.toggle('more-left', on && box.scrollLeft > 2);
  box.classList.toggle('more-right', on && box.scrollLeft < room - 2);
}

function fit(box: HTMLElement) {
  // A hidden frame has no width. It is measured when it is shown.
  if (!box.clientWidth) return;
  const svg = box.querySelector('svg');
  const units = svg?.querySelector('text') ? svg.viewBox.baseVal?.width ?? 0 : 0;
  const style = getComputedStyle(box);
  const room = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const full = svg ? Math.min(units, parseFloat(getComputedStyle(svg).maxWidth) || units) : 0;
  const small = units > 0 && room < full * TOO_SMALL;
  const view = viewOf(box);
  const wide = small && !view.whole;

  if (small) box.style.setProperty('--wide', `${Math.round(full * READABLE)}px`);
  box.classList.toggle('wide', wide);
  if (wide) {
    box.tabIndex = 0;
    if (!box.hasAttribute('role')) { box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Drawing that scrolls sideways'); }
    box.scrollLeft = view.left;
  } else box.removeAttribute('tabindex');
  fade(box);

  let button = buttons.get(box);
  if (small && !button) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn small wide-toggle';
    button.addEventListener('click', () => { viewOf(box).whole = !viewOf(box).whole; fit(box); });
    buttons.set(box, button);
  }
  if (!button) return;
  const label = view.whole ? 'Readable size' : 'Whole picture';
  if (button.textContent !== label) button.textContent = label;
  if (small && !button.isConnected) box.after(button);
  else if (!small && button.isConnected) button.remove();
}

export function wideDrawings(root: HTMLElement) {
  const sizes = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target as HTMLElement)));
  const known = new WeakSet<HTMLElement>();
  const watch = (box: HTMLElement) => {
    if (known.has(box)) return fit(box);
    known.add(box);
    box.addEventListener('scroll', () => {
      if (box.classList.contains('wide')) viewOf(box).left = box.scrollLeft;
      fade(box);
    }, { passive: true });
    sizes.observe(box);
  };
  const scan = (from: Element) => {
    const own = from.closest<HTMLElement>('.draw');
    if (own) watch(own);
    from.querySelectorAll<HTMLElement>('.draw').forEach(watch);
  };
  scan(root);
  // Labs draw after the page loads, and redraw when the reader changes something.
  new MutationObserver((changes) => {
    for (const c of changes) {
      const el = c.target as Element;
      if (el.closest('.draw')) scan(el);
      else c.addedNodes.forEach((n) => { if (n instanceof Element) scan(n); });
    }
  }).observe(root, { childList: true, subtree: true });
}
