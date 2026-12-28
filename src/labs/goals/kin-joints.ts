import { fitted, handFreedoms, type Kind } from '../logic/kin-arm';

export interface Build { slots: Kind[]; counted: boolean }
export const tasks = [
  { id: 'area', task: 'With just two joints, one that turns and one that slides, let the hand cover a patch.' },
  { id: 'line', task: 'Find the failure: two motors, but the hand can only move along one line.' },
  { id: 'full', task: 'With three joints, at least one of them sliding, set the position and the direction of the hand separately.' },
  { id: 'stiff', task: 'Fit three motors and still leave the hand unable to turn.' },
];
export function met({ slots, counted }: Build): string[] {
  if (!counted) return [];
  const joints = fitted(slots);
  const { position, pose } = handFreedoms(slots);
  const turns = joints.filter((k) => k === 'turn').length;
  return [
    joints.length === 2 && turns === 1 && position === 2 && 'area',
    joints.length === 2 && position === 1 && 'line',
    joints.length === 3 && turns < 3 && pose === 3 && 'full',
    joints.length === 3 && turns === 0 && 'stiff',
  ].filter(Boolean) as string[];
}
