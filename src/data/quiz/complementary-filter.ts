import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The angle is 20°, the gyro reads 100°/s, the time step is 0.01 s, the accelerometer says 25° and α = 0.95. What is the new angle?", right: "21.2°", wrong: ["21.25°", "24.8°", "20.25°"], why: "The gyro side is 21°. The gap to 25° is 4°, and 5% of it is 0.2°, giving 21.2°. The value 21.25° blends the old angle and forgets the gyro until afterwards." },
    { q: "The loop runs every 0.02 s and you want a time constant of 1 s. What is α, to three decimals?", right: "0.980", wrong: ["0.020", "0.990", "0.500"], why: "α = τ / (τ + time step) = 1 / 1.02 = 0.980. The value 0.990 is what a 0.01 s step would need." },
    { q: "A gyro side of 175° and a reading of −175° are blended by closing 50% of the gap, the short way. What comes out?", right: "180°, the same direction as −180°", wrong: ["0°", "87.5°", "170°"], why: "The plain gap is −350°. Adding 360 makes it +10°, and half of that moves 175° to 180°. The plain average, 0°, points the opposite way." },
  ],
  check: [
    { q: "A filter with τ = 4 s is fed by a gyro with a constant bias of 0.5°/s on a still robot. Where does the error settle?", right: "About 2°", wrong: ["About 0.5°", "It grows without limit", "About 8°"], why: "The pull towards the accelerometer balances the bias when the error is bias times τ, which is 2°." },
    { q: "Why can a check on the total size of the accelerometer reading miss a gentle forward push?", right: "A small push at right angles to gravity hardly changes the length of the sum", wrong: ["A forward push does not reach the accelerometer", "The gyro cancels the push before the check", "The low-pass has already removed it"], why: "For a level robot at 1 m/s² the total is 9.86 instead of 9.81, although the false tilt is nearly 6°." },
    { q: "What happens to a complementary filter during a long, steady acceleration?", right: "It slowly takes on the accelerometer's false tilt", wrong: ["It ignores the acceleration completely", "It doubles the gyro bias", "It resets the angle to zero"], why: "A lasting error is slow, and slow changes are what the accelerometer side lets through." },
  ],
} satisfies LessonQuiz;
