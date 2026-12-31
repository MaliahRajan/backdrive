import { uart } from '../el-scene';
import { scene } from '../scene';
import { html, onSeg, seg } from '../dom';
import { BAUDS, frame, receive } from '../logic/buses';
import { met, tasks } from '../goals/bus-uart';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const select = (id: string, label: string) =>
    `<label>${label}<br><select id="${id}">${BAUDS.map((b) => `<option value="${b}">${b} baud</option>`).join('')}</select></label>`;
  const $ = html(el, `
    ${seg('bu-byte', 'Byte to send', [['65', '“A”'], ['85', '“U”'], ['48', '“0”'], ['122', '“z”']], '65')}
    <div class="lab-cols">${select('bu-tx', 'Sender')}${select('bu-rx', 'Receiver')}</div>
    <p><button class="btn dark small" type="button" id="bu-send">Send the byte</button></p>
    <div class="draw" id="bu-view"></div>
    <p class="status" role="status" id="bu-status">Choose the two speeds, then send.</p>`);
  let byte = 65;
  const show = scene(el, $('#bu-view'));
  const idle = () => show(1, (t) => uart(null, [], t));
  const val = (id: string) => Number($<HTMLSelectElement>(`#${id}`).value);
  const clear = () => {
    idle();
    $('#bu-view').innerHTML = '';
    const out = $('#bu-status');
    out.textContent = 'Choose the two speeds, then send.';
    out.className = 'status';
  };
  onSeg($('#bu-byte'), (v) => { byte = Number(v); clear(); });
  for (const id of ['bu-tx', 'bu-rx']) $(`#${id}`).addEventListener('change', clear);
  const pass = missions(el, 'bus-uart', tasks);
  idle();
  $('#bu-send').addEventListener('click', () => {
    const tx = val('bu-tx'), rx = val('bu-rx');
    const got = receive(byte, tx, rx);
    const end = Math.max(10 / tx, 10 / rx) + 1 / tx;
    const X = (t: number) => 30 + (t / end) * 500;
    const Y = (bit: number) => (bit ? 34 : 84);
    let d = `M10 ${Y(1)} L${X(0)} ${Y(1)}`;
    frame(byte).forEach((bit, i) => { d += ` L${X(i / tx)} ${Y(bit)} L${X((i + 1) / tx)} ${Y(bit)}`; });
    d += ` L${X(10 / tx)} ${Y(1)} L530 ${Y(1)}`;
    show(10 / 3, (t) => uart(frame(byte), got.samples, t));
    $('#bu-view').innerHTML = `<svg viewBox="0 0 540 140" role="img" aria-label="The sender's wire, with a dot wherever the receiver reads it">
      <path class="accent" d="${d}"/>
      ${got.times.map((t, k) => `<line class="axis dash" x1="${X(t)}" x2="${X(t)}" y1="24" y2="96"/><circle class="fill-ink" cx="${X(t)}" cy="${Y(got.samples[k]!)}" r="4"/>
      <text x="${X(t)}" y="112" text-anchor="middle">${got.samples[k]}</text>`).join('')}
      <text class="dim" x="10" y="132">Line: what was sent. Dots and numbers: what the receiver read.</text></svg>`;
    const shown = got.value >= 33 && got.value <= 126 ? ` (“${String.fromCharCode(got.value)}”)` : '';
    const out = $('#bu-status');
    const right = got.value === byte && !got.framing;
    out.textContent = got.framing
      ? `Framing error: a start or stop bit was not where expected. The data bits read as ${got.value}.`
      : right ? `Received ${got.value}${shown}, which is what was sent.`
        : `Received ${got.value}${shown}, but ${byte} was sent. No framing error: nothing warns you.`;
    out.className = `status ${right ? 'good' : 'bad'}`;
    met({ byte, tx, rx }).forEach(pass);
  });
}
