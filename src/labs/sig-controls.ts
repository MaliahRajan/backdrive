/** Wires sliders and button groups to a lab's state. Any change calls `changed`, which clears the last run. */
import { onSeg } from './dom';

export function bind(el: HTMLElement, state: object, sliders: Record<string, string>, segs: Record<string, [string, (v: string) => unknown]>, changed: () => void) {
  const set = (key: string, v: unknown) => { (state as Record<string, unknown>)[key] = v; changed(); };
  for (const [id, key] of Object.entries(sliders)) {
    el.querySelector<HTMLInputElement>(`#${id}`)!.addEventListener('input', (e) => {
      const v = (e.target as HTMLInputElement).value;
      el.querySelector(`#${id}-out`)!.textContent = v;
      set(key, Number(v));
    });
  }
  for (const [id, [key, read]] of Object.entries(segs)) onSeg(el.querySelector(`#${id}`)!, (v) => set(key, read(v)));
}
