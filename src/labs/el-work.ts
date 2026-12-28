/** A "work it out" box: type an answer, and two in a row on fresh numbers counts. Guessing gets nowhere. */
import { right, type Question } from './logic/electronics';

export function workBox(el: HTMLElement, id: string, make: (random: () => number) => Question, onStreak: (streak: number) => void) {
  const box = document.createElement('div');
  box.innerHTML = `<p class="label"><strong>Work it out</strong></p><p id="${id}-q"></p>
    <div class="row"><label for="${id}-a">Your answer (<span id="${id}-u"></span>)</label> <input type="number" step="any" id="${id}-a"> <button class="btn small" type="button" id="${id}-go">Check</button></div>
    <p class="status" role="status" id="${id}-s"></p>`;
  el.append(box);
  const $ = <T extends HTMLElement>(part: string) => box.querySelector<T>(`#${id}-${part}`)!;
  let q: Question, streak = 0;
  const next = () => {
    q = make(Math.random);
    $('q').textContent = q.q;
    $('u').textContent = q.unit;
    $<HTMLInputElement>('a').value = '';
  };
  const check = () => {
    const typed = $<HTMLInputElement>('a').value;
    if (typed.trim() === '') return;
    const ok = right(typed, q);
    streak = ok ? streak + 1 : 0;
    const answer = `${q.answer.toFixed(q.unit === 'A' ? 3 : 0)} ${q.unit}`;
    $('s').textContent = ok ? `Right: ${answer}. In a row: ${streak}.` : `Not quite: it was ${answer}. Try these new numbers.`;
    $('s').className = `status ${ok ? 'good' : 'bad'}`;
    next();
    onStreak(streak);
  };
  $('go').addEventListener('click', check);
  $('a').addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') check(); });
  next();
}
