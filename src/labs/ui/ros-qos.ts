import { html, onSeg, seg, slider } from '../dom';
import { COUNT, compatible, deliver, qosDefaults, type Qos } from '../logic/ros';
import { met, tasks } from '../goals/ros-qos';
import { missions, onAct } from '../missions';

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
  const paint = () => {
    const r = deliver(q);
    const got = new Set(r.handled);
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
