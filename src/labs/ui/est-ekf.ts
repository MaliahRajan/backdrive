import { html, onSeg, seg, slider } from '../dom';
import { POSTS, run, type Settings, type Vec } from '../logic/extended-kalman';
import { encode, met, tasks } from '../goals/est-ekf';
import { missions } from '../missions';
import { topBot } from '../est-pictures';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('ekf-posts', 'Posts the robot can see', [['0', 'No posts'], ['1', 'One post'], ['2', 'Two posts']], '1')}
    ${seg('ekf-wrap', 'Angle wrap in the filter', [['on', 'Wrap the angle'], ['off', 'Do not wrap']], 'on')}
    ${slider('ekf-e', 'Error in the starting heading guess (degrees)', -180, 180, 15, 0)}
    <div class="row"><button class="btn small dark" type="button" id="ekf-go">Drive one lap</button></div>
    <div class="draw" id="ekf-view"></div><p class="status" role="status" id="ekf-status"></p>`);
  let posts = 1, wrapping = true;
  const history: string[] = [];
  const error = () => Number($<HTMLInputElement>('#ekf-e').value);
  const clear = () => {
    $('#ekf-view').innerHTML = '';
    $('#ekf-status').textContent = 'Press “Drive one lap”.';
    $('#ekf-status').className = 'status';
  };
  $<HTMLInputElement>('#ekf-e').addEventListener('input', () => { $('#ekf-e-out').textContent = String(error()); clear(); });
  onSeg($('#ekf-posts'), (v) => { posts = Number(v); clear(); });
  onSeg($('#ekf-wrap'), (v) => { wrapping = v === 'on'; clear(); });
  clear();
  const pass = missions(el, 'est-ekf', tasks);
  $('#ekf-go').addEventListener('click', () => {
    const s: Settings = { posts, wrapping, error: error() };
    const r = run(s);
    // 70 pixels to a metre; the drawing is clipped to the panel if the estimate runs away.
    const X = (x: number) => Math.min(410, Math.max(10, 210 + x * 70));
    const Y = (y: number) => Math.min(310, Math.max(10, 230 - y * 70));
    const line = (pts: Vec[]) => [[0, 0, 0] as Vec, ...pts].map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('');
    const marks = POSTS.slice(0, posts).map(([x, y]) => `<circle class="soft" cx="${X(x)}" cy="${Y(y)}" r="9"/>`).join('');
    const last = r.rows.at(-1)!;
    $('#ekf-view').innerHTML = `<svg viewBox="0 0 560 320" role="img" aria-label="The true path and the estimated path. The typical miss is ${r.miss.toFixed(0)} centimetres">
      <path class="line dash" d="${line(r.rows.map((q) => q.truth))}"/><path class="accent" d="${line(r.rows.map((q) => q.est))}"/>${marks}
      <circle class="fill-ink" cx="${X(0)}" cy="${Y(0)}" r="4"/>
      ${topBot(X(last.truth[0]), Y(last.truth[1]), last.truth[2])}${topBot(X(last.est[0]), Y(last.est[1]), last.est[2], 'accent dash')}
      <text class="dim" x="430" y="130">Dashed: truth</text><text class="dim" x="430" y="150">Blue: estimate</text><text class="dim" x="430" y="170">Circles: posts</text><text class="dim" x="430" y="190">Dot: start</text></svg>`;
    const out = $('#ekf-status');
    out.textContent = `Typical miss over the second half of the lap: ${r.miss.toFixed(1)} cm.`;
    out.className = `status ${r.miss < 5 ? 'good' : r.miss > 50 ? 'bad' : ''}`;
    history.push(encode(s));
    met({ history }).forEach(pass);
  });
}
