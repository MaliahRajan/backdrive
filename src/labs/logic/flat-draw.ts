/** SVG for the flat, shared by the planning labs. */
import type { Square } from './flat';

export function drawGrid(grid: string[], size: number, ox = 0, oy = 0, fills: Square[] = [], shade = false) {
  const filled = fills.map(([c, r]) => `<rect class="soft" x="${ox + c * size}" y="${oy + r * size}" width="${size}" height="${size}"/>`).join('');
  return filled + grid.map((line, r) => [...line].map((mark, c) =>
    mark === '#' ? `<rect class="fill-ink" x="${ox + c * size}" y="${oy + r * size}" width="${size}" height="${size}" opacity="0.75"/>`
      : mark === '+' && shade ? `<rect class="fill-ink" x="${ox + c * size}" y="${oy + r * size}" width="${size}" height="${size}" opacity="0.25"/>`
      : mark === '+' ? `<circle class="fill-ink" cx="${ox + (c + 0.5) * size}" cy="${oy + (r + 0.5) * size}" r="${size / 11}"/>` : '').join('')).join('')
    + `<rect class="line" x="${ox}" y="${oy}" width="${grid[0]!.length * size}" height="${grid.length * size}" fill="none"/>`;
}
