/** A small model of a launch with parameters and namespaces. tests/unit/ros-launch.test.ts checks it against lesson-code/. Not ROS. */
export type Name = 'right' | 'wrong';
export type Written = '0.5' | 'text' | 'whole';
export type Second = 'none' | 'same' | 'robot2';
export interface Config { name: Name; written: Written; second: Second; own: boolean }
export const DEFAULT = 0.3;
export const FILE = 0.5;
export const OTHER = 0.8;

export interface Proc { name: string; alive: boolean; stop?: number }

/** The stop distance a driver ends up with, or undefined if it fails to start. */
export function declare(name: Name, written: Written): number | undefined {
  if (name === 'wrong') return DEFAULT;
  if (written !== '0.5') return undefined;
  return FILE;
}

export function launch(c: Config): Proc[] {
  const robot = (ns: string, own: boolean): Proc[] => {
    // A setting written in the launch file itself comes after the YAML file, so it replaces whatever the file says.
    const stop = own ? OTHER : declare(c.name, c.written);
    return [{ name: `${ns}/distance`, alive: true }, { name: `${ns}/driver`, alive: stop !== undefined, stop }];
  };
  return [...robot('', false), ...(c.second === 'none' ? [] : robot(c.second === 'same' ? '' : '/robot2', c.own))];
}
export const clashes = (p: Proc[]) => new Set(p.map((x) => x.name)).size < p.length;
