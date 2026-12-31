import { html, onSeg, seg, slider } from '../dom';
import { attend, type Look } from '../logic/net-attention';
import { met, tasks } from '../goals/net-attend';
import { scene } from '../scene';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('na-list', 'Objects seen', [['one', 'One of each'], ['two', 'Two cups'], ['shuffled', 'One of each, shuffled']], 'one')}
    ${slider('na-angle', 'Direction of the query (degrees)', 0, 345, 15, 0)}${slider('na-length', 'Length of the query', 0, 8, 1, 1)}
    <p><button type="button" class="btn small dark" id="na-go">Attend</button></p>
    <div class="draw" id="na-view"></div><p class="status" role="status" id="na-status"></p>`);
  const state: Look = { list: 'one', angle: 0, length: 1, ran: false };
  const show = scene(el, $('#na-view'));
  // A gripper reaches along the table to the answer's distance. Before Attend it waits at the start.
  const reach = (r: ReturnType<typeof attend>, ran: boolean) => (t: number) => {
    const X = (cm: number) => 30 + cm * 1.7;
    const x = ran ? X((r.answer * Math.min(t, 2)) / 2) : X(0);
    const things = r.items.map((it) => `<circle class="box" cx="${X(it.value)}" cy="126" r="11"/><text class="dim" x="${X(it.value)}" y="160" text-anchor="middle">${it.name}</text>`).join('');
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A gripper reaching over the objects on a table${ran ? `, heading for ${r.answer.toFixed(1)} cm` : ''}">
      <line class="axis" x1="10" x2="310" y1="139" y2="139"/>${things}
      <path class="accent" d="M${x} 30v50M${x - 16} 80h32M${x - 16} 80v24M${x + 16} 80v24"/>
      <text class="dim" x="312" y="20" text-anchor="end">${ran ? `reaching for ${r.answer.toFixed(1)} cm` : 'waiting'}</text></svg>`;
  };
  const paint = () => {
    const r = attend(state);
    show(state.ran ? 2 : 0.001, reach(r, state.ran));
    const cx = 100, cy = 110;
    const arrow = (x: number, y: number, cls: string) => `<line class="${cls}" x1="${cx}" y1="${cy}" x2="${cx + x}" y2="${cy - y}"/><circle class="fill-ink" cx="${cx + x}" cy="${cy - y}" r="3"/>`;
    const a = (state.angle * Math.PI) / 180;
    $('#na-view').innerHTML = `<svg viewBox="0 0 560 230" role="img" aria-label="Key arrows for the three kinds of object, the query arrow, and the share given to each object">
      ${arrow(70, 0, 'line')}${arrow(0, 70, 'line')}${arrow(-70, 0, 'line')}
      <text class="dim" x="${cx + 72}" y="${cy + 18}" text-anchor="middle">ball</text><text class="dim" x="${cx}" y="${cy - 80}" text-anchor="middle">cup</text><text class="dim" x="${cx - 72}" y="${cy + 18}" text-anchor="middle">box</text>
      <line class="accent" x1="${cx}" y1="${cy}" x2="${cx + state.length * 9 * Math.cos(a)}" y2="${cy - state.length * 9 * Math.sin(a)}"/><text x="${cx}" y="215" text-anchor="middle" class="t-accent">blue: the query</text>
      <text class="dim" x="220" y="30">object</text><text class="dim" x="300" y="30">distance</text><text class="dim" x="390" y="30">share</text>
      ${r.items.map((it, i) => `<text x="220" y="${62 + i * 40}">${it.name}</text><text x="300" y="${62 + i * 40}">${it.value} cm</text>
        ${state.ran ? `<rect class="soft" x="390" y="${48 + i * 40}" width="${r.shares[i]! * 110}" height="20" rx="3"/><text x="${398 + r.shares[i]! * 110}" y="${62 + i * 40}">${(r.shares[i]! * 100).toFixed(0)}%</text>` : ''}`).join('')}</svg>`;
    $('#na-status').textContent = state.ran ? `Answer: ${r.answer.toFixed(1)} cm, the average of the distances weighted by the shares.` : 'Set the query, then press Attend.';
  };
  const set = (patch: Partial<Look>) => { Object.assign(state, patch, { ran: false }); paint(); };
  onSeg($('#na-list'), (v) => set({ list: v as Look['list'] }));
  for (const k of ['angle', 'length'] as const) $<HTMLInputElement>(`#na-${k}`).addEventListener('input', (e) => {
    const v = (e.target as HTMLInputElement).value;
    $(`#na-${k}-out`).textContent = v;
    set({ [k]: Number(v) });
  });
  $('#na-go').addEventListener('click', () => { state.ran = true; paint(); });
  paint();
  const pass = missions(el, 'net-attend', tasks);
  onAct(el, () => met(state).forEach(pass));
}
