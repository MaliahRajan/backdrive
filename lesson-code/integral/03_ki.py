import math
from importlib import import_module

hold = import_module("02_hold")
KP = 5.0
limit = KP * hold.FRICTION / hold.INERTIA
print(f"predicted limit: Ki below {limit:.1f}")

for ki in [1, 4, 10, 15]:
    trace = hold.simulate(KP, ki, seconds=12.0)
    early = max(abs(a) for t, a, *_ in trace if 2 < t <= 4)
    late = max(abs(a) for t, a, *_ in trace if t > 10)
    print(f"Ki {ki:2d}: worst error {math.degrees(early):5.1f} deg at 2-4 s, "
          f"{math.degrees(late):5.1f} deg at 10-12 s")
