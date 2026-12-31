import { html, slider } from '../dom';
import { plot } from '../plot';
import { scene } from '../scene';
import { drop, type Floor } from '../logic/sim-rl';
import { met, tasks } from '../goals/sim-bounce';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('sb-k', 'Floor stiffness (N/m)', 100, 20000, 100, 2000)}${slider('sb-ratio', 'Damping ratio', 0, 1, 0.05, 0.2)}
    ${slider('sb-dt', 'Time step (ms)', 0.5, 20, 0.5, 1)}
    <div class="row"><button class="btn small" type="button" id="sb-go">Drop the box</button></div>
    <div class="draw" id="sb-view"></div><p class="status" role="status" id="sb-status">Set the floor, then drop the box.</p>`);
  const read = (): Floor => ({ k: Number($<HTMLInputElement>('#sb-k').value), ratio: Number($<HTMLInputElement>('#sb-ratio').value), dtMs: Number($<HTMLInputElement>('#sb-dt').value) });
  const pass = missions(el, 'sim-bounce', tasks);
  const show3 = scene(el, $('#sb-view'));
  // The box at a height in mm above the floor line, using the same scale as the chart's range.
  const box = (mm: number) => {
    const y = 130 - Math.min(200, Math.max(-40, mm)) * 0.55;
    const spring = (x: number) => `<path class="line" d="M${x} 130l8 6-16 8 16 8-16 8 8 6"/>`;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A box ${mm < 0 ? `sunk ${(-mm).toFixed(0)} mm into` : `${mm.toFixed(0)} mm above`} the spring floor">
      ${spring(100)}${spring(220)}<line class="axis" x1="60" x2="260" y1="166" y2="166"/>
      <rect class="soft" x="140" y="${(y - 40).toFixed(1)}" width="40" height="40" rx="3"/><line class="line" x1="60" x2="260" y1="130" y2="130"/>
      <text class="dim" x="312" y="16" text-anchor="end">height ${mm.toFixed(0)} mm</text></svg>`;
  };
  const rest = () => show3(0.001, () => box(100));
  rest();
  const show = () => {
    const { path, deepest, rebound } = drop(read());
    show3(1, (t) => box(path[Math.min(path.length - 1, Math.round(t * (path.length - 1)))]![1]));
    $('#sb-view').innerHTML = plot(path, { x: [0, 1], y: [-40, 200], target: 0, label: `Height of the box in mm over one second. Deepest ${deepest.toFixed(1)} mm, rebound ${rebound.toFixed(1)} mm` });
    const out = $('#sb-status');
    out.textContent = `Height in mm; the dashed line is the floor. Sank ${deepest.toFixed(1)} mm. Rebounded ${rebound.toFixed(1)} mm from a drop of 100 mm.${rebound > 101 ? ' The floor created energy: this run is nonsense.' : ''}`;
    out.className = `status ${rebound > 101 ? 'bad' : ''}`;
  };
  for (const id of ['sb-k', 'sb-ratio', 'sb-dt'])
    $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => {
      $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value;
      $('#sb-view').innerHTML = '';
      rest();
      $('#sb-status').textContent = 'Changed. Drop the box to see what happens.';
      $('#sb-status').className = 'status';
    });
  $('#sb-go').addEventListener('click', () => {
    show();
    met({ ...read(), dropped: true }).forEach(pass);
  });
}
