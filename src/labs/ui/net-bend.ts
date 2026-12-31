import { html, onSeg, seg, slider } from '../dom';
import { answers, score, wanted, type Bend } from '../logic/net-basics';
import { scene } from '../scene';
import { met, tasks } from '../goals/net-bend';
import { missions, onAct } from '../missions';

const KNOBS = ['b1', 'b2', 'v1', 'v2'] as const;

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('nb-job', 'Job', [['one', 'Yes for exactly one'], ['and', 'Yes only for both']], 'one')}
    ${seg('nb-bend', 'Bend', [['on', 'Bend on (ReLU)'], ['off', 'Bend off']], 'on')}
    ${slider('nb-b1', 'Bias term of hidden neuron 1', -2, 1, 0.5, 0)}${slider('nb-b2', 'Bias term of hidden neuron 2', -2, 1, 0.5, 0)}
    ${slider('nb-v1', 'Output weight for h1', -4, 4, 1, 1)}${slider('nb-v2', 'Output weight for h2', -4, 4, 1, 0)}
    <p><button type="button" class="btn small dark" id="nb-test">Test</button></p>
    <div class="draw" id="nb-view"></div><p class="status" role="status" id="nb-status"></p>`);
  let job: Bend['job'] = 'one', bend = true, tested = false;
  const read = (): Bend => {
    const [b1, b2, v1, v2] = KNOBS.map((k) => Number($<HTMLInputElement>(`#nb-${k}`).value)) as [number, number, number, number];
    return { b1, b2, v1, v2, bend, job, tested };
  };
  const show = scene(el, $('#nb-view'));
  // The robot from above, taking the four cases one second each: what it sees and what the network says.
  const robot = (rows: ReturnType<typeof answers>) => (t: number) => {
    const r = rows[Math.min(3, Math.floor(t))]!;
    const eye = (x: number, on: number) => `<circle class="${on ? 'fill-accent' : 'box'}" cx="${x}" cy="112" r="11"/><text class="dim" x="${x}" y="164" text-anchor="middle">sees ${on ? 'line' : 'floor'}</text>`;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A robot from above. Sensor 1 reads ${r.c[0]}, sensor 2 reads ${r.c[1]}, and the network says ${r.yes ? 'yes' : 'no'}">
      <rect class="soft" x="90" y="36" width="140" height="96" rx="14"/>${eye(125, r.c[0])}${eye(195, r.c[1])}
      <text x="160" y="72" text-anchor="middle">says ${r.yes ? 'yes: steer' : 'no'}</text>
      <text class="dim" x="160" y="20" text-anchor="middle">${r.right ? 'right' : 'wrong'} for this case</text></svg>`;
  };
  const paint = () => {
    const n = read(), rows = answers(n);
    const X = (s: number) => 75 + s * 112;
    const Y = (y: number) => 110 - Math.max(-2, Math.min(2.5, y)) * 40;
    const path = Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 20).toFixed(1)} ${Y(score(i / 20, n)).toFixed(1)}`).join('');
    const word = (yes: boolean) => (yes ? 'yes' : 'no');
    $('#nb-view').innerHTML = `<svg viewBox="0 0 600 230" role="img" aria-label="Score against the sum of the two inputs, and a table of the four cases">
      <line class="axis" x1="75" x2="300" y1="${Y(0)}" y2="${Y(0)}"/><line class="line dash" x1="75" x2="300" y1="${Y(0.5)}" y2="${Y(0.5)}"/>
      <text class="dim" x="54" y="${Y(0) + 4}" text-anchor="end">0</text><text class="dim" x="54" y="${Y(0.5) + 1}" text-anchor="end">0.5</text>
      ${[0, 1, 2].map((s) => `<text class="dim" x="${X(s)}" y="224" text-anchor="middle">${s} on</text>`).join('')}
      <path class="accent" d="${path}"/>
      ${[0, 1, 2].map((s) => `<circle class="${wanted(job, s === 2 ? [1, 1] : s === 1 ? [0, 1] : [0, 0]) ? 'fill-accent' : 'box'}" cx="${X(s)}" cy="${Y(score(s, n))}" r="6"/>`).join('')}
      <text class="dim" x="345" y="30">x1 x2</text><text class="dim" x="405" y="30">h1</text><text class="dim" x="450" y="30">h2</text><text class="dim" x="495" y="30">score</text><text class="dim" x="550" y="30">says</text>
      ${rows.map((r, i) => `<text x="345" y="${60 + i * 34}">${r.c[0]} ${r.c[1]}</text><text x="405" y="${60 + i * 34}">${r.h[0]}</text><text x="450" y="${60 + i * 34}">${r.h[1]}</text><text x="495" y="${60 + i * 34}">${r.y}</text><text x="550" y="${60 + i * 34}">${word(r.yes)}${r.right ? '' : ' ✗'}</text>`).join('')}</svg>`;
    show(4, robot(rows));
    const good = rows.filter((r) => r.right).length;
    const out = $('#nb-status');
    out.textContent = tested ? `Tested: ${good} of 4 cases right.` : `${good} of 4 cases would be right. Filled dots should be yes. Press Test to record it.`;
    out.className = `status ${tested ? (good === 4 ? 'good' : 'bad') : ''}`;
  };
  for (const k of KNOBS) $<HTMLInputElement>(`#nb-${k}`).addEventListener('input', (e) => { $(`#nb-${k}-out`).textContent = (e.target as HTMLInputElement).value; tested = false; paint(); });
  onSeg($('#nb-job'), (v) => { job = v as Bend['job']; tested = false; paint(); });
  onSeg($('#nb-bend'), (v) => { bend = v === 'on'; tested = false; paint(); });
  $('#nb-test').addEventListener('click', () => { tested = true; paint(); });
  paint();
  const pass = missions(el, 'net-bend', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
