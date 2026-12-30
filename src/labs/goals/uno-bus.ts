export interface State { program: string; garbled: boolean; temp: boolean; silent: boolean; found: boolean }
export const tasks = [
  { id: 'garbled', task: 'Set the monitor to the wrong speed and see “hello robot” turn to rubbish.' },
  { id: 'read', task: 'Read the temperature from the sensor.' },
  { id: 'silent', task: 'Run the program with the wrong address and get no answer.' },
  { id: 'found', task: 'Use the scan to find which address the sensor has.' },
];
export function met(s: State): string[] {
  return [
    s.program === 'hello' && s.garbled && 'garbled',
    s.program === 'temp' && s.temp && 'read',
    s.program === 'wrong' && s.silent && 'silent',
    s.program === 'scan' && s.found && 'found',
  ].filter(Boolean) as string[];
}
