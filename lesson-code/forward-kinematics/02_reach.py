"""How far is the hand from the shoulder, and how much does a small angle error move it?"""
from math import cos, dist, hypot, radians, sin

L1, L2 = 0.20, 0.15


def hand(t1, t2):
    a, b = radians(t1), radians(t1 + t2)
    return (L1 * cos(a) + L2 * cos(b), L1 * sin(a) + L2 * sin(b))


for t2 in (0, 60, 90, 120, 180):
    print(f"elbow {t2:3d} deg: {hypot(*hand(30, t2)):.3f} m from the shoulder")

for name, t1, t2 in [("shoulder", 31, 60), ("elbow", 30, 61)]:
    print(f"1 deg extra at the {name}: hand moves {1000 * dist(hand(30, 60), hand(t1, t2)):.1f} mm")
