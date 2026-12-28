"""One instant of a fast move, split into its three parts, and a shortcut that fails."""
import numpy as np
from _arm2 import accelerations, gravity_torque, mass_matrix, torques, velocity_torque

q = np.radians([30, 60])
w = np.array([4.0, 4.0])            # rad/s
a = np.array([8.0, -4.0])           # rad/s2

M = mass_matrix(q[1])
print("                   shoulder   elbow  (N m)")
for name, part in [("mass matrix", M @ a), ("velocity", velocity_torque(q[1], *w)), ("gravity", gravity_torque(*q)), ("total", torques(q, w, a))]:
    print(f"{name:16s}  {part[0]:8.4f}  {part[1]:8.4f}")

# Shortcut: treat each joint as alone, with one inertia, and forget the velocity torques.
short = np.diag(M) * a + gravity_torque(*q)
got = accelerations(q, w, short)
print(f"wanted accelerations {a[0]:.1f}, {a[1]:.1f}")
print(f"shortcut gives       {got[0]:.1f}, {got[1]:.1f} rad/s2")
