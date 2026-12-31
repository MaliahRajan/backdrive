import { html, onSeg, seg, slider } from '../dom';
import { approach, needed, BRAKING, type Approach } from '../logic/who-separation';
import { met, tasks } from '../goals/who-separation';
import { scene } from '../scene';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('who-s-d', 'Notice the hand at this distance (m)', 0.1, 2, 0.05, 0.3)}${slider('who-s-v', 'Robot speed (m/s)', 0.05, 0.8, 0.05, 0.5)}
    ${seg('who-s-h', 'Hand speed', [['0.5', 'Hand 0.5 m/s'], ['1', 'Hand 1.0 m/s'], ['1.6', 'Hand 1.6 m/s']], '1')}
    ${seg('who-s-r', 'Reaction time', [['0.05', 'Reacts in 0.05 s'], ['0.1', '0.1 s'], ['0.5', '0.5 s']], '0.1')}
    <div class="draw" id="who-s-view"></div>
    <p class="row"><button class="btn dark small" type="button" id="who-s-go">Let the hand come</button></p>
    <p class="status" role="status" id="who-s-status">Choose the settings, then press the button.</p>`);
  let hand = 1, reaction = 0.1;
  const read = (): Approach => ({ distance: Number($<HTMLInputElement>('#who-s-d').value), robot: Number($<HTMLInputElement>('#who-s-v').value), hand, reaction });
  const show = scene(el, $('#who-s-view'));
  /** Seen from the side, t seconds after the hand is noticed. It ends when the robot is still, or at the knock. */
  const picture = (s: Approach, t: number) => {
    const travel = (u: number) => {
      const braked = Math.min(Math.max(0, u - s.reaction), s.robot / BRAKING);
      return s.robot * Math.min(u, s.reaction) + s.robot * braked - (BRAKING * braked ** 2) / 2;
    };
    const gap = Math.max(0, s.distance - s.hand * t - travel(t));
    const x = 56 + travel(t) * 115, hx = x + gap * 115;
    const state = gap === 0 ? 'knock' : t <= s.reaction ? 'reacting' : t < s.reaction + s.robot / BRAKING ? 'braking' : 'still';
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A robot and a hand ${gap.toFixed(2)} m apart, robot ${state}">
      <line class="axis" x1="6" x2="314" y1="142" y2="142"/>
      <rect class="soft" x="${(x - 46).toFixed(1)}" y="100" width="42" height="28" rx="5"/><circle class="box" cx="${(x - 36).toFixed(1)}" cy="133" r="9"/><circle class="box" cx="${(x - 14).toFixed(1)}" cy="133" r="9"/>
      <path class="accent" d="M${(x - 30).toFixed(1)} 100 L${(x - 24).toFixed(1)} 80 L${x.toFixed(1)} 80" style="stroke-width:7"/>
      <rect class="box" x="${hx.toFixed(1)}" y="70" width="24" height="20" rx="9"/><line class="line" x1="${(hx + 24).toFixed(1)}" y1="80" x2="${Math.min(318, hx + 60).toFixed(1)}" y2="80"/>
      <line class="line dash" x1="${x.toFixed(1)}" x2="${hx.toFixed(1)}" y1="54" y2="54"/><text x="${((x + hx) / 2).toFixed(1)}" y="46" text-anchor="middle">${gap.toFixed(2)} m</text>
      <text class="dim" x="${Math.max(x - 25, 60).toFixed(1)}" y="164" text-anchor="middle">robot: ${state}</text><text class="dim" x="${Math.min(hx + 42, 300).toFixed(1)}" y="102" text-anchor="middle">hand</text></svg>`;
  };
  const paint = () => { const s = read(); show(0.001, () => picture(s, 0)); };
  /** Seconds until the picture ends. */
  const length = (s: Approach) => {
    const stopped = s.reaction + s.robot / BRAKING;
    if (approach(s).safe) return stopped;
    let lo = 0, hi = stopped;
    for (let i = 0; i < 30; i++) {
      const u = (lo + hi) / 2, braked = Math.max(0, u - s.reaction);
      if (s.hand * u + s.robot * u - (BRAKING * braked ** 2) / 2 < s.distance) lo = u; else hi = u;
    }
    return hi;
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
  $('#who-s-go').addEventListener('click', () => {
    const s = read(), r = approach(s), out = $('#who-s-status');
    out.textContent = r.safe
      ? `The robot was still before the hand arrived, with ${(r.spare * 100).toFixed(0)} cm to spare. It needed ${needed(s).toFixed(2)} m.`
      : `The hand reached the robot while it was still moving at ${r.speed.toFixed(2)} m/s. It needed ${needed(s).toFixed(2)} m.`;
    out.className = `status ${r.safe ? 'good' : 'bad'}`;
    // A little over 0.001 so the Play bar shows even for the quickest knock.
    show(Math.max(0.02, length(s)), (t) => picture(s, t));
    met({ ...s, ran: true }).forEach(pass);
  });
}
