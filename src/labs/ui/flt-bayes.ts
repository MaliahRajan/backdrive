import { html, onSeg, seg } from '../dom';
import { DOORS, replay, type Model } from '../logic/flt-bayes';
import { met, tasks } from '../goals/flt-bayes';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('fltb-model', 'What the filter assumes about the sensor', [['allows', 'Allows mistakes'], ['certain', 'Never wrong']], 'allows')}
    <div class="row"><button class="btn small" type="button" data-s="L">Look</button><button class="btn small" type="button" data-s="F">Look, sensor misreads</button>
    <button class="btn small" type="button" data-s="M">Move one place</button><button class="btn small" type="button" id="fltb-reset">Start again</button></div>
    <div class="draw" id="fltb-view"></div><p class="status" role="status" id="fltb-status"></p>`);
  let model: Model = 'allows', steps = '';
  const paint = () => {
    const { belief, place, dead, reading } = replay(model, steps);
    const best = Math.max(...belief);
    const bars = belief.map((b, i) => {
      const x = 40 + i * 50;
      return `<rect class="soft" x="${x}" y="${180 - b * 150}" width="40" height="${Math.max(b * 150, 0.5)}" rx="2"/><text class="dim" x="${x + 20}" y="${172 - b * 150}" text-anchor="middle">${Math.round(b * 100)}%</text>
        <text x="${x + 20}" y="200" text-anchor="middle">${i + 1}</text>${DOORS[i] ? `<text class="t-accent" x="${x + 20}" y="218" text-anchor="middle">door</text>` : ''}
        ${i === place ? `<text class="t-second" x="${x + 20}" y="238" text-anchor="middle">robot</text>` : ''}`;
    }).join('');
    $('#fltb-view').innerHTML = `<svg viewBox="0 0 560 250" role="img" aria-label="Belief over ten places. The robot is at place ${place + 1}, given ${Math.round(belief[place]! * 100)} per cent.">
      <line class="axis" x1="30" x2="540" y1="180" y2="180"/>${bars}</svg>`;
    const last = steps.at(-1);
    const said = last === 'L' || last === 'F' ? `The sensor says ${reading ? '“door”' : '“no door”'}. ` : last === 'M' ? 'Moved. ' : 'Every place is equally likely. ';
    const out = $('#fltb-status');
    out.textContent = dead
      ? 'Every place has been ruled out. There is nothing left to rescale: the model is wrong. Press “Start again”.'
      : `${said}The true place has ${Math.round(belief[place]! * 100)}%; the tallest bar has ${Math.round(best * 100)}%.`;
    out.className = `status ${dead ? 'bad' : ''}`;
  };
  paint();
  const pass = missions(el, 'flt-bayes', tasks);
  const act = () => { paint(); met({ model, steps }).forEach(pass); };
  el.querySelectorAll<HTMLButtonElement>('button[data-s]').forEach((b) => b.addEventListener('click', () => {
    if (!replay(model, steps).dead) steps += b.dataset.s;
    act();
  }));
  $('#fltb-reset').addEventListener('click', () => { steps = ''; paint(); });
  onSeg($('#fltb-model'), (v) => { model = v as Model; steps = ''; paint(); });
}
