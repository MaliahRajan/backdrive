import { html, onSeg, seg } from '../dom';
import { foot, pose, referenceFoot, score, SHIN, solve, THIGH, type Follow } from '../logic/rl-imitate';
import { met, tasks } from '../goals/rl-imitate';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const state: Follow & { ran: boolean } = { method: 'angles', shin: 0.2, lag: 0.05, kAngle: 10, kFoot: 400, ran: false };
  let phase = 0.8;
  const row = (id: string, label: string, options: [string, string][], selected: string) =>
    `<p class="row"><span>${label}</span>${seg(`rli-${id}`, label, options, selected)}</p>`;
  const $ = html(el, `
    ${row('method', 'The follower', [['angles', 'Copies joint angles'], ['foot', 'Copies the foot position'], ['still', 'Holds still']], 'angles')}
    ${row('shin', 'Its shin', [['0.15', '15 cm'], ['0.2', '20 cm, as the reference'], ['0.26', '26 cm']], '0.2')}
    ${row('lag', 'It runs late by', [['0', 'nothing'], ['0.05', '0.05 cycle'], ['0.2', '0.2 cycle']], '0.05')}
    ${row('kAngle', 'Sharpness of the angle term', [['2', '2'], ['10', '10'], ['20', '20']], '10')}
    ${row('kFoot', 'Sharpness of the foot term', [['40', '40'], ['400', '400'], ['1000', '1000']], '400')}
    <p class="row"><button class="btn small dark" type="button" id="rli-go">Play and score</button><button class="btn small" type="button" id="rli-next">Next pose</button></p>
    <div class="draw" id="rli-view"></div><p class="status" role="status" id="rli-status"></p>`);
  const X = (x: number) => 270 + x * 500;
  const Y = (y: number) => 30 - y * 500;
  const leg = (hip: number, knee: number, shin: number, cls: string) => {
    const k: [number, number] = [THIGH * Math.sin(hip), -THIGH * Math.cos(hip)];
    const f = foot([hip, knee], shin);
    return `<path class="${cls}" d="M${X(0)} ${Y(0)}L${X(k[0]).toFixed(1)} ${Y(k[1]).toFixed(1)}L${X(f[0]).toFixed(1)} ${Y(f[1]).toFixed(1)}"/><circle class="fill-ink" cx="${X(f[0]).toFixed(1)}" cy="${Y(f[1]).toFixed(1)}" r="4"/>`;
  };
  const track = Array.from({ length: 51 }, (_, i) => referenceFoot(i / 50)).map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
  const paint = () => {
    const [hip, knee] = pose(state, phase);
    $('#rli-view').innerHTML = `<svg viewBox="0 0 540 270" role="img" aria-label="The reference leg and the follower's leg at phase ${phase.toFixed(1)}">
      <path class="line dash" d="${track}"/>
      ${leg(...solve(referenceFoot(phase)), SHIN, 'line dash')}
      ${leg(hip, knee, state.shin, 'accent')}
      <circle class="fill-accent" cx="${X(0)}" cy="${Y(0)}" r="6"/>
      <text class="dim" x="12" y="24" text-anchor="start">dashed: reference</text><text class="t-accent" x="12" y="44" text-anchor="start">blue: follower</text>
      <text class="dim" x="530" y="24" text-anchor="end">phase ${phase.toFixed(1)}</text></svg>`;
    const out = $('#rli-status');
    if (!state.ran) {
      out.className = 'status';
      out.textContent = 'Not scored yet. Choose a follower and the two sharpness values, then press Play and score.';
      return;
    }
    const r = score(state);
    out.className = `status ${r.worst < 1 ? 'good' : 'bad'}`;
    out.textContent = `Angle term ${r.angles.toFixed(2)}, foot term ${r.feet.toFixed(2)}, total ${r.total.toFixed(2)}. Worst foot miss ${r.worst.toFixed(1)} cm.`;
  };
  const pick = (id: string, fn: (v: string) => void) => onSeg($(`#rli-${id}`), (v) => { fn(v); state.ran = false; paint(); });
  pick('method', (v) => { state.method = v as Follow['method']; });
  for (const id of ['shin', 'lag', 'kAngle', 'kFoot'] as const) pick(id, (v) => { state[id] = Number(v); });
  $('#rli-go').addEventListener('click', () => { state.ran = true; paint(); });
  $('#rli-next').addEventListener('click', () => { phase = (Math.round(phase * 10 + 1) % 10) / 10; paint(); });
  paint();
  const pass = missions(el, 'rl-imitate', tasks);
  onAct(el, () => met(state).forEach(pass));
}
