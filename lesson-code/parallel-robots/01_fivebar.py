"""A five-bar robot: two motors on the base, one hand."""
from math import acos, atan2, cos, degrees, dist, radians, sin, sqrt

D, A, B = 0.10, 0.17, 0.18          # motor spacing, motor links, hand links (m)
MOTORS = [(-D / 2, 0.0), (D / 2, 0.0)]


def inverse(hand):
    """Motor angles for a hand position, with both elbows bent outwards."""
    angles = []
    for (mx, my), outwards in zip(MOTORS, (1, -1)):
        r = dist((mx, my), hand)
        towards = atan2(hand[1] - my, hand[0] - mx)
        bend = acos((A * A + r * r - B * B) / (2 * A * r))
        angles.append(towards + outwards * bend)
    return angles


def forward(q1, q2):
    """Both places where the two circles of radius B meet."""
    e1, e2 = [(mx + A * cos(q), my + A * sin(q)) for (mx, my), q in zip(MOTORS, (q1, q2))]
    dx, dy = e2[0] - e1[0], e2[1] - e1[1]
    gap = sqrt(dx * dx + dy * dy)
    if gap > 2 * B:
        return []
    h = sqrt(B * B - (gap / 2) ** 2) / gap
    mid = ((e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2)
    return [(mid[0] - s * dy * h, mid[1] + s * dx * h) for s in (1, -1)]


for target in [(0.0, 0.25), (0.08, 0.22)]:
    q1, q2 = inverse(target)
    print(f"hand {target}: motors {degrees(q1):.1f} and {degrees(q2):.1f} deg")
    for x, y in forward(q1, q2):
        print(f"    those angles close at ({round(x, 6) + 0.0:.3f}, {y:.3f})")

print("motors 175 and 5 deg:", forward(radians(175), radians(5)) or "the links cannot meet")
