"""One round obstacle in the left room of the flat, and a cost for a path past it. Lengths in cm."""
from math import sqrt

START, GOAL = (40, 100), (200, 100)
TABLE = (110, 100)      # centre of a circle wrapped round the table
REACH = 51              # 36 cm circle round the table + 15 cm robot radius
MARGIN = 5              # extra room the cost asks for


def guess(kind, pieces):
    """A first path of `pieces` equal steps: 'straight', or bent through a point 'above' or 'below'."""
    via = {"straight": (120, 100), "above": (120, 40), "below": (120, 160)}[kind]
    path = []
    for i in range(pieces + 1):
        u = i / pieces
        a, b, s = (START, via, 2 * u) if u <= 0.5 else (via, GOAL, 2 * u - 1)
        path.append((a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s))
    return path


def cost_and_slope(path, smooth, weight):
    """The cost of the path, and its partial derivative for every x and y."""
    cost = 0.0
    slope = [[0.0, 0.0] for _ in path]
    for i in range(len(path) - 1):                      # short: squared gaps
        for k in (0, 1):
            gap = path[i + 1][k] - path[i][k]
            cost += gap * gap
            slope[i][k] -= 2 * gap
            slope[i + 1][k] += 2 * gap
    for i in range(1, len(path) - 1):                   # smooth: squared bends
        for k in (0, 1):
            bend = path[i - 1][k] - 2 * path[i][k] + path[i + 1][k]
            cost += smooth * bend * bend
            slope[i - 1][k] += 2 * smooth * bend
            slope[i][k] -= 4 * smooth * bend
            slope[i + 1][k] += 2 * smooth * bend
    for i, (x, y) in enumerate(path):                   # clear: squared depth inside the circle
        dx, dy = x - TABLE[0], y - TABLE[1]
        d = sqrt(dx * dx + dy * dy)
        depth = REACH + MARGIN - d
        if depth > 0:
            cost += weight * depth * depth
            if d > 0:
                slope[i][0] -= 2 * weight * depth * dx / d
                slope[i][1] -= 2 * weight * depth * dy / d
    return cost, slope


def descend(path, smooth=1.0, weight=2.0, step=0.02, rounds=2000):
    """Gradient descent. The two ends never move. Returns (path, False if it blew up)."""
    path = list(path)
    for _ in range(rounds):
        _, slope = cost_and_slope(path, smooth, weight)
        for i in range(1, len(path) - 1):
            path[i] = (path[i][0] - step * slope[i][0], path[i][1] - step * slope[i][1])
            if abs(path[i][0]) > 10000 or abs(path[i][1]) > 10000:
                return path, False
    return path, True


def length(path):
    return sum(sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) for a, b in zip(path, path[1:]))


def gap_at_points(path):
    """Room between the robot and the table at the closest waypoint; negative means a hit."""
    return min(sqrt((x - TABLE[0]) ** 2 + (y - TABLE[1]) ** 2) for x, y in path) - REACH


def gap_along_line(path):
    """The same, but for every point of the straight pieces between waypoints."""
    best = 1e9
    for a, b in zip(path, path[1:]):
        abx, aby = b[0] - a[0], b[1] - a[1]
        size = abx * abx + aby * aby
        t = 0.0 if size == 0 else ((TABLE[0] - a[0]) * abx + (TABLE[1] - a[1]) * aby) / size
        t = max(0.0, min(1.0, t))
        best = min(best, sqrt((a[0] + t * abx - TABLE[0]) ** 2 + (a[1] + t * aby - TABLE[1]) ** 2))
    return best - REACH


if __name__ == "__main__":
    for kind in ("straight", "above", "below"):
        path = guess(kind, 16)
        cost, _ = cost_and_slope(path, 1.0, 2.0)
        print(f"{kind:8}  length {length(path):5.0f} cm  cost {cost:8.0f}")
