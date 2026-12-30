import { exploded } from '../exploded';
import { met, tasks } from '../goals/wb-dog';
import { dog } from '../logic/workbench-robots';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  let pass: (id: string) => void = () => {};
  exploded(el, dog, (task, picked) => met({ task, picked }).forEach(pass));
  pass = missions(el, 'wb-dog', tasks);
}
