import { track } from './analytics';

/** Turns a stacked list of frames into one frame with Back, Next and Play. */
export function wireWalk(el: HTMLElement) {
  const frames = [...el.querySelectorAll<HTMLElement>('.walk-frames > li')];
  const nav = el.querySelector<HTMLElement>('.walk-nav')!;
  const [back, next] = nav.querySelectorAll<HTMLButtonElement>('[data-go]');
  const play = nav.querySelector<HTMLButtonElement>('[data-play]')!;
  const status = nav.querySelector<HTMLElement>('[role="status"]')!;
  let at = 0, timer = 0, finished = false;
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = 'Play'; };
  const show = (i: number, say = true) => {
    at = Math.max(0, Math.min(frames.length - 1, i));
    frames.forEach((f, k) => { f.hidden = k !== at; });
    // A disabled button drops keyboard focus, so it is only marked.
    back!.setAttribute('aria-disabled', String(at === 0));
    next!.setAttribute('aria-disabled', String(at === frames.length - 1));
    if (say) status.textContent = frames[at]!.querySelector('.walk-say')!.textContent;
    if (say && !finished && at === frames.length - 1) {
      finished = true;
      track('walk_complete', { walk_title: el.querySelector('figcaption')?.textContent ?? '', steps: frames.length });
    }
  };
  back!.addEventListener('click', () => { stop(); show(at - 1); });
  next!.addEventListener('click', () => { stop(); show(at + 1); });
  play.addEventListener('click', () => {
    if (timer) return stop();
    if (at === frames.length - 1) show(0);
    play.textContent = 'Pause';
    timer = window.setInterval(() => { show(at + 1); if (at === frames.length - 1) stop(); }, 2500);
  });
  nav.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    stop();
    show(at + (e.key === 'ArrowRight' ? 1 : -1));
  });
  nav.hidden = false;
  el.dataset.ready = '';
  show(0, false);
}
