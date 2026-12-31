import { html, onSeg, seg } from '../dom';
import { ten, type Grasps } from '../logic/rl-gradient';
import { met, tasks } from '../goals/rl-gradient';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const state: Grasps & { ran: boolean } = { step: 0.05, baseline: false, extra: 0, tries: 100, ran: false };
  const $ = html(el, `
    <p class="row"><span>Step size</span>${seg('rlg-step', 'Step size', [['0.05', '0.05'], ['0.2', '0.2'], ['1', '1'], ['4', '4']], '0.05')}</p>
    <p class="row"><span>Reward baseline</span>${seg('rlg-base', 'Reward baseline', [['no', 'Off'], ['yes', 'On']], 'no')}</p>
    <p class="row"><span>Extra points on every try</span>${seg('rlg-extra', 'Extra points on every try', [['-1', '−1'], ['0', '0'], ['4', '4']], '0')}</p>
    <p class="row"><span>Tries for each learner</span>${seg('rlg-tries', 'Tries for each learner', [['100', '100'], ['500', '500']], '100')}</p>
    <p class="row"><button class="btn small dark" type="button" id="rlg-go">Train ten learners</button></p>
    <div class="draw" id="rlg-arm"></div><div class="draw" id="rlg-view"></div><p class="status" role="status" id="rlg-status"></p>`);
  // A cup and three ways for a two-finger gripper to reach it, with how many learners now favour each.
  const grasps = (ends: number[][] | null) => {
    const votes = [0, 1, 2].map((k) => ends?.filter((p) => p[k] === Math.max(...p)).length ?? 0);
    const one = (k: number, name: string, turn: number) => {
      const x = 55 + k * 105;
      return `<path class="box" d="M${x - 16} 100h32l-4 38h-24z"/>
        <g transform="rotate(${turn} ${x} 112)"><path class="accent" d="M${x} 46v22M${x - 22} 96v-28h44v28"/></g>
        <text x="${x}" y="156">${name}</text><text class="dim" x="${x}" y="172">${ends ? `${votes[k]} of 10` : 'untrained'}</text>`;
    };
    return `<svg viewBox="0 0 320 180" role="img" aria-label="${ends ? `Learners favouring each grasp: above ${votes[0]}, side ${votes[1]}, tilted ${votes[2]}` : 'A gripper reaching a cup from above, from the side and tilted'}">
      ${one(0, 'above', 0)}${one(1, 'side', -90)}${one(2, 'tilted', -45)}</svg>`;
  };
  const paint = () => {
    const run = state.ran ? ten(state) : null;
    const ends = run?.ends ?? Array.from({ length: 10 }, () => [1 / 3, 1 / 3, 1 / 3]);
    const fills = ['soft', 'box', 'fill-accent'];
    $('#rlg-arm').innerHTML = grasps(run?.ends ?? null);
    $('#rlg-view').innerHTML = `<svg viewBox="0 0 540 262" role="img" aria-label="${run ? `${run.good} of ten learners are sure of the best grasp, ${run.bad} of a worse one` : 'Ten untrained learners, each giving every grasp one chance in three'}">
      ${ends.map((p, i) => {
        let x = 70;
        return `<text class="dim" x="60" y="${19 + i * 22}" text-anchor="end">${i + 1}</text>` + p.map((v, k) => {
          const w = v * 450;
          const r = `<rect class="${fills[k]}" x="${x.toFixed(1)}" y="${6 + i * 22}" width="${w.toFixed(1)}" height="17"/>`;
          x += w;
          return r;
        }).join('');
      }).join('')}
      <rect class="soft" x="20" y="234" width="14" height="14"/><text class="dim" x="40" y="246" text-anchor="start">above (3 in 10)</text>
      <rect class="box" x="200" y="234" width="14" height="14"/><text class="dim" x="220" y="246" text-anchor="start">side (5 in 10)</text>
      <rect class="fill-accent" x="370" y="234" width="14" height="14"/><text class="dim" x="390" y="246" text-anchor="start">tilted (8 in 10)</text></svg>`;
    const out = $('#rlg-status');
    if (!run) {
      out.className = 'status';
      out.textContent = 'Not trained yet. Choose the settings, then press Train.';
      return;
    }
    out.className = `status ${run.bad ? 'bad' : run.good === 10 ? 'good' : ''}`;
    out.textContent = `Over 90% sure of the best grasp: ${run.good} of 10. Over 90% sure of a worse grasp: ${run.bad} of 10.`;
  };
  const pick = (id: string, fn: (v: string) => void) => onSeg($(`#${id}`), (v) => { fn(v); state.ran = false; paint(); });
  pick('rlg-step', (v) => { state.step = Number(v); });
  pick('rlg-base', (v) => { state.baseline = v === 'yes'; });
  pick('rlg-extra', (v) => { state.extra = Number(v); });
  pick('rlg-tries', (v) => { state.tries = Number(v); });
  $('#rlg-go').addEventListener('click', () => { state.ran = true; paint(); });
  paint();
  const pass = missions(el, 'rl-gradient', tasks);
  onAct(el, () => met(state).forEach(pass));
}
