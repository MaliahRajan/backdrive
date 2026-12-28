import { html, onSeg, seg, slider } from '../dom';
import { speed, total, type Sum } from '../logic/rate';
import { met, tasks } from '../goals/rate-sum';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('rsm-dt', 'Time step', [['1', '1 s'], ['0.5', '0.5 s'], ['0.1', '0.1 s'], ['0.01', '0.01 s']], '1')}
    ${seg('rsm-rule', 'Speed used for each step', [['start', 'at its start'], ['end', 'at its end']], 'start')}
    ${slider('rsm-bias', 'Sensor reads high by (cm/s)', 0, 2, 0.25, 0)}
    <div class="draw" id="rsm-view"></div>
    <div class="seg" role="group" aria-label="Add up"><button type="button" id="rsm-go">Add up 4 seconds</button></div>
    <p class="status" role="status" id="rsm-status"></p>`);
  let dt = 1, rule: Sum['rule'] = 'start', added = false;
  const read = (): Sum => ({ dt, rule, bias: Number($<HTMLInputElement>('#rsm-bias').value) });
  const paint = () => {
    const s = read();
    const X = (t: number) => 40 + t * 120, Y = (v: number) => 190 - v * 4;
    const bars = Array.from({ length: Math.round(4 / s.dt) }, (_, i) => {
      const v = speed((s.rule === 'start' ? i : i + 1) * s.dt) + s.bias;
      return `<rect class="soft" x="${X(i * s.dt)}" y="${Y(v)}" width="${s.dt * 120}" height="${v * 4}"${s.dt < 0.05 ? ' style="stroke:none"' : ''}/>`;
    }).join('');
    $('#rsm-view').innerHTML = `<svg viewBox="0 0 540 220" role="img" aria-label="Rectangles of speed times time step under the speed line">
      ${bars}<line class="accent" x1="${X(0)}" y1="${Y(0)}" x2="${X(4)}" y2="${Y(40)}"/><line class="axis" x1="40" x2="520" y1="190" y2="190"/>
      ${[0, 1, 2, 3, 4].map((t) => `<text class="dim" x="${X(t)}" y="208" text-anchor="middle">${t} s</text>`).join('')}
      <text class="dim" x="46" y="16">speed (cm/s); the line is the true speed</text></svg>`;
    const out = $('#rsm-status');
    if (!added) { out.textContent = 'Choose a step, then press Add up.'; out.className = 'status'; return; }
    const sum = total(s);
    out.textContent = `The rectangles add to ${sum.toFixed(2)} cm. The robot really went 80 cm.`;
    out.className = `status ${Math.abs(sum - 80) <= 0.5 ? 'good' : 'bad'}`;
  };
  const edit = () => { added = false; paint(); };
  $<HTMLInputElement>('#rsm-bias').addEventListener('input', (e) => { $('#rsm-bias-out').textContent = (e.target as HTMLInputElement).value; edit(); });
  onSeg($('#rsm-dt'), (v) => { dt = Number(v); edit(); });
  onSeg($('#rsm-rule'), (v) => { rule = v as Sum['rule']; edit(); });
  $('#rsm-go').addEventListener('click', () => { added = true; paint(); });
  paint();
  const pass = missions(el, 'rate-sum', tasks);
  onAct(el, () => met({ ...read(), added }).forEach(pass));
}
