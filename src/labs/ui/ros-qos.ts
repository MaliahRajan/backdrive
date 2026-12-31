import { html, onSeg, seg, slider } from '../dom';
import { COUNT, JOIN, PERIOD, compatible, deliver, qosDefaults, type Qos } from '../logic/ros';
import { met, tasks } from '../goals/ros-qos';
import { missions, onAct } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const yes = (id: string, label: string, off: string, on: string, selected: boolean) => seg(id, label, [['0', off], ['1', on]], selected ? '1' : '0');
  const $ = html(el, `${yes('rq-pr', 'Publisher reliability', 'Publisher: best effort', 'Publisher: reliable', true)}
    ${yes('rq-sr', 'Subscriber reliability', 'Subscriber: best effort', 'Subscriber: reliable', true)}
    ${yes('rq-pl', 'Publisher durability', 'Publisher: volatile', 'Publisher: transient local', false)}
    ${yes('rq-sl', 'Subscriber durability', 'Subscriber: volatile', 'Subscriber: transient local', false)}
    ${yes('rq-net', 'Link', 'Clean link', 'Lossy link', false)}
    ${yes('rq-late', 'Subscriber start', 'Starts with the publisher', 'Starts 1 s late', false)}
    ${slider('rq-pd', 'Publisher depth', 1, 10, 1, 10)}${slider('rq-sd', 'Subscriber depth', 1, 10, 1, 10)}${slider('rq-busy', 'Callback takes (ms)', 50, 400, 50, 50)}
    <div class="draw" id="rq-view"></div><p class="status" role="status" id="rq-status"></p>`);
  const q: Qos = { ...qosDefaults };
  const show = scene(el, $('#rq-view'));
  // Twenty messages leave the sensor, one every 100 ms, shown at half speed. A message that is
  // never handled falls off on the way (lost, pushed out of the queue, or sent before anyone listened).
  const picture = (handled: number[], connected: boolean) => {
    const got = new Set(handled), join = q.late ? JOIN : 0;
    show(5, (t) => {
      const ms = t * 500;
      let dots = '', done = 0;
      for (let n = 1; n <= COUNT; n++) {
        const age = ms - (got.has(n) ? Math.max((n - 1) * PERIOD, join) : (n - 1) * PERIOD);
        if (age < 0) continue;
        if (age >= 300 && got.has(n)) done++;
        if (age >= 300) continue;
        const f = age / 300, fails = !got.has(n), x = 84 + f * 152;
        if (fails && !connected && f > 0.45) continue;
        dots += `<circle class="${fails ? 'box' : 'fill-accent'}" cx="${x.toFixed(1)}" cy="${(90 + (fails && f > 0.5 ? (f - 0.5) * 100 : 0)).toFixed(1)}" r="6"/>`;
      }
      return `<svg viewBox="0 0 320 180" role="img" aria-label="Messages going from a distance sensor to the robot's computer: ${done} handled">
        <rect class="soft" x="16" y="62" width="66" height="56" rx="6"/><circle class="box" cx="36" cy="88" r="10"/><circle class="box" cx="62" cy="88" r="10"/><text class="dim" x="49" y="134" text-anchor="middle">sensor</text>
        ${ms >= join ? '<rect class="soft" x="238" y="62" width="66" height="56" rx="6"/><rect class="box" x="254" y="76" width="34" height="28" rx="3"/><text class="dim" x="271" y="134" text-anchor="middle">computer</text>' : '<text class="dim" x="271" y="94" text-anchor="middle">not started</text>'}
        ${connected ? '<line class="axis" x1="84" x2="236" y1="90" y2="90"/>' : '<line class="line" x1="160" x2="160" y1="66" y2="114"/><text x="160" y="54" text-anchor="middle">not connected</text>'}${dots}
        <text x="160" y="164" text-anchor="middle">handled ${done} of ${COUNT}</text></svg>`;
    });
  };
  const paint = () => {
    const r = deliver(q);
    const got = new Set(r.handled);
    picture(r.handled, compatible(q));
    $('#rq-view').innerHTML = `<svg viewBox="0 0 540 70" role="img" aria-label="${r.handled.length} of ${COUNT} messages handled">
      ${Array.from({ length: COUNT }, (_, i) => `<rect class="${got.has(i + 1) ? 'soft' : 'box'}" x="${10 + i * 26}" y="8" width="24" height="30" rx="3"/><text x="${22 + i * 26}" y="28" text-anchor="middle">${got.has(i + 1) ? i + 1 : '–'}</text>`).join('')}
      <text class="dim" x="10" y="60">A number: that message was handled. A dash: it never was.</text></svg>`;
    const out = $('#rq-status');
    out.textContent = !compatible(q) ? 'Not connected: the subscriber asks for more than the publisher offers. 0 of 20 handled, and neither node stops.'
      : `Connected. ${r.handled.length} of ${COUNT} handled. Lost on the link: ${r.lost}. Pushed out of the full queue: ${r.overflow}.`;
    out.className = `status ${r.missed ? 'bad' : 'good'}`;
  };
  const toggle = (id: string, key: 'pubReliable' | 'subReliable' | 'pubLatched' | 'subLatched' | 'lossy' | 'late') => onSeg($(`#${id}`), (v) => { q[key] = v === '1'; paint(); });
  toggle('rq-pr', 'pubReliable'); toggle('rq-sr', 'subReliable'); toggle('rq-pl', 'pubLatched'); toggle('rq-sl', 'subLatched'); toggle('rq-net', 'lossy'); toggle('rq-late', 'late');
  for (const [id, key] of [['rq-pd', 'pubDepth'], ['rq-sd', 'subDepth'], ['rq-busy', 'busy']] as const) {
    $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { q[key] = Number((e.target as HTMLInputElement).value); $(`#${id}-out`).textContent = String(q[key]); paint(); });
  }
  paint();
  const pass = missions(el, 'ros-qos', tasks);
  onAct(el, () => met(q).forEach(pass));
}
