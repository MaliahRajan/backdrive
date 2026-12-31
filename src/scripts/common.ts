import { track } from './analytics';

const root = document.documentElement;
// The site's old name, kept so that a visitor's choice is not lost.
const THEME = 'backdrive.theme';

export function setTheme(t: 'light' | 'dark' | 'system') {
  try {
    if (t === 'system') localStorage.removeItem(THEME);
    else localStorage.setItem(THEME, t);
  } catch { /* blocked */ }
  root.dataset.theme = t === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
  track('theme_change', { theme: t });
}
document.querySelectorAll('[data-theme-toggle]').forEach((b) =>
  b.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')),
);

/* Search */
interface Item { title: string; kind: string; url: string; text: string }
const dialog = document.querySelector<HTMLDialogElement>('#search');
const input = document.querySelector<HTMLInputElement>('#search-q');
const list = document.querySelector<HTMLUListElement>('#search-list');
let items: Item[] | null = null;
let shown: Item[] = [];
let sel = 0;

function render() {
  if (!list || !input) return;
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  shown = (items ?? [])
    .filter((i) => words.every((w) => `${i.title} ${i.kind} ${i.text}`.toLowerCase().includes(w)))
    .sort((a, b) => Number(words.some((w) => b.title.toLowerCase().includes(w))) - Number(words.some((w) => a.title.toLowerCase().includes(w))))
    .slice(0, 12);
  sel = Math.max(0, Math.min(sel, shown.length - 1));
  list.replaceChildren(...shown.map((i, n) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = i.url;
    a.id = `hit-${n}`;
    a.setAttribute('role', 'option');
    a.setAttribute('aria-selected', String(n === sel));
    const small = document.createElement('small');
    small.textContent = i.kind;
    a.append(i.title, small);
    li.setAttribute('role', 'presentation');
    li.append(a);
    return li;
  }));
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = items ? 'Nothing matches that yet.' : 'Search could not load.';
    list.append(li);
  }
  input.setAttribute('aria-activedescendant', shown.length ? `hit-${sel}` : '');
}

async function open() {
  if (!dialog || !input) return;
  if (!dialog.open) dialog.showModal();
  input.value = '';
  sel = 0;
  items ??= await fetch(`${import.meta.env.BASE_URL}search.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  render();
  input.focus();
}
document.querySelectorAll('[data-search]').forEach((b) => b.addEventListener('click', open));
addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (dialog?.open) dialog.close();
    else void open();
  }
});
// One event for what was searched, once the reader stops typing.
let typing = 0;
input?.addEventListener('input', () => {
  sel = 0;
  render();
  clearTimeout(typing);
  const term = input.value.trim();
  if (term) typing = window.setTimeout(() => track('search', { search_term: term, results: shown.length }), 1000);
});
const chose = (url: string) => track('select_content', { content_type: 'search_result', item_id: url, search_term: input?.value.trim() ?? '' });
list?.addEventListener('click', (e) => {
  const a = (e.target as Element).closest('a');
  if (a) chose(a.getAttribute('href')!);
});
input?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % (shown.length || 1);
    render();
    document.getElementById(`hit-${sel}`)?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter' && shown[sel]) {
    chose(shown[sel]!.url);
    location.href = shown[sel]!.url;
  }
});
dialog?.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
