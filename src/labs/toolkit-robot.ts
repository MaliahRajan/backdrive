/** The robot-and-wall picture above the programming labs. Each lab passes in its own numbers. */
export const PX = 2.3, WALL = 290, GROUND = 140;

const round = (v: number) => Number(v.toFixed(1));

/** A two-wheeled robot seen from the side, with its front at x and its wheels on y. */
export const robot = (x: number, y = GROUND) => `<rect class="soft" x="${x - 52}" y="${y - 40}" width="52" height="28" rx="6"/>
  <circle class="box" cx="${x - 40}" cy="${y - 9}" r="9"/><circle class="box" cx="${x - 13}" cy="${y - 9}" r="9"/><circle class="fill-accent" cx="${x - 6}" cy="${y - 32}" r="4"/>`;

/** The robot `gap` cm short of a wall, from 0 to 100. `mark` draws a second, claimed distance. */
export function wallBot(gap: number, note: string, mark?: { gap: number; text: string }) {
  const x = WALL - PX * Math.min(100, Math.max(0, gap));
  const claim = mark ? (([mx]) => `<line class="accent dash" x1="${mx}" x2="${mx}" y1="46" y2="${GROUND}"/><text class="t-accent" x="${mx}" y="38" text-anchor="middle">${mark.text}</text>`)([WALL - PX * Math.min(100, Math.max(0, mark.gap))]) : '';
  return `<svg viewBox="0 0 320 180" role="img" aria-label="A robot ${round(gap)} cm from a wall. ${note}">
    <line class="axis" x1="6" x2="314" y1="${GROUND}" y2="${GROUND}"/><line class="line" x1="${WALL}" x2="${WALL}" y1="60" y2="${GROUND}"/>
    ${robot(round(x))}${claim}
    <text class="dim" x="160" y="158" text-anchor="middle">${round(gap)} cm to the wall</text><text x="160" y="175" text-anchor="middle">${note}</text></svg>`;
}

/** Puts a place for a picture before `before` and returns the function that fills it. */
export function picture(before: Element) {
  const box = document.createElement('div');
  box.className = 'draw scene-view';
  before.before(box);
  return (svg: string) => { box.innerHTML = svg; };
}
