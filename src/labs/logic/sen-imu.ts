/** The maths behind the IMU lab. tests/unit/sen-imu.test.ts checks it against lesson-code/imu/. */
export const G = 9.81;
const deg = 180 / Math.PI;

/** What a tilted accelerometer reads, in m/s², while the robot speeds up forwards at `a` on level ground. */
export function specificForce(tiltDeg: number, a: number) {
  const t = tiltDeg / deg;
  return { ax: a * Math.cos(t) + G * Math.sin(t), az: -a * Math.sin(t) + G * Math.cos(t) };
}
export const tiltFrom = (ax: number, az: number) => Math.atan2(ax, az) * deg;

export interface Measure { sensor: 'accel' | 'gyro'; tilt: number; accel: number; seconds: number; bias: number }
/** The tilt each method reports. The gyro starts from the right angle and then adds up its bias. */
export function estimate({ sensor, tilt, accel, seconds, bias }: Measure) {
  if (sensor === 'gyro') return tilt + bias * seconds;
  const { ax, az } = specificForce(tilt, accel);
  return tiltFrom(ax, az);
}

export const encode = (m: Measure) => [m.sensor, m.tilt, m.accel, m.seconds, m.bias].join('|');
export function decode(s: string): Measure {
  const [sensor, tilt, accel, seconds, bias] = s.split('|');
  return { sensor: sensor as Measure['sensor'], tilt: Number(tilt), accel: Number(accel), seconds: Number(seconds), bias: Number(bias) };
}
