import { html, onSeg, seg } from '../dom';
import { angle, pairs, worstError, type Pairing, type Rule, type Stamp } from '../logic/dem-align';
import { met, tasks } from '../goals/dem-align';
import { missions } from '../missions';
import { joint, scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('da-delay', 'Camera delay', [['0', 'none'], ['50', '50 ms'], ['100', '100 ms'], ['200', '200 ms']], '0')}
    ${seg('da-stamp', 'Time written on a picture', [['arrival', 'when it arrived'], ['capture', 'when it was taken']], 'arrival')}
    ${seg('da-rule', 'Joint angle paired with it', [['latest', 'last reading'], ['nearest', 'nearest reading'], ['interpolate', 'interpolated']], 'latest')}
    ${seg('da-hz', 'Joint readings each second', [['20', '20'], ['50', '50'], ['100', '100']], '20')}
    <p><button type="button" class="btn small dark" id="da-run">Check the pairs</button></p>
    <div class="draw" id="da-view"></div><p class="status" role="status" id="da-status">Choose how to pair, then check.</p>`);
  const s: Pairing = { delayMs: 0, stamp: 'arrival', rule: 'latest', jointHz: 20 };
  const X = (t: number) => 50 + ((t - 1) / 2) * 490, Y = (v: number) => 210 - (v / 60) * 180;
  const show = scene(el, $('#da-view'));
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const paint = (ran: boolean) => {
    const got = ran ? pairs(s) : null;
    show(2, (t) => {
      const truth = angle(1 + t), seen = got?.[Math.min(got.length - 1, Math.floor(t * 30))];
      return joint(rad(truth), seen && rad(seen.paired), seen ? 'dashed: angle filed with the picture' : 'the true joint');
    });
    const truth = Array.from({ length: 101 }, (_, i) => 1 + i / 50);
    $('#da-view').innerHTML = `<svg viewBox="0 0 560 240" role="img" aria-label="The true joint angle against time, and the angle paired with each picture">
      ${[0, 30, 60].map((v) => `<line class="axis" x1="50" x2="540" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="44" y="${Y(v) + 4}" text-anchor="end">${v}°</text>`).join('')}
      <path class="line" d="${truth.map((t, i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(angle(t)).toFixed(1)}`).join('')}"/>
      ${ran ? pairs(s).map((p) => `<circle class="fill-accent" cx="${X(p.taken).toFixed(1)}" cy="${Y(p.paired).toFixed(1)}" r="3"/>`).join('') : ''}
      <text class="dim" x="50" y="232">1 s</text><text class="dim" x="540" y="232" text-anchor="end">3 s</text>
      <text class="dim" x="540" y="18" text-anchor="end">line: true angle. dots: paired with each picture</text></svg>`;
  };
  const changed = () => { paint(false); $('#da-status').textContent = 'Settings changed. Press Check the pairs.'; $('#da-status').className = 'status'; };
  onSeg($('#da-delay'), (v) => { s.delayMs = Number(v); changed(); });
  onSeg($('#da-stamp'), (v) => { s.stamp = v as Stamp; changed(); });
  onSeg($('#da-rule'), (v) => { s.rule = v as Rule; changed(); });
  onSeg($('#da-hz'), (v) => { s.jointHz = Number(v); changed(); });
  paint(false);
  const pass = missions(el, 'dem-align', tasks);
  $('#da-run').addEventListener('click', () => {
    const e = worstError(s);
    paint(true);
    $('#da-status').textContent = `Worst error over 60 pictures: ${e.toFixed(2)} degrees.`;
    $('#da-status').className = `status ${e < 0.6 ? 'good' : 'bad'}`;
    met(s).forEach(pass);
  });
}
