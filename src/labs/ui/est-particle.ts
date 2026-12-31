import { html, onSeg, seg } from '../dom';
import { CORRIDOR, DOORS, HALF, replay } from '../logic/particle-filter';
import { met, tasks } from '../goals/est-particle';
import { missions } from '../missions';
import { sideBot } from '../est-pictures';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('pf-n', 'Number of particles', [['10', '10 particles'], ['100', '100'], ['1000', '1000']], '10')}
    ${seg('pf-f', 'Share of particles replaced by random guesses each step', [['0', 'No fresh particles'], ['5', '5% fresh']], '0')}
    <div class="row"><button class="btn small dark" type="button" data-a="S">Drive and look</button><button class="btn small" type="button" data-a="SSSSS">Drive and look 5 times</button>
    <button class="btn small" type="button" data-a="K">Move the robot by hand</button><button class="btn small" type="button" id="pf-reset">Start again</button></div>
    <div class="draw" id="pf-view"></div><p class="status" role="status" id="pf-status"></p>`);
  let n = 10, fresh = 0, actions = '';
  const X = (x: number) => 30 + x * 50;
  const paint = () => {
    const r = replay({ n, fresh, actions });
    const bins = Array<number>(50).fill(0);
    for (const x of r.particles) bins[Math.min(49, Math.floor((x / CORRIDOR) * 50))]! += 1;
    const tallest = Math.max(...bins);
    const bars = bins.map((c, i) => (c ? `<rect class="soft" x="${X(i / 5) + 1}" y="${150 - (c / tallest) * 110}" width="8" height="${(c / tallest) * 110}"/>` : '')).join('');
    const doors = DOORS.map((d) => `<line class="accent" x1="${X(d - HALF)}" x2="${X(d + HALF)}" y1="156" y2="156"/><text class="dim" x="${X(d)}" y="175" text-anchor="middle">door</text>`).join('');
    $('#pf-view').innerHTML = `<svg viewBox="0 0 560 210" role="img" aria-label="Particles along a 10 metre corridor. ${Math.round(r.share * 100)} per cent are within half a metre of the robot">
      <line class="line" x1="30" x2="530" y1="150" y2="150"/>${bars}${doors}
      ${sideBot(X(r.truth), 208)}<text class="dim" x="30" y="20">Bars: where the particles are. Below them: the robot.</text></svg>`;
    const heard = r.says === null ? '' : `The sensor says ${r.says ? '“door”' : '“no door”'}. `;
    const last = actions.at(-1);
    $('#pf-status').textContent = `${!actions ? 'Particles spread at random. ' : last === 'K' ? 'The robot was moved 4.3 m. The filter was not told. ' : heard}${Math.round(r.share * 100)}% of the particles are within 0.5 m of the robot.`;
    $('#pf-status').className = `status ${r.share >= 0.8 ? 'good' : ''}`;
  };
  paint();
  const pass = missions(el, 'est-particle', tasks);
  el.querySelectorAll<HTMLButtonElement>('button[data-a]').forEach((b) => b.addEventListener('click', () => {
    for (const a of b.dataset.a!) {
      if (actions.length >= 400) break;
      actions += a;
      met({ n, fresh, actions }).forEach(pass);
    }
    paint();
  }));
  $('#pf-reset').addEventListener('click', () => { actions = ''; paint(); });
  onSeg($('#pf-n'), (v) => { n = Number(v); actions = ''; paint(); });
  onSeg($('#pf-f'), (v) => { fresh = Number(v); actions = ''; paint(); });
}
