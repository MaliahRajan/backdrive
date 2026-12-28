import { html, onSeg, seg } from '../dom';
import { END, follow, hand, leader, type Setup } from '../logic/dem-tele';
import { met, tasks } from '../goals/dem-teleop';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('dt-elbow', 'Follower elbow counts', [['1', 'the same way'], ['-1', 'backwards']], '1')}
    ${seg('dt-add', 'Correction added to the elbow', [['-10', 'minus 10°'], ['0', 'none'], ['10', 'plus 10°']], '0')}
    ${seg('dt-delay', 'Delay on the way to the follower', [['0', 'none'], ['100', '100 ms'], ['300', '300 ms'], ['600', '600 ms']], '100')}
    ${seg('dt-speed', 'Fastest the follower joints can turn', [['15', '15°/s'], ['45', '45°/s'], ['180', '180°/s']], '45')}
    <p><button type="button" class="btn small dark" id="dt-run">Move the leader</button></p>
    <div class="draw" id="dt-view"></div><p class="status" role="status" id="dt-status">Choose a setup, then move the leader.</p>`);
  const s: Setup = { elbow: 1, add: 0, delayMs: 100, speed: 45 };
  const X = (v: number) => 200 + v * 6, Y = (v: number) => 260 - v * 6;
  const d = (pts: { x: number; y: number }[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
  const target = hand(END);
  const paint = (ran: boolean) => {
    const path = ran ? follow(s).path : [];
    const lead = Array.from({ length: 101 }, (_, i) => hand(leader(i / 50)));
    $('#dt-view').innerHTML = `<svg viewBox="0 0 560 280" role="img" aria-label="Paths of the leader hand and the follower hand, seen from the side">
      <line class="axis" x1="20" x2="540" y1="260" y2="260"/>
      <rect class="box" x="${X(target.x) - 9}" y="${Y(target.y) - 9}" width="18" height="18"/>
      ${path.length ? `<path class="accent" d="${d(path)}"/><circle class="fill-accent" cx="${X(path.at(-1)!.x)}" cy="${Y(path.at(-1)!.y)}" r="6"/>` : ''}
      <path class="line dash" d="${d(lead)}"/>
      <circle class="fill-ink" cx="${X(0)}" cy="${Y(0)}" r="5"/>
      <text class="dim" x="540" y="24" text-anchor="end">dashed: leader hand</text>
      <text class="t-accent" x="540" y="44" text-anchor="end">solid: follower hand</text>
      <text class="dim" x="540" y="64" text-anchor="end">square: the box</text></svg>`;
  };
  const changed = () => { paint(false); $('#dt-status').textContent = 'Settings changed. Press Move the leader.'; $('#dt-status').className = 'status'; };
  onSeg($('#dt-elbow'), (v) => { s.elbow = v === '-1' ? -1 : 1; changed(); });
  onSeg($('#dt-add'), (v) => { s.add = Number(v); changed(); });
  onSeg($('#dt-delay'), (v) => { s.delayMs = Number(v); changed(); });
  onSeg($('#dt-speed'), (v) => { s.speed = Number(v); changed(); });
  paint(false);
  const pass = missions(el, 'dem-teleop', tasks);
  $('#dt-run').addEventListener('click', () => {
    const { miss, gap } = follow(s);
    paint(true);
    $('#dt-status').textContent = `The follower ends ${miss.toFixed(1)} cm from the box. On the way it was up to ${gap.toFixed(1)} cm from the leader hand.`;
    $('#dt-status').className = `status ${miss < 0.5 ? 'good' : 'bad'}`;
    met(s).forEach(pass);
  });
}
