/** Goals inside a lab. Passed ones are saved with the learner's progress, so they follow the account. */
import { load, touchDay, update } from '../lib/progress';

export interface Mission { id: string; task: string }
const key = (lab: string, id: string) => `mission:${lab}:${id}`;

export function missions(el: HTMLElement, lab: string, list: Mission[]) {
  const box = document.createElement('div');
  box.className = 'missions';
  box.innerHTML = `<p class="label"><strong>Missions</strong> <span class="m-count"></span></p>
    <ul>${list.map((m) => `<li data-m="${m.id}">${m.task}</li>`).join('')}</ul><p class="sr" role="status"></p>`;
  el.prepend(box);
  const done = new Set(list.filter((m) => load().badges.includes(key(lab, m.id))).map((m) => m.id));
  const paint = () => {
    box.querySelectorAll<HTMLElement>('li').forEach((li) => li.classList.toggle('passed', done.has(li.dataset.m!)));
    box.querySelector('.m-count')!.textContent = `${done.size} of ${list.length} passed`;
  };
  paint();
  return (id: string) => {
    if (done.has(id)) return;
    done.add(id);
    update((p) => { if (!p.badges.includes(key(lab, id))) p.badges.push(key(lab, id)); touchDay(p); });
    box.querySelector('[role="status"]')!.textContent = `Mission passed: ${list.find((m) => m.id === id)!.task}`;
    paint();
  };
}
