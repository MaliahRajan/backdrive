/** The model behind the containers lab. It is not Docker. tests/unit/containers.test.ts checks it against lesson-code/containers/03_layers.py. */
export interface Box {
  /** STOP_CM baked into the image this container was made from. */
  stop: number;
  volume: boolean;
  own: number;
}
export interface Docker {
  /** STOP_CM in the file on your computer. */
  code: number;
  /** STOP_CM inside the built image, or null before the first build. */
  image: number | null;
  box: Box | null;
  volume: number;
  lost: number;
  stale: boolean;
  said: string;
}
export type Action = 'edit' | 'build' | 'run-plain' | 'run-volume' | 'remove';

export const fresh = (): Docker => ({ code: 30, image: null, box: null, volume: 0, lost: 0, stale: false, said: 'Nothing built yet.' });
export function act(d: Docker, a: Action): Docker {
  if (a === 'edit') {
    const code = d.code >= 50 ? 30 : d.code + 10;
    return { ...d, code, said: `You saved the file on your computer with a default STOP_CM of ${code}. The image has not changed.` };
  }
  if (a === 'build') return { ...d, image: d.code, said: `Built an image holding a default STOP_CM of ${d.code}.` };
  if (a === 'remove') {
    if (!d.box) return { ...d, said: 'There is no container to remove.' };
    const gone = d.box.own;
    return { ...d, box: null, lost: d.lost + gone, said: gone ? `Removed the container, and ${gone} log line inside it is gone.` : 'Removed the container. It held no log of its own.' };
  }
  if (d.image === null) return { ...d, said: 'No image yet. Press Build first.' };
  if (d.box) return { ...d, said: 'A container called wall already exists. Remove it first.' };
  const volume = a === 'run-volume';
  const total = volume ? d.volume + 1 : 1;
  return {
    ...d,
    box: { stop: d.image, volume, own: volume ? 0 : 1 },
    volume: volume ? total : d.volume,
    stale: d.stale || d.image !== d.code,
    said: `The container stopped at ${d.image} cm. The log it can see holds ${total} ${total === 1 ? 'line' : 'lines'}.`,
  };
}
