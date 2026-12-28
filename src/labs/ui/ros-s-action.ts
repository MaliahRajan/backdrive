import { html, onSeg, seg } from '../dom';
import { GOAL, WALL, cancel, idle, send, step, type Job } from '../logic/ros-services';
import { met, tasks } from '../goals/ros-s-action';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('rs-kind', 'How the job is asked for', [['service', 'Service'], ['action', 'Action']], 'service')}
    ${seg('rs-acc', 'Cancel requests', [['0', 'Server refuses cancel'], ['1', 'Server accepts cancel']], '0')}
    ${seg('rs-thr', 'Server threads', [['one', 'One thread'], ['many', 'Several threads']], 'one')}
    ${seg('rs-obs', 'Obstacle', [['0', 'Clear floor'], ['1', 'Box at 1.25 m']], '0')}
    <p class="row"><button type="button" class="btn small" id="rs-send">Send: drive 2 m</button> <button type="button" class="btn small" id="rs-wait">Wait 1 second</button> <button type="button" class="btn small" id="rs-stop">Ask it to stop</button></p>
    <div class="draw" id="rs-view"></div><pre id="rs-log" tabindex="0" aria-label="Messages"></pre><p class="status" role="status" id="rs-status"></p>`);
  const job: Job = { kind: 'service', acceptsCancel: false, threads: 'one', obstacle: false };
  let run = idle();
  const pass = missions(el, 'ros-s-action', tasks);
  const paint = () => {
    const X = (m: number) => 30 + (m / GOAL) * 460;
    $('#rs-view').innerHTML = `<svg viewBox="0 0 540 70" role="img" aria-label="Robot at ${run.pos.toFixed(2)} of ${GOAL} metres">
      <line class="line" x1="30" y1="44" x2="490" y2="44"/><rect class="soft" x="${X(run.pos) - 14}" y="22" width="28" height="20" rx="4"/>
      ${job.obstacle ? `<rect class="box" x="${X(WALL) + 16}" y="20" width="12" height="24"/>` : ''}
      <text class="dim" x="30" y="64" text-anchor="middle">0 m</text><text class="dim" x="490" y="64" text-anchor="middle">2 m</text></svg>`;
    $('#rs-log').textContent = run.log.slice(-6).join('\n') || '(nothing sent yet)';
    const out = $('#rs-status');
    out.textContent = `${run.status === 'idle' ? 'Nothing sent' : run.status} at t = ${run.t} s, ${run.pos.toFixed(2)} m.`;
    out.className = `status ${run.asked && run.status !== 'canceled' ? 'bad' : ''}`;
    met({ ...job, status: run.status, asked: run.asked }).forEach(pass);
  };
  const change = (id: string, set: (v: string) => void) => onSeg($(`#${id}`), (v) => { set(v); run = idle(); paint(); });
  change('rs-kind', (v) => { job.kind = v as Job['kind']; });
  change('rs-acc', (v) => { job.acceptsCancel = v === '1'; });
  change('rs-thr', (v) => { job.threads = v as Job['threads']; });
  change('rs-obs', (v) => { job.obstacle = v === '1'; });
  $('#rs-send').addEventListener('click', () => { run = send(job); paint(); });
  $('#rs-wait').addEventListener('click', () => { run = step(job, run); paint(); });
  $('#rs-stop').addEventListener('click', () => { run = cancel(job, run); paint(); });
  paint();
}
