"""An independent check: find each link's acceleration from its positions, then apply
force = mass x acceleration and add up the torques about each joint."""
import numpy as np
from _arm2 import C1, C2, G, I1, I2, L1, M1, M2, torques

q = np.radians([30, 60])
w = np.array([4.0, 4.0])
a = np.array([8.0, -4.0])


def places(t):
    """Elbow, middle of link 1 and middle of link 2 at time t."""
    t1, t2 = q + w * t + 0.5 * a * t**2
    u1 = np.array([np.cos(t1), np.sin(t1)])
    u2 = np.array([np.cos(t1 + t2), np.sin(t1 + t2)])
    return L1 * u1, C1 * u1, L1 * u1 + C2 * u2


def cross(r, f):
    return r[0] * f[1] - r[1] * f[0]


h = 1e-4
before, now, after = places(-h), places(0), places(h)
elbow = now[0]
acc1 = (after[1] - 2 * now[1] + before[1]) / h**2
acc2 = (after[2] - 2 * now[2] + before[2]) / h**2
# The force each link needs from its joints and motors: mass x (acceleration - gravity).
f1 = M1 * (acc1 - np.array([0, -G]))
f2 = M2 * (acc2 - np.array([0, -G]))
spin1, spin2 = I1 * a[0], I2 * (a[0] + a[1])

tau2 = cross(now[2] - elbow, f2) + spin2
tau1 = cross(now[1], f1) + spin1 + cross(now[2], f2) + spin2
print(f"from forces:    {tau1:.4f}  {tau2:.4f} N m")
t = torques(q, w, a)
print(f"from equations: {t[0]:.4f}  {t[1]:.4f} N m")
