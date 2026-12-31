/** Small robots and parts for the pictures in the sensing and estimation labs. Coordinates are SVG units. */

const n = (v: number) => v.toFixed(1);

/** A robot seen from above, for the path drawings. `heading` in radians, anticlockwise from the x axis. */
export function topBot(x: number, y: number, heading: number, cls = 'soft') {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n((-heading * 180) / Math.PI)})">
    <rect class="fill-ink" x="-7" y="-12" width="14" height="4" rx="1"/><rect class="fill-ink" x="-7" y="8" width="14" height="4" rx="1"/>
    <rect class="${cls}" x="-10" y="-8" width="21" height="16" rx="5"/><path class="fill-ink" d="M11 0L4 -4V4Z"/></g>`;
}

/** A robot seen from the side, facing right, with its middle at `x` and its wheels on the line `floor`. */
export function sideBot(x: number, floor: number, cls = 'soft') {
  return `<rect class="${cls}" x="${n(x - 22)}" y="${n(floor - 32)}" width="44" height="22" rx="6"/>
    <circle class="box" cx="${n(x - 12)}" cy="${n(floor - 7)}" r="7"/><circle class="box" cx="${n(x + 12)}" cy="${n(floor - 7)}" r="7"/>`;
}

export const picture = (label: string, body: string) => `<svg viewBox="0 0 320 180" role="img" aria-label="${label}">${body}</svg>`;
