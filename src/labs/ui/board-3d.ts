import { exploded } from '../exploded';
import { met, tasks } from '../goals/board-3d';
import { board } from '../logic/assemblies';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  let pass: (id: string) => void = () => {};
  exploded(el, board, (task, picked) => met({ task, picked }).forEach(pass));
  pass = missions(el, 'board-3d', tasks);
}
