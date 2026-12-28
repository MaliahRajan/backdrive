"""Joint angles for each stop of a pick and place, and what happens between two stops."""
from math import acos, atan2, cos, degrees, sin

L1, L2 = 0.20, 0.15
HANG = 0.08          # the gripper points down: the grasp point is 8 cm below the wrist


def joints(x, y):
    """Angles that put the grasp point at (x, y), elbow up."""
    wx, wy = x, y + HANG
    c = (wx * wx + wy * wy - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    t2 = -acos(c)
    t1 = atan2(wy, wx) - atan2(L2 * sin(t2), L1 + L2 * cos(t2))
    return t1, t2


def grasp_point(t1, t2):
    return L1 * cos(t1) + L2 * cos(t1 + t2), L1 * sin(t1) + L2 * sin(t1 + t2) - HANG


STOPS = [("above the box", 0.22, 0.10), ("at the box", 0.22, 0.02), ("lifted", 0.22, 0.10),
         ("above the tray", 0.12, 0.10), ("at the tray", 0.12, 0.02)]

if __name__ == "__main__":
    print("stop             shoulder   elbow    wrist")
    for name, x, y in STOPS:
        t1, t2 = joints(x, y)
        wrist = -90 - degrees(t1) - degrees(t2)     # keeps the jaws pointing down
        print(f"{name:15s} {degrees(t1):7.1f}° {degrees(t2):7.1f}° {wrist:7.1f}°")

    # Move straight from "above the box" to "at the box" by sharing the joint change evenly.
    a, b = joints(0.22, 0.10), joints(0.22, 0.02)
    print("\nshare  grasp point x (should stay 22.0 cm)")
    for i in range(5):
        s = i / 4
        x, y = grasp_point(a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1]))
        print(f"{s:4.2f}   {x * 100:5.1f} cm at height {y * 100:4.1f} cm")
