import { html } from '../dom';
import { CHAIN, probe } from '../logic/basics';
import { met, tasks, type Found } from '../goals/rb-fault';
import { missions, onAct } from '../missions';

/** The robot from the side with the chain on it. It marks only what has been tested, never the answer before it is named. */
function robot(tested: Map<number, boolean>, named?: number) {
  const word = (x: number, y: number, s: string, cls = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle" style="font-size:9.5px">${s}</text>`;
  const fill = (i: number) => (named === i ? 'soft' : 'box');
  const top = CHAIN.slice(0, 5).map((n, i) => `<rect class="${fill(i)}" x="${3 + i * 64}" y="46" width="58" height="42" rx="6"/>${word(32 + i * 64, 71, n)}${i ? `<line class="accent" x1="${i * 64 - 3}" x2="${i * 64 + 3}" y1="67" y2="67"/>` : ''}`).join('');
  // Where "just after part i" is on the drawing.
  const spot = [[64, 36], [128, 36], [192, 36], [256, 36], [304, 112], [192, 114]] as const;
  const marks = [...tested].map(([i, good]) => word(spot[i]![0], spot[i]![1], good ? 'good' : 'bad', good ? 't-accent' : 't-second')).join('');
  const label = [...tested].map(([i, good]) => `after the ${CHAIN[i]} ${good ? 'good' : 'bad'}`).join(', ');
  return `<svg viewBox="0 0 320 180" role="img" aria-label="The robot, its wheel still. ${label || 'Nothing tested yet'}">
    <line class="axis" x1="4" x2="316" y1="162" y2="162"/><rect class="box" x="3" y="88" width="314" height="10" rx="3"/>
    <line class="line" x1="40" x2="40" y1="98" y2="135"/><circle class="box" cx="40" cy="148" r="13"/>${top}
    <path class="accent" d="M288 88V122H268"/><rect class="${fill(5)}" x="212" y="108" width="56" height="28" rx="5"/>${word(240, 126, CHAIN[5])}
    <line class="accent" x1="212" x2="172" y1="122" y2="122"/><circle class="${fill(6)}" cx="140" cy="130" r="32"/>${word(140, 134, CHAIN[6])}${marks}</svg>`;
}

/** Part that fails in each round, and whether it is a loose contact. A fixed list, so every learner gets the same puzzles. */
const rounds: [number, boolean][] = [[4, false], [1, false], [5, true], [2, false], [6, false], [3, true], [0, false]];

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw scene-view" id="rbf-view"></div><div class="row" id="rbf-tests" role="group" aria-label="Test after a part">${CHAIN.slice(0, -1).map((n, i) => `<button class="btn small" type="button" data-t="${i}">Test after ${n}</button>`).join('')}</div>
    <div class="row"><button class="btn small" type="button" id="rbf-wiggle" aria-pressed="false">Wiggle the wires</button></div>
    <div class="row" id="rbf-blame" role="group" aria-label="Name the broken part">${CHAIN.map((n, i) => `<button class="btn small" type="button" data-b="${i}">It is the ${n}</button>`).join('')}</div>
    <p class="status" role="status" id="rbf-status"></p><ol id="rbf-log" class="readout"></ol><button class="btn small" type="button" id="rbf-new">New fault</button>`);
  let round = 0, tests = 0, wiggling = false, solved = false, last: Found = { correct: false, tests: 0, loose: false };
  const tested = new Map<number, boolean>();
  const paint = (named?: number) => { $('#rbf-view').innerHTML = robot(tested, named); };
  const say = (text: string, kind = '') => { const out = $('#rbf-status'); out.textContent = text; out.className = `status ${kind}`; };
  const reset = () => {
    tests = 0; solved = false; wiggling = false; last = { correct: false, tests: 0, loose: false };
    $('#rbf-wiggle').setAttribute('aria-pressed', 'false');
    $('#rbf-log').innerHTML = '';
    tested.clear();
    paint();
    say('The wheel does not turn, at least some of the time. Test, then name the part.');
  };
  $('#rbf-tests').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-t]');
    if (!b || solved) return;
    const point = Number(b.dataset.t), [broken, loose] = rounds[round]!;
    tests++;
    const good = probe(point, broken, loose, wiggling);
    tested.set(point, good);
    paint();
    const line = `After the ${CHAIN[point]}${wiggling ? ', wiggling' : ''}: ${good ? 'good' : 'bad'}`;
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
    paint(broken);
    last = { correct: true, tests, loose };
    say(`Yes: the ${CHAIN[broken]}${loose ? ', a loose contact' : ''}, found in ${tests} tests.`, 'good');
  });
  $('#rbf-new').addEventListener('click', () => { round = (round + 1) % rounds.length; reset(); });
  reset();
  const pass = missions(el, 'rb-fault', tasks);
  onAct(el, () => met(last).forEach(pass));
}
