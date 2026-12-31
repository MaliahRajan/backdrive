import { html, onSeg, seg, slider } from '../dom';
import { runCpp, type Cpp, type Kind, type Pass } from '../logic/cpp-types';
import { met, tasks } from '../goals/cpp-types';
import { missions, onAct } from '../missions';
import { picture, wallBot } from '../toolkit-robot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('cpt-kind', 'Type of the gap', [['int', 'int'], ['double', 'double']], 'int')}
    ${seg('cpt-pass', 'How the function takes it', [['value', 'a copy'], ['ref', 'a reference &amp;'], ['const', 'a const reference']], 'value')}
    ${slider('cpt-trips', 'Times the function is called', 1, 8, 1, 1)}
    <div class="draw" id="cpt-view"></div>
    <div class="seg" role="group" aria-label="Build the program"><button type="button" id="cpt-go">Compile and run</button></div>
    <p class="status" role="status" id="cpt-status"></p>`);
  let kind: Kind = 'int', pass: Pass = 'value', ran = false;
  const show = picture($('#cpt-view'));
  const read = (): Cpp => ({ kind, pass, trips: Number($<HTMLInputElement>('#cpt-trips').value) });
  const paint = () => {
    const s = read();
    const param = { value: `${kind} gap_cm`, ref: `${kind}&amp; gap_cm`, const: `const ${kind}&amp; gap_cm` }[pass];
    const lines = [`void advance(${param}) {`, '    gap_cm = gap_cm - 17.5;', '}', `${kind} gap_cm = 100;`, `for (int i = 0; i &lt; ${s.trips}; ++i) advance(gap_cm);`, 'std::cout &lt;&lt; gap_cm;'];
    $('#cpt-view').innerHTML = `<svg viewBox="0 0 540 170" role="img" aria-label="Six lines of C++ built from your choices">
      <rect class="box" x="8" y="4" width="524" height="162" rx="8"/>
      ${lines.map((t, i) => `<text x="24" y="${30 + i * 25}" xml:space="preserve">${t}</text>`).join('')}</svg>`;
    const out = $('#cpt-status');
    // The robot is drawn where the program's gap_cm says it is.
    const told = ran ? runCpp(s).gap : null;
    show(wallBot(told ?? 100, !ran ? 'gap_cm starts at 100' : told === null ? 'no program, so no movement' : told < 0 ? `gap_cm = ${told}: past the wall` : `gap_cm = ${told}`));
    if (!ran) { out.textContent = 'Not built yet. Choose, then press Compile and run.'; out.className = 'status'; return; }
    const { gap } = runCpp(s);
    out.textContent = gap === null ? 'Compile error on line 2: you may not assign to a read-only reference. No program was made.' : `Compiled and ran. The screen shows: ${gap}`;
    out.className = `status ${gap === null ? 'bad' : ''}`;
  };
  const edit = () => { ran = false; paint(); };
  $<HTMLInputElement>('#cpt-trips').addEventListener('input', (e) => { $('#cpt-trips-out').textContent = (e.target as HTMLInputElement).value; edit(); });
  onSeg($('#cpt-kind'), (v) => { kind = v as Kind; edit(); });
  onSeg($('#cpt-pass'), (v) => { pass = v as Pass; edit(); });
  $('#cpt-go').addEventListener('click', () => { ran = true; paint(); });
  paint();
  const done = missions(el, 'cpp-types', tasks);
  onAct(el, () => met({ ...read(), ran }).forEach(done));
}
