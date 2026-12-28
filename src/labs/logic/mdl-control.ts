/** A small model of a controller manager for one elbow joint. Angles in degrees. Not ros2_control. */
export type Act = 'jsb' | 'fwd' | 'jtc' | 'send40' | 'send200' | 'goal';
export const LIMIT = 120;
export interface Arm {
  on: { jsb: boolean; fwd: boolean; jtc: boolean };
  angle: number;
  said: string;
  refused: boolean;
  blind: boolean; // the joint moved with nothing reporting it
  seen: boolean; // reached 40 with the report on
  handover: boolean; // moved by one controller, later by the other
}
export const fresh = (): Arm => ({ on: { jsb: false, fwd: false, jtc: false }, angle: 0, said: 'No controller is active.', refused: false, blind: false, seen: false, handover: false });
const names = { jsb: 'joint_state_broadcaster', fwd: 'the forward controller', jtc: 'the trajectory controller' };

export function replay(log: Act[]): Arm {
  const a = fresh();
  let movedByForward = false;
  const move = (to: number, asked: number) => {
    const moved = to !== a.angle;
    a.angle = to;
    if (moved && !a.on.jsb) a.blind = true;
    a.said = to === asked ? `The elbow goes to ${to}°.` : `You asked for ${asked}°. The limit holds the command at ${to}°.`;
    return moved;
  };
  for (const act of log) {
    if (act === 'jsb' || act === 'fwd' || act === 'jtc') {
      const other = act === 'fwd' ? 'jtc' : act === 'jtc' ? 'fwd' : null;
      if (a.on[act]) {
        a.on[act] = false;
        a.said = `Deactivated ${names[act]}.`;
      } else if (other && a.on[other]) {
        a.refused = true;
        a.said = `Refused: ${names[other]} already holds elbow/position.`;
      } else {
        a.on[act] = true;
        a.said = `Activated ${names[act]}.`;
      }
    } else if (act === 'goal') {
      if (a.on.jtc) {
        if (move(-30, -30) && movedByForward) a.handover = true;
      } else a.said = 'The trajectory controller is not active, so the goal is not carried out.';
    } else if (a.on.fwd) {
      const asked = act === 'send40' ? 40 : 200;
      if (move(Math.min(LIMIT, asked), asked)) movedByForward = true;
    } else a.said = 'The forward controller is not active. The message changes nothing.';
    if (a.on.jsb && a.on.fwd && a.angle === 40) a.seen = true;
  }
  return a;
}
