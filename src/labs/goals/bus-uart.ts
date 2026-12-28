import { receive } from '../logic/buses';

export const tasks = [
  { id: 'fast', task: 'Send a byte at 115200 baud and have it arrive correctly.' },
  { id: 'silent', task: 'Find what breaks it quietly: a wrong byte with no framing error.' },
  { id: 'framing', task: 'Make the receiver report a framing error.' },
];
/** The settings at the moment the byte is sent. */
export function met({ byte, tx, rx }: { byte: number; tx: number; rx: number }): string[] {
  const got = receive(byte, tx, rx);
  return [
    tx === 115200 && rx === 115200 && got.value === byte && !got.framing && 'fast',
    got.value !== byte && !got.framing && 'silent',
    got.framing && 'framing',
  ].filter(Boolean) as string[];
}
