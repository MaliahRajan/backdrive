/** Goals inside a lab. Passed ones are saved with the learner's progress, so they follow the account. */
import { track } from '../scripts/analytics';
import { load, touchDay, update } from '../lib/progress';
import { labKey } from '../lib/levels';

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
  // The level badges read this one key, so they need not know each lab's missions.
  const finish = () => {
    if (done.size === list.length) update((p) => { if (!p.badges.includes(labKey(lab))) p.badges.push(labKey(lab)); });
  };
  finish();
  return (id: string) => {
    if (done.has(id) || !list.some((m) => m.id === id)) return;
    done.add(id);
    track('mission_pass', { lab_id: lab, mission_id: id });
    if (done.size === list.length) track('lab_complete', { lab_id: lab });
    update((p) => { if (!p.badges.includes(key(lab, id))) p.badges.push(key(lab, id)); touchDay(p); });
    box.querySelector('[role="status"]')!.textContent = `Mission passed: ${list.find((m) => m.id === id)!.task}`;
    paint();
    finish();
  };
}

/** Runs `check` after the learner does something in the lab, never on first paint. */
export function onAct(el: HTMLElement, check: () => void) {
  for (const type of ['input', 'click', 'keyup', 'pointerup']) el.addEventListener(type, check);
}
