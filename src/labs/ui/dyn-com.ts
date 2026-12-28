import { html, onSeg, seg, slider } from '../dom';
import { comX, margin, SUPPORT, type Feet } from '../logic/dyn-com';
import { met, tasks, type Stand } from '../goals/dyn-com';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('dcm-feet', 'Feet on the floor', [['both', 'Both feet'], ['left', 'Left foot only'], ['right', 'Right foot only']], 'both')}
    ${slider('dcm-torso', 'Torso moved sideways, plus is right (cm)', -20, 20, 1, 0)}${slider('dcm-box', 'Mass of the box it holds (kg)', 0, 2, 0.5, 0)}
    ${slider('dcm-reach', 'Box held to the side of the torso (cm)', -30, 30, 5, 0)}
    <button class="btn small dark" type="button" id="dcm-go">Stand</button>
    <div class="draw" id="dcm-view"></div><p class="status" role="status" id="dcm-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  let feet: Feet = 'both';
  const X = (cm: number) => 270 + cm * 5;
  const read = (): Stand => ({ torso: num('dcm-torso'), box: num('dcm-box'), reach: num('dcm-reach'), feet, ran: true });
  const paint = (answer: boolean) => {
    const s = read();
    const com = comX(s.torso, s.box, s.reach);
    const foot = (side: -1 | 1, name: Feet) => {
      const up = s.feet !== 'both' && s.feet !== name ? 16 : 0;
      return `<line class="line" x1="${X(s.torso + side * 5)}" y1="100" x2="${X(side * 10)}" y2="${188 - up}"/><rect class="soft" x="${X(side * 10) - 20}" y="${188 - up}" width="40" height="12" rx="2"/>`;
    };
    const [low, high] = SUPPORT[s.feet];
    $('#dcm-view').innerHTML = `<svg viewBox="0 0 540 250" role="img" aria-label="A two-legged robot seen from the front${answer ? `; its centre of mass is at ${com.toFixed(1)} centimetres and it ${margin(com, s.feet) < 0 ? 'tips' : 'stands'}` : ''}">
      <line class="axis" x1="20" x2="520" y1="200" y2="200"/>${foot(-1, 'left')}${foot(1, 'right')}
      <rect class="box" x="${X(s.torso) - 30}" y="44" width="60" height="56" rx="8"/>
      ${s.box ? `<line class="line" x1="${X(s.torso)}" y1="66" x2="${X(s.torso + s.reach)}" y2="66"/><rect class="soft" x="${X(s.torso + s.reach) - 11}" y="55" width="22" height="22" rx="3"/>` : ''}
      <line class="accent" x1="${X(low)}" x2="${X(high)}" y1="210" y2="210"/>
      ${answer ? `<line class="second dash" x1="${X(com)}" x2="${X(com)}" y1="30" y2="216"/>` : ''}
      <text class="dim" x="8" y="236">blue: support.${answer ? ' Orange dashed: line under the centre of mass.' : ''}</text></svg>`;
  };
  paint(false);
  const status = $('#dcm-status');
  status.textContent = 'Set a pose, then press Stand.';
  const changed = () => { paint(false); status.textContent = 'Pose changed. Press Stand.'; status.className = 'status'; };
  const pass = missions(el, 'dyn-com', tasks);
  for (const id of ['dcm-torso', 'dcm-box', 'dcm-reach']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(num(id)); changed(); });
  onSeg($('#dcm-feet'), (v) => { feet = v as Feet; changed(); });
  $('#dcm-go').addEventListener('click', () => {
    const s = read(), x = comX(s.torso, s.box, s.reach), m = margin(x, s.feet);
    paint(true);
    status.textContent = m < 0 ? `It tips. The centre of mass is at ${x.toFixed(2)} cm, ${(-m).toFixed(2)} cm outside the support.` : `It stands. Centre of mass at ${x.toFixed(2)} cm, margin ${m.toFixed(2)} cm.`;
    status.className = `status ${m < 0 ? 'bad' : 'good'}`;
    met(s).forEach(pass);
  });
}
