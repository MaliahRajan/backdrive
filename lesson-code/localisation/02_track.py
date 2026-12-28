import math
from _mcl import run

print("steps  odometry error  filter error")
for steps in (1, 10, 20, 30, 52):
    r = run("S" * steps, n=500, known=True)
    drift = math.hypot(r["odom"][0] - r["truth"][0], r["odom"][1] - r["truth"][1])
    print(f"{steps:5d}  {drift:11.0f} cm  {r['error']:9.0f} cm")
