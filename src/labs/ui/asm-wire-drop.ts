import { html, onSeg, seg, slider } from '../dom';
import { BADS, feed, GAUGES, LOAD, PIECES, reading, SERVO_MIN, type Run } from '../logic/asm-wire';
import { met, tasks } from '../goals/asm-wire-drop';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="asw-view"></div>${slider('asw-length', 'Length of the lead, one way (m)', 0.1, 3, 0.1, 0.5)}${slider('asw-amps', 'Current drawn (A)', 0.2, 3, 0.1, 1)}
    <p class="label">Wire size (AWG: a bigger number is a thinner wire)</p>
    ${seg('asw-awg', 'Wire size in AWG', GAUGES.map((g) => [String(g), String(g)] as [string, string]), '26')}
    ${seg('asw-joint', 'Contacts', [['good', 'All contacts good'], ['poor', 'One poor contact']], 'good')}
    <p><button class="btn dark small" type="button" id="asw-on">Switch on</button></p>
    <p class="status" role="status" id="asw-status">Set up a lead from a 5 V supply, then switch on.</p>
    <p class="label"><strong>Lower bench.</strong> Another lead carries ${LOAD} A, and one contact is bad. Red and black wires should each drop about 0.05 V, each good contact about 0.02 V. Put the meter across pieces, then name the bad one.</p>
    <div class="row" id="asw-probe"></div><ul class="rows" id="asw-readings" aria-live="polite"></ul>
    <p class="label">Which contact is bad?</p><div class="choices" id="asw-answer"></div>
    <p class="status" role="status" id="asw-verdict">No readings yet.</p>
    <p><button class="btn small" type="button" id="asw-new">New lead</button></p>`);
  const pass = missions(el, 'asm-wire-drop', tasks);
  let awg = 26, poor = false;
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  /** The lead as a picture: thicker lines for fatter wire, and the volts at the far end once switched on. */
  const picture = (on: boolean) => {
    const length = value('asw-length'), r = feed({ awg, length, amps: value('asw-amps'), poor });
    const width = ((32 - awg) / 2 + 1).toFixed(0), end = 90 + length * 60;
    const contact = (x: number, y: number, bad: boolean) => `<circle class="${bad ? 'fill-accent' : 'box'}" cx="${x}" cy="${y}" r="${bad ? 7 : 5}"/>`;
    $('#asw-view').innerHTML = `<svg viewBox="0 0 320 180" role="img" aria-label="A 5 volt supply joined to a servo by two ${awg} AWG wires, ${length} metres long${poor ? ', with one poor contact' : ''}${on ? `. The servo gets ${r.end.toFixed(2)} volts` : ''}.">
      <rect class="box" x="12" y="50" width="50" height="90" rx="6"/><text x="37" y="100" text-anchor="middle">5 V</text>
      <line class="accent" style="stroke-width:${width}" x1="62" x2="${end}" y1="70" y2="70"/><line class="line" style="stroke-width:${width}" x1="62" x2="${end}" y1="120" y2="120"/>
      <rect class="soft" x="${end}" y="56" width="42" height="78" rx="6"/><circle class="box" cx="${end + 21}" cy="95" r="12"/><line class="line" x1="${end + 21}" y1="95" x2="${end + 40}" y2="40"/>
      ${contact(68, 70, false)}${contact(68, 120, false)}${contact(end - 6, 70, false)}${contact(end - 6, 120, poor)}
      <text class="dim" x="${end + 21}" y="152" text-anchor="middle">servo</text><text x="312" y="20" text-anchor="end">${on ? `${r.end.toFixed(2)} V arrives` : `${length} m of ${awg} AWG`}</text></svg>`;
  };
  const stale = () => { picture(false); const s = $('#asw-status'); s.className = 'status'; s.textContent = 'Changed. Switch on to see the result.'; };
  for (const id of ['asw-length', 'asw-amps']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(value(id)); stale(); });
  onSeg($('#asw-awg'), (v) => { awg = Number(v); stale(); });
  onSeg($('#asw-joint'), (v) => { poor = v === 'poor'; stale(); });
  $('#asw-on').addEventListener('click', () => {
    const run: Run = { awg, length: value('asw-length'), amps: value('asw-amps'), poor };
    const r = feed(run), low = r.end < SERVO_MIN;
    picture(true);
    const s = $('#asw-status');
    s.className = `status ${low ? 'bad' : 'good'}`;
    s.textContent = `Lead resistance ${r.ohms.toFixed(3)} Ω. Lost ${r.lost.toFixed(2)} V, leaving ${r.end.toFixed(2)} V at the far end. Heat in the lead and contacts: ${r.heat.toFixed(2)} W.${low ? ' Below 3.7 V: the servo would not work properly.' : ''}`;
    met(run).forEach(pass);
  });

  let turn = Math.floor(Math.random() * BADS.length);
  const measured = new Set<number>();
  const button = (text: string, onClick: (b: HTMLButtonElement) => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn small';
    b.textContent = text;
    b.addEventListener('click', () => onClick(b));
    return b;
  };
  function deal() {
    const bad = BADS[turn]!;
    measured.clear();
    $('#asw-readings').replaceChildren();
    const v = $('#asw-verdict');
    v.className = 'status';
    v.textContent = 'No readings yet.';
    $('#asw-probe').replaceChildren(...PIECES.map((name, i) => button(`Measure: ${name.toLowerCase()}`, (b) => {
      b.disabled = true;
      measured.add(i);
      const li = document.createElement('li');
      li.textContent = `${name}: ${reading(i, bad).toFixed(2)} V`;
      $('#asw-readings').append(li);
      v.textContent = 'Compare each reading with what a good piece should show.';
    })));
    $('#asw-answer').replaceChildren(...BADS.map((i) => button(PIECES[i]!, (b) => {
      if (!measured.has(i)) { v.textContent = 'Measure that contact first. A guess is not a diagnosis.'; return; }
      if (i !== bad) {
        turn = (turn + 1) % BADS.length;
        deal();
        const again = $('#asw-verdict');
        again.className = 'status bad';
        again.textContent = 'Not that one: its reading was normal. Here is a new lead. Look for the reading far above its expected value.';
        return;
      }
      v.className = 'status good';
      v.textContent = `Yes. It drops ${reading(i, bad).toFixed(2)} V where a good contact drops 0.02 V.`;
      $('#asw-answer').querySelectorAll('button').forEach((x) => (x.disabled = true));
      pass('find');
    })));
  }
  $('#asw-new').addEventListener('click', () => { turn = (turn + 1) % BADS.length; deal(); });
  deal();
  picture(false);
}
