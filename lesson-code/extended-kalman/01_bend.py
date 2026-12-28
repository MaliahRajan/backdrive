import math
import random

# The robot is 2 m from the origin. We are unsure of the angle, not the distance.
rng = random.Random(1)
r = 2.0

for spread_deg in [2, 10, 40]:
    spread = math.radians(spread_deg)
    xs = []
    for _ in range(100_000):
        angle = rng.gauss(0.0, spread)      # a possible angle
        xs.append(r * math.cos(angle))      # where that puts x
    mean = sum(xs) / len(xs)

    straight = r * math.cos(0.0)            # the curve pushed through the mean only
    print(f"angle spread {spread_deg:2d} deg: straight-line answer x = {straight:.3f}, "
          f"real average x = {mean:.3f}, gap {100 * (straight - mean):5.1f} cm")
