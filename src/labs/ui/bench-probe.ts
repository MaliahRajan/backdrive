import { html, onSeg, seg } from '../dom';
import { FAULTS, POINTS, read, type Fault, type Mode } from '../logic/bench-tools';
import { missions } from '../missions';

const AT: [number, number][] = [[90, 60], [90, 160], [400, 60], [400, 160]];

export default function mount(el: HTMLElement) {
  const options = (chosen: number) => POINTS.map((p, i) => `<option value="${i}"${i === chosen ? ' selected' : ''}>${p}</option>`).join('');
  const $ = html(el, `<p class="label" id="bp-head"></p>
    <div class="draw" id="bp-draw"></div>
    <div class="row"><span>Supply 12 V</span>${seg('bp-power', 'Supply output', [['off', 'Off, plug out'], ['on', 'On']], 'off')}
      <span>Current limit</span>${seg('bp-limit', 'Current limit', [['0.1', '0.1 A'], ['3', '3 A']], '0.1')}</div>
    <div class="row"><span>Meter dial</span>${seg('bp-mode', 'Meter dial', [['volts', 'DC volts'], ['ohms', 'Ohms'], ['beep', 'Continuity'], ['amps', 'mA']], 'beep')}</div>
    <div class="row"><label for="bp-red">Red probe</label><select id="bp-red">${options(0)}</select>
      <label for="bp-black">Black probe</label><select id="bp-black">${options(2)}</select>
      <button class="btn small" type="button" id="bp-fuse" hidden>Replace fuse</button></div>
    <p class="status" role="status" id="bp-status"></p>
    <p class="label">What is wrong with this harness?</p><div class="choices" id="bp-answers"></div>
    <p class="status" role="status" id="bp-verdict"></p>
    <p><button class="btn dark small" type="button" id="bp-next" hidden>Next harness</button></p>`);
  const pass = missions(el, 'bench-probe', [
    { id: 'safe', task: 'Name a fault without ever switching the supply on.' },
    { id: 'sound', task: 'Pass a sound harness: see 12 V on the board, then say nothing is wrong.' },
    { id: 'all', task: 'Diagnose all four harnesses in one visit.' },
  ]);

  const red = $<HTMLSelectElement>('#bp-red'), black = $<HTMLSelectElement>('#bp-black');
  const found = new Set<Fault>();
  let at = Math.floor(Math.random() * FAULTS.length);
  let mode: Mode = 'beep', power = false, limit = 0.1, blown = false;
  let everPowered = false, sawBoard = false;
  const pairs = new Set<string>();

  function draw() {
    const r = Number(red.value), b = Number(black.value);
    const probe = (i: number, cls: string, letter: string, dx: number) => {
      const [x, y] = AT[i]!;
      return `<circle class="${cls}" cx="${x + dx}" cy="${y - 24}" r="11"/><text x="${x + dx}" y="${y - 20}" text-anchor="middle">${letter}</text><path class="line" d="M${x + dx} ${y - 13} L${x} ${y}"/>`;
    };
    $('#bp-draw').innerHTML = `<svg viewBox="0 0 500 200" role="img" aria-label="A two-pin plug joined by two wires to a board. Red probe on ${POINTS[r]}, black probe on ${POINTS[b]}.">
      <rect class="box" x="50" y="35" width="80" height="150" rx="8"/><text x="90" y="115" text-anchor="middle">plug</text>
      <rect class="soft" x="360" y="35" width="80" height="150" rx="8"/><text x="400" y="115" text-anchor="middle">board</text>
      <path class="line dash" d="M90 60 H400"/><path class="line dash" d="M90 160 H400"/>
      <text class="dim" x="245" y="113" text-anchor="middle">two wires, hidden in a sleeve</text>
      ${AT.map(([x, y], i) => `<circle class="fill-ink" cx="${x}" cy="${y}" r="5"/><text class="dim" x="${x}" y="${y + 20}" text-anchor="middle">${POINTS[i]}</text>`).join('')}
      ${probe(r, 'soft', 'R', -14)}${probe(b, 'box', 'B', 14)}</svg>`;
  }

  function measure() {
    const fault = FAULTS[at]!.id;
    const out = read(fault, { mode, power, red: Number(red.value), black: Number(black.value), limit, fuseBlown: blown });
    if (out.blows) blown = true;
    if (out.value !== undefined && red.value !== black.value) pairs.add([red.value, black.value].sort().join('-'));
    if (power && mode === 'volts' && out.value !== undefined && Math.abs(out.value - 12) < 0.1 && red.value === '2' && black.value === '3') sawBoard = true;
    const status = $('#bp-status');
    status.className = out.blows || out.display === '----' ? 'status bad' : 'status';
    status.textContent = `Meter: ${out.display}. ${out.note}`;
    $('#bp-fuse').hidden = !blown;
    draw();
  }

  function switchOff() {
    power = false;
    $('#bp-power').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === 'off')));
  }
  function show() {
    switchOff();
    everPowered = false; sawBoard = false; pairs.clear();
    $('#bp-head').textContent = `An unknown harness. Diagnosed: ${found.size} of ${FAULTS.length}.`;
    $('#bp-verdict').className = 'status';
    $('#bp-verdict').textContent = 'Measure first, then choose.';
    $('#bp-next').hidden = true;
    $('#bp-answers').replaceChildren(...FAULTS.map((f) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn small';
      button.textContent = f.name;
      button.addEventListener('click', () => {
        const verdict = $('#bp-verdict');
        const fault = FAULTS[at]!;
        if (pairs.size < 2) {
          verdict.className = 'status bad';
          verdict.textContent = 'Take readings between at least two different pairs of points before deciding.';
          return;
        }
        if (f.id !== fault.id) {
          do at = (at + 1) % FAULTS.length; while (found.size < FAULTS.length && found.has(FAULTS[at]!.id));
          show();
          red.focus();
          const again = $('#bp-verdict');
          again.className = 'status bad';
          again.textContent = 'Not that one. Here is another harness: check each wire end to end, then across the board.';
          return;
        }
        found.add(f.id);
        verdict.className = 'status good';
        verdict.textContent = `Correct. ${fault.why}`;
        $('#bp-head').textContent = `Diagnosed: ${found.size} of ${FAULTS.length}.`;
        $('#bp-answers').querySelectorAll('button').forEach((x) => (x.disabled = true));
        $('#bp-next').hidden = false;
        if (f.id !== 'none' && !everPowered) pass('safe');
        if (f.id === 'none' && sawBoard) pass('sound');
        if (found.size === FAULTS.length) pass('all');
      });
      return button;
    }));
    draw();
    $('#bp-status').className = 'status';
    $('#bp-status').textContent = 'Move a probe or choose a dial position to take a reading.';
  }

  onSeg($('#bp-power'), (v) => { power = v === 'on'; if (power) everPowered = true; measure(); });
  onSeg($('#bp-limit'), (v) => { limit = Number(v); measure(); });
  onSeg($('#bp-mode'), (v) => { mode = v as Mode; measure(); });
  red.addEventListener('change', measure);
  black.addEventListener('change', measure);
  $('#bp-fuse').addEventListener('click', () => {
    // Switch the output off first, so the new fuse is not blown by the same connection.
    switchOff();
    blown = false;
    measure();
    red.focus();
  });
  $('#bp-next').addEventListener('click', () => {
    do at = (at + 1) % FAULTS.length; while (found.size < FAULTS.length && found.has(FAULTS[at]!.id));
    show();
    red.focus();
  });
  show();
}
