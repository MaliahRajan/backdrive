"""Torque about the shoulder from a push on the hand: r cross F."""
import numpy as np

r = np.array([0.173, 0.250, 0.0])     # shoulder to hand, in metres


def torque(force):
    return np.cross(r, force)


pushes = {
    "left and up  ": np.array([-3.0, 2.0, 0.0]),
    "right        ": np.array([4.0, 0.0, 0.0]),
    "straight out ": 10.0 * r / np.linalg.norm(r),
}
for name, force in pushes.items():
    z = torque(force)[2]
    z = 0.0 if abs(z) < 1e-9 else z   # rounding dust, not a real torque
    print(f"push {name} {np.linalg.norm(force):5.2f} N  torque z {z:+.3f} N m")
