/** Each lab is its own chunk, fetched only on the lesson that uses it. */
const labs = import.meta.glob<{ default: (el: HTMLElement) => void }>('./ui/*.ts');

export async function mountLabs() {
  for (const el of document.querySelectorAll<HTMLElement>('[data-lab]')) {
    const load = labs[`./ui/${el.dataset.lab}.ts`];
    try {
      if (!load) throw new Error('missing lab');
      (await load()).default(el);
      el.dataset.ready = '';
    } catch (err) {
      console.error(err);
      el.textContent = 'This lab failed to load. Reload the page to try again.';
    }
  }
}
