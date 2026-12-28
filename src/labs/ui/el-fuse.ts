import { html, onSeg, seg } from '../dom';
import { fused, MARGIN, RATINGS, rightFuse, robot } from '../logic/electronics';
import { EVENTS, met, tasks } from '../goals/el-fuse';
import { missions, onAct } from '../missions';

const ratings = RATINGS.map((r) => [String(r), `${r} A`] as [string, string]);

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">Fuse</p>${seg('elf-fuse', 'Fuse rating', ratings, '10')}
    <p class="label">Wire can safely carry</p>${seg('elf-wire', 'Wire rating', [['3', '3 A'], ['8', '8 A'], ['15', '15 A']], '8')}
    <p class="label">What happens</p>${seg('elf-event', 'Event', [['run', 'Normal running, 4.06 A'], ['motor', 'Damaged motor, 12 A'], ['short', 'Dead short, 100 A']], '')}
    <div class="draw" id="elf-view"></div><p class="status" role="status" id="elf-status">Choose a fuse and a wire, then make something happen.</p>
    <p class="label"><strong>New robot</strong></p><p id="elf-robot"></p>${seg('elf-pick', 'Fuse for this robot', ratings, '')}
    <p class="status" role="status" id="elf-answer"></p>`);
  const state = { fuse: 10, wire: 8, event: '', streak: 0 };
  let now = robot(Math.random);
  const ask = () => {
    $('#elf-robot').textContent = `It draws ${now.normal.toFixed(1)} A at most in normal running, on wire that safely carries ${now.wire} A. Fit the smallest rating that keeps the running current at no more than ${MARGIN * 100}% of it and does not exceed the wire’s.`;
  };
  const paint = () => {
    const out = $('#elf-status');
    if (!state.event) {
      $('#elf-view').innerHTML = '';
      out.textContent = 'Choose a fuse and a wire, then make something happen.';
      out.className = 'status';
      return;
    }
    const amps = EVENTS[state.event as keyof typeof EVENTS], result = fused(amps, state.fuse, state.wire);
    const fault = state.event !== 'run';
    $('#elf-view').innerHTML = `<svg viewBox="0 0 540 100" role="img" aria-label="Battery, fuse and wire to the robot: ${result === 'blows' ? 'the fuse has blown' : result === 'hot' ? 'the wire is overheating' : fault ? 'the fault is still powered' : 'running'}">
      <rect class="box" x="10" y="30" width="90" height="40" rx="6"/><text x="55" y="55" text-anchor="middle">battery</text>
      <line class="line" x1="100" x2="150" y1="50" y2="50"/><rect class="${result === 'blows' ? 'soft' : 'box'}" x="150" y="36" width="90" height="28" rx="6"/><text x="195" y="55" text-anchor="middle">${result === 'blows' ? 'blown' : `${state.fuse} A fuse`}</text>
      <line class="${result === 'hot' ? 'accent' : 'line dash'}" x1="240" x2="420" y1="50" y2="50"/><text class="${result === 'hot' ? 't-accent' : 'dim'}" x="330" y="35" text-anchor="middle">${state.wire} A wire</text>
      <rect class="box" x="420" y="30" width="110" height="40" rx="6"/><text x="475" y="55" text-anchor="middle">robot</text></svg>`;
    const broken = state.event === 'motor' ? 'the motor is damaged and still powered' : 'the fault is still powered';
    out.textContent = result === 'blows' ? `${amps} A is above the ${state.fuse} A rating, so the fuse blows.${fault ? ' Disconnect the battery and find the fault.' : ''}`
      : result === 'hot' ? `The fuse holds, but ${amps} A is more than the ${state.wire} A wire can carry. It overheats.${fault ? ` Also, ${broken}.` : ''} Disconnect the battery.`
      : fault ? `The fuse holds. The wire copes, but ${broken}: the fuse has not protected it. Disconnect the battery.`
      : `The fuse holds and the wire carries ${amps} A within its limit.`;
    out.className = `status ${result === 'hot' || (fault ? result === 'runs' : result === 'blows') ? 'bad' : 'good'}`;
  };
  const pass = missions(el, 'el-fuse', tasks);
  onSeg($('#elf-fuse'), (v) => { state.fuse = Number(v); paint(); });
  onSeg($('#elf-wire'), (v) => { state.wire = Number(v); paint(); });
  onSeg($('#elf-event'), (v) => { state.event = v; paint(); });
  onSeg($('#elf-pick'), (v) => {
    const best = rightFuse(now.normal, now.wire)!, ok = Number(v) === best;
    state.streak = ok ? state.streak + 1 : 0;
    const out = $('#elf-answer');
    out.textContent = ok ? `Right: ${best} A. In a row: ${state.streak}.` : `Not that one: it was ${best} A, because ${now.normal.toFixed(1)} ÷ ${MARGIN} = ${(now.normal / MARGIN).toFixed(2)} A. Here is another robot.`;
    out.className = `status ${ok ? 'good' : 'bad'}`;
    now = robot(Math.random);
    ask();
    $('#elf-pick').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  });
  ask();
  paint();
  onAct(el, () => met(state).forEach(pass));
}
