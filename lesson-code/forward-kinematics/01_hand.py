"""Forward kinematics of the two-link arm."""
from math import cos, radians, sin

L1, L2 = 0.20, 0.15


def forward(t1, t2):
    elbow = (L1 * cos(t1), L1 * sin(t1))
    hand = (elbow[0] + L2 * cos(t1 + t2), elbow[1] + L2 * sin(t1 + t2))
    return elbow, hand


print(" t1   t2     elbow              hand")
for a, b in [(0, 0), (30, 60), (45, 45), (90, -90), (-10, 90)]:
    (ex, ey), (hx, hy) = forward(radians(a), radians(b))
    print(f"{a:3d} {b:4d}   ({ex:.3f}, {ey + 0.0:6.3f})   ({hx:.3f}, {hy:.3f})")
