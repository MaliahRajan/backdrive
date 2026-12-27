import { html, onSeg, seg, slider } from '../dom';
import { ADDR, degToTicks, hex, hi, le32, lo, packet, PING, READ, statusPacket, WRITE } from '../logic/dynamixel';
import { met, tasks } from '../goals/dynamixel';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <div class="lab-cols">
      <div>
        ${seg('dx-op', 'Instruction', [['ping', 'Ping'], ['torque', 'Torque on'], ['goal', 'Set position'], ['read', 'Read position']], 'goal')}
        <p></p>
        ${slider('dx-id', 'Servo ID', 1, 15, 1, 1)}
        <div id="dx-anglewrap">${slider('dx-deg', 'Angle (°)', 0, 359, 1, 90)}</div>
        <p><button class="btn dark small" type="button" id="dx-send">Send packet</button></p>
      </div>
      <svg class="stage horn" viewBox="0 0 220 200" role="img" aria-label="Servo horn">
        <rect x="55" y="40" width="110" height="140" rx="14" class="ink" stroke-width="2"/>
        <circle cx="110" cy="95" r="46" class="ink" stroke-width="2"/>
        <g id="dx-horn" transform="rotate(180 110 95)"><line x1="110" y1="95" x2="110" y2="30" stroke="#3D3BF3" stroke-width="9" stroke-linecap="round"/></g>
        <circle cx="110" cy="95" r="7" fill="#3D3BF3"/>
        <text x="110" y="190" text-anchor="middle" id="dx-pos">torque off</text>
      </svg>
    </div>
    <div class="chips" id="dx-bytes" aria-label="Packet bytes"></div>
    <p id="dx-reply">No reply yet.</p>
    <p class="status" role="status" id="dx-status">Choose an instruction, then send it.</p>`);
  let op = 'goal', torque = false, angle = 0;
  const pass = missions(el, 'dynamixel', tasks);

  const build = () => {
    const id = Number($<HTMLInputElement>('#dx-id').value);
    const deg = Number($<HTMLInputElement>('#dx-deg').value);
    const a = (n: number) => [lo(n), hi(n)];
    if (op === 'ping') return { id, deg, bytes: packet(id, PING) };
    if (op === 'torque') return { id, deg, bytes: packet(id, WRITE, [...a(ADDR.torqueEnable), 1]) };
    if (op === 'goal') return { id, deg, bytes: packet(id, WRITE, [...a(ADDR.goalPosition), ...le32(degToTicks(deg))]) };
    return { id, deg, bytes: packet(id, READ, [...a(ADDR.presentPosition), 4, 0]) };
  };

  function paint() {
    const { bytes } = build();
    const names = bytes.map((_, i) =>
      i < 3 ? 'header' : i === 3 ? 'header' : i === 4 ? 'ID' : i < 7 ? 'length' : i === 7 ? 'instr' : i >= bytes.length - 2 ? 'CRC' : 'param');
    $('#dx-bytes').replaceChildren(...bytes.map((b, i) => {
      const c = document.createElement('span');
      c.className = `chip${names[i] === 'param' || names[i] === 'instr' ? ' hot' : ''}`;
      c.textContent = hex(b);
      const s = document.createElement('small');
      s.textContent = names[i]!;
      c.append(s);
      return c;
    }));
    $('#dx-anglewrap').hidden = op !== 'goal';
  }

  $('#dx-send').addEventListener('click', () => {
    const { id, deg } = build();
    const status = $('#dx-status');
    let ok = true, msg = '', data: number[] = [];
    if (id !== 1) { ok = false; msg = `No reply. The servo on this bench has ID 1, so it ignored a packet addressed to ${id}.`; }
    else if (op === 'ping') { data = [lo(1200), hi(1200), 0]; msg = 'Status packet received: the servo is there. It returns model number 1200 and a firmware version (shown as 0 here).'; }
    else if (op === 'torque') { torque = true; msg = 'Torque is on. The servo now holds its position and will accept goals.'; }
    else if (op === 'goal' && !torque) { ok = false; msg = 'Nothing moved: torque is off. Send "Torque on" first.'; }
    else if (op === 'goal') { angle = deg; msg = `Goal ${degToTicks(deg)} of 4096 ticks written. The horn turns to ${deg}°.`; }
    else { data = le32(degToTicks(angle)); msg = `Present position: ${degToTicks(angle)} ticks (${angle}°).`; }
    // A real servo's reply to a goal written with torque off is not modelled, so none is shown.
    $('#dx-reply').textContent = id !== 1 || (op === 'goal' && !torque) ? 'No reply shown.' : `Reply: ${statusPacket(id, data).map(hex).join(' ')}`;
    status.className = `status ${ok ? 'good' : 'bad'}`;
    status.textContent = msg;
    const horn = $<SVGGElement>('#dx-horn');
    horn.removeAttribute('transform');
    horn.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
    horn.style.transformOrigin = '110px 95px';
    horn.style.transform = `rotate(${180 - angle}deg)`;
    $('#dx-pos').textContent = torque ? `${degToTicks(angle)} ticks` : 'torque off';
    met({ op, id, torque, angle }).forEach(pass);
  });
  onSeg($('#dx-op'), (v) => { op = v; paint(); });
  for (const id of ['dx-id', 'dx-deg'])
    $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
}
