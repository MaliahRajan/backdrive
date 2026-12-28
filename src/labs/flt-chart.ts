/** Several traces on one small chart, for the filter labs. */
export interface Trace { points: [number, number][]; cls: string }
export function chart(traces: Trace[], o: { x: [number, number]; y: [number, number]; xName: string; key: string; label: string }) {
  const W = 560, H = 260, L = 42, R = 550, B = 208;
  const X = (v: number) => L + ((v - o.x[0]) / (o.x[1] - o.x[0])) * (R - L);
  const Y = (v: number) => B - ((Math.min(Math.max(v, o.y[0]), o.y[1]) - o.y[0]) / (o.y[1] - o.y[0])) * (B - 10);
  const at = [0, 0.25, 0.5, 0.75, 1];
  const grid = at.map((f) => { const v = o.y[0] + f * (o.y[1] - o.y[0]); return `<line class="axis" x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${+v.toFixed(1)}</text>`; }).join('');
  const marks = at.map((f) => { const v = o.x[0] + f * (o.x[1] - o.x[0]); return `<text class="dim" x="${X(v)}" y="${B + 18}" text-anchor="${f === 1 ? 'end' : 'middle'}">${+v.toFixed(1)}</text>`; }).join('');
  const body = traces.map((t) => t.points.length ? `<path class="${t.cls}" d="${t.points.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('')}"/>` : '').join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label}">${grid}${marks}${body}
    <text class="dim" x="${R}" y="${H - 8}" text-anchor="end">${o.xName}</text><text class="dim" x="${L}" y="${H - 8}">${o.key}</text></svg>`;
}
