import { html, seg, onSeg } from '../dom';
import { parts } from '../logic/who-tick';

const faults: Record<string, { at: string; text: string }> = {
  none: { at: '', text: 'The tick finished with time to spare. The loop sleeps, then does it again 50 times a second.' },
  imu: { at: 'sense', text: 'The IMU board does not answer, so the whole combined read fails. With no sensor data the loop does not run the policy; it holds the last pose.' },
  slow: { at: 'policy', text: 'The policy took 30 ms, longer than the whole 20 ms tick. Targets arrive late and the gait falls apart.' },
  id: { at: 'sense', text: 'Two servos share an ID, so both reply to the read at once and the replies collide. The loop gets no usable sensor data.' },
};
import { met, tasks } from '../goals/microduck';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    ${seg('md-fault', 'Fault to inject', [['none', 'All healthy'], ['imu', 'IMU unplugged'], ['slow', 'Slow policy'], ['id', 'Duplicate servo ID']], 'none')}
    <div id="md-view"></div>
    <ol class="flow" id="md-flow">${parts.map((p) => `<li><span class="node" data-id="${p.id}">${p.name}<small></small></span></li>`).join('')}</ol>
    <p class="row"><button class="btn dark small" type="button" id="md-step">Step through one tick</button><span class="readout" id="md-clock">t = 0.0 ms of 20 ms</span></p>
    <p class="status" role="status" id="md-status">Press the button to move one stage at a time.</p>`);
  let fault = 'none', i = 0, t = 0;
  const pass = missions(el, 'microduck', tasks);
  const show = scene(el, $('#md-view'));
  /** A sketch of the duck. It walks when the ticks are healthy, stutters if the policy is late and holds still with no readings. */
  const picture = (t: number, stage: string) => {
    const held = fault === 'imu' || fault === 'id';
    const clock = held ? 0 : fault === 'slow' ? Math.floor(t * 2.5) / 2.5 : t;
    const swing = 18 * Math.sin(clock * 5);
    const lit = (...stages: string[]) => (stages.includes(stage) ? 'soft' : 'box');
    const leg = (hip: number, s: number) => `<path class="line" d="M${hip} 112 L${hip + s / 2 + 6} 134 L${hip + s} 156h14" style="stroke-width:4"/>
      <circle class="${lit('sense', 'act')}" cx="${hip}" cy="112" r="5"/><circle class="${lit('sense', 'act')}" cx="${(hip + s / 2 + 6).toFixed(1)}" cy="134" r="5"/>`;
    const note = fault === 'imu' ? 'no readings: holding its pose' : fault === 'id' ? 'garbled replies: holding its pose' : fault === 'slow' ? 'targets arrive late' : 'walking';
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A sketch of a small two-legged duck robot, ${note}">
      <line class="axis" x1="20" x2="300" y1="158" y2="158"/>${leg(134, swing)}${leg(166, -swing)}
      <rect class="box" x="112" y="66" width="80" height="46" rx="18"/><rect class="${lit('obs', 'policy', 'safety')}" x="124" y="78" width="32" height="20" rx="3"/>
      <rect class="${lit('sense')}" x="162" y="80" width="18" height="16" rx="3"/>${fault === 'imu' ? '<path class="second" d="M162 80l18 16M180 80l-18 16"/>' : ''}
      <path class="line" d="M184 72 L204 46" style="stroke-width:5"/><circle class="box" cx="214" cy="38" r="19"/><circle class="fill-ink" cx="218" cy="33" r="3"/><path class="fill-accent" d="M231 36l28 7-28 9z"/>
      ${fault === 'id' ? '<circle class="second" cx="134" cy="112" r="10"/><circle class="second" cx="166" cy="112" r="10"/>' : ''}
      <text class="dim" x="140" y="62" text-anchor="middle">computer</text><text class="dim" x="197" y="94">IMU</text><text class="dim" x="140" y="175" text-anchor="middle">legs with servos</text>
      <text x="12" y="20">${note}</text></svg>`;
  };
  const redraw = (stage: string) => show(2.5, (t) => picture(t, stage));
  const reset = () => {
    i = 0; t = 0;
    el.querySelectorAll('.node').forEach((n) => { n.classList.remove('hot'); n.querySelector('small')!.textContent = ''; });
    $('#md-clock').textContent = 't = 0.0 ms of 20 ms';
    $('#md-status').className = 'status';
    $('#md-status').textContent = 'Press the button to move one stage at a time.';
    $('#md-step').textContent = 'Step through one tick';
    redraw('');
  };
  $('#md-step').addEventListener('click', () => {
    const f = faults[fault]!;
    if (i >= parts.length || (i > 0 && parts[i - 1]!.id === f.at)) return reset();
    const p = parts[i]!;
    const ms = fault === 'slow' && p.id === 'policy' ? 30 : p.ms;
    t += ms; i++;
    el.querySelectorAll('.node').forEach((n) => n.classList.remove('hot'));
    const node = el.querySelector(`[data-id="${p.id}"]`)!;
    node.classList.add('hot');
    redraw(p.id);
    node.querySelector('small')!.textContent = `${ms} ms`;
    $('#md-clock').textContent = `t = ${t.toFixed(1)} ms of 20 ms`;
    const stop = p.id === f.at, last = i === parts.length;
    met({ fault, at: p.id, last }).forEach(pass);
    const status = $('#md-status');
    status.className = `status ${stop ? 'bad' : last ? 'good' : ''}`;
    status.textContent = stop ? f.text : last ? faults.none!.text : p.note;
    $('#md-step').textContent = stop || last ? 'Start again' : 'Next stage';
  });
  onSeg($('#md-fault'), (v) => { fault = v; reset(); });
  redraw('');
}
