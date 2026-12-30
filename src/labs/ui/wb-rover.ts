import { exploded } from '../exploded';
import { met, tasks } from '../goals/wb-rover';
import { rover } from '../logic/workbench-robots';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  let pass: (id: string) => void = () => {};
  exploded(el, rover, (task, picked) => met({ task, picked }).forEach(pass));
  pass = missions(el, 'wb-rover', tasks);
}
