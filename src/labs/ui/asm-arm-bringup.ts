import { html } from '../dom';
import { attempt, FAULTS, FULL, STEPS } from '../logic/asm-arm';
import { met, tasks } from '../goals/asm-arm-bringup';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">This build has one hidden fault. Run tests, name the fault when you have evidence, and it is repaired.</p>
    <div class="draw" id="aab-view"></div><div class="row" id="aab-steps"></div><ul class="rows" id="aab-log" aria-live="polite"></ul>
    <p class="label">What is wrong?</p><div class="choices" id="aab-answers"></div>
    <p class="status" role="status" id="aab-status"></p>
    <p><button class="btn small" type="button" id="aab-new">New build</button></p>`);
  const pass = missions(el, 'asm-arm-bringup', tasks);
  let turn = Math.floor(Math.random() * FAULTS.length), done = 0, repaired = false, symptom = false, dead = false;
  const button = (text: string, onClick: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn small';
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  };
  const say = (text: string, kind = '') => { const s = $('#aab-status'); s.className = `status ${kind}`; s.textContent = text; };
  const log = (text: string) => { const li = document.createElement('li'); li.textContent = text; $('#aab-log').append(li); };
  /** The bench as far as it has passed: supply, two servos, then the arm with its links on. */
  const picture = () => {
    const dot = (x: number, y: number, on: boolean) => `<rect class="${on ? 'soft' : 'box'}" x="${x - 16}" y="${y - 14}" width="32" height="28" rx="5"/><circle class="fill-ink" cx="${x}" cy="${y}" r="4"/>`;
    const links = done >= 6;
    const [ax, ay, bx, by] = links ? [170, 110, 232, 66] : [150, 130, 232, 130];
    $('#aab-view').innerHTML = `<svg viewBox="0 0 320 180" role="img" aria-label="${links ? 'The arm with both servos and its links' : 'A supply and two bare servos on the bench'}. ${done} of ${STEPS.length} stages passed${dead ? ', a servo is destroyed' : ''}.">
      <line class="axis" x1="10" x2="310" y1="160" y2="160"/><rect class="box" x="16" y="104" width="54" height="56" rx="6"/><text x="43" y="136" text-anchor="middle">supply</text>
      ${done >= 2 ? `<path class="line" d="M70 130Q110 150 ${ax} ${ay}"/>` : ''}${done >= 4 ? `<path class="line" d="M${ax} ${ay}Q${(ax + bx) / 2} ${ay + 24} ${bx} ${by}"/>` : ''}
      ${links ? `<rect class="box" x="158" y="124" width="24" height="36"/><line class="accent" style="stroke-width:8" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/><line class="accent" style="stroke-width:8" x1="${bx}" y1="${by}" x2="292" y2="58"/>` : ''}
      ${dot(ax, ay, done >= 2)}${dot(bx, by, done >= 3)}
      <text class="dim" x="312" y="20" text-anchor="end">${dead ? 'damaged' : `${done} of ${STEPS.length} passed`}</text></svg>`;
  };
  function deal() {
    done = 0; repaired = false; symptom = false; dead = false;
    $('#aab-log').replaceChildren();
    say('Nothing is connected yet.');
    picture();
    const fault = FAULTS[turn]![0];
    const names = [...STEPS.map((s, i) => `${i + 1}. ${s}`), 'Full-reach move'];
    $('#aab-steps').replaceChildren(...names.map((name, i) => button(name, () => {
      if (dead) return say('That build is damaged. Press New build.', 'bad');
      const r = attempt(i + 1, done, repaired ? null : fault);
      log(`${i + 1 === FULL ? 'Full move' : `Step ${i + 1}`}: ${r.text}`);
      if (r.pass && i + 1 <= STEPS.length) done = Math.max(done, i + 1);
      else if (!r.pass && !r.text.startsWith('You skipped')) symptom = true;
      if (r.broke && attempt(i + 1, done, fault).text.startsWith('12 V')) dead = true;
      say(r.pass ? `Passed. ${done} of ${STEPS.length} steps done in order.` : r.text, r.pass ? 'good' : 'bad');
      picture();
      met({ done, broke: r.broke, named: false }).forEach(pass);
    })));
    $('#aab-answers').replaceChildren(...FAULTS.map(([id, name]) => button(name, () => {
      if (dead) return say('That build is damaged. Press New build.', 'bad');
      if (repaired) return say('Already repaired. Carry on with the steps.');
      if (!symptom) return say('No test has shown a fault yet. Get evidence first.');
      if (id !== fault) { symptom = false; return say('The evidence does not point there. Run a test again and read what it says before naming another fault.', 'bad'); }
      repaired = true;
      log(`Found and repaired: ${name.toLowerCase()}.`);
      say('Correct. It is repaired; run the next step again.', 'good');
      pass('named');
    })));
  }
  $('#aab-new').addEventListener('click', () => { turn = (turn + 1) % FAULTS.length; deal(); });
  deal();
}
