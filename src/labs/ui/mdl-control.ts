import { html } from '../dom';
import { replay, LIMIT, type Act } from '../logic/mdl-control';
import { met, tasks } from '../goals/mdl-control';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const log: Act[] = [];
  const button = (act: Act, text: string) => `<button type="button" class="btn small" data-act="${act}">${text}</button>`;
  const $ = html(el, `
    <p class="label">Controllers: press to activate or deactivate</p>
    <p>${button('jsb', 'State broadcaster')} ${button('fwd', 'Forward controller')} ${button('jtc', 'Trajectory controller')}</p>
    <p class="label">Send a command</p>
    <p>${button('send40', 'Forward: 40°')} ${button('send200', 'Forward: 200°')} ${button('goal', 'Trajectory goal: −30°')}</p>
    <p><button type="button" class="btn small" id="mdlc-reset">Start again</button></p>
    <div class="draw" id="mdlc-view"></div><p class="status" role="status" id="mdlc-status"></p>`);
  const paint = () => {
    const a = replay(log);
    const at = (deg: number, r: number) => [150 + r * Math.cos((deg * Math.PI) / 180), 130 - r * Math.sin((deg * Math.PI) / 180)] as const;
    const [x, y] = at(a.angle, 90), [lx, ly] = at(LIMIT, 90), [rx, ry] = at(-LIMIT, 90);
    const row = (i: number, name: string, on: boolean) => `<rect class="${on ? 'soft' : 'box'}" x="290" y="${36 + i * 48}" width="250" height="36" rx="6"/><text x="302" y="${59 + i * 48}">${name}: ${on ? 'active' : 'inactive'}</text>`;
    const report = a.on.jsb ? `/joint_states: elbow ${a.angle}°` : '/joint_states: nothing';
    $('#mdlc-view').innerHTML = `<svg viewBox="0 0 560 250" role="img" aria-label="The elbow is at ${a.angle} degrees. ${report}.">
      <line class="line dash" x1="150" y1="130" x2="${lx}" y2="${ly}"/><line class="line dash" x1="150" y1="130" x2="${rx}" y2="${ry}"/>
      <line class="accent" x1="150" y1="130" x2="${x}" y2="${y}"/><circle class="box" cx="150" cy="130" r="9"/><circle class="fill-accent" cx="${x}" cy="${y}" r="7"/>
      ${row(0, 'state broadcaster', a.on.jsb)}${row(1, 'forward', a.on.fwd)}${row(2, 'trajectory', a.on.jtc)}
      <text x="290" y="200">${report}</text><text class="dim" x="10" y="244">dashed: the joint limits</text></svg>`;
    const out = $('#mdlc-status');
    out.textContent = a.said;
    out.className = `status ${/Refused|not|changes nothing|limit/.test(a.said) ? 'bad' : 'good'}`;
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-act]');
    if (!b) return;
    log.push(b.dataset.act as Act);
    paint();
  });
  $('#mdlc-reset').addEventListener('click', () => { log.length = 0; paint(); });
  paint();
  const pass = missions(el, 'mdl-control', tasks);
  onAct(el, () => met({ log }).forEach(pass));
}
