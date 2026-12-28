"""Two ways a correct-looking table goes wrong."""
import numpy as np

from _dh import chain, dh, rot_x, rot_z, shift, show

# 1. The same four numbers, multiplied in a different order (theta and d first).
row = (90, 0.20, 0.10, 30)
alpha, a, d, theta = row
other = rot_z(theta) @ shift(z=d) @ shift(x=a) @ rot_x(alpha)
print("our order, origin:  ", show(dh(*row)[:3, 3]))
print("other order, origin:", show(other[:3, 3]))

# 2. Two joint axes meant to be parallel, 0.20 m apart, but leaning towards each other.
for tilt in (1.0, 0.1, 0.01):
    meet = 0.20 / np.tan(np.radians(tilt))
    print(f"axes lean {tilt:5.2f} deg: they cross {meet:8.1f} m up, so d jumps from 0 to about that")
