import { html, slider } from '../dom';
import { plot } from '../plot';
import { drop, type Floor } from '../logic/sim-rl';
import { met, tasks } from '../goals/sim-bounce';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('sb-k', 'Floor stiffness (N/m)', 100, 20000, 100, 2000)}${slider('sb-ratio', 'Damping ratio', 0, 1, 0.05, 0.2)}
    ${slider('sb-dt', 'Time step (ms)', 0.5, 20, 0.5, 1)}
    <div class="row"><button class="btn small" type="button" id="sb-drop">Drop the box</button></div>
    <div class="draw" id="sb-view"></div><p class="status" role="status" id="sb-status">Set the floor, then drop the box.</p>`);
  const read = (): Floor => ({ k: Number($<HTMLInputElement>('#sb-k').value), ratio: Number($<HTMLInputElement>('#sb-ratio').value), dtMs: Number($<HTMLInputElement>('#sb-dt').value) });
  const pass = missions(el, 'sim-bounce', tasks);
  const show = () => {
    const { path, deepest, rebound } = drop(read());
    $('#sb-view').innerHTML = plot(path, { x: [0, 1], y: [-40, 200], target: 0, label: `Height of the box in mm over one second. Deepest ${deepest.toFixed(1)} mm, rebound ${rebound.toFixed(1)} mm` });
    const out = $('#sb-status');
    out.textContent = `Height in mm; the dashed line is the floor. Sank ${deepest.toFixed(1)} mm. Rebounded ${rebound.toFixed(1)} mm from a drop of 100 mm.${rebound > 101 ? ' The floor created energy: this run is nonsense.' : ''}`;
    out.className = `status ${rebound > 101 ? 'bad' : ''}`;
  };
  for (const id of ['sb-k', 'sb-ratio', 'sb-dt'])
    $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => {
      $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value;
      $('#sb-view').innerHTML = '';
      $('#sb-status').textContent = 'Changed. Drop the box to see what happens.';
      $('#sb-status').className = 'status';
    });
  $('#sb-drop').addEventListener('click', () => {
    show();
    met({ ...read(), dropped: true }).forEach(pass);
  });
}
