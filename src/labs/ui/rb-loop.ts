import { html, slider } from '../dom';
import { stopGap, type Timing } from '../logic/basics';
import { met, tasks } from '../goals/rb-loop';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('rbl-speed', 'Speed (cm each second)', 10, 60, 5, 20)}${slider('rbl-period', 'Seconds between readings', 0.05, 1.5, 0.05, 0.5)}
    ${slider('rbl-delay', 'Delay before the motors react (s)', 0, 1, 0.1, 0)}<div class="draw" id="rbl-view"></div><p class="status" role="status" id="rbl-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (): Timing => ({ speed: num('#rbl-speed'), period: num('#rbl-period'), delay: num('#rbl-delay') });
  const paint = () => {
    const gap = stopGap(read());
    const X = (g: number) => 500 - g * 4;
    $('#rbl-view').innerHTML = `<svg viewBox="0 0 540 100" role="img" aria-label="The robot ends ${gap.toFixed(0)} cm from the wall; the mark is at 30 cm">
      <line class="line" x1="500" x2="500" y1="10" y2="78"/><line class="axis" x1="20" x2="520" y1="78" y2="78"/>
      <line class="line dash" x1="${X(30)}" x2="${X(30)}" y1="14" y2="78"/><text class="dim" x="${X(30)}" y="94" text-anchor="middle">mark</text>
      <rect class="soft" x="${X(gap) - 60}" y="30" width="60" height="36" rx="6"/><circle class="box" cx="${X(gap) - 46}" cy="70" r="8"/><circle class="box" cx="${X(gap) - 14}" cy="70" r="8"/></svg>`;
    const out = $('#rbl-status');
    out.textContent = gap === 0 ? 'Crash: it hit the wall.' : `Stopped ${gap.toFixed(1)} cm from the wall, ${(30 - gap).toFixed(1)} cm past the mark.`;
    out.className = `status ${gap === 0 ? 'bad' : gap >= 29 ? 'good' : ''}`;
  };
  for (const id of ['rbl-speed', 'rbl-period', 'rbl-delay']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'rb-loop', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
