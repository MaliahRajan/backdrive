import math
import random

KD = 0.35                          # N·m per rad/s
COUNT = 2 * math.pi / 4096         # one step of a 12-bit encoder, in radians
SIGMA = 0.001                      # extra random noise on each reading, rad (assumed)


def readings(period, seconds=2.0, seed=1):
    """The joint is perfectly still at 0; only the sensor moves."""
    rng = random.Random(seed)
    return [round(rng.gauss(0, SIGMA) / COUNT) * COUNT for _ in range(round(seconds / period) + 1)]


def d_torque(angles, period, tau=0.0):
    """The D term from successive readings, optionally smoothed with time constant tau."""
    alpha = period / (tau + period)
    speed, out = 0.0, []
    for last, now in zip(angles, angles[1:]):
        speed += alpha * ((now - last) / period - speed)
        out.append(-KD * speed)
    return out


def rms(values):
    return math.sqrt(sum(v * v for v in values) / len(values))


if __name__ == "__main__":
    print(f"one encoder count = {COUNT:.6f} rad = {math.degrees(COUNT):.3f} degrees")
    for period in [0.01, 0.005, 0.002, 0.001]:
        flick = KD * COUNT / period
        noise = rms(d_torque(readings(period, seconds=20.0), period))
        print(f"loop {period * 1000:2.0f} ms: one count flicker gives {flick:.3f} N·m, "
              f"noisy sensor gives {noise:.3f} N·m rms")
