import { html } from '../dom';
import { assess, hazards, LIMIT } from '../logic/who-risk';
import { met, tasks, type Choice } from '../goals/who-risk';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div id="who-r-view"></div>${hazards.map((h, i) => `<p class="row"><label for="who-r-${i}">${h.name} (${h.severity} × ${h.likelihood})</label>
      <select id="who-r-${i}">${Object.entries(h.measures).map(([k, x]) => `<option value="${k}">${x.label}</option>`).join('')}</select>
      <span class="readout" id="who-r-s${i}">score not assessed</span></p>`).join('')}
    <p class="row"><button class="btn dark small" type="button" id="who-r-go">Assess</button></p>
    <p class="status" role="status" id="who-r-status">Choose one measure for each hazard, then press Assess. The limit here is ${LIMIT}.</p>`);
  const pass = missions(el, 'who-risk', tasks);
  const chosen = () => hazards.map((_, i) => $<HTMLSelectElement>(`#who-r-${i}`).value);
  const show = scene(el, $('#who-r-view'));
  /** The desk robot with the chosen measures fitted. The arm swings and the base rolls for four seconds. */
  const picture = (c: string[], t: number) => {
    const [grip, swing, edge, wire, tool, restart] = c as [string, string, string, string, string, string];
    const driving = edge !== 'remove', armOn = swing !== 'remove', powered = restart !== 'remove';
    const x = 90 + (driving ? 40 * Math.sin((t / 4) * Math.PI * 1.5) ** 2 : 0);
    const a = 0.25 + (powered ? (swing === 'a' ? 0.3 : 0.7) * Math.sin(t * (swing === 'a' ? 1.5 : 3)) ** 2 : 0);
    const len = swing === 'b' ? 40 : 70;
    const ex = x + len * Math.cos(a), ey = 92 - len * Math.sin(a);
    const battery = wire !== 'remove' && tool !== 'remove';
    const sign = (px: number, py: number) => `<path class="box" d="M${px} ${py - 9}l10 17h-20z"/><text x="${px}" y="${py + 6}" text-anchor="middle">!</text>`;
    const signs = [grip === 'sign' && sign(292, 30), swing === 'sign' && sign(268, 30), edge === 'sign' && sign(244, 30), wire === 'sign' && sign(220, 30), tool === 'sign' && sign(196, 30), restart === 'sign' && sign(172, 30)].filter(Boolean).join('');
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A small robot on a desk with the chosen measures fitted">
      <path class="line" d="M12 148H250v22"/>${edge === 'b' ? '<rect class="fill-accent" x="244" y="132" width="6" height="16"/>' : ''}
      <rect class="soft" x="${(x - 40).toFixed(1)}" y="${edge === 'a' ? 112 : 104}" width="70" height="${edge === 'a' ? 22 : 30}" rx="5"/>
      <circle class="box" cx="${(x - 24).toFixed(1)}" cy="139" r="9"/><circle class="box" cx="${(x + 14).toFixed(1)}" cy="139" r="9"/>
      ${battery ? `<rect class="box" x="${(x - 34).toFixed(1)}" y="116" width="24" height="12" rx="2"/>${wire === 'a' || wire === 'b' || tool === 'a' ? `<rect class="fill-accent" x="${(x - 8).toFixed(1)}" y="119" width="9" height="6"/>` : ''}<path class="${wire === 'b' ? 'accent' : 'line'}" d="M${(x - 10).toFixed(1)} 122h26"/>${tool === 'b' ? `<rect class="fill-ink" x="${(x - 36).toFixed(1)}" y="113" width="8" height="6"/>` : ''}` : ''}
      ${restart === 'b' ? `<circle class="fill-accent" cx="${(x + 22).toFixed(1)}" cy="110" r="5"/>` : ''}
      ${armOn ? `<path class="accent" d="M${x.toFixed(1)} 104 L${x.toFixed(1)} 92 L${ex.toFixed(1)} ${ey.toFixed(1)}" style="stroke-width:7"/>
        ${grip === 'remove' ? '' : `<path class="line" d="M${(ex + 12).toFixed(1)} ${(ey - 7).toFixed(1)}h-10v14h10"/>`}${grip === 'b' ? `<circle class="line dash" cx="${(ex + 6).toFixed(1)}" cy="${ey.toFixed(1)}" r="14"/>` : ''}` : ''}
      <circle class="box" cx="226" cy="62" r="15"/><circle class="fill-ink" cx="221" cy="59" r="2"/><path class="line" d="M226 77v30M226 86l-22 12"/><text class="dim" x="262" y="66">person</text>
      ${signs}<text class="dim" x="12" y="18">${battery ? 'battery on board' : 'no battery: nothing runs'}</text></svg>`;
  };
  const redraw = () => {
    const c = chosen();
    // With no battery there is no power, so nothing moves.
    const dead = c[3] === 'remove' || c[4] === 'remove';
    show(4, (t) => picture(c, dead ? 0 : t));
  };
  redraw();
  hazards.forEach((_, i) => $(`#who-r-${i}`).addEventListener('change', () => {
    redraw();
    $(`#who-r-s${i}`).textContent = 'changed, press Assess';
  }));
  $('#who-r-go').addEventListener('click', () => {
    const c = chosen(), r = assess(c), out = $('#who-r-status');
    r.scores.forEach((s, i) => { $(`#who-r-s${i}`).textContent = `score ${s}${s > LIMIT ? ', too high' : ''}`; });
    out.textContent = `${r.high} of ${hazards.length} hazards are above ${LIMIT}.${r.lost ? ' But at least one measure takes away something the job needs.' : ''}`;
    out.className = `status ${r.high || r.lost ? 'bad' : 'good'}`;
    const [h0, h1, h2, h3, h4, h5] = c as [string, string, string, string, string, string];
    met({ h0, h1, h2, h3, h4, h5, assessed: true } satisfies Choice).forEach(pass);
  });
}
