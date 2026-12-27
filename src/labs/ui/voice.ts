import { html, seg, onSeg } from '../dom';
import { interpret, reject, type ToolCall } from '../../sim/commands';

const examples: [string, string, ToolCall | null][] = [
  ['ok', '“Walk forward for three seconds”', interpret('walk forward for three seconds')],
  ['far', '“Walk forward for sixty seconds”', { name: 'walk', arguments: { direction: 'forward', seconds: 60 } }],
  ['half', '“Turn left for 1.5 seconds”', interpret('turn left 1.5 seconds')],
  ['made', 'The model invents a tool', { name: 'jump', arguments: {} }],
  ['chat', '“What a nice day”', null],
];

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('vc-say', 'What was said', examples.map(([v, t]) => [v, t]), 'ok')}<pre id="vc-call" tabindex="0" aria-label="The tool call"></pre><p class="status" id="vc-result" role="status"></p>`);
  const show = (id: string) => {
    const call = examples.find(([v]) => v === id)![2];
    const why = call ? reject(call) : null;
    $('#vc-call').textContent = call ? JSON.stringify(call, null, 2) : 'No tool call: the model just replies with speech.';
    const out = $('#vc-result');
    out.textContent = !call ? 'Nothing moves.' : why ? `Refused: ${why}. The robot stays still and the model is told why.` : 'Accepted. The motors move, and the measured result goes back to the model.';
    out.className = `status ${!call ? '' : why ? 'bad' : 'good'}`;
  };
  onSeg($('#vc-say'), show);
  show('ok');
}
