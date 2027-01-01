import { describe, expect, it } from 'vitest';
import { combine, pack, unpack } from '../../src/lib/handover';

const from = (data: Record<string, string>) => (key: string) => data[key] ?? null;
const progress = (done: Record<string, string>) => JSON.stringify({ done });

describe('carrying progress to a new address', () => {
  it('arrives as it left', () => {
    const old = { 'backdrive.progress.v1': progress({ a: '2027-01-01' }), 'backdrive.theme': 'dark', 'barebots.usage': '{"seconds":90,"opened":["a"]}' };
    const parcel = unpack(pack(from(old), '#part-2'))!;
    expect(parcel.hash).toBe('#part-2');
    const written = Object.fromEntries(combine(parcel, from({})));
    expect(JSON.parse(written['backdrive.progress.v1']!).done).toEqual({ a: '2027-01-01' });
    expect(written['backdrive.theme']).toBe('dark');
    expect(JSON.parse(written['barebots.usage']!)).toEqual({ seconds: 90, opened: ['a'] });
  });
  it('adds to what is there and keeps its theme', () => {
    const here = { 'backdrive.progress.v1': progress({ b: '2027-01-02' }), 'backdrive.theme': 'light', 'barebots.usage': '{"seconds":200,"opened":["b"]}' };
    const written = Object.fromEntries(combine(unpack(pack(from({ 'backdrive.progress.v1': progress({ a: '2027-01-01' }), 'backdrive.theme': 'dark', 'barebots.usage': '{"seconds":90,"opened":["a"]}' }), ''))!, from(here)));
    expect(Object.keys(JSON.parse(written['backdrive.progress.v1']!).done).sort()).toEqual(['a', 'b']);
    expect(written['backdrive.theme']).toBeUndefined();
    expect(JSON.parse(written['barebots.usage']!)).toEqual({ seconds: 200, opened: ['b', 'a'] });
  });
  it('ignores a damaged link', () => {
    expect(unpack('%E0%A4%A')).toBeNull();
    expect(unpack('5')).toBeNull();
  });
});
