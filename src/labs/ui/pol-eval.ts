import { html, onSeg, seg } from '../dom';
import { RATES, trials, wilson, type Pair } from '../logic/pol-eval';
import { met, tasks, type Result } from '../goals/pol-eval';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">True success rates of A and B</p>${seg('pe-pair', 'True success rates of A and B', [['same', '70% and 70%'], ['close', '65% and 80%'], ['apart', '50% and 85%']], 'apart')}
    <p class="label">Trials for each policy</p>${seg('pe-n', 'Trials for each policy', [['5', '5'], ['10', '10'], ['20', '20'], ['50', '50'], ['200', '200']], '50')}
    <p><button type="button" class="btn small dark" id="pe-run">Run the trials</button></p>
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
  const paint = () => {
    $('#pe-view').innerHTML = `<svg viewBox="0 0 560 150" role="img" aria-label="Success rate and 95% interval for each policy">
      ${[0, 0.25, 0.5, 0.75, 1].map((p) => `<line class="axis" x1="${X(p)}" x2="${X(p)}" y1="20" y2="110"/><text class="dim" x="${X(p)}" y="130" text-anchor="middle">${p * 100}%</text>`).join('')}
      ${row('A', s.a, 45)}${row('B', s.b, 90)}</svg>`;
  };
  const changed = () => { s.a = s.b = null; paint(); $('#pe-status').textContent = 'Settings changed. Run the trials.'; $('#pe-status').className = 'status'; };
  onSeg($('#pe-pair'), (v) => { s.pair = v as Pair; changed(); });
  onSeg($('#pe-n'), (v) => { s.n = Number(v); changed(); });
  paint();
  const pass = missions(el, 'pol-eval', tasks);
  $('#pe-run').addEventListener('click', () => {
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
