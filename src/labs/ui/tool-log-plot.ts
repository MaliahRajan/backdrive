import { html, onSeg, seg, slider } from '../dom';
import { at, scene } from '../scene';
import { atLevel, CAUSE_OF, logLines, record, thin, type Cause, type Level, type Run } from '../logic/tool-log';
import { met, tasks, type LogState } from '../goals/tool-log-plot';
import { missions, onAct } from '../missions';
import { wallBot } from '../toolkit-robot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('tlp-run', 'Recorded run', [['a', 'Run A'], ['b', 'Run B'], ['c', 'Run C']], 'a')}
    ${slider('tlp-every', 'Keep one sample in every', 1, 8, 1, 1)}${slider('tlp-mark', 'Marker time (s)', 0, 4, 0.1, 0)}
    <div class="draw" id="tlp-view"></div>
    ${seg('tlp-level', 'Log level', [['DEBUG', 'DEBUG'], ['INFO', 'INFO'], ['WARNING', 'WARNING']], 'INFO')}
    <pre id="tlp-log" tabindex="0" aria-label="Log lines from the marker time onwards"></pre>
    ${seg('tlp-cause', 'Your diagnosis', [['none', 'not sure'], ['dropout', 'dropouts'], ['stuck', 'frozen sensor'], ['ok', 'healthy']], 'none')}
    <div class="seg"><button type="button" id="tlp-go">Check</button></div>
    <p class="status" role="status" id="tlp-status"></p>`);
  let run: Run = 'a', level: Level = 'INFO', cause: Cause = 'none', checked = false;
  const update = scene(el, $('#tlp-view'));
  let shown: Run | null = null;
  /** The robot as you would have watched it: its true distance, with what the sensor said beside it. */
  const watch = (which: Run) => {
    let gap = 100;
    const moves = record(which).map((p) => {
      const here = { ...p, gap };
      gap -= p.speed * 0.1;
      return here;
    });
    update(moves.at(-1)!.t, (t) => {
      const now = at(moves, t);
      return wallBot(now.gap, `sensor says ${now.reading} cm`);
    });
  };
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const read = (): LogState => ({ run, level, cause, checked, every: num('tlp-every'), mark: num('tlp-mark') });
  const X = (t: number) => 40 + t * 125;
  const Y = (v: number) => 180 - v * 1.5;
  const paint = () => {
    const s = read();
    const pts = thin(record(s.run), s.every);
    const path = (key: 'reading' | 'speed') => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)} ${Y(p[key]).toFixed(1)}`).join('');
    $('#tlp-view').innerHTML = `<svg viewBox="0 0 560 220" role="img" aria-label="Run ${s.run.toUpperCase()}: readings ${pts.map((p) => p.reading).join(', ')} cm">
      ${[0, 50, 100].map((v) => `<line class="axis" x1="40" x2="545" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="34" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${[0, 1, 2, 3, 4].map((t) => `<text class="dim" x="${X(t)}" y="198" text-anchor="middle">${t} s</text>`).join('')}
      <line class="line dash" x1="${X(s.mark)}" x2="${X(s.mark)}" y1="30" y2="180"/>
      <path class="accent" d="${path('reading')}"/><path class="second" d="${path('speed')}"/>
      ${pts.map((p) => `<circle class="fill-accent" cx="${X(p.t).toFixed(1)}" cy="${Y(p.reading).toFixed(1)}" r="3"/>`).join('')}
      <text class="t-accent" x="300" y="16" text-anchor="end">reading (cm)</text><text class="t-second" x="320" y="16">command (cm/s)</text>
      <text class="dim" x="280" y="214" text-anchor="middle">dashed line: your marker</text></svg>`;
    const lines = atLevel(logLines(s.run), s.level).filter((l) => l.t >= s.mark - 1e-9);
    $('#tlp-log').textContent = lines.length
      ? lines.slice(0, 5).map((l) => `${l.t.toFixed(1)} s  ${l.level}  ${l.text}`).join('\n') + (lines.length > 5 ? `\n(${lines.length - 5} more)` : '')
      : 'No lines at this level from the marker onwards.';
    if (s.run !== shown) watch((shown = s.run));
    const out = $('#tlp-status');
    const right = s.cause === CAUSE_OF[s.run];
    out.textContent = !s.checked ? 'Set the controls, then press Check.'
      : `${pts.length} samples drawn. ${s.cause === 'none' ? 'No diagnosis chosen.' : right ? 'Your diagnosis fits this run.' : 'Your diagnosis does not fit this run.'}`;
    out.className = `status ${!s.checked || s.cause === 'none' ? '' : right ? 'good' : 'bad'}`;
  };
  const stale = () => { checked = false; paint(); };
  for (const id of ['tlp-every', 'tlp-mark']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; stale(); });
  onSeg($('#tlp-run'), (v) => { run = v as Run; stale(); });
  onSeg($('#tlp-level'), (v) => { level = v as Level; stale(); });
  onSeg($('#tlp-cause'), (v) => { cause = v as Cause; stale(); });
  $('#tlp-go').addEventListener('click', () => { checked = true; paint(); });
  paint();
  const pass = missions(el, 'tool-log-plot', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
