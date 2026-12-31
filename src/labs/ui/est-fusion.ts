import { html, onSeg, seg } from '../dom';
import { fuse, type Settings } from '../logic/sensor-fusion';
import { encode, met, tasks } from '../goals/est-fusion';
import { missions } from '../missions';
import { topBot } from '../est-pictures';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('fus-gyro', 'Gyro', [['off', 'Wheels only'], ['on', 'Wheels and gyro']], 'off')}
    ${seg('fus-sd', 'How far wrong the filter is told the wheels’ turn rate can be (standard deviation, rad/s)', [['0.2', 'Wheel doubt 0.2'], ['0.02', '0.02'], ['0.002', '0.002']], '0.2')}
    ${seg('fus-fix', 'Position fixes', [['off', 'No position fixes'], ['on', 'A fix every 2 s']], 'off')}
    ${seg('fus-delay', 'Age of each fix when used', [['0', 'Fixes on time'], ['1', '1 s old'], ['2', '2 s old']], '0')}
    <div class="row"><button class="btn small dark" type="button" id="fus-go">Drive for 20 s</button></div>
    <div class="draw" id="fus-view"></div><p class="status" role="status" id="fus-status"></p>`);
  const s: Settings = { gyro: false, sdWheel: 0.2, fixes: false, delay: 0 };
  const history: string[] = [];
  const clear = () => {
    $('#fus-view').innerHTML = '';
    $('#fus-status').textContent = 'Press “Drive for 20 s”.';
    $('#fus-status').className = 'status';
  };
  onSeg($('#fus-gyro'), (v) => { s.gyro = v === 'on'; clear(); });
  onSeg($('#fus-sd'), (v) => { s.sdWheel = Number(v); clear(); });
  onSeg($('#fus-fix'), (v) => { s.fixes = v === 'on'; clear(); });
  onSeg($('#fus-delay'), (v) => { s.delay = Number(v); clear(); });
  clear();
  const pass = missions(el, 'est-fusion', tasks);
  $('#fus-go').addEventListener('click', () => {
    const r = fuse(s);
    const X = (x: number) => 200 + x * 70;
    const Y = (y: number) => 302 - y * 70;
    const line = (pts: number[][]) => `M${X(0)} ${Y(0)}` + pts.map((p) => `L${X(p[0]!).toFixed(1)} ${Y(p[1]!).toFixed(1)}`).join('');
    const real = r.truth.at(-1)!, guess = r.path.at(-1)!;
    $('#fus-view').innerHTML = `<svg viewBox="0 0 560 320" role="img" aria-label="True and estimated paths. Typical position error ${r.cm.toFixed(0)} centimetres">
      <path class="line dash" d="${line(r.truth)}"/><path class="accent" d="${line(r.path)}"/><circle class="fill-ink" cx="${X(0)}" cy="${Y(0)}" r="4"/>
      ${topBot(X(real[0]!), Y(real[1]!), real[2]!)}${topBot(X(guess[0]!), Y(guess[1]!), guess[2]!, 'accent dash')}
      <text class="dim" x="420" y="140">Dashed: truth</text><text class="dim" x="420" y="160">Blue: filter</text><text class="dim" x="420" y="180">Dot: start</text></svg>`;
    const out = $('#fus-status');
    out.textContent = `Typical position error ${r.cm.toFixed(1)} cm. Heading error at the end ${Math.abs(r.heading).toFixed(1)}°. ${s.delay && !s.fixes ? 'There are no fixes, so their age makes no difference.' : ''}`;
    out.className = `status ${r.cm < 12 ? 'good' : r.cm > 40 ? 'bad' : ''}`;
    history.push(encode(s));
    met({ history }).forEach(pass);
  });
}
