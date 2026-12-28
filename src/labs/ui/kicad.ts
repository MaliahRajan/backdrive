import { html, slider } from '../dom';
import { gapMm, minWidthMm, padGapMm, type Pt } from '../logic/kicad';

/** A 20 × 12 mm patch of board drawn at 30 px per mm. */
import { met, tasks } from '../goals/kicad';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <svg class="stage" viewBox="0 0 600 360" role="group" aria-label="Two copper traces on a board: a servo power trace and a signal trace. Drag the bend points.">
      <rect x="0" y="0" width="600" height="360" fill="#1E5A41"/>
      <g id="kc-traces" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <polyline id="kc-power" stroke="#E7A14A"/><polyline id="kc-signal" stroke="#E8D7A8"/>
      </g>
      <g id="kc-pads"></g><g id="kc-handles"></g>
    </svg>
    ${slider('kc-pw', 'Power width (mm)', 0.2, 2, 0.05, 0.25)}
    ${slider('kc-sw', 'Signal width (mm)', 0.15, 1, 0.05, 0.25)}
    ${slider('kc-amps', 'Power trace current (A)', 0.1, 3.9, 0.1, 1.5)}
    <p class="label">Orange is power, cream is signal. Drag the white points, or focus one and use the arrow keys.</p>
    <p class="status" role="status" id="kc-status"></p>
    <p><button class="btn dark small" type="button" id="kc-drc">Run DRC</button></p>`);
  const power: Pt[] = [{ x: 2, y: 8 }, { x: 10, y: 4.5 }, { x: 18, y: 8 }];
  const signal: Pt[] = [{ x: 2, y: 4 }, { x: 10, y: 4 }, { x: 18, y: 4 }];
  const val = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const svg = $<SVGSVGElement>('svg');
  const pass = missions(el, 'kicad', tasks);
  const NS = 'http://www.w3.org/2000/svg';
  const circle = (parent: string, p: Pt, r: number, fill: string) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', String(p.x * 30)); c.setAttribute('cy', String(p.y * 30));
    c.setAttribute('r', String(r)); c.setAttribute('fill', fill);
    $(parent).append(c);
    return c;
  };
  for (const t of [power, signal]) for (const p of [t[0]!, t[2]!]) circle('#kc-pads', p, 15, '#D9B36A');

  const handles = [power[1]!, signal[1]!].map((p, i) => {
    const h = circle('#kc-handles', p, 11, '#fff') as SVGCircleElement;
    h.setAttribute('tabindex', '0');
    h.setAttribute('role', 'button');
    h.setAttribute('aria-label', `${i ? 'Signal' : 'Power'} trace bend point. Use arrow keys to move.`);
    h.style.cursor = 'grab';
    h.style.touchAction = 'none';
    const move = (x: number, y: number) => {
      p.x = Math.max(0.5, Math.min(19.5, Math.round(x * 4) / 4));
      p.y = Math.max(0.5, Math.min(11.5, Math.round(y * 4) / 4));
      paint();
    };
    h.addEventListener('pointerdown', (e) => h.setPointerCapture(e.pointerId));
    h.addEventListener('pointermove', (e) => {
      if (!h.hasPointerCapture(e.pointerId)) return;
      const r = svg.getBoundingClientRect();
      move(((e.clientX - r.left) / r.width) * 20, ((e.clientY - r.top) / r.height) * 12);
    });
    h.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] }[e.key];
      if (!d) return;
      e.preventDefault();
      move(p.x + d[0]!, p.y + d[1]!);
    });
    return h;
  });

  function measure() {
    const pw = val('kc-pw'), sw = val('kc-sw'), amps = val('kc-amps');
    const gap = Math.min(gapMm(power, pw, signal, sw), padGapMm(power, pw, [signal[0]!, signal[2]!], 0.5), padGapMm(signal, sw, [power[0]!, power[2]!], 0.5));
    return { pw, sw, amps, width: pw, need: minWidthMm(amps), gap };
  }

  function paint() {
    const { pw, sw, amps, need, gap } = measure();
    const pts = (t: Pt[]) => t.map((p) => `${p.x * 30},${p.y * 30}`).join(' ');
    $('#kc-power').setAttribute('points', pts(power)); $('#kc-power').setAttribute('stroke-width', String(pw * 30));
    $('#kc-signal').setAttribute('points', pts(signal)); $('#kc-signal').setAttribute('stroke-width', String(sw * 30));
    handles.forEach((h, i) => { const p = i ? signal[1]! : power[1]!; h.setAttribute('cx', String(p.x * 30)); h.setAttribute('cy', String(p.y * 30)); });
    const errors: string[] = [];
    if (pw < need) errors.push(`Power trace too thin: ${amps} A needs at least ${need.toFixed(2)} mm.`);
    if (gap <= 0) errors.push('Short circuit: copper from the two nets touches.');
    else if (gap < 0.2 - 1e-9) errors.push(`Clearance violation: ${gap.toFixed(2)} mm, the rule is 0.20 mm.`);
    const status = $('#kc-status');
    status.className = `status ${errors.length ? 'bad' : 'good'}`;
    status.textContent = errors.length ? `Check: ${errors.join(' ')}` : `Check passes. Needed width ${need.toFixed(2)} mm, closest gap ${gap.toFixed(2)} mm.`;
    for (const id of ['kc-pw', 'kc-sw', 'kc-amps']) $(`#${id}-out`).textContent = String(val(id));
  }
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', paint));
  // Missions are judged only when the learner runs the check.
  $('#kc-drc').addEventListener('click', () => {
    const { amps, width, need, gap } = measure();
    met({ amps, width, need, gap }).forEach(pass);
  });
  paint();
}
