import { matches, picture, reference, type Scene } from '../logic/vis-pinhole';

export const tasks = [
  { id: 'fake', task: 'With the same focal length, make a ball of another size look just like the dashed one.' },
  { id: 'lens', task: 'Move the 7 cm ball to 2 m or more, then change the lens until it matches the dashed one.' },
  { id: 'behind', task: 'Break it: with the ball behind the camera, make its pixel land inside the dashed circle.' },
];
export function met(s: Scene & { taken: boolean }): string[] {
  if (!s.taken) return [];
  const same = matches(s);
  return [
    same && s.f === reference.f && s.size !== reference.size && 'fake',
    same && s.size === reference.size && s.z >= 2 && 'lens',
    s.z < 0 && Math.abs(picture(s)!.u - picture(reference)!.u) <= picture(reference)!.width / 2 && 'behind',
  ].filter(Boolean) as string[];
}
