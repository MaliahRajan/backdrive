import { html, onSeg, seg } from '../dom';
import { NOW, SEEN, CAMERA, RATE, SPEED, lookup, place, type Motion, type When } from '../logic/ros-time';
import { met, tasks } from '../goals/ros-s-tf';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('rt-m', 'What the robot is doing', [['still', 'Standing still'], ['drive', 'Driving 0.5 m/s'], ['turn', 'Turning 1 rad/s']], 'still')}
    ${seg('rt-d', 'Age of the camera picture', [['0.1', 'Picture 0.1 s old'], ['0.3', '0.3 s old'], ['1', '1 s old'], ['12', '12 s old']], '0.1')}
    ${seg('rt-w', 'Time asked for', [['latest', 'Ask for the latest'], ['stamp', "The picture's time"], ['now', 'Now']], 'latest')}
    <p class="row"><button type="button" class="btn small" id="rt-go">Look up the cup</button></p>
    <div class="draw" id="rt-view"></div><p class="status" role="status" id="rt-status"></p>`);
  let motion: Motion = 'still', delay = 0.1, when: When = 'latest';
  const pass = missions(el, 'ros-s-tf', tasks);
  const show = scene(el, $('#rt-view'));
  // Seen from above, from where the robot was when the picture was taken. Where the program puts the cup appears after the lookup.
  const picture = (asked: boolean) => {
    const m = motion, d = delay, w = when, r = lookup(m, d, w), length = Math.min(d, 1.5);
    const X = (x: number) => 70 + x * 72, Y = (y: number) => 150 - y * 72;
    // The cup as the chosen lookup places it, measured from the picture's moment.
    const ahead = w === 'stamp' ? 0 : w === 'latest' ? d - 0.03 : d;
    const yaw = m === 'turn' ? RATE * ahead : 0, cx = (m === 'drive' ? SPEED * ahead : 0) + (CAMERA + SEEN) * Math.cos(yaw), cy = (CAMERA + SEEN) * Math.sin(yaw);
    show(2, (t) => {
      const since = (t / 2) * length, a = m === 'turn' ? RATE * since : 0, x = m === 'drive' ? SPEED * since : 0;
      const marker = asked && r.ok ? `<circle class="fill-accent" cx="${Math.max(8, Math.min(312, X(cx))).toFixed(1)}" cy="${Math.max(30, Math.min(160, Y(cy))).toFixed(1)}" r="5"/><text class="dim" x="312" y="170" text-anchor="end">dot: where the program puts it${X(cx) > 312 || X(cx) < 8 || Y(cy) < 30 || Y(cy) > 160 ? ' (off view)' : ''}</text>` : '';
      return `<svg viewBox="0 0 320 180" role="img" aria-label="The robot seen from above, ${since.toFixed(2)} seconds after its camera saw a cup ${SEEN} metres ahead">
        <g transform="rotate(${((-a * 180) / Math.PI).toFixed(1)} ${X(x).toFixed(1)} 150)"><rect class="soft" x="${(X(x) - 20).toFixed(1)}" y="136" width="40" height="28" rx="6"/><circle class="box" cx="${(X(x) + 14).toFixed(1)}" cy="150" r="5"/><line class="line dash" x1="${(X(x) + 20).toFixed(1)}" y1="150" x2="${(X(x) + 60).toFixed(1)}" y2="150"/></g>
        <circle class="box" cx="${X(CAMERA + SEEN).toFixed(1)}" cy="150" r="11"/><text class="dim" x="${X(CAMERA + SEEN).toFixed(1)}" y="128" text-anchor="middle">cup</text>${marker}
        <text x="10" y="18">${since.toFixed(2)} s after the picture</text></svg>`;
    });
  };
  const clear = () => { $('#rt-view').innerHTML = ''; const o = $('#rt-status'); o.textContent = 'Press "Look up the cup".'; o.className = 'status'; picture(false); };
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
    picture(true);
    met({ motion, delay, when }).forEach(pass);
  };
  onSeg($('#rt-m'), (v) => { motion = v as Motion; clear(); });
  onSeg($('#rt-d'), (v) => { delay = Number(v); clear(); });
  onSeg($('#rt-w'), (v) => { when = v as When; clear(); });
  $('#rt-go').addEventListener('click', go);
  clear();
}
