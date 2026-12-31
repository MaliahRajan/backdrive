import { html, onSeg, seg } from '../dom';
import { DT, GOAL, optimise, STEPS, type Design } from '../logic/rl-reward';
import { scene } from '../scene';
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
  const picture = scene(el, $('#rlr-view'));
  // The robot on its line from 0 to 3 m, with the goal flag at 2 m. A fallen robot lies on its side.
  const robot = (x: number, fell: boolean, note: string) => {
    const X = (m: number) => 40 + m * 80;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A robot ${x.toFixed(2)} m from the start${fell ? ', fallen over' : ''}; the goal is at 2 m">
      <line class="axis" x1="10" x2="310" y1="140" y2="140"/><line class="line" x1="${X(3) + 18}" x2="${X(3) + 18}" y1="70" y2="140"/>
      <line class="line" x1="${X(GOAL)}" x2="${X(GOAL)}" y1="56" y2="140"/><path class="fill-accent" d="M${X(GOAL)} 56l22 8-22 8z"/>
      <g transform="rotate(${fell ? 90 : 0} ${X(x).toFixed(1)} 126)"><rect class="soft" x="${(X(x) - 13).toFixed(1)}" y="86" width="26" height="40" rx="6"/><circle class="fill-ink" cx="${X(x).toFixed(1)}" cy="97" r="3"/><circle class="box" cx="${X(x).toFixed(1)}" cy="130" r="10"/></g>
      <text class="dim" x="${X(0)}" y="160">start</text><text class="dim" x="${X(GOAL)}" y="160">goal 2 m</text><text class="dim" x="${X(3)}" y="160">wall 3 m</text>
      <text class="dim" x="312" y="16" text-anchor="end">${note}</text></svg>`;
  };
  const move = (found: ReturnType<typeof optimise> | null) => {
    const best = found?.rows.find((r) => r.name === found.winners[0]);
    if (!found || !best) return picture(0.001, () => robot(0, false, 'not searched yet'));
    const last = best.path.length - 1;
    picture(STEPS * DT, (t) => {
      const s = Math.min(last, t / DT), i = Math.floor(s), j = Math.min(last, i + 1);
      return robot(best.path[i]! + (best.path[j]! - best.path[i]!) * (s - i), best.fell && s >= last, `${found.winners.length > 1 ? 'one of a tie: ' : ''}${best.name}, ${t.toFixed(1)} s`);
    });
  };
  const paint = () => {
    const found = state.ran ? optimise(state) : null;
    move(found);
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
