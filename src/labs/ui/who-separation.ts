import { html, onSeg, seg, slider } from '../dom';
import { approach, needed, type Approach } from '../logic/who-separation';
import { met, tasks } from '../goals/who-separation';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('who-s-d', 'Notice the hand at this distance (m)', 0.1, 2, 0.05, 0.3)}${slider('who-s-v', 'Robot speed (m/s)', 0.05, 0.8, 0.05, 0.5)}
    ${seg('who-s-h', 'Hand speed', [['0.5', 'Hand 0.5 m/s'], ['1', 'Hand 1.0 m/s'], ['1.6', 'Hand 1.6 m/s']], '1')}
    ${seg('who-s-r', 'Reaction time', [['0.05', 'Reacts in 0.05 s'], ['0.1', '0.1 s'], ['0.5', '0.5 s']], '0.1')}
    <div class="draw" id="who-s-view"></div>
    <p class="row"><button class="btn dark small" type="button" id="who-s-run">Let the hand come</button></p>
    <p class="status" role="status" id="who-s-status">Choose the settings, then press the button.</p>`);
  let hand = 1, reaction = 0.1;
  const read = (): Approach => ({ distance: Number($<HTMLInputElement>('#who-s-d').value), robot: Number($<HTMLInputElement>('#who-s-v').value), hand, reaction });
  const paint = () => {
    const d = read().distance, x = 80 + d * 210;
    $('#who-s-view').innerHTML = `<svg viewBox="0 0 540 100" role="img" aria-label="The hand is noticed ${d.toFixed(2)} m from the robot">
      <line class="axis" x1="20" x2="520" y1="76" y2="76"/><rect class="soft" x="20" y="34" width="60" height="42" rx="6"/>
      <circle class="box" cx="${x}" cy="55" r="12"/><line class="line dash" x1="80" x2="${x}" y1="20" y2="20"/>
      <text class="dim" x="50" y="94" text-anchor="middle">robot</text><text class="dim" x="${Math.min(x, 500)}" y="94" text-anchor="middle">hand</text></svg>`;
  };
  const changed = () => {
    paint();
    $('#who-s-status').className = 'status';
    $('#who-s-status').textContent = 'Settings changed. Press the button to try them.';
  };
  for (const id of ['who-s-d', 'who-s-v']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; changed(); });
  onSeg($('#who-s-h'), (v) => { hand = Number(v); changed(); });
  onSeg($('#who-s-r'), (v) => { reaction = Number(v); changed(); });
  paint();
  const pass = missions(el, 'who-separation', tasks);
  $('#who-s-run').addEventListener('click', () => {
    const s = read(), r = approach(s), out = $('#who-s-status');
    out.textContent = r.safe
      ? `The robot was still before the hand arrived, with ${(r.spare * 100).toFixed(0)} cm to spare. It needed ${needed(s).toFixed(2)} m.`
      : `The hand reached the robot while it was still moving at ${r.speed.toFixed(2)} m/s. It needed ${needed(s).toFixed(2)} m.`;
    out.className = `status ${r.safe ? 'good' : 'bad'}`;
    met({ ...s, ran: true }).forEach(pass);
  });
}
