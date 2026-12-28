"""Two arms from their tables, checked against trigonometry."""
import numpy as np

from _dh import chain, show

#            alpha   a      d     theta


def flat(t1, t2):
    return [(0, 0.00, 0.0, t1), (0, 0.20, 0.0, t2), (0, 0.15, 0.0, 0)]


def waist(t1, t2, t3):
    return [(0, 0.00, 0.10, t1), (90, 0.00, 0.0, t2), (0, 0.20, 0.0, t3), (0, 0.15, 0.0, 0)]


print("flat arm at 30, 60:   ", show(chain(flat(30, 60))[:3, 3]))
for angles in [(0, 30, 60), (90, 30, 60), (45, 90, -90)]:
    t1, t2, t3 = np.radians(angles)
    r = 0.20 * np.cos(t2) + 0.15 * np.cos(t2 + t3)
    z = 0.10 + 0.20 * np.sin(t2) + 0.15 * np.sin(t2 + t3)
    by_hand = (r * np.cos(t1), r * np.sin(t1), z)
    print(f"waist arm at {str(angles):12s} table {show(chain(waist(*angles))[:3, 3])}  triangles {show(by_hand)}")
