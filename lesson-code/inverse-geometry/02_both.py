"""Both solutions for one target, each checked with forward kinematics."""
from math import atan2, cos, degrees, sin, sqrt

L1, L2 = 0.20, 0.15


def inverse(x, y, bend):
    c = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    s = bend * sqrt(1 - c * c)
    t2 = atan2(s, c)
    t1 = atan2(y, x) - atan2(L2 * s, L1 + L2 * c)
    return t1, t2


def forward(t1, t2):
    return (L1 * cos(t1) + L2 * cos(t1 + t2), L1 * sin(t1) + L2 * sin(t1 + t2))


target = (0.173, 0.250)
for name, bend in [("elbow down", 1), ("elbow up", -1)]:
    t1, t2 = inverse(*target, bend)
    x, y = forward(t1, t2)
    print(f"{name:10s} t1 {degrees(t1):5.1f}  t2 {degrees(t2):6.1f}  elbow height {L1 * sin(t1):.3f}  check ({x:.3f}, {y:.3f})")
