import { html, onSeg, seg } from '../dom';
import { DEMO_D, run, type Run } from '../logic/dem-chunk';
import { met, tasks } from '../goals/dem-chunk';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('dc-k', 'Moves predicted each time', [['1', '1'], ['3', '3'], ['4', '4'], ['8', '8'], ['16', '16'], ['24', '24']], '1')}
    ${seg('dc-mode', 'How the chunk is used', [['chunk', 'run it all'], ['ensemble', 'ask every step and average']], 'chunk')}
    ${seg('dc-box', 'The box', [['still', 'stays put'], ['moves', 'moves after 9 steps']], 'still')}
    <p><button type="button" class="btn small dark" id="dc-run">Run the policy</button></p>
    <div class="draw" id="dc-view"></div><p class="status" role="status" id="dc-status">Choose, then run.</p>`);
  const s: Run = { k: 1, ensemble: false, boxMoves: false };
  const X = (t: number) => 50 + (t / 24) * 490, Y = (d: number) => 200 - ((d + 1) / 11) * 170;
  const show = scene(el, $('#dc-view'));
  /** The hand after `i` steps: `left` cm from the box, which is 3 cm further away from step 10 if it moved. */
  const reach = (i: number, left: number, moved: boolean, note: string) => {
    const box = 234 + (moved && i >= 10 ? 54 : 0), x = box - left * 18;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A hand ${Math.abs(left).toFixed(1)} centimetres from the box at step ${i}">
      <line class="axis" x1="10" x2="310" y1="140" y2="140"/><rect class="box" x="${box}" y="102" width="26" height="36" rx="3"/>
      <rect class="soft" x="${(x - 44).toFixed(1)}" y="110" width="28" height="18" rx="4"/><line class="line" x1="${(x - 16).toFixed(1)}" x2="${(x - 10).toFixed(1)}" y1="119" y2="119"/>
      <path class="accent" d="M${x.toFixed(1)} 104H${(x - 10).toFixed(1)}V134H${x.toFixed(1)}"/>
      <text x="${box + 13}" y="96" text-anchor="middle">box</text>
      <text class="dim" x="312" y="20" text-anchor="end">${note}</text><text class="dim" x="312" y="36" text-anchor="end">step ${i}</text></svg>`;
  };
  const paint = (ran: boolean) => {
    const seen = ran ? run(s).trace : DEMO_D, moved = ran && s.boxMoves;
    const last = seen.length - 1;
    show(last * 0.15, (t) => {
      const i = Math.min(last, Math.round(t / 0.15));
      return reach(i, seen[i]!, moved, ran ? 'the policy' : 'the demonstration');
    });
    const trace = ran ? run(s).trace : [];
    $('#dc-view').innerHTML = `<svg viewBox="0 0 560 240" role="img" aria-label="Distance left to the box against the step number">
      ${[0, 5, 10].map((v) => `<line class="axis" x1="50" x2="540" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="44" y="${Y(v) + 4}" text-anchor="end">${v} cm</text>`).join('')}
      ${trace.length ? `<path class="accent" d="${trace.map((d, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(d).toFixed(1)}`).join('')}"/>` : ''}
      <text class="dim" x="50" y="228">step 0</text><text class="dim" x="540" y="228" text-anchor="end">step 24</text>
      <text class="dim" x="540" y="18" text-anchor="end">distance left to the box</text></svg>`;
  };
  const changed = () => { paint(false); $('#dc-status').textContent = 'Settings changed. Press Run the policy.'; $('#dc-status').className = 'status'; };
  onSeg($('#dc-k'), (v) => { s.k = Number(v); changed(); });
  onSeg($('#dc-mode'), (v) => { s.ensemble = v === 'ensemble'; changed(); });
  onSeg($('#dc-box'), (v) => { s.boxMoves = v === 'moves'; changed(); });
  paint(false);
  const pass = missions(el, 'dem-chunk', tasks);
  $('#dc-run').addEventListener('click', () => {
    const { left, reached, asked } = run(s);
    paint(true);
    $('#dc-status').textContent = `After 24 steps the hand is ${left.toFixed(1)} cm from the box. The policy was asked ${asked} time${asked === 1 ? '' : 's'}.`;
    $('#dc-status').className = `status ${reached ? 'good' : 'bad'}`;
    met(s).forEach(pass);
  });
}
