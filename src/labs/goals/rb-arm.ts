import { ARM_LIMIT, armTorque, type Arm } from '../logic/basics';

export const tasks = [
  { id: 'drop', task: 'Overload it: make the arm drop the load.' },
  { id: 'heavy', task: 'Hold 1 kg or more with the arm level.' },
  { id: 'reach', task: 'Hold a load with a level arm of 0.3 m or longer.' },
  { id: 'tilt', task: 'Hold something that would be too heavy with the arm level.' },
];
export function met(arm: Arm): string[] {
  const holds = armTorque(arm) <= ARM_LIMIT;
  return [!holds && 'drop', holds && arm.angle === 0 && arm.mass >= 1 && 'heavy', holds && arm.angle === 0 && arm.length >= 0.3 && 'reach',
    holds && armTorque({ ...arm, angle: 0 }) > ARM_LIMIT && 'tilt'].filter(Boolean) as string[];
}
