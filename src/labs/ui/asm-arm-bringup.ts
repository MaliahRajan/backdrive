import { html } from '../dom';
import { attempt, FAULTS, FULL, STEPS } from '../logic/asm-arm';
import { met, tasks } from '../goals/asm-arm-bringup';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">This build has one hidden fault. Run tests, name the fault when you have evidence, and it is repaired.</p>
    <div class="row" id="aab-steps"></div><ul class="rows" id="aab-log" aria-live="polite"></ul>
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
  function deal() {
    done = 0; repaired = false; symptom = false; dead = false;
    $('#aab-log').replaceChildren();
    say('Nothing is connected yet.');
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
