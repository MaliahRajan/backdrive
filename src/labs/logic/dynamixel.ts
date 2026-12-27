/** DYNAMIXEL Protocol 2.0 framing. */
export function crc16(bytes: number[]): number {
  let crc = 0;
  for (const b of bytes) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x8005 : crc << 1) & 0xffff;
  }
  return crc;
}
export const lo = (v: number) => v & 0xff;
export const hi = (v: number) => (v >> 8) & 0xff;
export const le32 = (v: number) => [0, 8, 16, 24].map((s) => (v >> s) & 0xff);

/** Byte stuffing: an extra 0xFD after any FF FF FD inside instruction + params. */
export function stuff(body: number[]): number[] {
  const out: number[] = [];
  for (const b of body) {
    out.push(b);
    const n = out.length;
    if (n >= 3 && out[n - 3] === 0xff && out[n - 2] === 0xff && out[n - 1] === 0xfd) out.push(0xfd);
  }
  return out;
}
export function packet(id: number, instruction: number, params: number[] = []): number[] {
  const body = stuff([instruction, ...params]);
  const length = body.length + 2;
  const head = [0xff, 0xff, 0xfd, 0x00, id, lo(length), hi(length), ...body];
  const crc = crc16(head);
  return [...head, lo(crc), hi(crc)];
}
export const PING = 0x01, READ = 0x02, WRITE = 0x03;
export const ADDR = { torqueEnable: 64, goalPosition: 116, presentPosition: 132 } as const;
export const degToTicks = (deg: number) => Math.round((deg / 360) * 4096) % 4096;
export const hex = (b: number) => b.toString(16).toUpperCase().padStart(2, '0');
/** The status packet a servo sends back: instruction 0x55, an error byte, then any data. */
export const statusPacket = (id: number, params: number[] = [], error = 0) => packet(id, 0x55, [error, ...params]);
