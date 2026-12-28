import { html, onSeg, seg } from '../dom';
import { learn, route } from '../logic/sim-rl';
import { met, tasks } from '../goals/sim-qtable';
import { missions } from '../missions';

const options = (values: string[], name: string) => values.map((v) => [v, `${name} ${v}`] as [string, string]);

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('sq-eps', 'Exploration epsilon', options(['0', '0.1', '0.5', '1'], 'epsilon'), '0.1')}
    ${seg('sq-alpha', 'Learning rate alpha', options(['0.1', '0.5', '1'], 'alpha'), '0.5')}
    ${seg('sq-gamma', 'Discount gamma', options(['0.3', '0.6', '0.9'], 'gamma'), '0.9')}
    <div class="row"><button class="btn small" type="button" id="sq-run">Run 10 episodes</button><button class="btn small" type="button" id="sq-reset">Start again</button></div>
    <table><caption>Q-table: the robot starts at place 2</caption><thead><tr><th>Place</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead><tbody id="sq-rows"></tbody></table>
    <p class="status" role="status" id="sq-status"></p>`);
  const s = { epsilon: 0.1, alpha: 0.5, gamma: 0.9, episodes: 0 };
  const pass = missions(el, 'sim-qtable', tasks);
  const paint = () => {
    const { q, found } = learn(s);
    const cell = (place: number, a: 0 | 1) => (place === 0 ? '+1' : place === 6 ? '+10' : q[place]![a].toFixed(2));
    const row = (name: string, a: 0 | 1) => `<tr><th scope="row">${name}</th>${[0, 1, 2, 3, 4, 5, 6].map((p) => `<td>${cell(p, a)}</td>`).join('')}</tr>`;
    $('#sq-rows').innerHTML = row('left', 0) + row('right', 1);
    const end = route(q);
    const way = end === null ? 'has no clear route yet' : `ends at ${end === 6 ? '+10' : '+1'}`;
    $('#sq-status').textContent = `${s.episodes} episodes, ${found} of them reached +10. Choosing greedily from place 2 ${way}.`;
  };
  const pick = (id: string, key: 'epsilon' | 'alpha' | 'gamma') =>
    onSeg($(`#${id}`), (v) => {
      s[key] = Number(v);
      s.episodes = 0;
      paint();
    });
  pick('sq-eps', 'epsilon');
  pick('sq-alpha', 'alpha');
  pick('sq-gamma', 'gamma');
  $('#sq-run').addEventListener('click', () => {
    s.episodes = Math.min(200, s.episodes + 10);
    paint();
    met(s).forEach(pass);
  });
  $('#sq-reset').addEventListener('click', () => {
    s.episodes = 0;
    paint();
  });
  paint();
}
