import { exploded } from '../exploded';
import { met, tasks } from '../goals/actuator-3d';
import { actuator } from '../logic/assemblies';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  let pass: (id: string) => void = () => {};
  exploded(el, actuator, (task, picked) => met({ task, picked }).forEach(pass));
  pass = missions(el, 'actuator-3d', tasks);
}
