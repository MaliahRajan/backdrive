"""Straight in the joints is not straight at the hand."""
from math import acos, atan2, cos, degrees, hypot, sin

L1, L2 = 0.20, 0.15


def angles(x, y):
    """Inverse kinematics, elbow angle positive."""
    t2 = acos((x * x + y * y - L1**2 - L2**2) / (2 * L1 * L2))
    return atan2(y, x) - atan2(L2 * sin(t2), L1 + L2 * cos(t2)), t2


def hand(t1, t2):
    return L1 * cos(t1) + L2 * cos(t1 + t2), L1 * sin(t1) + L2 * sin(t1 + t2)


start, end = (0.25, 0.05), (-0.05, 0.25)
q0, q1 = angles(*start), angles(*end)
dx, dy = end[0] - start[0], end[1] - start[1]

print("fraction   joint route (m)     off the straight line   straight line elbow (deg)")
for s in (0, 0.25, 0.5, 0.75, 1):
    x, y = hand(q0[0] + s * (q1[0] - q0[0]), q0[1] + s * (q1[1] - q0[1]))
    off = abs((x - start[0]) * dy - (y - start[1]) * dx) / hypot(dx, dy)
    t2 = angles(start[0] + s * dx, start[1] + s * dy)[1]
    print(f"{s:6.2f}     ({x:6.3f}, {y:.3f})     {1000 * off:8.1f} mm      {degrees(t2):12.1f}")
