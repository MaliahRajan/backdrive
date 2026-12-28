"""The course joint: torque = J*a + b*w + m*g*L*cos(q). Both directions."""
import numpy as np

J, b, MGL = 0.02, 0.05, 0.981       # inertia, friction, holding torque when level


def torque(q, w, a):
    return J * a + b * w + MGL * np.cos(q)


def acceleration(q, w, tau):
    return (tau - b * w - MGL * np.cos(q)) / J


print("Torque needed (angle from level):")
for deg, w, a in [(0, 0, 0), (0, 0, 10), (60, 2, 0), (60, 2, -10)]:
    print(f"  q {deg:3d} deg, speed {w} rad/s, accel {a:3d} rad/s2: {torque(np.radians(deg), w, a):6.3f} N m")

print("Motion caused by 0.5 N m, starting at rest:")
for deg in (0, 60, 90):
    print(f"  q {deg:3d} deg: {acceleration(np.radians(deg), 0, 0.5):6.1f} rad/s2")
