import { html, slider } from '../dom';
import { gaits, realWeights, score, terms, winner } from '../logic/reward';
import { met, tasks } from '../goals/walking';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <div class="lab-cols">
      <div>${terms.map((t) => slider(`rw-${t.id}`, t.label, 0, t.sign > 0 ? 5 : 1, t.sign > 0 ? 0.5 : 0.05, t.real)).join('')}
        <p class="row"><button class="btn small" type="button" id="rw-real">Microduck's weights</button><button class="btn small" type="button" id="rw-zero">Only "track speed"</button></p>
      </div>
      <ul class="rows" id="rw-list"></ul>
    </div>
    <p class="status" role="status" id="rw-status"></p>`);
  const input = (id: string) => $<HTMLInputElement>(`#rw-${id}`);
  function paint() {
    const w = Object.fromEntries(terms.map((t) => [t.id, Number(input(t.id).value)])) as typeof realWeights;
    for (const t of terms) $(`#rw-${t.id}-out`).textContent = String(w[t.id]);
    const best = winner(w);
    const scores = gaits.map((g) => score(g, w));
    const span = Math.max(1, ...scores.map(Math.abs));
    $('#rw-list').replaceChildren(...gaits.map((g, i) => {
      const li = document.createElement('li');
      li.className = `status${score(g, w) === score(best, w) && gaits.filter((x) => score(x, w) === score(best, w)).length === 1 ? ' good' : ''}`;
      li.innerHTML = `<b style="min-width:8em">${g.name}</b><span class="readout">${scores[i]!.toFixed(2)}</span><span style="flex:1;min-width:80px"><span style="display:block;height:6px;border-radius:6px;background:${scores[i]! < 0 ? 'var(--red)' : 'var(--orange)'};width:${(Math.abs(scores[i]!) / span) * 100}%"></span></span><small style="width:100%">${g.note}</small>`;
      return li;
    }));
    const status = $('#rw-status');
    const tied = gaits.filter((g) => Math.abs(score(g, w) - score(best, w)) < 1e-9);
    if (tied.length > 1) {
      status.className = 'status bad';
      status.textContent = `${tied.map((g) => g.name).join(' and ')} score the same: this reward cannot tell them apart.`;
      return;
    }
    status.className = `status ${best.id === 'walk' ? 'good' : 'bad'}`;
    status.textContent = best.id === 'walk' ? 'Training would be pushed towards walking.' : `Your reward pays best for "${best.name}". An optimiser would find this and be perfectly happy.`;
  }
  const set = (w: Record<string, number>) => { for (const t of terms) input(t.id).value = String(w[t.id] ?? 0); paint(); };
  $('#rw-real').addEventListener('click', () => set(realWeights));
  $('#rw-zero').addEventListener('click', () => set({ velocity: 2 }));
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', paint));
  paint();
  const pass = missions(el, 'walking', tasks);
  onAct(el, () => met(Object.fromEntries(terms.map((t) => [t.id, Number(input(t.id).value)])) as typeof realWeights).forEach(pass));
}
