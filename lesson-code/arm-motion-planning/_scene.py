"""The two-link arm, a table and a post. Angles in degrees, lengths in metres."""
from math import ceil, cos, hypot, radians, sin

L1, L2 = 0.20, 0.15                     # link lengths
POST, REACH = (0.10, 0.29), 0.02        # post centre; post radius plus half a link's width
START = (15, 30)                        # shoulder, elbow
GOAL_A, GOAL_B = (82, 105), (166, -105)  # two ways to put the hand near (-0.12, 0.18)


def points(q):
    """Shoulder, elbow and hand."""
    a, b = radians(q[0]), radians(q[0] + q[1])
    elbow = (L1 * cos(a), L1 * sin(a))
    return (0.0, 0.0), elbow, (elbow[0] + L2 * cos(b), elbow[1] + L2 * sin(b))


def to_segment(p, a, b):
    """Shortest distance from point p to the straight piece from a to b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    t = max(0.0, min(1.0, t))
    return hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)


def hit(q):
    """Does the arm, anywhere along its links, touch the post or go below the table?"""
    shoulder, elbow, hand = points(q)
    if elbow[1] < 0 or hand[1] < 0:
        return True
    return to_segment(POST, shoulder, elbow) <= REACH or to_segment(POST, elbow, hand) <= REACH


def between(a, b, share):
    return (a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share)


def first_hit(a, b, step):
    """Check poses along the straight joint move from a to b, no joint changing by more
    than `step` degrees between checks. Returns the first colliding pose, or None."""
    n = max(1, ceil(max(abs(b[0] - a[0]), abs(b[1] - a[1])) / step))
    for i in range(n + 1):
        q = between(a, b, i / n)
        if hit(q):
            return q
    return None
