"""A small dynamic window planner. Metres; x to the right, y up from the bottom of the flat."""
from math import atan2, cos, pi, sin, sqrt

from room import CELL, SOLID

RADIUS = 0.15
DT = 0.1                    # one control step, s
VMAX, WMAX = 0.25, 2.0      # m/s and rad/s
ACC, TURN_ACC = 0.5, 4.0    # m/s2 and rad/s2
CAP = 0.2                   # clearance beyond this earns nothing, m
SENSOR = 1.5                # how far the robot can sense, m

# Squares as (left, bottom, side) in metres.
WALLS = [(left / 100, (320 - top - CELL) / 100, CELL / 100) for left, top in SOLID]
BAG = (1.6, 1.4, 0.2)       # something left on the floor, not on the map

SCENES = {
    "doorway": {"start": (0.7, 1.5), "goal": (3.0, 1.5), "extra": [BAG],
                "path": [(0.7, 1.5), (1.3, 1.5), (1.7, 1.15), (2.1, 1.5), (3.0, 1.5)]},
    "desk": {"start": (2.8, 1.3), "goal": (4.3, 1.3), "extra": [],
             "path": [(2.8, 1.3), (3.0, 0.6), (4.3, 0.6), (4.3, 1.3)]},
}


def room(x, y, squares):
    """Free distance from the robot's edge to the nearest square; negative means a hit."""
    best = 10.0
    for left, bottom, side in squares:
        dx = max(left - x, 0, x - left - side)
        dy = max(bottom - y, 0, y - bottom - side)
        best = min(best, sqrt(dx * dx + dy * dy) - RADIUS)
    return best


def move(x, y, heading, v, w, t):
    """The pose after driving at v and w for t seconds."""
    if abs(w) < 1e-9:
        return x + v * t * cos(heading), y + v * t * sin(heading), heading
    new = heading + w * t
    return x + v / w * (sin(new) - sin(heading)), y - v / w * (cos(new) - cos(heading)), new


def window(v, w):
    """The speeds that the motors can reach within one step: 3 of v and 11 of w."""
    speeds = [min(VMAX, max(0.0, v + ACC * DT * k)) for k in (-1, 0, 1)]
    turns = [min(WMAX, max(-WMAX, w + TURN_ACC * DT * k / 5)) for k in range(-5, 6)]
    return [(a, b) for a in speeds for b in turns]


def judge(pose, v, w, target, squares, horizon, goal_weight, clear_weight, speed_weight):
    """Simulate one choice. Returns (score, arc), or (None, arc) if it would hit something."""
    x, y, heading = pose
    arc, least = [], CAP
    for i in range(1, round(horizon / DT) + 1):
        x, y, heading = move(x, y, heading, v, w, DT)
        arc.append((x, y))
        gap = room(x, y, squares)
        if gap <= 0:
            return None, arc
        least = min(least, gap)
    away = sqrt((target[0] - x) ** 2 + (target[1] - y) ** 2)
    off = abs((atan2(target[1] - y, target[0] - x) - heading + pi) % (2 * pi) - pi)
    score = -goal_weight * (away + 0.1 * off) + clear_weight * least + speed_weight * v
    return score, arc


def choose(pose, v, w, target, squares, horizon, goal_weight, clear_weight, speed_weight):
    """The best admissible choice as (v, w), or (0, 0) to brake if every one is rejected."""
    best, pick = None, None
    for a, b in window(v, w):
        score, _ = judge(pose, a, b, target, squares, horizon, goal_weight, clear_weight, speed_weight)
        if score is not None and (best is None or score > best):
            best, pick = score, (a, b)
    return pick


def carrot(path, x, y, progress, look=0.4):
    """A point `look` metres further along the path than the closest place reached so far."""
    points = [path[0]]
    for a, b in zip(path, path[1:]):
        n = round(sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) / 0.05)
        points += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    window_end = min(len(points), progress + 10)
    progress = min(range(progress, window_end), key=lambda i: (points[i][0] - x) ** 2 + (points[i][1] - y) ** 2)
    return points[min(len(points) - 1, progress + round(look / 0.05))], progress


def drive(scene, guided=False, horizon=1.5, goal_weight=1.0, clear_weight=1.0, speed_weight=1.0, limit=40.0):
    s = SCENES[scene]
    goal, world = s["goal"], WALLS + s["extra"]
    pose = (s["start"][0], s["start"][1], 0.0)
    v = w = t = 0.0
    progress = 0
    trail = [s["start"]]
    result = "out of time"
    while t < limit:
        x, y, heading = pose
        seen = [q for q in world if (q[0] + q[2] / 2 - x) ** 2 + (q[1] + q[2] / 2 - y) ** 2 <= SENSOR ** 2]
        reach = VMAX * horizon + RADIUS + CAP + 0.2
        near = [q for q in seen if (q[0] + q[2] / 2 - x) ** 2 + (q[1] + q[2] / 2 - y) ** 2 <= reach ** 2]
        target = goal
        if guided:
            target, progress = carrot(s["path"], x, y, progress)
        pick = choose(pose, v, w, target, near, horizon, goal_weight, clear_weight, speed_weight)
        if pick:
            v, w = pick
        else:                                   # nothing is safe: brake as hard as allowed
            v, w = max(0.0, v - ACC * DT), 0.0
        pose = move(x, y, heading, v, w, DT)
        t += DT
        trail.append((pose[0], pose[1]))
        if room(pose[0], pose[1], world) <= 0:
            result = "hit something"
            break
        if (pose[0] - goal[0]) ** 2 + (pose[1] - goal[1]) ** 2 < 0.15 ** 2:
            result = "arrived"
            break
        if len(trail) > 60 and (pose[0] - trail[-60][0]) ** 2 + (pose[1] - trail[-60][1]) ** 2 < 0.05 ** 2:
            result = "stuck"
            break
    return {"trail": trail, "time": t, "result": result}


if __name__ == "__main__":
    run = drive("doorway", guided=True, horizon=1.0)
    print(f"doorway with a path: {run['result']} after {run['time']:.1f} s")
