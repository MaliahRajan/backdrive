/** The control lessons' joint with its pivot in the middle of the picture, so it can point anywhere.
 *  For labs where the arm hangs, stands upright or goes all the way round; `joint` in scene.ts is for arms near level.
 *  Angles in radians from level, anticlockwise positive; the dashed arm is the target or the plan. */
export function arm(angle: number, target?: number, note = '') {
  const end = (a: number) => [(160 + 74 * Math.cos(a)).toFixed(1), (96 - 74 * Math.sin(a)).toFixed(1)] as const;
  const [x, y] = end(angle);
  const goal = target === undefined ? '' : (([gx, gy]) => `<line class="line dash" x1="160" y1="96" x2="${gx}" y2="${gy}"/>`)(end(target));
  const label = `An arm at ${Math.round((angle * 180) / Math.PI)} degrees from level${target === undefined ? '' : `, target ${Math.round((target * 180) / Math.PI)} degrees`}`;
  return `<svg viewBox="0 0 320 180" role="img" aria-label="${label}">
    <rect class="soft" x="142" y="102" width="36" height="74" rx="6"/>${goal}
    <line class="accent" x1="160" y1="96" x2="${x}" y2="${y}" style="stroke-width:9"/>
    <circle class="box" cx="160" cy="96" r="10"/><circle class="fill-accent" cx="${x}" cy="${y}" r="9"/>
    <text class="dim" x="314" y="16" text-anchor="end">${note}</text></svg>`;
}
