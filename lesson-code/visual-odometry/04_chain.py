"""Add up many estimated steps. Each has a small error."""
import numpy as np


def walk(steps, turn_bias, turn_noise, length_error, seed):
    rng = np.random.default_rng(seed)
    x, y, heading = 0.0, 0.0, 0.0
    for _ in range(steps):
        heading += np.radians(turn_bias + rng.normal(0, turn_noise))
        length = 0.1 * (1 + length_error)
        x += length * np.cos(heading)
        y += length * np.sin(heading)
    return x, y, np.degrees(heading)


print("a straight drive, estimated in steps of 10 cm")
for name, bias, noise, scale in [("random turn error 0.2 deg", 0.0, 0.2, 0.0),
                                 ("steady turn error 0.1 deg", 0.1, 0.0, 0.0),
                                 ("length 2 % too long", 0.0, 0.0, 0.02)]:
    print(name)
    for steps in (100, 200, 400):
        x, y, heading = walk(steps, bias, noise, scale, seed=5)
        miss = np.hypot(x - 0.1 * steps, y)
        print(f"   after {0.1 * steps:3.0f} m: {miss:5.2f} m out, heading {heading:5.1f} deg")
