import { html, onSeg, seg } from '../dom';
import { run, type Run } from '../logic/dem-chunk';
import { met, tasks } from '../goals/dem-chunk';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('dc-k', 'Moves predicted each time', [['1', '1'], ['3', '3'], ['4', '4'], ['8', '8'], ['16', '16'], ['24', '24']], '1')}
    ${seg('dc-mode', 'How the chunk is used', [['chunk', 'run it all'], ['ensemble', 'ask every step and average']], 'chunk')}
    ${seg('dc-box', 'The box', [['still', 'stays put'], ['moves', 'moves after 9 steps']], 'still')}
    <p><button type="button" class="btn small dark" id="dc-run">Run the policy</button></p>
    <div class="draw" id="dc-view"></div><p class="status" role="status" id="dc-status">Choose, then run.</p>`);
  const s: Run = { k: 1, ensemble: false, boxMoves: false };
  const X = (t: number) => 50 + (t / 24) * 490, Y = (d: number) => 200 - ((d + 1) / 11) * 170;
  const paint = (ran: boolean) => {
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
