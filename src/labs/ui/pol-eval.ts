import { html, onSeg, seg } from '../dom';
import { RATES, outcomes, trials, wilson, type Pair } from '../logic/pol-eval';
import { met, tasks, type Result } from '../goals/pol-eval';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">True success rates of A and B</p>${seg('pe-pair', 'True success rates of A and B', [['same', '70% and 70%'], ['close', '65% and 80%'], ['apart', '50% and 85%']], 'apart')}
    <p class="label">Trials for each policy</p>${seg('pe-n', 'Trials for each policy', [['5', '5'], ['10', '10'], ['20', '20'], ['50', '50'], ['200', '200']], '50')}
    <p><button type="button" class="btn small dark" id="pe-go">Run the trials</button></p>
    <div class="draw" id="pe-view"></div><p class="status" role="status" id="pe-status">Choose, then run.</p>`);
  const s: Result = { pair: 'apart', n: 50, a: null, b: null };
  let count = 0;
  const X = (p: number) => 60 + p * 470;
  const row = (name: string, k: number | null, y: number) => {
    if (k === null) return `<text x="20" y="${y + 4}">${name}</text>`;
    const [low, high] = wilson(k, s.n);
    return `<text x="20" y="${y + 4}">${name}</text><line class="accent" x1="${X(low)}" x2="${X(high)}" y1="${y}" y2="${y}"/>
      <line class="accent" x1="${X(low)}" x2="${X(low)}" y1="${y - 8}" y2="${y + 8}"/><line class="accent" x1="${X(high)}" x2="${X(high)}" y1="${y - 8}" y2="${y + 8}"/>
      <circle class="fill-ink" cx="${X(k / s.n)}" cy="${y}" r="5"/>`;
  };
  const show = scene(el, $('#pe-view'));
  /** Two arms at work: each trial leaves a filled square (success) or an empty one (failure). */
  const bench = (done: number, lists: boolean[][]) => {
    const side = (name: string, list: boolean[], y: number) => {
      const got = list.slice(0, done), last = got.at(-1);
      const block = last === undefined ? '' : `<rect class="soft" x="${last ? 65 : 82}" y="${y + (last ? 47 : 52)}" width="11" height="11"/>`;
      return `<text x="4" y="${y + 14}">${name}</text><path class="accent" d="M20 ${y + 62}L30 ${y + 14}L68 ${y + 28}" style="stroke-width:6"/>
        <circle class="box" cx="30" cy="${y + 14}" r="4"/><circle class="box" cx="68" cy="${y + 28}" r="4"/>
        <path class="line" d="M58 ${y + 40}L61 ${y + 61}H79L82 ${y + 40}"/>${block}
        ${got.map((ok, i) => `<rect class="${ok ? 'fill-accent' : 'box'}" x="${110 + (i % 25) * 8}" y="${y + 8 + Math.floor(i / 25) * 7.5}" width="6" height="5.5"/>`).join('')}`;
    };
    return `<svg viewBox="0 0 320 180" role="img" aria-label="Two arms putting a block in a bin, with one square for each trial: filled for success, empty for failure">
      ${side('A', lists[0]!, 6)}${side('B', lists[1]!, 92)}<text class="dim" x="314" y="178" text-anchor="end">filled: success. trials: ${done}</text></svg>`;
  };
  const paint = () => {
    const lists = s.a === null ? [[], []] : outcomes(s.pair, s.n, count);
    show(s.a === null ? 0.001 : 3, (t) => bench(s.a === null ? 0 : Math.min(s.n, Math.round((t / 3) * s.n)), lists));
    $('#pe-view').innerHTML = `<svg viewBox="0 0 560 150" role="img" aria-label="Success rate and 95% interval for each policy">
      ${[0, 0.25, 0.5, 0.75, 1].map((p) => `<line class="axis" x1="${X(p)}" x2="${X(p)}" y1="20" y2="110"/><text class="dim" x="${X(p)}" y="130" text-anchor="middle">${p * 100}%</text>`).join('')}
      ${row('A', s.a, 45)}${row('B', s.b, 90)}</svg>`;
  };
  const changed = () => { s.a = s.b = null; paint(); $('#pe-status').textContent = 'Settings changed. Run the trials.'; $('#pe-status').className = 'status'; };
  onSeg($('#pe-pair'), (v) => { s.pair = v as Pair; changed(); });
  onSeg($('#pe-n'), (v) => { s.n = Number(v); changed(); });
  paint();
  const pass = missions(el, 'pol-eval', tasks);
  $('#pe-go').addEventListener('click', () => {
    [s.a, s.b] = trials(s.pair, s.n, ++count);
    paint();
    const [ra, rb] = RATES[s.pair];
    const share = (k: number) => `${k} of ${s.n} (${Math.round((100 * k) / s.n)}%)`;
    const right = rb > ra ? s.b! > s.a! : s.a === s.b;
    $('#pe-status').textContent = `Run ${count}. A: ${share(s.a!)}. B: ${share(s.b!)}. The truth: ${Math.round(100 * ra)}% and ${Math.round(100 * rb)}%.`;
    $('#pe-status').className = `status ${right ? 'good' : 'bad'}`;
    met(s).forEach(pass);
  });
}
