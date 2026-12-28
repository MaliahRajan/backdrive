/** A two-link flat arm as a description file states it, compared with the arm itself. Angles in degrees. */
export interface File { elbowX: number; axis: number; shapeX: number; limit: number }
export interface Check extends File { q1: number; q2: number }
/** The real arm: links of 0.20 and 0.15 m, a shape centred 0.10 m along the upper arm, an elbow that stops at 2.1 rad. */
export const REAL: File = { elbowX: 0.2, axis: 1, shapeX: 0.1, limit: 2.1 };
export const FOREARM = 0.15;
const rad = (d: number) => (d * Math.PI) / 180;

export function pose(f: File, q1: number, q2: number) {
  const stop = (f.limit * 180) / Math.PI;
  const used = Math.max(-stop, Math.min(stop, q2));
  const a = rad(q1), b = a + rad(f.axis * used);
  const elbow = { x: f.elbowX * Math.cos(a), y: f.elbowX * Math.sin(a) };
  const hand = { x: elbow.x + FOREARM * Math.cos(b), y: elbow.y + FOREARM * Math.sin(b) };
  return { elbow, hand, used };
}

export function compare(c: Check) {
  const file = pose(c, c.q1, c.q2), real = pose(REAL, c.q1, c.q2);
  const mm = Math.hypot(file.hand.x - real.hand.x, file.hand.y - real.hand.y) * 1000;
  return {
    mm,
    agree: mm < 0.5,
    shapeRight: Math.abs(c.shapeX - REAL.shapeX) < 1e-9,
    fileRight: Math.abs(c.elbowX - REAL.elbowX) < 1e-9 && c.axis === REAL.axis && Math.abs(c.shapeX - REAL.shapeX) < 1e-9 && Math.abs(c.limit - REAL.limit) < 1e-9,
  };
}

/** The lines of the file that the lab's choices change. */
export function snippet(f: File): string {
  return `<link name="upper_arm">
  <visual>
    <origin xyz="${f.shapeX.toFixed(2)} 0 0"/>
    <geometry><box size="0.20 0.03 0.03"/></geometry>
  </visual>
</link>
<joint name="elbow" type="revolute">
  <origin xyz="${f.elbowX.toFixed(2)} 0 0"/>
  <axis xyz="0 0 ${f.axis}"/>
  <limit lower="-${f.limit}" upper="${f.limit}" effort="1.0" velocity="3.0"/>
</joint>`;
}
