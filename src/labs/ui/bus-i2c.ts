import { i2cBus } from '../el-scene';
import { scene } from '../scene';
import { html, onSeg, seg, slider } from '../dom';
import { i2c, RISE_LIMIT, SINK_MA, SUPPLY, type I2cBus } from '../logic/buses';
import { met, tasks } from '../goals/bus-i2c';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    ${seg('bi-board', 'Computer board', [['0', 'Board without pull-ups'], ['1800', 'Board with 1.8 kΩ pull-ups']], '0')}
    ${slider('bi-mod', 'Modules, each with its own 4.7 kΩ pull-ups', 0, 5, 1, 1)}
    ${slider('bi-pf', 'Capacitance of wires and pins (pF)', 20, 400, 10, 100)}
    ${seg('bi-speed', 'Clock speed', [['100000', '100 kHz'], ['400000', '400 kHz']], '100000')}
    <p><button class="btn dark small" type="button" id="bi-test">Test the bus</button></p>
    <div class="draw" id="bi-view"></div>
    <p class="status" role="status" id="bi-status">Set up the bus, then test it.</p>`);
  let board = 0, speed = 100000;
  const read = (): I2cBus => ({ board, speed, modules: Number($<HTMLInputElement>('#bi-mod').value), pf: Number($<HTMLInputElement>('#bi-pf').value) });
  const show = scene(el, $('#bi-view'));
  const idle = () => { const s = read(); show(1, (t) => i2cBus(s.board, s.modules, 'untested', t)); };
  const clear = () => {
    idle();
    $('#bi-view').innerHTML = '';
    const out = $('#bi-status');
    out.textContent = 'Set up the bus, then test it.';
    out.className = 'status';
  };
  onSeg($('#bi-board'), (v) => { board = Number(v); clear(); });
  onSeg($('#bi-speed'), (v) => { speed = Number(v); clear(); });
  for (const id of ['bi-mod', 'bi-pf']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; clear(); });
  const pass = missions(el, 'bus-i2c', tasks);
  idle();
  $('#bi-test').addEventListener('click', () => {
    const s = read(), r = i2c(s);
    show(4, (t) => i2cBus(s.board, s.modules, r.none || r.slow || r.strong ? 'bad' : 'good', t));
    const span = 2000; // nanoseconds across the drawing
    const X = (ns: number) => 40 + (ns / span) * 480;
    const Y = (v: number) => 110 - (v / SUPPLY) * 90;
    const points = Array.from({ length: 201 }, (_, i) => {
      const ns = i * (span / 200);
      const v = r.none ? 0 : SUPPLY * (1 - Math.exp(-ns / ((r.ohms * s.pf) / 1000)));
      return `${i ? 'L' : 'M'}${X(ns).toFixed(1)} ${Y(v).toFixed(1)}`;
    }).join('');
    $('#bi-view').innerHTML = `<svg viewBox="0 0 540 140" role="img" aria-label="Voltage on the wire in the two microseconds after it is let go">
      <line class="axis" x1="40" x2="520" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis dash" x1="40" x2="520" y1="${Y(0.7 * SUPPLY)}" y2="${Y(0.7 * SUPPLY)}"/>
      <text class="dim" x="34" y="${Y(0.7 * SUPPLY) + 4}" text-anchor="end">70%</text><text class="dim" x="34" y="${Y(0) + 4}" text-anchor="end">0</text>
      <path class="accent" d="${points}"/>
      <text class="dim" x="40" y="130">0 ns</text><text class="dim" x="520" y="130" text-anchor="end">${span} ns</text></svg>`;
    const problems = [
      r.none && 'No pull-up at all: the line is never pulled high.',
      r.slow && `Edges too slow: ${r.rise.toFixed(0)} ns to climb, and the limit is ${RISE_LIMIT[s.speed]} ns.`,
      r.strong && `Pull too strong: a chip must sink ${r.sink.toFixed(1)} mA, more than the ${SINK_MA} mA assumed here.`,
    ].filter(Boolean) as string[];
    const out = $('#bi-status');
    out.textContent = problems.length ? problems.join(' ') : `The bus passes: pull-up ${r.ohms.toFixed(0)} Ω, rise ${r.rise.toFixed(0)} ns, low current ${r.sink.toFixed(1)} mA.`;
    out.className = `status ${problems.length ? 'bad' : 'good'}`;
    met(s).forEach(pass);
  });
}
