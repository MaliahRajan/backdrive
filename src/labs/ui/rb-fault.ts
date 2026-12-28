import { html } from '../dom';
import { CHAIN, probe } from '../logic/basics';
import { met, tasks, type Found } from '../goals/rb-fault';
import { missions, onAct } from '../missions';

/** Part that fails in each round, and whether it is a loose contact. A fixed list, so every learner gets the same puzzles. */
const rounds: [number, boolean][] = [[4, false], [1, false], [5, true], [2, false], [6, false], [3, true], [0, false]];

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="row" id="rbf-tests" role="group" aria-label="Test after a part">${CHAIN.slice(0, -1).map((n, i) => `<button class="btn small" type="button" data-t="${i}">Test after ${n}</button>`).join('')}</div>
    <div class="row"><button class="btn small" type="button" id="rbf-wiggle" aria-pressed="false">Wiggle the wires</button></div>
    <div class="row" id="rbf-blame" role="group" aria-label="Name the broken part">${CHAIN.map((n, i) => `<button class="btn small" type="button" data-b="${i}">It is the ${n}</button>`).join('')}</div>
    <p class="status" role="status" id="rbf-status"></p><ol id="rbf-log" class="readout"></ol><button class="btn small" type="button" id="rbf-new">New fault</button>`);
  let round = 0, tests = 0, wiggling = false, solved = false, last: Found = { correct: false, tests: 0, loose: false };
  const say = (text: string, kind = '') => { const out = $('#rbf-status'); out.textContent = text; out.className = `status ${kind}`; };
  const reset = () => {
    tests = 0; solved = false; wiggling = false; last = { correct: false, tests: 0, loose: false };
    $('#rbf-wiggle').setAttribute('aria-pressed', 'false');
    $('#rbf-log').innerHTML = '';
    say('The wheel does not turn, at least some of the time. Test, then name the part.');
  };
  $('#rbf-tests').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-t]');
    if (!b || solved) return;
    const point = Number(b.dataset.t), [broken, loose] = rounds[round]!;
    tests++;
    const line = `After the ${CHAIN[point]}${wiggling ? ', wiggling' : ''}: ${probe(point, broken, loose, wiggling) ? 'good' : 'bad'}`;
    $('#rbf-log').insertAdjacentHTML('beforeend', `<li>${line}</li>`);
    say(`${line}. Tests so far: ${tests}.`);
  });
  $('#rbf-wiggle').addEventListener('click', () => { wiggling = !wiggling; $('#rbf-wiggle').setAttribute('aria-pressed', String(wiggling)); say(wiggling ? 'You are wiggling the wires while you test.' : 'The wires are still.'); });
  $('#rbf-blame').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-b]');
    if (!b || solved) return;
    const [broken, loose] = rounds[round]!;
    if (Number(b.dataset.b) !== broken) return say(`Not the ${CHAIN[Number(b.dataset.b)]}. A wrong guess counts as a test: ${++tests} so far.`, 'bad');
    solved = true;
    last = { correct: true, tests, loose };
    say(`Yes: the ${CHAIN[broken]}${loose ? ', a loose contact' : ''}, found in ${tests} tests.`, 'good');
  });
  $('#rbf-new').addEventListener('click', () => { round = (round + 1) % rounds.length; reset(); });
  reset();
  const pass = missions(el, 'rb-fault', tasks);
  onAct(el, () => met(last).forEach(pass));
}
