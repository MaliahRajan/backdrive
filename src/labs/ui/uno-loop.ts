import { onSeg, seg } from '../dom';
import { met, tasks } from '../goals/uno-loop';
import { LoopRig } from '../logic/uno-loop';
import { text } from '../logic/uno';
import { chip, part, unoLab } from '../uno-view';
import hex_0 from '../../../lesson-code/realtime-loops/uno_tick.hex?raw';
import code_0 from '../../../lesson-code/realtime-loops/uno_tick.cpp?raw';

export default function mount(el: HTMLElement) {
  let print: LoopRig['print'] = 'none';
  let fast = false;
  unoLab<LoopRig>(el, {
    lab: 'uno-loop',
    programs: [
      { id: 'tick', label: '10 ms loop', hex: hex_0, code: code_0 },
    ],
    controls: `${seg('ul-print', 'Printed on each tick', [['none', 'nothing'], ['short', 'a short line'], ['long', 'a long line']], 'none')}
      ${seg('ul-baud', 'Serial speed', [['9600', '9600 baud'], ['115200', '115200 baud']], '9600')}`,
    make: (p) => new LoopRig(p.hex, print, fast),
    wire($, _rig, start, restart) {
      onSeg($('#ul-print'), (v) => { print = v as LoopRig['print']; restart(); start(); });
      onSeg($('#ul-baud'), (v) => { fast = v === '115200'; restart(); start(); });
    },
    draw: (r) => ({
      height: 80,
      label: `${r.ticks} ticks, the longest gap ${r.worst} milliseconds`,
      svg: `${chip(80, [[40, 'pin 8']])}${part(200, 23, 120, 'tick', true)}<text x="340" y="36">ticks ${r.ticks}</text><text x="340" y="56">longest gap ${r.worst} ms</text>`,
    }),
    trace: { pins: [[8, 'pin 8']], ms: 200 },
    serial: (r) => text(r.uno, Math.max(0, r.uno.ms - 500)).split('\n').slice(1, -1).join('\n'),
    says: (r) => (r.worst > 12 ? `Late: one tick took ${r.worst} ms instead of 10.` : `On time so far: longest gap ${r.worst} ms.`),
    met: (r) => met({ print: r.print, fast: r.fast, ticks: r.ticks, worst: r.worst }),
    tasks,
  });
}
