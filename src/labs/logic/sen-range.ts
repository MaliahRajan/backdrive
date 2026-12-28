/** The maths behind the distance-sensor lab. tests/unit/sen-range.test.ts checks it against lesson-code/range-sensors/. */
export const speedOfSound = (celsius: number) => 331 * Math.sqrt(1 + celsius / 273);
export const distanceCm = (echoUs: number, celsius: number) => (speedOfSound(celsius) * echoUs) / 1e6 / 2 * 100;

/** A made-up, simplified pair of sensors. Angles in degrees, distances in cm. */
export const HALF_BEAM = 15;
export const LIDAR_MAX_TILT = 75;
export const BOX = { distance: 60, bearing: 12 };

export interface Ping { sensor: 'sonar' | 'lidar'; d: number; tilt: number; box: boolean; air: number; assumed: number }
/** The distance reported, or Infinity when no echo comes back. */
export function ping({ sensor, d, tilt, box, air, assumed }: Ping) {
  if (sensor === 'lidar') return tilt <= LIDAR_MAX_TILT ? d : Infinity;
  const echoes = [tilt <= HALF_BEAM ? d : Infinity, box && BOX.bearing <= HALF_BEAM && BOX.distance < d ? BOX.distance : Infinity];
  const nearest = Math.min(...echoes);
  return (nearest * speedOfSound(assumed)) / speedOfSound(air);
}

export const encode = (p: Ping) => [p.sensor, p.d, p.tilt, Number(p.box), p.air, p.assumed].join('|');
export function decode(s: string): Ping {
  const [sensor, d, tilt, box, air, assumed] = s.split('|');
  return { sensor: sensor as Ping['sensor'], d: Number(d), tilt: Number(tilt), box: box === '1', air: Number(air), assumed: Number(assumed) };
}
