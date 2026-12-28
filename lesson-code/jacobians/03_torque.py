"""Holding a weight: joint torques are the transpose of J times the force."""
import numpy as np

from _arm import jacobian

force = np.array([0.0, 0.5 * 9.81])           # push up on a 0.5 kg load, newtons
print("elbow   shoulder torque   elbow torque  (N·m), shoulder at 0 deg")
for elbow in (0, 60, 90, 150, 180):
    q = np.radians([0.0, elbow])
    torque = jacobian(q).T @ force
    print(f"{elbow:4d}   {torque[0] + 0.0:10.3f}   {torque[1] + 0.0:14.3f}")

# Check: power in at the joints equals power out at the hand.
q = np.radians([40.0, 70.0])
J = jacobian(q)
speeds = np.array([0.3, -0.8])
print()
print("power at joints:", round(float((J.T @ force) @ speeds), 6), "W")
print("power at hand:  ", round(float(force @ (J @ speeds)), 6), "W")
