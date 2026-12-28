"""Gait timing for a four-legged robot seen from above. Lengths in cm, x forwards, y to the left.

The body moves forward steadily. A foot on the floor therefore slides backwards
when measured from the body, then swings forward through the air.
"""
from math import hypot

LEGS = ["LF", "RF", "LH", "RH"]                # left/right, front/hind
HOME = {"LF": (15, 10), "RF": (15, -10), "LH": (-15, 10), "RH": (-15, -10)}
SWEEP = 8.0                                    # how far a foot travels on the floor

WALK = {"LH": 0.0, "LF": 0.25, "RH": 0.5, "RF": 0.75}   # offsets: when each foot lands
TROT = {"LF": 0.0, "RH": 0.0, "RF": 0.5, "LH": 0.5}


def phase(leg, t, offsets):
    """How far through its own cycle a leg is, 0 at touchdown. t is in cycles."""
    return (t - offsets[leg]) % 1.0


def down(leg, t, offsets, duty):
    return phase(leg, t, offsets) < duty


def foot(leg, t, offsets, duty):
    """Where the foot is under the body."""
    p, (hx, hy) = phase(leg, t, offsets), HOME[leg]
    if p < duty:                               # stance: slides back
        return hx + SWEEP / 2 - SWEEP * p / duty, hy
    return hx - SWEEP / 2 + SWEEP * (p - duty) / (1 - duty), hy


def hull(points):
    """The corners of the support polygon, anticlockwise."""
    pts = sorted(points)

    def half(seq):
        out = []
        for c in seq:
            while len(out) > 1 and ((out[-1][0] - out[-2][0]) * (c[1] - out[-2][1])
                                    - (out[-1][1] - out[-2][1]) * (c[0] - out[-2][0])) <= 0:
                out.pop()
            out.append(c)
        return out[:-1]

    return half(pts) + half(pts[::-1])


def margin(points):
    """Distance from the body's middle (0, 0) to the edge of the support. Negative is outside."""
    corners = hull(points)
    if len(corners) < 3:                       # a line or a point encloses nothing
        (ax, ay), (bx, by) = corners[0], corners[-1]
        dx, dy = bx - ax, by - ay
        k = max(0.0, min(1.0, -(ax * dx + ay * dy) / (dx * dx + dy * dy or 1.0)))
        return -hypot(ax + k * dx, ay + k * dy)
    edges = zip(corners, corners[1:] + corners[:1])
    return min(((bx - ax) * -ay - (by - ay) * -ax) / hypot(bx - ax, by - ay) for (ax, ay), (bx, by) in edges)


def survey(offsets, duty, n=400):
    """Fewest feet down and smallest margin over one cycle."""
    fewest, worst = 4, float("inf")
    for i in range(n):
        t = (i + 0.5) / n
        stance = [foot(k, t, offsets, duty) for k in LEGS if down(k, t, offsets, duty)]
        fewest = min(fewest, len(stance))
        worst = min(worst, margin(stance) if stance else -99.0)
    return fewest, worst
