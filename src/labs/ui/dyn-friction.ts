import { html, onSeg, seg, slider } from '../dom';
import { contact, FLOORS, type Floor } from '../logic/dyn-friction';
import { met, tasks, type Push } from '../goals/dyn-friction';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('dfr-floor', 'Floor', [['ice', 'Ice'], ['wood', 'Wood'], ['rubber', 'Shoe on wood'], ['unknown', 'Unknown']], 'wood')}
    ${slider('dfr-force', 'Push along the leg (N)', 0, 40, 1, 20)}${slider('dfr-angle', 'Leg angle from straight down (degrees)', -60, 60, 1, 0)}
    <button class="btn small dark" type="button" id="dfr-go">Push</button>
    <div class="draw" id="dfr-view"></div><p class="status" role="status" id="dfr-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  let floor: Floor = 'wood';
  let prev: { force: number; angle: number; floor: Floor } | null = null;
  const paint = (slips: boolean) => {
    const force = num('dfr-force'), angle = num('dfr-angle'), rad = (angle * Math.PI) / 180;
    // The push goes down and to the side, into the foot at (270, 190).
    const tx = 270 - 4 * force * Math.sin(rad), ty = 190 - 4 * force * Math.cos(rad);
    const h = Math.atan(FLOORS[floor]);
    const cone = floor === 'unknown' ? '' : `<path class="line dash" d="M${270 - 165 * Math.sin(h)} ${190 - 165 * Math.cos(h)}L270 190L${270 + 165 * Math.sin(h)} ${190 - 165 * Math.cos(h)}"/>`;
    const a = Math.atan2(190 - ty, 270 - tx);
    const head = force ? `<path class="second" d="M${270 - 10 * Math.cos(a - 0.5)} ${190 - 10 * Math.sin(a - 0.5)}L270 190L${270 - 10 * Math.cos(a + 0.5)} ${190 - 10 * Math.sin(a + 0.5)}"/>` : '';
    $('#dfr-view').innerHTML = `<svg viewBox="0 0 540 240" role="img" aria-label="A leg pushes a foot with ${force} newtons at ${angle} degrees from straight down${slips ? ' and the foot slips' : ''}">
      <line class="line" x1="40" x2="500" y1="204" y2="204"/>${cone}
      <rect class="soft" x="${245 + (slips ? Math.sign(angle) * 60 : 0)}" y="190" width="50" height="14" rx="3"/>
      <line class="second" x1="${tx}" y1="${ty}" x2="270" y2="190"/>${head}
      <text class="dim" x="8" y="20">orange: the push on the floor</text><text class="dim" x="8" y="228">${floor === 'unknown' ? 'friction of this floor: not shown' : `dashed: edges of the friction cone, μ = ${FLOORS[floor]}`}</text></svg>`;
  };
  paint(false);
  const status = $('#dfr-status');
  status.textContent = 'Choose a floor and a push, then press Push.';
  const changed = () => { paint(false); status.textContent = 'Changed. Press Push.'; status.className = 'status'; };
  const pass = missions(el, 'dyn-friction', tasks);
  for (const id of ['dfr-force', 'dfr-angle']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(num(id)); changed(); });
  onSeg($('#dfr-floor'), (v) => { floor = v as Floor; changed(); });
  $('#dfr-go').addEventListener('click', () => {
    const state: Push = { force: num('dfr-force'), angle: num('dfr-angle'), floor, prevForce: prev?.force ?? null, prevAngle: prev?.angle ?? null, prevFloor: prev?.floor ?? null, ran: true };
    const c = contact(state.force, state.angle, floor);
    paint(c.slips);
    const limit = floor === 'unknown' ? '' : ` Friction can give at most ${c.limit.toFixed(2)} N.`;
    status.textContent = `${c.slips ? 'It slips.' : 'It holds.'} Straight down ${c.normal.toFixed(2)} N, sideways ${Math.abs(c.side).toFixed(2)} N.${limit}`;
    status.className = `status ${c.slips ? 'bad' : 'good'}`;
    prev = { force: state.force, angle: state.angle, floor };
    met(state).forEach(pass);
  });
}
