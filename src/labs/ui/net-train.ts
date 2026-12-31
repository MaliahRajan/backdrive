import { html, onSeg, seg } from '../dom';
import { accuracy, forward, loss, SETS, start, step, testSet, type Net, type Set2 } from '../logic/net-train';
import { met, tasks, type Run } from '../goals/net-train';
import { scene } from '../scene';
import { missions, onAct } from '../missions';

const MAX = 2000;
/** Object positions the gripper is shown over, one a second: inside and outside the region where a grab works. */
const PLACES: [number, number][] = [[0, 0], [0.85, 0.1], [-0.4, 0.3], [-0.8, -0.8], [0.3, -0.45], [0.55, 0.65]];

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('nt-data', 'Training examples', [['clean', '200 clean'], ['noisy', '24 with a wrong label']], 'clean')}
    ${seg('nt-hidden', 'Hidden neurons', [['1', '1 hidden'], ['4', '4 hidden'], ['8', '8 hidden'], ['32', '32 hidden']], '1')}
    ${seg('nt-rate', 'Learning rate', [['0.01', 'rate 0.01'], ['0.5', 'rate 0.5'], ['2', 'rate 2'], ['20', 'rate 20']], '0.01')}
    <p><button type="button" class="btn small dark" id="nt-train">Train 200 steps</button> <button type="button" class="btn small" id="nt-reset">Start again</button></p>
    <div class="draw" id="nt-view"></div><p class="status" role="status" id="nt-status"></p>`);
  let data: Run['data'] = 'clean', hidden = 1, rate = 0.01;
  let train: Set2, net: Net, steps = 0, prevLoss = 0, curve: number[] = [];
  const test = testSet();
  const read = (): Run => ({ data, steps, prevLoss, loss: loss(net, train), trainAcc: accuracy(net, train), testAcc: accuracy(net, test) });
  const show = scene(el, $('#nt-view'));
  // The table from above: the gripper visits each place and says what the network would do there.
  const gripper = (says: boolean[]) => (t: number) => {
    const i = Math.min(PLACES.length - 1, Math.floor(t));
    const [a, b] = PLACES[i]!, x = 160 + a * 70, y = 92 - b * 70, works = a * a + b * b < 0.5;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A gripper over an object on a table. The network says ${says[i] ? 'try it' : 'move first'}">
      <rect class="box" x="80" y="12" width="160" height="160" rx="4"/><circle class="fill-accent" cx="${x}" cy="${y}" r="7"/>
      <path class="line" d="M${x - 14} ${y - 14}v28M${x + 14} ${y - 14}v28M${x - 14} ${y}h-10M${x + 14} ${y}h10"/>
      <text x="10" y="30">says</text><text x="10" y="50">${says[i] ? 'try it' : 'move first'}</text>
      <text class="dim" x="312" y="30" text-anchor="end">a grab</text><text class="dim" x="312" y="50" text-anchor="end">${works ? 'works' : 'misses'}</text></svg>`;
  };
  const paint = () => {
    const now = read();
    show(PLACES.length, gripper(PLACES.map((p) => forward(net, p).share[1]! > 0.5)));
    const X = (v: number) => 20 + (v + 1) * 100, Y = (v: number) => 20 + (1 - v) * 100;
    let cells = '';
    for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) {
      const x: [number, number] = [-0.95 + i * 0.1, -0.95 + j * 0.1];
      if (forward(net, x).share[1]! > 0.5) cells += `<rect class="soft" style="stroke:none" x="${X(x[0]) - 5}" y="${Y(x[1]) - 5}" width="10" height="10"/>`;
    }
    const dots = train.X.map((x, i) => (train.y[i] ? `<circle class="fill-accent" cx="${X(x[0])}" cy="${Y(x[1])}" r="3"/>` : `<circle class="box" cx="${X(x[0])}" cy="${Y(x[1])}" r="3"/>`)).join('');
    const CX = (i: number) => 290 + (i / (MAX / 20)) * 280, CY = (v: number) => 200 - (Math.min(v, 1.5) / 1.5) * 170;
    const d = curve.map((v, i) => `${i ? 'L' : 'M'}${CX(i).toFixed(1)} ${CY(v).toFixed(1)}`).join('');
    $('#nt-view').innerHTML = `<svg viewBox="0 0 600 240" role="img" aria-label="The region the network calls a success, and the loss against training steps">
      <rect class="box" x="20" y="20" width="200" height="200" rx="0" style="fill:none"/>${cells}${dots}<circle class="line dash" cx="${X(0)}" cy="${Y(0)}" r="${Math.sqrt(0.5) * 100}"/>
      <line class="axis" x1="290" x2="570" y1="200" y2="200"/><line class="axis" x1="290" x2="570" y1="${CY(1)}" y2="${CY(1)}"/>
      <text class="dim" x="284" y="204" text-anchor="end">0</text><text class="dim" x="284" y="${CY(1) + 4}" text-anchor="end">1</text>
      <text class="dim" x="290" y="20">loss (the top is 1.5 or more)</text><text class="dim" x="570" y="218" text-anchor="end">${MAX} steps</text>
      <path class="accent" d="${d}"/></svg>`;
    const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
    $('#nt-status').textContent = `${steps} steps. Loss ${now.loss.toFixed(3)}. Right: ${pct(now.trainAcc)} of training points, ${pct(now.testAcc)} of test points.`;
  };
  const reset = () => { train = SETS[data](); net = start(hidden); steps = 0; curve = [loss(net, train)]; prevLoss = curve[0]!; paint(); };
  onSeg($('#nt-data'), (v) => { data = v as Run['data']; reset(); });
  onSeg($('#nt-hidden'), (v) => { hidden = Number(v); reset(); });
  onSeg($('#nt-rate'), (v) => { rate = Number(v); });
  $('#nt-reset').addEventListener('click', reset);
  $('#nt-train').addEventListener('click', () => {
    if (steps >= MAX) { $('#nt-status').textContent = `The plot is full at ${MAX} steps. Press Start again.`; return; }
    prevLoss = loss(net, train);
    for (let i = 1; i <= 200; i++) {
      step(net, train, rate);
      if (i % 20 === 0) curve.push(loss(net, train));
    }
    steps += 200;
    paint();
  });
  reset();
  const pass = missions(el, 'net-train', tasks);
  $('#nt-train').addEventListener('click', () => met(read()).forEach(pass));
}
