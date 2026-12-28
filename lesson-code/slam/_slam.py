"""A position-only pose graph for a loop through the flat. Lengths in cm."""
import math
import numpy as np
from _flat import CELL, MAP, beam, centre

CORNERS = [(3, 8), (14, 8), (14, 13), (21, 13), (21, 5), (14, 5), (14, 8), (3, 8)]
squares = [CORNERS[0]]
for (c0, r0), (c1, r1) in zip(CORNERS, CORNERS[1:]):
    n = abs(c1 - c0) + abs(r1 - r0)
    squares += [(c0 + (c1 - c0) * k // n, r0 + (r1 - r0) * k // n) for k in range(1, n + 1)]
TRUTH = [centre(*s) for s in squares[::2]]  # a pose every 40 cm


class Random:
    def __init__(self, seed):
        self.state = seed

    def uniform(self):
        self.state = self.state * 48271 % 2147483647
        return self.state / 2147483647

    def gauss(self, sd):
        a, b = self.uniform(), self.uniform()
        return sd * math.sqrt(-2 * math.log(a)) * math.cos(2 * math.pi * b)


rng = Random(3)
# Odometry: what the robot believes it moved between one pose and the next.
ODOMETRY = [(b[0] - a[0] + 1.2 + rng.gauss(2), b[1] - a[1] - 0.8 + rng.gauss(2))
            for a, b in zip(TRUTH, TRUTH[1:])]
# What each pose's sensor saw, as offsets from the robot (the heading is taken as known).
SCANS = []
for x, y in TRUTH:
    points = []
    for i in range(16):
        angle = math.radians(22.5 * i + 1)
        distance, hit = beam(MAP, x, y, angle)
        if hit:
            distance += rng.gauss(2)
            points.append((distance * math.cos(angle), distance * math.sin(angle)))
    SCANS.append(points)

TRUE_CLOSURES = [(3, 23), (0, 26)]  # the same places, seen twice
FALSE_CLOSURE = (5, 16)             # two places that only look alike


def dead_reckon(upto=26):
    poses = [TRUTH[0]]
    for dx, dy in ODOMETRY[:upto]:
        poses.append((poses[-1][0] + dx, poses[-1][1] + dy))
    return poses


def optimise(closures, weight=10.0, upto=26):
    """closures: list of (i, j), each claiming that poses i and j are at the same place."""
    edges = [(k, k + 1, ODOMETRY[k], 1.0) for k in range(upto)]
    edges += [(i, j, (0.0, 0.0), weight) for i, j in closures]
    A = np.zeros((len(edges) + 1, upto + 1))
    b = np.zeros((len(edges) + 1, 2))
    for row, (i, j, z, w) in enumerate(edges):
        A[row, j], A[row, i] = math.sqrt(w), -math.sqrt(w)
        b[row] = math.sqrt(w) * np.array(z)
    A[-1, 0], b[-1] = 1.0, TRUTH[0]  # the first pose is where we say it is
    solution = np.linalg.lstsq(A, b, rcond=None)[0]
    return [(float(x), float(y)) for x, y in solution]


def wall_distance(x, y):
    return min(math.hypot(max(c * CELL - x, 0, x - (c + 1) * CELL), max(r * CELL - y, 0, y - (r + 1) * CELL))
               for r, line in enumerate(MAP) for c, m in enumerate(line) if m == "#")


def map_error(poses):
    """Average distance of the drawn wall points from a real wall."""
    d = [wall_distance(x + dx, y + dy) for (x, y), pts in zip(poses, SCANS) for dx, dy in pts]
    return sum(d) / len(d)


def end_error(poses):
    k = len(poses) - 1
    return math.dist(poses[k], TRUTH[k])


def plausible(closure, gate=80.0):
    """Does odometry already put the two poses roughly together?"""
    poses = dead_reckon()
    return math.dist(poses[closure[0]], poses[closure[1]]) <= gate
