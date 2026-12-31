import { html, onSeg, seg } from '../dom';
import { drawGrid, drawRobot } from '../logic/flat-draw';
import { CELL, MAP } from '../logic/flat';
import { SCANS, endError, mapError, replay } from '../logic/slam';
import { met, tasks } from '../goals/map-slam';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('slam-gate', 'Check a match against odometry before accepting it', [['off', 'No checking'], ['on', 'Check matches']], 'off')}
    <p><button type="button" class="btn" id="slam-d">Drive 5 poses</button> <button type="button" class="btn" id="slam-t">Accept true matches</button> <button type="button" class="btn" id="slam-f">Accept the false match</button> <button type="button" class="btn" id="slam-o">Optimise</button> <button type="button" class="btn" id="slam-reset">Start again</button></p>
    <div class="draw" id="slam-view"></div><p class="status" role="status" id="slam-status"></p>`);
  const s = { history: '', gate: false };
  const paint = (note = '') => {
    const r = replay(s.history, s.gate), size = 22, k = size / CELL;
    const points = r.poses.flatMap(([x, y], i) => SCANS[i]!.map(([dx, dy]) => `<circle class="fill-accent" cx="${((x + dx) * k).toFixed(1)}" cy="${((y + dy) * k).toFixed(1)}" r="2"/>`)).join('');
    const line = (cls: string, a: number[], b: number[]) => `<line class="${cls}" x1="${a[0]! * k}" y1="${a[1]! * k}" x2="${b[0]! * k}" y2="${b[1]! * k}"/>`;
    const path = r.poses.slice(1).map((p, i) => line('line', r.poses[i]!, p)).join('');
    const links = r.closures.map(([i, j]) => line('second dash', r.poses[i]!, r.poses[j]!)).join('');
    $('#slam-view').innerHTML = `<svg viewBox="0 0 ${24 * size} ${16 * size}" role="img" aria-label="The flat with the estimated path and the wall points drawn from it">${drawGrid(MAP, size)}${path}${points}${links}${drawRobot([[r.poses.at(-1)![0] * k, r.poses.at(-1)![1] * k]], 15 * k)}</svg>`;
    const out = $('#slam-status'), err = r.upto ? mapError(r.poses) : 0;
    out.textContent = `${note}Poses driven: ${r.upto} of 26. Matches in the graph: ${r.closures.length}; rejected: ${r.rejected}. ${r.upto ? `End error ${endError(r.poses).toFixed(1)} cm, map error ${err.toFixed(1)} cm, ${r.solved ? 'after optimising' : 'from odometry alone'}.` : ''}`;
    out.className = `status ${r.upto && err < 2 ? 'good' : r.upto ? 'bad' : ''}`;
  };
  const add = (a: string) => {
    const before = replay(s.history, s.gate);
    if (s.history.length < 60) s.history += a;
    const after = replay(s.history, s.gate);
    const nothing = (a === 'T' || a === 'F') && before.closures.length === after.closures.length && before.rejected === after.rejected;
    paint(nothing ? 'Nothing new to match yet. ' : '');
  };
  const reset = () => { s.history = ''; paint(); };
  for (const [id, a] of [['d', 'D'], ['t', 'T'], ['f', 'F'], ['o', 'O']]) $(`#slam-${id}`).addEventListener('click', () => add(a!));
  $('#slam-reset').addEventListener('click', reset);
  onSeg($('#slam-gate'), (v) => { s.gate = v === 'on'; reset(); });
  paint();
  const pass = missions(el, 'map-slam', tasks);
  onAct(el, () => met(s).forEach(pass));
}
