/** Sizing maths for the "Choosing a motor" lesson. Mirrors lesson-code/choosing-motor. */
export const G = 9.81;
export const SWEEP = Math.PI / 2;

export function needs(mass = 0.5, length = 0.2, moveTime = 0.8) {
  const speed = (2 * SWEEP) / moveTime;
  const accel = (4 * SWEEP) / moveTime ** 2;
  const hold = mass * G * length;
  const spinUp = mass * length ** 2 * accel;
  return { speed, accel, hold, spinUp, peak: hold + spinUp };
}

/** maxon EC 45 flat 70 W, 24 V (part 651614). Gearbox efficiency is an assumption. */
export const MOTOR = { cont: 0.134, stall: 1.69, free: (5600 * 2 * Math.PI) / 60, kt: 0.0404, r: 0.573, rotor: 181e-7, thermal: 2.55 + 6.64, eta: 0.8 };

export function holdLevel(ratio: number, hold: number) {
  const eta = ratio === 1 ? 1 : MOTOR.eta;
  const amps = hold / (ratio * eta) / MOTOR.kt;
  let r = MOTOR.r, temp = 25;
  for (let i = 0; i < 200; i++) {
    temp = 25 + amps ** 2 * r * MOTOR.thermal;
    r = MOTOR.r * (1 + 0.0039 * (Math.min(temp, 1000) - 25));
  }
  return { amps, watts: amps ** 2 * r, temp };
}

export function geared(ratio: number, mass: number, length: number, moveTime: number) {
  const n = needs(mass, length, moveTime);
  const cont = MOTOR.cont * ratio * MOTOR.eta;
  const peak = MOTOR.stall * ratio * MOTOR.eta;
  const free = MOTOR.free / ratio;
  return {
    need: n, cont, peak, free,
    ok: {
      continuous: cont >= 1.3 * n.hold,
      peak: peak >= 1.5 * n.peak,
      speed: peak * (1 - n.speed / free) >= n.peak,
    },
    rotorShare: (ratio ** 2 * MOTOR.rotor) / (mass * length ** 2),
    temp: holdLevel(ratio, n.hold).temp,
  };
}
