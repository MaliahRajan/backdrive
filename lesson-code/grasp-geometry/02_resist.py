"""The box is held by two side pads. How much extra push can friction answer?"""
from math import sqrt

mass, mu = 0.2, 0.6
weight = mass * 9.81

for squeeze in [2, 5, 10]:
    limit = 2 * mu * squeeze                 # both pads together, any direction along the face
    spare = sqrt(limit ** 2 - weight ** 2)   # sideways push, at right angles to the weight
    down = limit - weight                    # extra push straight down
    print(f"squeeze {squeeze:2d} N: friction up to {limit:4.1f} N, "
          f"extra down {down:4.1f} N, sideways {spare:4.1f} N")
