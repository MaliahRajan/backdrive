import { html, onSeg, seg, slider } from '../dom';
import { plot } from '../plot';
import { scene } from '../scene';
import { episode, search } from '../logic/sim-rl';
import { met, tasks } from '../goals/sim-agent';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('sa-ka', 'Angle gain ka', -2, 6, 0.01, 0)}${slider('sa-kv', 'Speed gain kv', -1, 3, 0.01, 0)}
    ${seg('sa-lean', 'Starting lean', [['0.05', 'Start 0.05 rad'], ['0.15', '0.15 rad'], ['-0.25', '-0.25 rad']], '0.05')}
    <div class="row"><button class="btn small" type="button" id="sa-go">Run episode</button></div>
    <div class="draw" id="sa-view"></div><p class="status" role="status" id="sa-status">Choose two gains and run an episode.</p>
    <div class="row"><button class="btn small" type="button" id="sa-try">Try a random change</button><button class="btn small" type="button" id="sa-copy">Copy search gains to sliders</button></div>
    <p class="status" role="status" id="sa-search">Random search: 0 tries. It starts from ka 0 and kv 0.</p>`);
  let lean = 0.05, ran: number[] = [], tries = 0, copied = false;
  const gain = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const pass = missions(el, 'sim-agent', tasks);
  const picture = scene(el, $('#sa-view'));
  // The stick seen from the side; the dashed lines are the 0.5 rad limits.
  const stick = (angle: number) => {
    const end = (a: number, r: number) => [(160 + r * Math.sin(a)).toFixed(1), (150 - r * Math.cos(a)).toFixed(1)] as const;
    const [x, y] = end(angle, 110);
    const limit = (a: number) => (([lx, ly]) => `<line class="line dash" x1="160" y1="150" x2="${lx}" y2="${ly}"/>`)(end(a, 130));
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A stick on a motor, leaning ${angle.toFixed(2)} radians from upright">
      ${limit(-0.5)}${limit(0.5)}<line class="axis" x1="60" x2="260" y1="168" y2="168"/>
      <line class="accent" x1="160" y1="150" x2="${x}" y2="${y}" style="stroke-width:7"/>
      <circle class="box" cx="160" cy="150" r="12"/><circle class="fill-accent" cx="${x}" cy="${y}" r="11"/>
      <text class="dim" x="312" y="16" text-anchor="end">${angle.toFixed(2)} rad</text></svg>`;
  };
  const rest = () => picture(0.001, () => stick(lean));
  rest();
  const check = () => met({ ka: gain('sa-ka'), kv: gain('sa-kv'), ran, tries, copied }).forEach(pass);
  // Searched gains are not round numbers, so keep the exact value on the slider.
  const set = (id: string, v: number) => {
    const input = $<HTMLInputElement>(`#${id}`);
    input.step = 'any';
    input.value = String(v);
    $(`#${id}-out`).textContent = v.toFixed(2);
  };
  for (const id of ['sa-ka', 'sa-kv'])
    $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => {
      $(`#${id}-out`).textContent = Number((e.target as HTMLInputElement).value).toFixed(2);
      ran = [];
      copied = false;
      rest();
    });
  onSeg($('#sa-lean'), (v) => { lean = Number(v); rest(); });
  $('#sa-go').addEventListener('click', () => {
    const { steps, path } = episode(gain('sa-ka'), gain('sa-kv'), lean);
    if (!ran.includes(lean)) ran.push(lean);
    picture((path.length - 1) * 0.02, (t) => stick(path[Math.min(path.length - 1, Math.round(t / 0.02))]![1]));
    $('#sa-view').innerHTML = plot(path, { x: [0, 4], y: [-0.6, 0.6], target: 0, label: `Angle in radians against time: ${steps} steps survived` });
    const out = $('#sa-status');
    out.textContent = steps === 200 ? `Stayed up all 200 steps from ${lean} rad. Score 200.` : `Fell after ${steps} steps from ${lean} rad. Score ${steps}.`;
    out.className = `status ${steps === 200 ? 'good' : 'bad'}`;
    check();
  });
  $('#sa-try').addEventListener('click', () => {
    tries++;
    const s = search(tries);
    $('#sa-search').textContent = `Random search: ${tries} tries. Best so far ka ${s.ka.toFixed(2)}, kv ${s.kv.toFixed(2)}, score ${s.best} of 600.`;
    check();
  });
  $('#sa-copy').addEventListener('click', () => {
    const s = search(tries);
    set('sa-ka', s.ka);
    set('sa-kv', s.kv);
    rest();
    ran = [];
    copied = tries > 0;
    check();
  });
}
