/** Small DOM helpers shared by the labs. */
export function html(el: HTMLElement, markup: string) {
  el.innerHTML = markup;
  return <T extends Element = HTMLElement>(sel: string) => el.querySelector<T>(sel)!;
}
export const slider = (id: string, label: string, min: number, max: number, step: number, value: number) =>
  `<div class="slider"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"><output id="${id}-out" for="${id}">${value}</output></div>`;
export const seg = (id: string, label: string, options: [string, string][], selected: string) =>
  `<div class="seg" id="${id}" role="group" aria-label="${label}">${options.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === selected}">${t}</button>`).join('')}</div>`;
export function onSeg(root: Element, fn: (v: string) => void) {
  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-v]');
    if (!b) return;
    root.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    fn(b.dataset.v!);
  });
}
export const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
