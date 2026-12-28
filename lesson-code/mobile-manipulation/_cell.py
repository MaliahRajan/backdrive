"""A robot on wheels parks at a table and reaches for a box. Metres, seen from above."""
from math import cos, hypot, radians, sin

BASE = 0.15                  # radius of the round base
EDGE = 0.08                  # the box is this far in from the table edge
NEAR, FAR = 0.12, 0.35       # the arm can grasp between these distances from its shoulder
CLEARANCE = 0.010            # a grasp made "blind" succeeds only within 10 mm


class Random:
    """The same numbers on every computer."""

    def __init__(self, seed):
        self.state = seed * 1000003 % 2147483647
        for _ in range(5):
            self.next()

    def next(self):
        self.state = self.state * 48271 % 2147483647
        return self.state / 2147483647


def park(standoff, tolerance, heading_deg, look, drives=50, seed=1):
    """Aim to stop `standoff` in front of the box. Each drive ends anywhere within
    +/- tolerance in x and y and +/- heading_deg in direction.
    Returns (hit the table, box within reach, grasped), counted over the drives."""
    random = Random(seed)
    hit = reach = grasp = 0
    for _ in range(drives):
        ex = (2 * random.next() - 1) * tolerance      # along the table
        ey = (2 * random.next() - 1) * tolerance      # away from the table
        turn = radians((2 * random.next() - 1) * heading_deg)
        ahead = standoff + ey                         # box, ahead of the shoulder
        side = -ex                                    # box, to the right of the shoulder
        if ahead - EDGE < BASE:
            hit += 1
            continue
        # where the box is as seen from the turned base
        right = side * cos(turn) + ahead * sin(turn)
        front = -side * sin(turn) + ahead * cos(turn)
        if not NEAR <= hypot(right, front) <= FAR:
            continue
        reach += 1
        if look or hypot(right, front - standoff) <= CLEARANCE:
            grasp += 1
    return hit, reach, grasp
