import { html, onSeg, seg } from '../dom';
import { drawGrid } from '../logic/flat-draw';
import { CELL, MAP } from '../logic/flat';
import { run } from '../logic/mcl';
import { met, tasks } from '../goals/map-localise';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('loc-n', 'Number of particles', [['100', '100 particles'], ['500', '500'], ['3000', '3000']], '500')}
    ${seg('loc-start', 'What the filter is told at the start', [['anywhere', 'Robot could be anywhere'], ['known', 'Start pose given']], 'anywhere')}
    ${seg('loc-fresh', 'Fresh random particles each step', [['0', 'No fresh particles'], ['0.2', '20% fresh']], '0')}
    <p><button type="button" class="btn" id="loc-1">Drive 1 step</button> <button type="button" class="btn" id="loc-5">Drive 5 steps</button> <button type="button" class="btn" id="loc-k">Carry the robot off</button> <button type="button" class="btn" id="loc-reset">Start again</button></p>
    <div class="draw" id="loc-view"></div><p class="status" role="status" id="loc-status"></p>`);
  const s = { n: 500, known: false, fresh: 0, history: '' };
  const paint = () => {
    const r = run(s.history, s.n, s.known, s.fresh), size = 22, k = size / CELL;
    const dots = r.cloud.map((p) => `<circle class="fill-accent" cx="${(p[0] * k).toFixed(1)}" cy="${(p[1] * k).toFixed(1)}" r="1.6" opacity="0.6"/>`).join('');
    const est = r.estimate ? `<path class="second" d="M${r.estimate[0] * k - 9} ${r.estimate[1] * k}h18M${r.estimate[0] * k} ${r.estimate[1] * k - 9}v18"/>` : '';
    const [x, y, h] = r.truth;
    $('#loc-view').innerHTML = `<svg viewBox="0 0 ${24 * size} ${16 * size}" role="img" aria-label="The flat with the particle cloud, the true robot and the filter's estimate">${drawGrid(MAP, size)}${dots}${est}
      <circle class="line" cx="${x * k}" cy="${y * k}" r="9" fill="none"/><line class="line" x1="${x * k}" y1="${y * k}" x2="${(x + 18 * Math.cos(h)) * k}" y2="${(y + 18 * Math.sin(h)) * k}"/></svg>`;
    const out = $('#loc-status');
    out.textContent = r.error === null ? 'No readings yet. Press a drive button.' : `Steps driven: ${s.history.replace(/K/g, '').length}. Estimate is ${r.error.toFixed(0)} cm from the robot, with ${(100 * r.share).toFixed(0)}% of particles beside the best one.`;
    out.className = `status ${r.error === null ? '' : r.error < 30 ? 'good' : 'bad'}`;
  };
  const add = (a: string) => { if (s.history.length < 120) s.history += a; paint(); };
  const reset = () => { s.history = ''; paint(); };
  $('#loc-1').addEventListener('click', () => add('S'));
  $('#loc-5').addEventListener('click', () => add('SSSSS'));
  $('#loc-k').addEventListener('click', () => add('K'));
  $('#loc-reset').addEventListener('click', reset);
  onSeg($('#loc-n'), (v) => { s.n = Number(v); reset(); });
  onSeg($('#loc-start'), (v) => { s.known = v === 'known'; reset(); });
  onSeg($('#loc-fresh'), (v) => { s.fresh = Number(v); reset(); });
  paint();
  const pass = missions(el, 'map-localise', tasks);
  onAct(el, () => met(s).forEach(pass));
}
