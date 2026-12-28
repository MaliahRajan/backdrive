"""What happens at the edge of the reach, and past it."""
from math import acos, cos, hypot, radians, sin

L1, L2 = 0.20, 0.15


def cosine(x, y):
    return (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)


# A target taken from forward kinematics: the arm straight, pointing at 1 degree.
x, y = 0.35 * cos(radians(1)), 0.35 * sin(radians(1))
c = cosine(x, y)
print("arm straight, cos(t2) =", repr(c))
try:
    acos(c)
except ValueError:
    print("acos refuses it")

for x, y in [(x, y), (0.45, 0.20)]:
    c = cosine(x, y)
    verdict = "accept" if abs(c) <= 1 + 1e-9 else "REFUSE"
    t2 = acos(max(-1.0, min(1.0, c)))          # clamped
    reach = hypot(L1 + L2 * cos(t2), L2 * sin(t2))
    print(f"({x:.2f}, {y:.2f})  {verdict}  a clamped answer ends {abs(hypot(x, y) - reach):.3f} m short")
