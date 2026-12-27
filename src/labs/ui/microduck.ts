import { html, seg, onSeg } from '../dom';

const parts = [
  { id: 'sense', name: 'Read sensors', ms: 3, note: 'Positions from the servos and orientation from the IMU.' },
  { id: 'obs', name: 'Build observation', ms: 0.5, note: 'Pack readings, your command and the last action into 61 numbers.' },
  { id: 'policy', name: 'Run policy', ms: 2, note: 'ONNX Runtime turns 61 numbers into joint targets.' },
  { id: 'safety', name: 'Safety check', ms: 0.5, note: 'The safety layer decides what is actually allowed.' },
  { id: 'act', name: 'Write targets', ms: 1.5, note: 'Goal positions go back out on the servo bus.' },
];
const faults: Record<string, { at: string; text: string }> = {
  none: { at: '', text: 'The tick finished with time to spare. The loop sleeps, then does it again 50 times a second.' },
  imu: { at: 'sense', text: 'The IMU board does not answer, so the whole combined read fails. With no sensor data the loop does not run the policy; it holds the last pose.' },
  slow: { at: 'policy', text: 'The policy took 30 ms, longer than the whole 20 ms tick. Targets arrive late and the gait falls apart.' },
  id: { at: 'sense', text: 'Two servos share an ID, so both reply to the read at once and the replies collide. The loop gets no usable sensor data.' },
};
import { met, tasks } from '../goals/microduck';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    ${seg('md-fault', 'Fault to inject', [['none', 'All healthy'], ['imu', 'IMU unplugged'], ['slow', 'Slow policy'], ['id', 'Duplicate servo ID']], 'none')}
    <ol class="flow" id="md-flow">${parts.map((p) => `<li><span class="node" data-id="${p.id}">${p.name}<small></small></span></li>`).join('')}</ol>
    <p class="row"><button class="btn dark small" type="button" id="md-step">Step through one tick</button><span class="readout" id="md-clock">t = 0.0 ms of 20 ms</span></p>
    <p class="status" role="status" id="md-status">Press the button to move one stage at a time.</p>`);
  let fault = 'none', i = 0, t = 0;
  const pass = missions(el, 'microduck', tasks);
  const reset = () => {
    i = 0; t = 0;
    el.querySelectorAll('.node').forEach((n) => { n.classList.remove('hot'); n.querySelector('small')!.textContent = ''; });
    $('#md-clock').textContent = 't = 0.0 ms of 20 ms';
    $('#md-status').className = 'status';
    $('#md-status').textContent = 'Press the button to move one stage at a time.';
    $('#md-step').textContent = 'Step through one tick';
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
}
