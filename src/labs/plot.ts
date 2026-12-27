/** A small line plot for labs, themed by the same classes as the lesson figures. */
export function plot(points: [number, number][], opts: { x: [number, number]; y: [number, number]; target?: number; label: string }) {
  const W = 560, H = 230, L = 42, B = H - 26;
  const X = (v: number) => L + ((v - opts.x[0]) / (opts.x[1] - opts.x[0])) * (W - L - 10);
  const Y = (v: number) => B - ((Math.min(Math.max(v, opts.y[0]), opts.y[1]) - opts.y[0]) / (opts.y[1] - opts.y[0])) * (B - 10);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.label}">
    ${ticks.map((t) => { const v = opts.y[0] + t * (opts.y[1] - opts.y[0]); return `<line class="axis" x1="${L}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${+v.toFixed(2)}</text>`; }).join('')}
    ${ticks.map((t) => { const v = opts.x[0] + t * (opts.x[1] - opts.x[0]); return `<text class="dim" x="${X(v)}" y="${H - 8}" text-anchor="${t === 1 ? 'end' : 'middle'}">${+v.toFixed(2)} s</text>`; }).join('')}
    ${opts.target === undefined ? '' : `<line class="line dash" x1="${L}" x2="${W - 10}" y1="${Y(opts.target)}" y2="${Y(opts.target)}"/>`}
    <path class="accent" d="${d}"/></svg>`;
}
