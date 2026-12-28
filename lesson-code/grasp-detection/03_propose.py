"""Try thousands of grasps, keep those that hold, then recommend the robust ones."""
import sys
from importlib import import_module
from math import hypot

sys.dont_write_bytecode = True   # leave no cache files behind
score = import_module("01_score").score
nudged = import_module("02_robust").nudged

counts = {}
good = []
for x in range(5, 106, 5):
    for y in range(5, 106, 5):
        for angle in range(0, 180, 15):
            verdict, total, name = score(x, y, angle, 40)
            counts[verdict] = counts.get(verdict, 0) + 1
            if verdict == "holds":
                good.append((nudged(x, y, angle), total, x, y, angle, name))

print("candidates", sum(counts.values()))
for verdict, n in sorted(counts.items()):
    print(f"  {verdict:23s} {n}")

kept = []
# Most nudged copies that hold comes first. Among equals, the higher score.
for held, total, x, y, angle, name in sorted(good, key=lambda g: (-g[0], -round(g[1], 6))):
    if all(hypot(x - k[2], y - k[3]) >= 20 for k in kept):
        kept.append((held, total, x, y, angle, name))
for held, total, x, y, angle, name in kept[:4]:
    print(f"{held} of 27, score {total:.2f} at x={x:2d} y={y:2d} angle={angle:3d} on {name}")
