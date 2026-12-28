"""One decision of the planner, close to a bag on the floor."""
from dwa import BAG, WALLS, judge, window

pose = (1.17, 1.5, 0.0)         # 28 cm from the bag, facing it
v, w = 0.2, 0.0                 # what the robot is doing now
target = (3.0, 1.5)

results = []
for a, b in window(v, w):
    score, _ = judge(pose, a, b, target, WALLS + [BAG], 1.5, 1.0, 1.0, 1.0)
    results.append((a, b, score))

safe = [r for r in results if r[2] is not None]
print(f"choices: {len(results)}, rejected: {len(results) - len(safe)}")
print("  v m/s  w rad/s   score")
for a, b, score in sorted(safe, key=lambda r: -r[2])[:4]:
    print(f"  {a:5.2f}  {b:7.2f}  {score:6.3f}")
print("straight on at 0.20 m/s:", "rejected" if (0.2, 0.0, None) in results else "allowed")
