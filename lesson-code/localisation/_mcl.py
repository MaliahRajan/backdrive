"""A small Monte Carlo localisation filter for the flat. Lengths in cm, angles in radians."""
import math
from _flat import CELL, MAP, beam, centre

WALLS = [(c * CELL, r * CELL) for r, line in enumerate(MAP) for c, m in enumerate(line) if m == "#"]
FINE = 5  # the distance table has a value every 5 cm
FIELD = []
for j in range(len(MAP) * CELL // FINE):
    row = []
    for i in range(len(MAP[0]) * CELL // FINE):
        x, y = i * FINE + FINE / 2, j * FINE + FINE / 2
        row.append(min(math.hypot(max(wx - x, 0, x - wx - CELL), max(wy - y, 0, y - wy - CELL)) for wx, wy in WALLS))
    FIELD.append(row)

BEAMS = [i * math.pi / 4 for i in range(8)]


class Random:
    """A tiny repeatable random generator, the same in Python and in the lab."""

    def __init__(self, seed):
        self.state = seed

    def uniform(self, low=0.0, high=1.0):
        self.state = self.state * 48271 % 2147483647
        return low + (high - low) * self.state / 2147483647

    def gauss(self, sd):
        a, b = self.uniform(), self.uniform()
        return sd * math.sqrt(-2 * math.log(a)) * math.cos(2 * math.pi * b)


def solid(x, y):
    col, row = int(x // CELL), int(y // CELL)
    return not (0 <= row < len(MAP) and 0 <= col < len(MAP[0])) or MAP[row][col] == "#"


def likelihood(pose, scan):
    """How well a scan fits the map if the robot were at this pose."""
    x, y, heading = pose
    if solid(x, y):
        return 1e-12
    w = 1.0
    for angle, distance in scan:
        ex, ey = x + distance * math.cos(heading + angle), y + distance * math.sin(heading + angle)
        d = near_distance(ex, ey)
        w *= 0.95 * math.exp(-0.5 * (d / 15) ** 2) + 0.05
    return w


def near_distance(x, y):
    i, j = int(x // FINE), int(y // FINE)
    if 0 <= j < len(FIELD) and 0 <= i < len(FIELD[0]):
        return FIELD[j][i]
    return 100.0


def scan_from(pose, rng):
    """What the robot's 8 beams read, with 4 cm of noise. Beams that hit nothing are left out."""
    x, y, heading = pose
    readings = []
    for angle in BEAMS:
        distance, hit = beam(MAP, x, y, heading + angle)
        if hit:
            readings.append((angle, distance + rng.gauss(4)))
    return readings


def move(pose, turn, forward):
    x, y, heading = pose
    heading += turn
    return (x + forward * math.cos(heading), y + forward * math.sin(heading), heading)


# The drive: a closed loop of 52 steps of 20 cm through both rooms.
EAST, SOUTH, WEST, NORTH = 0.0, math.pi / 2, math.pi, -math.pi / 2
ROUTE = []
heading = WEST
for bearing, steps in ((EAST, 11), (SOUTH, 5), (EAST, 7), (NORTH, 8), (WEST, 7), (SOUTH, 3), (WEST, 11)):
    for k in range(steps):
        ROUTE.append((bearing - heading, 20))
        heading = bearing
START = (*centre(3, 8), WEST)


def anywhere(rng):
    while True:
        x, y = rng.uniform(20, 460), rng.uniform(20, 300)
        if not solid(x, y):
            return (x, y, rng.uniform(-math.pi, math.pi))


def mean_pose(cloud, weights):
    """Average of the particles within 40 cm of the best one, and their share of the cloud."""
    best = cloud[max(range(len(cloud)), key=lambda i: weights[i])]
    group = [p for p in cloud if math.hypot(p[0] - best[0], p[1] - best[1]) <= 40]
    x = sum(p[0] for p in group) / len(group)
    y = sum(p[1] for p in group) / len(group)
    return (x, y), len(group) / len(cloud)


def run(actions, n=500, known=False, fresh=0.0, seed=7):
    """actions: 'S' drive one step, 'K' carry the robot 12 steps further along without telling the filter."""
    world, rng = Random(seed), Random(seed + 1000)
    truth, odom, step = START, START, 0
    if known:
        cloud = [(START[0] + rng.gauss(20), START[1] + rng.gauss(20), START[2] + rng.gauss(0.2)) for _ in range(n)]
    else:
        cloud = [anywhere(rng) for _ in range(n)]
    result = {"truth": truth, "odom": odom, "cloud": cloud, "estimate": None, "share": 0.0, "error": None}
    for action in actions:
        if action == "K":
            for _ in range(12):
                truth = move(truth, *ROUTE[step % len(ROUTE)])
                step += 1
            result["truth"] = truth
            continue
        turn, forward = ROUTE[step % len(ROUTE)]
        step += 1
        truth = move(truth, turn, forward)
        seen_turn, seen_forward = turn + world.gauss(0.02), forward + 1.0 + world.gauss(1.0)
        odom = move(odom, seen_turn, seen_forward)
        cloud = [move(p, seen_turn + rng.gauss(0.05), seen_forward + rng.gauss(4)) for p in cloud]
        scan = scan_from(truth, world)
        weights = [likelihood(p, scan) for p in cloud]
        estimate, share = mean_pose(cloud, weights)
        total, mark, running, i = sum(weights), rng.uniform(), 0.0, 0
        picked = []
        for k in range(n):
            target = (k + mark) / n * total
            while running + weights[i] < target and i < n - 1:
                running += weights[i]
                i += 1
            picked.append(cloud[i])
        cloud = [anywhere(rng) if k < round(fresh * n) else p for k, p in enumerate(picked)]
        result = {"truth": truth, "odom": odom, "cloud": cloud, "estimate": estimate, "share": share,
                  "error": math.hypot(estimate[0] - truth[0], estimate[1] - truth[1])}
    return result
