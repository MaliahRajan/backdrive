const nav = document.querySelector<HTMLElement>('.nav')!;
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* The highlight slides to the link you point at. */
const pill = document.querySelector<HTMLElement>('.pill');
const hi = pill?.querySelector<HTMLElement>('.pill-hi');
if (pill && hi) {
  const to = (a: HTMLElement) => { hi.style.width = `${a.offsetWidth}px`; hi.style.transform = `translateX(${a.offsetLeft}px)`; hi.style.opacity = '1'; };
  pill.querySelectorAll('a').forEach((a) => { a.addEventListener('pointerenter', () => to(a)); a.addEventListener('focus', () => to(a)); });
  pill.addEventListener('pointerleave', () => (hi.style.opacity = '0'));
  pill.addEventListener('focusout', () => (hi.style.opacity = '0'));
}

const burger = document.querySelector<HTMLButtonElement>('.burger')!;
const menu = document.querySelector<HTMLElement>('#menu')!;
function setMenu(open: boolean) {
  menu.hidden = !open;
  burger.setAttribute('aria-expanded', String(open));
  burger.textContent = open ? 'Close' : 'Menu';
  document.body.style.overflow = open ? 'hidden' : '';
  document.querySelector('#main')!.toggleAttribute('inert', open);
}
burger.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
matchMedia('(min-width: 881px)').addEventListener('change', () => setMenu(false));

/* The changing word in the headline: typed out, then deleted. */
const rot = document.querySelector<HTMLElement>('[data-words]');
if (rot && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const words = rot.dataset.words!.split(',');
  let w = 0, n = words[0]!.length, dir = -1;
  const tick = () => {
    n += dir;
    rot.textContent = words[w]!.slice(0, n);
    let wait = dir > 0 ? 110 : 60;
    if (n === 0) { dir = 1; w = (w + 1) % words.length; }
    else if (n === words[w]!.length) { dir = -1; wait = 2200; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 2600);
}

/* The question in the open book */
const say = document.querySelector<HTMLElement>('#book-say');
document.querySelectorAll<HTMLButtonElement>('.book-opts button').forEach((b) =>
  b.addEventListener('click', () => {
    document.querySelectorAll('.book-opts button').forEach((o) => o.classList.remove('right', 'wrong'));
    const right = 'right' in b.dataset;
    b.classList.add(right ? 'right' : 'wrong');
    say!.textContent = right ? 'Yes. It keeps believing the wall is 100 cm away, so it never stops.' : 'Not that one. Ask what the program believes, not what is true.';
  }),
);
