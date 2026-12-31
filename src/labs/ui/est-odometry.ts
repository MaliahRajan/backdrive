import { html, onSeg, seg, slider } from '../dom';
import { drive, encode, met, tasks, type Run } from '../goals/est-odometry';
import { missions } from '../missions';
import { topBot } from '../est-pictures';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('odo-w', 'Distance between the wheels that the program uses (cm)', 15.5, 17, 0.05, 16)}
    ${slider('odo-f', 'Right wheel size correction the program uses (%)', -1, 1, 0.1, 0)}
    ${seg('odo-way', 'Turn direction', [['1', 'Turn left'], ['-1', 'Turn right']], '1')}
    ${seg('odo-floor', 'Floor', [['dry', 'Dry floor'], ['wet', 'Slippery floor']], 'dry')}
    <div class="row"><button class="btn small dark" type="button" id="odo-go">Drive the square</button></div>
    <div class="draw" id="odo-view"></div><p class="status" role="status" id="odo-status"></p>`);
  let way: 1 | -1 = 1, wet = false, slippery = 0;
  const history: string[] = [];
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const clear = () => {
    $('#odo-view').innerHTML = '';
    $('#odo-status').textContent = 'Press “Drive the square”.';
    $('#odo-status').className = 'status';
  };
  for (const id of ['odo-w', 'odo-f']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(value(id)); clear(); });
  onSeg($('#odo-way'), (v) => { way = v === '-1' ? -1 : 1; clear(); });
  onSeg($('#odo-floor'), (v) => { wet = v === 'wet'; clear(); });
  clear();
  const pass = missions(el, 'est-odometry', tasks);
  $('#odo-go').addEventListener('click', () => {
    if (wet) slippery += 1;
    const r: Run = { width: value('odo-w'), fix: value('odo-f'), way, seed: wet ? slippery : 0 };
    const { path, miss } = drive(r);
    const X = (x: number) => 150 + x * 220;
    const Y = (y: number) => (way === 1 ? 270 : 50) - y * 220;
    const line = path.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
    const end = path.at(-1)!;
    $('#odo-view').innerHTML = `<svg viewBox="0 0 560 320" role="img" aria-label="The robot drove the square and finished ${miss.toFixed(1)} centimetres from the start">
      <path class="line dash" d="M${X(0)} ${Y(0)}L${X(1)} ${Y(0)}L${X(1)} ${Y(way)}L${X(0)} ${Y(way)}Z"/>
      <path class="accent" d="${line}"/><circle class="fill-ink" cx="${X(0)}" cy="${Y(0)}" r="5"/>${topBot(X(0), Y(0), 0, 'line dash')}${topBot(X(end.x), Y(end.y), end.heading)}
      <text class="dim" x="400" y="140">Dashed: odometry</text><text class="dim" x="400" y="200">Robots: where each</text><text class="dim" x="400" y="218">says it finished</text><text class="dim" x="400" y="160">Blue: the truth</text><text class="dim" x="400" y="180">Side of square: 1 m</text></svg>`;
    const out = $('#odo-status');
    out.textContent = `Odometry says the robot is back at the start. It is really ${miss.toFixed(1)} cm away.`;
    out.className = `status ${miss < 2 ? 'good' : 'bad'}`;
    history.push(encode(r));
    met({ history }).forEach(pass);
  });
}
