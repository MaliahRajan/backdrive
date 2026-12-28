"""Cross products in 3D. x is right, y is away across the table, z is straight up."""
import numpy as np

x = np.array([1, 0, 0])
y = np.array([0, 1, 0])
print("x cross y       ", np.cross(x, y))
print("y cross x       ", np.cross(y, x))
print("x cross x       ", np.cross(x, x))

# Three corners of a tilted tray, in metres.
p = np.array([0.0, 0.0, 0.00])
q = np.array([0.3, 0.0, 0.00])
r = np.array([0.0, 0.2, 0.05])
n = np.cross(q - p, r - p)
unit = n / np.linalg.norm(n)
tilt = np.degrees(np.arccos(unit[2]))
print(f"tray faces       ({unit[0]:.3f}, {unit[1]:.3f}, {unit[2]:.3f})")
print(f"tilted by        {tilt:.1f} degrees")
