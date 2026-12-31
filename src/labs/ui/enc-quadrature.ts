import { html } from '../dom';
import { decode, ORDER } from '../logic/encoders';
import { met, tasks } from '../goals/enc-quadrature';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="seg" id="eq-move" role="group" aria-label="Move the shaft">
    <button type="button" data-v="-1">Back one edge</button><button type="button" data-v="1">Forward one edge</button><button type="button" data-v="2">Two edges at once</button></div>
    <div class="draw" id="eq-disc"></div><p class="status" role="status" id="eq-status"></p>`);
  let position = 0, count = 0, errors = 0;
  const pair = () => ORDER[((position % 4) + 4) % 4]!;
  const show = (note: string) => {
    const bits = pair().toString(2).padStart(2, '0');
    // 12 slots, so one cycle is 30 degrees and one edge 7.5. The sensors sit where a slot is over them when their bit is 1.
    const turn = position * 7.5;
    const xy = (degrees: number, r: number) => [160 + r * Math.cos((degrees * Math.PI) / 180), 90 - r * Math.sin((degrees * Math.PI) / 180)] as const;
    const slots = Array.from({ length: 12 }, (_, i) => {
      const from = i * 30 + turn;
      return `<path class="soft" d="M${[xy(from, 40), xy(from, 74), xy(from + 15, 74), xy(from + 15, 40)].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z"/>`;
    }).join('');
    const sensor = (name: string, degrees: number, bit: string) => {
      const [x, y] = xy(degrees, 57);
      return `<line class="axis" x1="${x}" y1="${y}" x2="246" y2="${y}"/><circle class="${bit === '1' ? 'fill-accent' : 'box'}" cx="${x}" cy="${y}" r="6"/><text x="252" y="${y + 5}">${name} ${bit}</text>`;
    };
    $('#eq-disc').innerHTML = `<svg viewBox="0 0 320 180" role="img" aria-label="Slotted disc, sensor A reads ${bits[0]}, sensor B reads ${bits[1]}">
      <circle class="box" cx="160" cy="90" r="82"/>${slots}<circle class="box" cx="160" cy="90" r="30"/>
      <line class="line" x1="160" y1="90" x2="${xy(turn, 26)[0].toFixed(1)}" y2="${xy(turn, 26)[1].toFixed(1)}"/>
      ${sensor('A', 18.75, bits[0]!)}${sensor('B', -3.75, bits[1]!)}</svg>`;
    $('#eq-status').textContent = `A ${bits[0]}, B ${bits[1]}. ${note} Decoder count ${count}, true position ${position}, errors ${errors}.`;
  };
  $('#eq-move').addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('button[data-v]');
    if (!button) return;
    const before = pair();
    position += Number(button.dataset.v);
    const step = decode(before, pair());
    if (step === null) errors++;
    else count += step;
    show(step === null ? 'Both signals changed: direction unknown.' : `Step ${step > 0 ? '+1' : '−1'}.`);
  });
  show('Press a button to turn the shaft.');
  const pass = missions(el, 'enc-quadrature', tasks);
  onAct(el, () => met({ position, count, errors }).forEach(pass));
}
