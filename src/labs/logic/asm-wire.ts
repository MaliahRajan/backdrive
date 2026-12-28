/** Wire and contact resistance. tests/unit/asm.test.ts checks these against lesson-code/wiring-connectors/. */
export const GAUGES = [20, 22, 24, 26, 28, 30] as const;
export const COPPER = 1.68e-8; // ohm metres at 20 °C
export const SUPPLY = 5;
export const SERVO_MIN = 3.7;
export const GOOD = 0.01, POOR = 0.2; // ohms per contact, chosen for the model

/** Cross-section of a solid conductor of this AWG size, in mm². */
export const area = (awg: number) => (Math.PI / 4) * (0.127 * 92 ** ((36 - awg) / 39)) ** 2;
export const ohmPerMetre = (awg: number) => COPPER / (area(awg) * 1e-6);

export interface Run { awg: number; length: number; amps: number; poor: boolean }
/** Out along one wire and back along the other, through four contacts, one of which may be poor. */
export function feed({ awg, length, amps, poor }: Run) {
  const wire = 2 * length * ohmPerMetre(awg);
  const contacts = 4 * GOOD + (poor ? POOR - GOOD : 0);
  const lost = amps * (wire + contacts);
  return { ohms: wire + contacts, lost, end: Math.max(0, SUPPLY - lost), heat: amps * amps * (wire + contacts) };
}

/** A lead under test carries `LOAD` amps. Six places to put the meter across. */
export const LOAD = 2;
export const PIECES = ['Plus contact at the supply', 'Red wire', 'Plus contact at the motor', 'Minus contact at the motor', 'Black wire', 'Minus contact at the supply'] as const;
const WIRE = 0.5 * ohmPerMetre(22);
export const reading = (piece: number, bad: number) => LOAD * (piece === 1 || piece === 4 ? WIRE : GOOD) + (piece === bad ? LOAD * (POOR - GOOD) : 0);
/** Only contacts can be the bad one in this model. */
export const BADS = [0, 2, 3, 5] as const;
