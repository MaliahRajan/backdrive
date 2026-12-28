import { html, onSeg, seg } from '../dom';
import { optimise, type Design } from '../logic/rl-reward';
import { met, tasks } from '../goals/rl-reward';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const state: Design & { ran: boolean } = { progress: 'closer', weight: 0, atGoal: 0, effort: 0.1, living: 0, fall: 0, ran: false };
  const row = (id: string, label: string, options: [string, string][], selected: string) =>
    `<p class="row"><span>${label}</span>${seg(`rlr-${id}`, label, options, selected)}</p>`;
  const $ = html(el, `
    ${row('progress', 'Progress means', [['closer', 'Getting closer'], ['forward', 'Moving forwards']], 'closer')}
    ${row('weight', 'Points for each metre of progress', [['0', '0'], ['1', '1'], ['5', '5']], '0')}
    ${row('atGoal', 'Points for each step stood at the goal', [['0', '0'], ['0.2', '0.2'], ['1', '1']], '0')}
    ${row('effort', 'Penalty for effort', [['0', '0'], ['0.1', '0.1'], ['1', '1']], '0.1')}
    ${row('living', 'Points for each step upright', [['-1', '−1'], ['-0.2', '−0.2'], ['0', '0'], ['0.2', '0.2']], '0')}
    ${row('fall', 'Penalty for falling', [['0', '0'], ['10', '10']], '0')}
    <p class="row"><button class="btn small dark" type="button" id="rlr-go">Find the best behaviour</button></p>
    <div class="draw" id="rlr-view"></div><p class="status" role="status" id="rlr-status"></p>`);
  const paint = () => {
    const found = state.ran ? optimise(state) : null;
    const rows = found?.rows ?? [];
    const span = Math.max(1, ...rows.map((r) => Math.abs(r.total)));
    $('#rlr-view').innerHTML = found ? `<svg viewBox="0 0 540 230" role="img" aria-label="Returns of eight behaviours. Best: ${found.winners.join(' and ')}">
      <line class="axis" x1="320" x2="320" y1="8" y2="224"/>
      ${rows.map((r, i) => {
        const y = 12 + i * 27, w = (Math.abs(r.total) / span) * 130, best = found.winners.includes(r.name);
        return `<text class="${best ? 't-accent' : 'dim'}" x="8" y="${y + 13}" text-anchor="start">${r.name}</text>
          <rect class="${best ? 'fill-accent' : 'soft'}" x="${(r.total < 0 ? 320 - w : 320).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="18"/>
          <text class="dim" x="530" y="${y + 13}" text-anchor="end">${r.total.toFixed(1)}</text>`;
      }).join('')}</svg>` : '';
    const out = $('#rlr-status');
    if (!found) {
      out.className = 'status';
      out.textContent = 'Set the reward, then ask for the best behaviour. The goal is 2 m ahead, a wall is at 3 m and an episode lasts 10 s.';
      return;
    }
    if (found.winners.length > 1) {
      out.className = 'status bad';
      out.textContent = `A tie between ${found.winners.join(', ')}: this reward cannot tell them apart.`;
      return;
    }
    const best = rows.find((r) => r.name === found.winners[0])!;
    const good = !best.fell && Math.abs(best.path.at(-1)! - 2) < 0.05;
    out.className = `status ${good ? 'good' : 'bad'}`;
    out.textContent = `The best return is for "${best.name}": ${best.total.toFixed(1)}. It ${best.fell ? 'falls over' : `ends ${best.path.at(-1)!.toFixed(2)} m from the start`}.`;
  };
  const pick = (id: string, fn: (v: string) => void) => onSeg($(`#rlr-${id}`), (v) => { fn(v); state.ran = false; paint(); });
  pick('progress', (v) => { state.progress = v as Design['progress']; });
  for (const id of ['weight', 'atGoal', 'effort', 'living', 'fall'] as const) pick(id, (v) => { state[id] = Number(v); });
  $('#rlr-go').addEventListener('click', () => { state.ran = true; paint(); });
  paint();
  const pass = missions(el, 'rl-reward', tasks);
  onAct(el, () => met(state).forEach(pass));
}
