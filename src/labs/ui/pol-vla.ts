import { html, onSeg, seg } from '../dom';
import { BLOCKS, WORDS, follow, type Vectors, type Word } from '../logic/pol-vla';
import { met, tasks } from '../goals/pol-vla';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">Reach for the block called</p>${seg('pv-word', 'Instruction: reach for the ... block', WORDS.map((w): [string, string] => [w, w]), 'blue')}
    <p class="label">Words become numbers by</p>${seg('pv-kind', 'How words are turned into numbers', [['robot', 'own slot for each word'], ['text', 'borrowed from text']], 'robot')}
    <p class="label">Bins for the position</p>${seg('pv-bins', 'Bins for the position', [['8', '8'], ['32', '32'], ['256', '256']], '32')}
    <p><button type="button" class="btn small dark" id="pv-run">Give the instruction</button></p>
    <div class="draw" id="pv-view"></div><p class="status" role="status" id="pv-status">Choose, then give the instruction.</p>`);
  let word: Word = 'blue', kind: Vectors = 'robot', bins = 32;
  const tried: string[] = [];
  const X = (cm: number) => 280 + cm * 12;
  const paint = (ran: boolean) => {
    const r = ran ? follow(word, kind, bins) : null;
    $('#pv-view').innerHTML = `<svg viewBox="0 0 560 150" role="img" aria-label="Three blocks on a line: red on the left, green left of the middle and blue on the right${r ? `, with the hand at ${r.hand.toFixed(1)} centimetres` : ''}">
      <line class="line" x1="30" x2="530" y1="100" y2="100"/>
      ${BLOCKS.map((b, i) => `<rect class="box" x="${X(b) - 16}" y="68" width="32" height="30" rx="4"/><text x="${X(b)}" y="122" text-anchor="middle">${['red', 'green', 'blue'][i]}</text>`).join('')}
      ${r ? `<path class="accent" d="M280 6L${(280 + X(r.hand)) / 2} 16L${X(r.hand)} 44" style="stroke-width:7"/><path class="accent" d="M${X(r.hand) - 19} 82V54H${X(r.hand) + 19}V82M${X(r.hand)} 44V54"/><circle class="box" cx="280" cy="6" r="5"/><circle class="box" cx="${(280 + X(r.hand)) / 2}" cy="16" r="5"/><text x="${X(r.hand) + 26}" y="46">hand</text>` : ''}
      <text class="dim" x="530" y="142" text-anchor="end">table, seen from the front</text></svg>`;
  };
  const changed = () => { paint(false); $('#pv-status').textContent = 'Settings changed. Give the instruction.'; $('#pv-status').className = 'status'; };
  onSeg($('#pv-word'), (v) => { word = v as Word; changed(); });
  onSeg($('#pv-kind'), (v) => { kind = v as Vectors; changed(); });
  onSeg($('#pv-bins'), (v) => { bins = Number(v); changed(); });
  paint(false);
  const pass = missions(el, 'pol-vla', tasks);
  $('#pv-run').addEventListener('click', () => {
    const r = follow(word, kind, bins);
    paint(true);
    tried.push(`${word}|${kind}|${bins}`);
    $('#pv-status').textContent = `Shares of attention: red ${r.p[0]!.toFixed(2)}, green ${r.p[1]!.toFixed(2)}, blue ${r.p[2]!.toFixed(2)}. Token ${r.token}, hand at ${r.hand.toFixed(1)} cm, ${r.miss.toFixed(1)} cm from the block meant. ${r.hit ? 'It reaches it.' : 'It misses.'}`;
    $('#pv-status').className = `status ${r.hit ? 'good' : 'bad'}`;
    met({ tried }).forEach(pass);
  });
}
