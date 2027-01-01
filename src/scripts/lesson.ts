import { load, today, touchDay, update } from '../lib/progress';
import { noteOpened, reasonFor } from '../lib/sign-in-rule';
import { signedIn, track } from './analytics';
import { gate } from './gate';
import { wireQuiz } from './quiz';
import { wireWalk } from './walk';
import { wideDrawings } from './wide';
import { mountLabs } from '../labs';

const article = document.querySelector<HTMLElement>('[data-lesson]')!;
const lesson = article.dataset.lesson!;
const doneBtn = document.querySelector<HTMLButtonElement>('#done-btn')!;
const tocBtn = document.querySelector<HTMLButtonElement>('#toc-btn')!;
const toc = document.querySelector<HTMLElement>('#toc')!;
const bar = document.querySelector<HTMLElement>('#readbar')!;

// Decided first, so that a closed lesson is hidden before anything else happens.
const why = signedIn() ? null : reasonFor(lesson);
if (why) article.setAttribute('data-locked', '');

function paintDone() {
  const done = lesson in load().done;
  doneBtn.textContent = done ? '✓ Lesson done (undo)' : 'Mark lesson as done';
  doneBtn.setAttribute('aria-pressed', String(done));
}
doneBtn.addEventListener('click', () => {
  update((p) => {
    if (lesson in p.done) delete p.done[lesson];
    else { p.done[lesson] = today(); touchDay(p); }
  });
  track(lesson in load().done ? 'lesson_done' : 'lesson_undone');
  paintDone();
});

/* Sections menu */
function setToc(open: boolean) {
  toc.hidden = !open;
  tocBtn.setAttribute('aria-expanded', String(open));
}
tocBtn.addEventListener('click', () => setToc(toc.hidden));
toc.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setToc(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !toc.hidden) { setToc(false); tocBtn.focus(); } });
addEventListener('click', (e) => { if (!toc.hidden && !toc.contains(e.target as Node) && !tocBtn.contains(e.target as Node)) setToc(false); });

/* Sections read */
function paintSeen() {
  const seen = new Set(load().seen[lesson] ?? []);
  toc.querySelectorAll<HTMLAnchorElement>('a').forEach((a) => a.classList.toggle('seen', seen.has(a.hash.slice(1))));
}
const viewed = new Set<string>();
const io = new IntersectionObserver((entries) => {
  const ids = entries.filter((e) => e.isIntersecting).map((e) => e.target.id);
  if (!ids.length) return;
  for (const id of ids) if (!viewed.has(id)) { viewed.add(id); track('section_view', { section_id: id }); }
  update((p) => { p.seen[lesson] = [...new Set([...(p.seen[lesson] ?? []), ...ids])]; });
  paintSeen();
}, { rootMargin: '0px 0px -60% 0px' });
document.querySelectorAll('[data-part]').forEach((s) => io.observe(s));

const onScroll = () => {
  const r = article.getBoundingClientRect();
  const span = r.height - innerHeight;
  bar.style.width = `${span > 0 ? Math.max(0, Math.min(1, -r.top / span)) * 100 : 100}%`;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

document.querySelectorAll<HTMLElement>('[data-quiz]').forEach((q) => wireQuiz(q));

document.querySelectorAll<HTMLElement>('[data-walk]').forEach(wireWalk);
wideDrawings(article);

/* Copy buttons on code blocks */
article.querySelectorAll<HTMLPreElement>('pre.astro-code').forEach((pre) => {
  const wrap = document.createElement('div');
  wrap.className = 'codewrap';
  pre.replaceWith(wrap);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy';
  btn.textContent = 'Copy';
  btn.addEventListener('click', async () => {
    track('code_copy');
    try { await navigator.clipboard.writeText(pre.textContent ?? ''); btn.textContent = 'Copied'; }
    catch { btn.textContent = 'Select and copy'; }
    setTimeout(() => (btn.textContent = 'Copy'), 1600);
  });
  wrap.append(pre, btn);
});

paintDone();
paintSeen();
track('lesson_view');
// Labs measure themselves, so in a closed lesson they wait until it is open.
const open = () => { noteOpened(lesson); void mountLabs(); };
if (why) void gate(article, why, open);
else open();
