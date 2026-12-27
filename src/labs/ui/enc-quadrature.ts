import { html } from '../dom';
import { decode, ORDER } from '../logic/encoders';
import { met, tasks } from '../goals/enc-quadrature';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="seg" id="eq-move" role="group" aria-label="Move the shaft">
    <button type="button" data-v="-1">Back one edge</button><button type="button" data-v="1">Forward one edge</button><button type="button" data-v="2">Two edges at once</button></div>
    <p class="status" role="status" id="eq-status"></p>`);
  let position = 0, count = 0, errors = 0;
  const pair = () => ORDER[((position % 4) + 4) % 4]!;
  const show = (note: string) => {
    const bits = pair().toString(2).padStart(2, '0');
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
