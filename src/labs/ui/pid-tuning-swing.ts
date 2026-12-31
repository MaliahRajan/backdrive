import { html, slider } from '../dom';
import { swing } from '../logic/pid-tuning';
import { missions } from '../missions';
import { plot } from '../plot';
import { at, joint, scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('pts-kp', 'Kp (N·m per rad)', 1.5, 4, 0.02, 1.5)}
    <div class="draw" id="pts-plot"></div><p class="status" role="status" id="pts-status"></p>
    <form class="answer" id="pts-tu"><label for="pts-tu-v">Time of one swing, Tu (s)</label><input type="number" step="0.01" id="pts-tu-v"><button class="btn small">Check</button></form>
    <form class="answer" id="pts-gain"><label for="pts-gain-v">Classic rule: your Kp (0.6 × Ku)</label><input type="number" step="0.01" id="pts-gain-v"><button class="btn small">Check</button></form>
    <p class="status" role="status" id="pts-say">Find the steady swing first, then answer the two questions.</p>`);
  const pass = missions(el, 'pid-tuning-swing', [
    { id: 'ku', task: 'Find a gain where the swings neither die away nor grow.' },
    { id: 'tu', task: 'Read the time of one swing from the peak times.' },
    { id: 'kp', task: 'Turn your ultimate gain into the classic rule’s Kp.' },
  ]);
  const kp = $<HTMLInputElement>('#pts-kp');
  const show = scene(el, $('#pts-plot'));
  const paint = () => {
    const k = Number(kp.value);
    const { trace, state, peaks } = swing(k);
    $('#pts-kp-out').textContent = k.toFixed(2);
    $('#pts-plot').innerHTML = plot(trace.filter((_, i) => i % 20 === 0).map((p) => [p.t, p.deg]), { x: [0, 4], y: [-30, 90], target: 30, label: 'Angle of the flat joint over four seconds, target 30 degrees' });
    show(4, (t) => joint((at(trace, t).deg * Math.PI) / 180, Math.PI / 6, 'seen from above'));
    const status = $('#pts-status');
    status.className = `status ${state === 'steady' ? 'good' : state === 'growing' ? 'bad' : ''}`;
    status.textContent = state === 'steady' ? `Steady swinging. This is close to the ultimate gain. Peaks at ${peaks.slice(0, 4).map((t) => `${t.toFixed(2)} s`).join(', ')}.`
      : state === 'growing' ? 'The swings are growing. On a real joint you would cut the power now.' : 'The swings are dying away.';
    if (state === 'steady') pass('ku');
  };
  const answer = (form: string, id: string, want: number, within: number, right: string, wrong: string) =>
    $(form).addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = Math.abs(Number($<HTMLInputElement>(`${form}-v`).value) - want) <= within;
      $('#pts-say').className = `status ${ok ? 'good' : 'bad'}`;
      $('#pts-say').textContent = ok ? right : wrong;
      if (ok) pass(id);
    });
  answer('#pts-tu', 'tu', 0.56, 0.03, 'Yes: one swing takes about 0.56 s.', 'Not yet. Subtract one peak time from the next.');
  answer('#pts-gain', 'kp', 1.6, 0.06, 'Yes: about 1.6 N·m per rad. The table below gives the other two gains.', 'Not yet. Multiply the gain that swung steadily by 0.6.');
  kp.addEventListener('input', paint);
  paint();
}
