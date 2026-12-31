import { html } from '../dom';
import { act, fresh, type Action } from '../logic/cpp-container';
import { met, tasks } from '../goals/cpp-container';
import { missions, onAct } from '../missions';
import { picture, wallBot } from '../toolkit-robot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="cpc-view"></div>
    <div class="seg" role="group" aria-label="Commands"><button type="button" data-a="edit">Edit file</button><button type="button" data-a="build">Build</button><button type="button" data-a="run-plain">Run</button><button type="button" data-a="run-volume">Run with volume</button><button type="button" data-a="remove">Remove container</button><button type="button" data-a="reset">Start again</button></div>
    <p class="status" role="status" id="cpc-status"></p>`);
  let d = fresh();
  const actions: Action[] = [];
  const show = picture($('#cpc-view'));
  const paint = () => {
    const card = (x: number, y: number, title: string, text: string, cls: string) => `<rect class="${cls}" x="${x}" y="${y}" width="250" height="66" rx="8"/><text x="${x + 125}" y="${y + 27}" text-anchor="middle">${title}</text><text class="dim" x="${x + 125}" y="${y + 50}" text-anchor="middle">${text}</text>`;
    show(d.box ? wallBot(d.box.stop, `the robot runs the container: ${d.box.stop === d.code ? 'same as your file' : 'old code'}`) : wallBot(100, 'no container: the robot waits'));
    $('#cpc-view').innerHTML = `<svg viewBox="0 0 540 160" role="img" aria-label="Your file, the image, the container and the volume">
      ${card(10, 8, 'your file', `default STOP_CM = ${d.code}`, 'box')}
      ${card(280, 8, 'image', d.image === null ? 'not built' : `default STOP_CM = ${d.image}`, 'box')}
      ${card(10, 86, 'container "wall"', d.box ? `default STOP_CM = ${d.box.stop}, own log lines: ${d.box.own}` : 'none', d.box ? 'soft' : 'box')}
      ${card(280, 86, 'volume', `log lines: ${d.volume}${d.box?.volume ? ', attached' : ''}`, d.box?.volume ? 'soft' : 'box')}</svg>`;
    $('#cpc-status').textContent = d.said;
  };
  el.querySelectorAll<HTMLButtonElement>('button[data-a]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.a === 'reset') { actions.length = 0; d = fresh(); }
    else { actions.push(b.dataset.a as Action); d = act(d, b.dataset.a as Action); }
    paint();
  }));
  paint();
  const pass = missions(el, 'cpp-container', tasks);
  onAct(el, () => met({ actions }).forEach(pass));
}
