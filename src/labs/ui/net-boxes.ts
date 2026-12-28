import { html, onSeg, seg } from '../dom';
import { run, type Setting } from '../logic/net-detect';
import { PICTURES } from '../logic/net-scenes';
import { met, tasks } from '../goals/net-boxes';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('nx-scene', 'Picture', [['apart', 'Two balls apart'], ['touching', 'Two balls touching'], ['dim', 'One ball is dim']], 'apart')}
    ${seg('nx-model', 'Trained on', [['bright', 'Trained on bright balls'], ['mixed', 'Trained on bright and dim']], 'bright')}
    ${seg('nx-keep', 'Score threshold', [['0.3', 'score over 0.3'], ['0.9', 'over 0.9'], ['0.99', 'over 0.99'], ['0.999', 'over 0.999']], '0.3')}
    ${seg('nx-limit', 'Overlap limit', [['0', 'overlap limit 0'], ['0.1', '0.1'], ['0.3', '0.3'], ['0.5', '0.5'], ['0.8', '0.8']], '0.8')}
    <p><button type="button" class="btn small dark" id="nx-run">Run detector</button></p>
    <div class="draw" id="nx-view"></div><p class="status" role="status" id="nx-status"></p>`);
  const state: Setting = { scene: 'apart', model: 'bright', keep: 0.3, limit: 0.8, ran: false };
  const paint = () => {
    const r = state.ran ? run(state) : null;
    const pixels = PICTURES[state.scene].map((row, y) => row.map((v, x) => `<rect x="${x * 10}" y="${y * 10}" width="10.3" height="10.3" fill="rgb(${v},${v},${v})"/>`).join('')).join('');
    const boxes = r ? r.kept.map((k) => `<rect class="accent" x="${k.box[0] * 10}" y="${k.box[1] * 10}" width="90" height="90"/>`).join('') : '';
    $('#nx-view').innerHTML = `<svg viewBox="0 0 480 320" role="img" aria-label="The test picture${r ? ` with ${r.kept.length} boxes drawn on it` : ''}">${pixels}${boxes}</svg>`;
    const out = $('#nx-status');
    out.textContent = r ? `${r.found} windows passed the score threshold, ${r.kept.length} boxes remain. Real balls found: ${r.hits}. Extra boxes: ${r.extras}. Balls missed: ${r.misses}.` : 'Choose the settings, then press Run detector.';
    out.className = `status ${r ? (r.extras === 0 && r.misses === 0 ? 'good' : 'bad') : ''}`;
  };
  const set = (patch: Partial<Setting>) => { Object.assign(state, patch, { ran: false }); paint(); };
  onSeg($('#nx-scene'), (v) => set({ scene: v as Setting['scene'] }));
  onSeg($('#nx-model'), (v) => set({ model: v as Setting['model'] }));
  onSeg($('#nx-keep'), (v) => set({ keep: Number(v) }));
  onSeg($('#nx-limit'), (v) => set({ limit: Number(v) }));
  $('#nx-run').addEventListener('click', () => { state.ran = true; paint(); });
  paint();
  const pass = missions(el, 'net-boxes', tasks);
  onAct(el, () => met(state).forEach(pass));
}
