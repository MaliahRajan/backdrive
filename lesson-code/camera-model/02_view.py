import numpy as np

W, f, cx = 640, 500.0, 320.0

fov = 2 * np.degrees(np.arctan((W / 2) / f))
print(f"horizontal field of view: {fov:.1f} degrees")

# A ball 7 cm across, straight ahead.
for Z in (0.25, 0.5, 1.0, 2.0):
    print(f"ball at {Z:4.2f} m covers {f * 0.07 / Z:5.1f} pixels")

# The formula on its own does not know which way is forward.
for X, Z in [(0.2, 1.0), (-0.2, -1.0)]:
    print(f"X = {X:+.1f}, Z = {Z:+.1f}  ->  u = {f * X / Z + cx:.0f}")
