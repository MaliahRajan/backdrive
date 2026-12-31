import { html, onSeg, seg } from '../dom';
import { run, type Event, type State, type Table } from '../logic/tool-fsm';
import { met, tasks } from '../goals/tool-fsm';
import { missions, onAct } from '../missions';
import { picture, wallBot } from '../toolkit-robot';

const EVENTS: [Event, string][] = [['start', 'Press Start'], ['far', 'Reading: far'], ['near', 'Reading: 30 cm or less'], ['quiet', 'Wait 0.3 s, no reading'], ['stop', 'Press Stop'], ['reset', 'Press Reset']];
const AT: Record<State, [number, number]> = { IDLE: [20, 20], DRIVING: [300, 20], ARRIVED: [300, 120], FAULT: [20, 120] };

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('tfs-table', 'Where Reset leads from a fault', [['careful', 'to IDLE'], ['careless', 'to DRIVING']], 'careful')}
    ${seg('tfs-timeout', 'Timeout', [['on', 'timeout 0.5 s'], ['off', 'no timeout']], 'on')}
    <div class="draw" id="tfs-view"></div>
    <div class="seg" role="group" aria-label="Send an event">${EVENTS.map(([v, t]) => `<button type="button" data-e="${v}">${t}</button>`).join('')}<button type="button" data-e="clear">Clear the model</button></div>
    <p class="status" role="status" id="tfs-status"></p>`);
  let table: Table = 'careful', timeout = true, events: Event[] = [];
  const show = picture($('#tfs-view'));
  const paint = () => {
    const { state, silent, trace } = run(events, table, timeout);
    // Where the robot is: it moves on while the state is DRIVING, even when no reading arrives.
    let gap = 90;
    for (const step of trace) {
      if (step.to === 'ARRIVED' && step.from === 'DRIVING') gap = Math.min(gap, 30);
      else if (step.from === 'DRIVING' && (step.event === 'far' || step.event === 'quiet')) gap = Math.max(0, gap - (step.event === 'far' ? 10 : 6));
    }
    show(wallBot(gap, gap === 0 ? 'it has driven into the wall' : `${state}: motors ${state === 'DRIVING' ? 'on' : 'off'}`));
    $('#tfs-view').innerHTML = `<svg viewBox="0 0 480 190" role="img" aria-label="The machine is in ${state}">
      ${(Object.keys(AT) as State[]).map((s) => { const [x, y] = AT[s]; return `<rect class="${s === state ? 'soft' : 'box'}" x="${x}" y="${y}" width="160" height="44" rx="8"/><text x="${x + 80}" y="${y + 27}" text-anchor="middle">${s}${s === state ? ' (now)' : ''}</text>`; }).join('')}
      <text class="dim" x="240" y="100" text-anchor="middle">motors ${state === 'DRIVING' ? 'on' : 'off'}</text>
      <text class="dim" x="240" y="184" text-anchor="middle">silent for ${(silent / 1000).toFixed(1)} s</text></svg>`;
    const last = trace.at(-1);
    const out = $('#tfs-status');
    out.textContent = !last ? 'Send an event.' : last.from === last.to ? `${last.event} in ${last.from}: no change.` : `${last.event}: ${last.from} to ${last.to}.`;
    out.className = `status ${state === 'FAULT' ? 'bad' : state === 'ARRIVED' ? 'good' : ''}`;
  };
  el.querySelectorAll<HTMLButtonElement>('button[data-e]').forEach((b) => b.addEventListener('click', () => {
    events = b.dataset.e === 'clear' ? [] : [...events, b.dataset.e as Event];
    paint();
  }));
  onSeg($('#tfs-table'), (v) => { table = v as Table; events = []; paint(); });
  onSeg($('#tfs-timeout'), (v) => { timeout = v === 'on'; events = []; paint(); });
  paint();
  const pass = missions(el, 'tool-fsm', tasks);
  onAct(el, () => met({ table, timeout, events }).forEach(pass));
}
