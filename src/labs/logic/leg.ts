/** Two-link planar leg: hip then knee. Angles in degrees, 0 = straight down. */
export interface Leg { thigh: number; shin: number; hip: number; knee: number; kneeMin: number; kneeMax: number }
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rad = (d: number) => (d * Math.PI) / 180;
export function solve(l: Leg) {
  const knee = clamp(l.knee, l.kneeMin, l.kneeMax);
  const k = { x: l.thigh * Math.sin(rad(l.hip)), z: -l.thigh * Math.cos(rad(l.hip)) };
  const f = { x: k.x + l.shin * Math.sin(rad(l.hip + knee)), z: k.z - l.shin * Math.cos(rad(l.hip + knee)) };
  return { knee: k, foot: f, kneeAngle: knee };
}
const m = (v: number) => v.toFixed(3);
export function mjcf(l: Leg): string {
  return `<mujoco model="leg">
  <worldbody>
    <body name="thigh" pos="0 0 0.3">
      <joint name="hip" type="hinge" axis="0 -1 0" range="-90 90"/>
      <geom type="capsule" fromto="0 0 0  0 0 -${m(l.thigh)}" size="0.012"/>
      <body name="shin" pos="0 0 -${m(l.thigh)}">
        <joint name="knee" type="hinge" axis="0 -1 0" range="${l.kneeMin} ${l.kneeMax}"/>
        <geom type="capsule" fromto="0 0 0  0 0 -${m(l.shin)}" size="0.010"/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position name="hip" joint="hip" kp="0.55" forcerange="-0.96 0.96"/>
    <position name="knee" joint="knee" kp="0.55" forcerange="-0.96 0.96"/>
  </actuator>
</mujoco>`;
}
