import { html, onSeg, seg, slider } from '../dom';
import { checks, CLAIMED, FAULTS, faultSetup, FLOW, flowTime, temperature, TOP, verdict, type Setup } from '../logic/soldering';
import { missions } from '../missions';
import { plot } from '../plot';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const state: Setup = { joint: 'pad', tip: 'fine', contact: 'dry', alloy: 'leaded', tipC: 340 };
  const row = (title: string, control: string) => `<p class="label">${title}</p>${control}`;
  const $ = html(el, `${row('Joint', seg('sh-joint', 'Joint', [['pad', 'Small pad'], ['plane', 'Pad on ground plane'], ['splice', 'Two thick wires']], state.joint))}
    ${row('Tip', seg('sh-tip', 'Tip shape', [['fine', 'Fine point'], ['chisel', 'Chisel'], ['broad', 'Broad chisel']], state.tip))}
    ${row('State of the tip', seg('sh-contact', 'State of the tip', [['oxidised', 'Oxidised'], ['dry', 'Clean, dry'], ['bridged', 'Clean, with a little solder']], state.contact))}
    ${row('Solder', seg('sh-alloy', 'Solder', [['leaded', 'Tin-lead'], ['free', 'Lead-free']], state.alloy))}
    ${slider('sh-temp', 'Tip temperature (°C)', 200, 420, 10, state.tipC)}
    <div class="draw" id="sh-plot"></div><p class="status" role="status" id="sh-status"></p>
    <p><button class="btn dark small" type="button" id="sh-try">Touch the joint</button></p>
    <p class="label">A second bench: something is wrong</p>
    <p>Its settings say: small pad, chisel tip with a little solder, tin-lead, 340 °C. The solder will not flow.</p>
    <div class="row" id="sh-checks"></div><ul class="rows" id="sh-results" aria-live="polite"></ul>
    <div class="choices" id="sh-answers"></div><p class="status" role="status" id="sh-found"></p>
    <p><button class="btn small" type="button" id="sh-next" hidden>Another fault</button></p>`);
  const pass = missions(el, 'solder-heat', [
    { id: 'pad', task: 'Make a good tin-lead joint on the small pad: flowing within 5 s, tip no hotter than its usual range. Press Touch the joint.' },
    { id: 'plane', task: 'Make a good lead-free joint on the ground-plane pad.' },
    { id: 'fault', task: 'Find what is wrong with the second bench.' },
  ]);

  const show12 = scene(el, $('#sh-plot'));
  /** The iron on the joint, seen from the side, t seconds after it touches. */
  const picture = (s: Setup, t: number) => {
    const deg = temperature(s, t), molten = deg >= FLOW[s.alloy];
    const half = { pad: 34, plane: 135, splice: 34 }[s.joint];
    const tip = { fine: 3, chisel: 9, broad: 18 }[s.tip];
    const copper = s.joint === 'splice'
      ? '<rect class="box" x="30" y="128" width="170" height="11" rx="5"/><rect class="box" x="110" y="139" width="180" height="11" rx="5"/>'
      : `<rect class="soft" x="20" y="132" width="280" height="24" rx="3"/><rect class="fill-ink" x="${160 - half}" y="128" width="${half * 2}" height="5"/><rect class="box" x="156" y="70" width="8" height="58"/>`;
    const top = 128;
    const solder = molten ? `<path class="fill-accent" d="M130 ${top}Q153 ${top - 6} 156 ${top - 34}L164 ${top - 34}Q167 ${top - 6} 190 ${top}Z"/>`
      : `<line class="second" x1="196" y1="${top - 8}" x2="262" y2="${top - 46}"/>`;
    const state = s.contact === 'oxidised' ? '<circle class="fill-ink" cx="${156 - tip}" cy="${126 - tip / 2}" r="6"/>' : s.contact === 'bridged' ? '<circle class="fill-accent" cx="${156 - tip}" cy="${126 - tip / 2}" r="6"/>' : '';
    return `<svg viewBox="0 0 320 180" role="img" aria-label="An iron tip on the joint, which is at ${deg.toFixed(0)} degrees. The solder ${molten ? 'has flowed' : 'is still solid'}.">
      ${copper}<path class="${s.contact === 'oxidised' ? 'fill-ink' : 'box'}" d="M${156 - 2 * tip} 128L156 ${128 - tip}L${104 + tip} 46L${84 - tip} 62Z"/>${state}${solder}
      <text x="312" y="20" text-anchor="end">joint ${deg.toFixed(0)} °C</text><text class="dim" x="312" y="38" text-anchor="end">${molten ? 'solder flows' : 'not flowing yet'}</text></svg>`;
  };
  const replay = () => {
    const now = { ...state };
    show12(12, (t) => picture(now, t));
  };
  const paint = () => {
    replay();
    const points = Array.from({ length: 121 }, (_, i) => [i / 10, temperature(state, i / 10)] as [number, number]);
    $('#sh-plot').innerHTML = plot(points, { x: [0, 12], y: [0, 400], target: FLOW[state.alloy], label: `Joint temperature over 12 seconds. The dashed line at ${FLOW[state.alloy]} degrees is where the solder flows.` });
    $('#sh-status').className = 'status';
    $('#sh-status').textContent = 'Dashed line: where the solder flows. Press Touch the joint to see the result.';
  };
  const buttonFor = (id: string, set: (v: string) => void) => onSeg($(`#${id}`), (v) => { set(v); paint(); });
  buttonFor('sh-joint', (v) => { state.joint = v as Setup['joint']; });
  buttonFor('sh-tip', (v) => { state.tip = v as Setup['tip']; });
  buttonFor('sh-contact', (v) => { state.contact = v as Setup['contact']; });
  buttonFor('sh-alloy', (v) => { state.alloy = v as Setup['alloy']; });
  $<HTMLInputElement>('#sh-temp').addEventListener('input', (e) => {
    state.tipC = Number((e.target as HTMLInputElement).value);
    $('#sh-temp-out').textContent = String(state.tipC);
    paint();
  });
  $('#sh-try').addEventListener('click', () => {
    replay();
    const t = flowTime(state), v = verdict(state), out = $('#sh-status');
    out.className = `status ${v === 'good' ? 'good' : 'bad'}`;
    out.textContent = v === 'never' ? 'The solder never flows. The joint loses heat as fast as the tip supplies it.'
      : v === 'slow' ? `The solder flows after ${t!.toFixed(1)} s. That is too long in this model: the flux is used up and the board cooks.`
        : v === 'hot' ? `The solder flows after ${t!.toFixed(1)} s, but ${state.tipC} °C is above the usual range, which tops out at ${TOP[state.alloy]} °C. Look for a better contact instead.`
          : `Good joint: the solder flows after ${t!.toFixed(1)} s.`;
    if (v === 'good' && state.joint === 'pad' && state.alloy === 'leaded') pass('pad');
    if (v === 'good' && state.joint === 'plane' && state.alloy === 'free') pass('plane');
  });

  let at = Math.floor(Math.random() * FAULTS.length);
  const button = (text: string, onClick: (b: HTMLButtonElement) => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn small';
    b.textContent = text;
    b.addEventListener('click', () => onClick(b));
    return b;
  };
  const EVIDENCE: Record<string, string> = { oxide: 'look', offset: 'thermo', plane: 'board' };
  function show() {
    const fault = FAULTS[at]!;
    const taken = new Set<string>();
    const found = $('#sh-found');
    found.className = 'status';
    found.textContent = 'Check what you need, then decide.';
    $('#sh-next').hidden = true;
    $('#sh-results').replaceChildren();
    const flows = flowTime(faultSetup(fault.id));
    const first = document.createElement('li');
    first.textContent = flows === null ? 'Held on for 12 s: the solder never melts.' : `The solder flows only after ${flows.toFixed(0)} s. A healthy bench takes ${flowTime(CLAIMED)!.toFixed(1)} s.`;
    $('#sh-results').append(first);
    $('#sh-checks').replaceChildren(...checks(fault.id).map((c) => button(c.name, (b) => {
      b.disabled = true;
      taken.add(c.id);
      const li = document.createElement('li');
      li.textContent = c.result;
      $('#sh-results').append(li);
    })));
    $('#sh-answers').replaceChildren(...FAULTS.map((f) => button(f.name, (b) => {
      if (!taken.has(EVIDENCE[f.id]!)) {
        found.className = 'status bad';
        found.textContent = 'Check that first. A guess is not a diagnosis.';
        return;
      }
      if (f.id !== fault.id) {
        at = (at + 1) % FAULTS.length;
        show();
        $('#sh-checks').querySelector('button')!.focus();
        const again = $('#sh-found');
        again.className = 'status bad';
        again.textContent = 'Not that one: your check showed nothing wrong there. The bench now has a new fault.';
        return;
      }
      found.className = 'status good';
      found.textContent = `Found it. ${fault.why}`;
      $('#sh-answers').querySelectorAll('button').forEach((x) => (x.disabled = true));
      $('#sh-next').hidden = false;
      pass('fault');
    })));
  }
  $('#sh-next').addEventListener('click', () => {
    at = (at + 1) % FAULTS.length;
    show();
    $('#sh-checks').querySelector('button')!.focus();
  });
  paint();
  show();
}
