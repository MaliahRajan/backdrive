import { html, onSeg, seg, slider } from '../dom';
import { drive, type Wall } from '../logic/basics';
import { met, tasks } from '../goals/rb-wall';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('rbw-stop', 'Stop when the wall is this close (cm)', 5, 80, 1, 30)}${slider('rbw-speed', 'Speed (cm each second)', 10, 60, 2, 20)}
    ${seg('rbw-sensor', 'Sensor', [['ok', 'Sensor working'], ['stuck', 'Sensor stuck']], 'ok')}
    <div class="draw" id="rbw-view"></div><p class="status" role="status" id="rbw-status"></p>`);
  let stuck = false;
  const read = (): Wall => ({ stopAt: Number($<HTMLInputElement>('#rbw-stop').value), speed: Number($<HTMLInputElement>('#rbw-speed').value), stuck });
  const paint = () => {
    const { gaps, gap, crashed } = drive(read());
    const X = (g: number) => 500 - g * 4;
    $('#rbw-view').innerHTML = `<svg viewBox="0 0 540 110" role="img" aria-label="The robot ends ${gap} cm from the wall">
      <line class="line" x1="500" x2="500" y1="14" y2="86"/><line class="axis" x1="20" x2="520" y1="86" y2="86"/>
      ${gaps.map((g) => `<circle class="fill-ink" cx="${X(g)}" cy="96" r="2.5"/>`).join('')}
      <rect class="soft" x="${X(gap) - 60}" y="36" width="60" height="36" rx="6"/><circle class="box" cx="${X(gap) - 46}" cy="77" r="9"/><circle class="box" cx="${X(gap) - 14}" cy="77" r="9"/></svg>`;
    const out = $('#rbw-status');
    out.textContent = crashed ? `Crash. It hit the wall after ${gaps.length - 1} moves.` : `Stopped ${gap.toFixed(0)} cm from the wall after ${gaps.length - 1} moves. Each dot is a reading.`;
    out.className = `status ${crashed ? 'bad' : 'good'}`;
  };
  for (const id of ['rbw-stop', 'rbw-speed']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  onSeg($('#rbw-sensor'), (v) => { stuck = v === 'stuck'; paint(); });
  paint();
  const pass = missions(el, 'rb-wall', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
