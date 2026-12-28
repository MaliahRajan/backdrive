"""Find the floor in a cloud with RANSAC, then see what is left standing on it."""
import numpy as np

rng = np.random.default_rng(4)
noise = lambda n: rng.normal(0, 0.003, n)          # 3 mm of depth noise

floor = np.stack([rng.uniform(0.2, 0.9, 1500), rng.uniform(-0.3, 0.3, 1500), noise(1500)], axis=1)
# A box from x = 45 to 55 cm, seen from the robot: only its front face and its top.
front = np.stack([0.45 + noise(200), rng.uniform(-0.08, 0.08, 200), rng.uniform(0, 0.10, 200)], axis=1)
top = np.stack([rng.uniform(0.45, 0.55, 200), rng.uniform(-0.08, 0.08, 200), 0.10 + noise(200)], axis=1)
cloud = np.concatenate([floor, front, top])

best = None
for trial in range(100):
    a, b, c = cloud[rng.choice(len(cloud), 3, replace=False)]
    normal = np.cross(b - a, c - a)
    if np.linalg.norm(normal) < 1e-9:              # three points in a line
        continue
    normal = normal / np.linalg.norm(normal)
    near = np.abs((cloud - a) @ normal) < 0.01     # within 1 cm of this plane
    if best is None or near.sum() > best.sum():
        best, best_normal = near, normal

print(f"points in the cloud      {len(cloud)}")
print(f"points on the best plane {best.sum()}")
print(f"its normal               {np.abs(best_normal).round(3)}")

left = cloud[~best]
print(f"points left over         {len(left)}")
middle = left.mean(axis=0)
print(f"mean of what is left     x = {middle[0]:.3f} m, z = {middle[2]:.3f} m")
print("middle of the real box   x = 0.500 m, z = 0.050 m")
