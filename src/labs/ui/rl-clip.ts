import { html, onSeg, seg } from '../dom';
import { batch, BEST, reward, trueScore, update, type Reuse } from '../logic/rl-clip';
import { met, tasks } from '../goals/rl-clip';
import { missions, onAct } from '../missions';
import { arm } from '../control-arm';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const state: Reuse & { ran: boolean } = { clip: 0, passes: 1, rate: 0.03, seed: 1, ran: false };
  const $ = html(el, `
    <p class="row"><span>Clip</span>${seg('rlc-clip', 'Clip', [['0', 'Off'], ['0.1', '0.1'], ['0.2', '0.2'], ['0.5', '0.5']], '0')}</p>
    <p class="row"><span>Passes over the batch</span>${seg('rlc-passes', 'Passes over the batch', [['1', '1'], ['10', '10'], ['40', '40'], ['160', '160']], '1')}</p>
    <p class="row"><span>Step size</span>${seg('rlc-rate', 'Step size', [['0.03', '0.03'], ['0.1', '0.1'], ['0.3', '0.3']], '0.03')}</p>
    <p class="row"><span>Batch</span>${seg('rlc-seed', 'Batch', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], '1')}</p>
    <p class="row"><button class="btn small dark" type="button" id="rlc-go">Update the policy</button></p>
    <div class="draw" id="rlc-view"></div><p class="status" role="status" id="rlc-status"></p>`);
  const X = (a: number) => 20 + ((Math.max(-4, Math.min(5, a)) + 4) / 9) * 500;
  const Y = (v: number) => 180 - v * 150;
  const curve = (f: (a: number) => number) => {
    let d = '';
    for (let i = 0; i <= 500; i++) {
      const a = -4 + (9 * i) / 500;
      d += `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(f(a)).toFixed(1)}`;
    }
    return d;
  };
  // Bells are drawn with a fixed height at spread 1; a narrower one is taller, cut off at the top.
  const bell = (mean: number, spread: number) => (a: number) => Math.min(1.1, (0.6 / spread) * Math.exp(-0.5 * ((a - mean) / spread) ** 2));
  // Read the action as an arm angle: the arm shows the policy's mean after each pass, the dashed arm the best action.
  const picture = scene(el, $('#rlc-view'));
  const swing = () => {
    if (!state.ran) return picture(0.001, () => arm(0, BEST, 'mean 0.00, best 1.50'));
    const means = Array.from({ length: state.passes + 1 }, (_, k) => update({ ...state, passes: k }).mean);
    picture(3, (t) => {
      const k = Math.round((t / 3) * state.passes);
      return arm(means[k]!, BEST, `pass ${k}: mean ${means[k]!.toFixed(2)}`);
    });
  };
  const paint = () => {
    swing();
    const done = state.ran ? update(state) : null;
    const before = trueScore(0, 1);
    const off = done && (done.mean < -4 || done.mean > 5);
    $('#rlc-view').innerHTML = `<svg viewBox="0 0 540 236" role="img" aria-label="${done ? `The new policy has mean ${done.mean.toFixed(2)} and spread ${done.spread.toFixed(2)}` : 'The old policy, the reward curve and the sixteen tried actions'}">
      <line class="axis" x1="20" x2="520" y1="180" y2="180"/>
      ${[-4, -2, 0, 2, 4].map((a) => `<text class="dim" x="${X(a)}" y="198">${a}</text>`).join('')}
      <path class="second" d="${curve(reward)}"/>
      <path class="line dash" d="${curve(bell(0, 1))}"/>
      ${done && !off ? `<path class="accent" d="${curve(bell(done.mean, done.spread))}"/>` : ''}
      ${batch(state.seed).map((a) => `<circle class="fill-ink" cx="${X(a).toFixed(1)}" cy="180" r="3"/>`).join('')}
      <text class="t-second" x="${X(1.5)}" y="20">reward</text>
      <text class="dim" x="20" y="218" text-anchor="start">action: dashed is the old policy, blue the new one, dots the tries</text>
      ${off ? `<text class="t-accent" x="520" y="232" text-anchor="end">new mean is off the picture</text>` : ''}</svg>`;
    const out = $('#rlc-status');
    if (!done) {
      out.className = 'status';
      out.textContent = `Old policy: mean 0, spread 1, true score ${before.toFixed(2)}. Press Update.`;
      return;
    }
    out.className = `status ${done.score > before + 0.05 ? 'good' : done.score < before ? 'bad' : ''}`;
    out.textContent = `New mean ${done.mean.toFixed(2)}, spread ${done.spread.toFixed(2)}. True score ${before.toFixed(2)} before, ${done.score.toFixed(2)} after.`;
  };
  const pick = (id: string, fn: (v: number) => void) => onSeg($(`#${id}`), (v) => { fn(Number(v)); state.ran = false; paint(); });
  pick('rlc-clip', (v) => { state.clip = v; });
  pick('rlc-passes', (v) => { state.passes = v; });
  pick('rlc-rate', (v) => { state.rate = v; });
  pick('rlc-seed', (v) => { state.seed = v; });
  $('#rlc-go').addEventListener('click', () => { state.ran = true; paint(); });
  paint();
  const pass = missions(el, 'rl-clip', tasks);
  onAct(el, () => met(state).forEach(pass));
}
