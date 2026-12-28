import { html, onSeg, seg } from '../dom';
import { NOW, lookup, place, type Motion, type When } from '../logic/ros-time';
import { met, tasks } from '../goals/ros-s-tf';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('rt-m', 'What the robot is doing', [['still', 'Standing still'], ['drive', 'Driving 0.5 m/s'], ['turn', 'Turning 1 rad/s']], 'still')}
    ${seg('rt-d', 'Age of the camera picture', [['0.1', 'Picture 0.1 s old'], ['0.3', '0.3 s old'], ['1', '1 s old'], ['12', '12 s old']], '0.1')}
    ${seg('rt-w', 'Time asked for', [['latest', 'Ask for the latest'], ['stamp', "The picture's time"], ['now', 'Now']], 'latest')}
    <p class="row"><button type="button" class="btn small" id="rt-go">Look up the cup</button></p>
    <div class="draw" id="rt-view"></div><p class="status" role="status" id="rt-status"></p>`);
  let motion: Motion = 'still', delay = 0.1, when: When = 'latest';
  const pass = missions(el, 'ros-s-tf', tasks);
  const clear = () => { $('#rt-view').innerHTML = ''; const o = $('#rt-status'); o.textContent = 'Press "Look up the cup".'; o.className = 'status'; };
  const go = () => {
    const r = lookup(motion, delay, when);
    const out = $('#rt-status');
    if (!r.ok) {
      $('#rt-view').innerHTML = '';
      out.textContent = r.why === 'future' ? 'Lookup refused: it would need to extrapolate into the future. The newest transform is 0.03 s old.'
        : 'Lookup refused: it would need to extrapolate into the past. The buffer keeps about 10 s.';
    } else {
      // Plan view, robot's starting point at the centre of the turn or the left of the drive.
      const real = place(motion, NOW - delay), got = place(motion, when === 'latest' ? NOW - 0.03 : NOW - delay);
      const span: [number, number] = motion === 'drive' ? [real[0], got[0]] : [0, 0];
      const x0 = motion === 'drive' ? (span[0] + span[1]) / 2 : 0;
      const X = (x: number) => (motion === 'drive' ? 270 : 400) + (x - x0) * 60, Y = (y: number) => 140 - y * 60;
      $('#rt-view').innerHTML = `<svg viewBox="0 0 540 280" role="img" aria-label="The cup placed ${(100 * r.error).toFixed(1)} centimetres from its true position">
        <circle class="box" cx="${X(real[0])}" cy="${Y(real[1])}" r="10"/><circle class="soft" cx="${X(got[0])}" cy="${Y(got[1])}" r="5"/>
        <text class="dim" x="10" y="18">large circle: where the cup is</text><text class="dim" x="10" y="34">small circle: where it was placed</text></svg>`;
      out.textContent = `Answer given, with no error. The cup is placed ${(100 * r.error).toFixed(1)} cm from where it is.`;
    }
    out.className = `status ${r.ok && r.error < 0.01 ? 'good' : 'bad'}`;
    met({ motion, delay, when }).forEach(pass);
  };
  onSeg($('#rt-m'), (v) => { motion = v as Motion; clear(); });
  onSeg($('#rt-d'), (v) => { delay = Number(v); clear(); });
  onSeg($('#rt-w'), (v) => { when = v as When; clear(); });
  $('#rt-go').addEventListener('click', go);
  clear();
}
