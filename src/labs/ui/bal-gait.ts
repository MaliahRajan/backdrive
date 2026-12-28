import { html, slider } from '../dom';
import { down, foot, hull, LEGS, margin, speed, stanceFeet, survey } from '../logic/bal-gait';
import { met, tasks, type Gait } from '../goals/bal-gait';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('bg-duty', 'Duty factor: share of the cycle each foot is down', 0.25, 0.9, 0.05, 0.6)}
    ${slider('bg-rf', 'Right front lands this far into the cycle', 0, 0.75, 0.25, 0.5)}
    ${slider('bg-lh', 'Left hind lands this far into the cycle', 0, 0.75, 0.25, 0.5)}
    ${slider('bg-rh', 'Right hind lands this far into the cycle', 0, 0.75, 0.25, 0)}
    ${slider('bg-period', 'Time for one cycle (s)', 0.3, 2, 0.1, 1)}
    <button class="btn small dark" type="button" id="bg-go">Walk one cycle</button>
    ${slider('bg-t', 'Look at this moment of the cycle', 0, 0.99, 0.01, 0.2)}
    <div class="draw" id="bg-view"></div><p class="status" role="status" id="bg-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const read = (): Gait => ({ duty: num('bg-duty'), rf: num('bg-rf'), lh: num('bg-lh'), rh: num('bg-rh'), period: num('bg-period'), ran: true });
  const paint = () => {
    const g = read(), off = { LF: 0, RF: g.rf, LH: g.lh, RH: g.rh }, t = num('bg-t');
    const P = (x: number, y: number): [number, number] => [130 + x * 5, 90 - y * 5];
    const stance = stanceFeet(t, off, g.duty);
    const corners = stance.length > 1 ? hull(stance) : [];
    const outline = corners.length > 1 ? `<path class="accent" d="M${[...corners, corners[0]!].map((c) => P(...c).join(' ')).join(' L')}"/>` : '';
    const feet = LEGS.map((k) => { const [x, y] = P(...foot(k, t, off, g.duty)); return `<circle class="${down(k, t, off, g.duty) ? 'fill-accent' : 'box'}" cx="${x}" cy="${y}" r="7"/><text class="dim" x="${x}" y="${y + (k[0] === 'L' ? -12 : 20)}" text-anchor="middle">${k}</text>`; }).join('');
    const bars = LEGS.map((k, j) => {
      let cells = '';
      for (let i = 0; i < 40; i++) if (down(k, (i + 0.5) / 40, off, g.duty)) cells += `<rect class="fill-accent" x="${270 + i * 6.5}" y="${30 + j * 26}" width="6.5" height="16"/>`;
      return `<text class="dim" x="245" y="${43 + j * 26}">${k}</text><line class="axis" x1="270" x2="530" y1="${38 + j * 26}" y2="${38 + j * 26}"/>${cells}`;
    }).join('');
    $('#bg-view').innerHTML = `<svg viewBox="0 0 540 200" role="img" aria-label="At moment ${t} of the cycle ${stance.length} feet are down; margin ${stance.length ? margin(stance).toFixed(2) : 'none'}">
      <rect class="box" x="70" y="60" width="120" height="60" rx="10"/>${outline}${feet}<circle class="fill-ink" cx="130" cy="90" r="4"/>
      ${bars}<line class="second" x1="${270 + t * 260}" x2="${270 + t * 260}" y1="22" y2="134"/>
      <text class="dim" x="8" y="190">${stance.length} feet down; margin now ${stance.length ? `${margin(stance).toFixed(2)} cm` : 'none'}</text></svg>`;
  };
  paint();
  const status = $('#bg-status');
  status.textContent = 'Set the timing, then press Walk one cycle.';
  const pass = missions(el, 'bal-gait', tasks);
  for (const id of ['bg-duty', 'bg-rf', 'bg-lh', 'bg-rh', 'bg-period', 'bg-t']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => {
    $(`#${id}-out`).textContent = String(num(id));
    paint();
    if (id !== 'bg-t') { status.textContent = 'Timing changed. Press Walk one cycle.'; status.className = 'status'; }
  });
  $('#bg-go').addEventListener('click', () => {
    const g = read();
    const { fewest, worst } = survey({ LF: 0, RF: g.rf, LH: g.lh, RH: g.rh }, g.duty);
    status.textContent = `Speed ${speed(g.duty, g.period).toFixed(1)} cm/s. Fewest feet down: ${fewest}. ${worst > -90 ? `Smallest margin: ${worst.toFixed(2)} cm.` : 'No margin: at times nothing touches the floor.'}`;
    status.className = `status ${worst > 0 ? 'good' : 'bad'}`;
    met(g).forEach(pass);
  });
}
