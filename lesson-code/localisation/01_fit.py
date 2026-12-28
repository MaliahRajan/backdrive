import math
from _mcl import Random, START, likelihood, scan_from

scan = scan_from(START, Random(7))
x, y, heading = START
print("scan:", ", ".join(f"{math.degrees(a):.0f}deg {d:.0f}cm" for a, d in scan))
for name, pose in (("the true pose", START),
                   ("20 cm to the side", (x, y + 20, heading)),
                   ("turned by 0.3 rad", (x, y, heading + 0.3)),
                   ("in the right room", (x + 240, y, heading))):
    print(f"{name:18s} fit {likelihood(pose, scan):.6f}")
