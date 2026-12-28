"""Pure pursuit for the two-wheeled robot. Metres; x to the right, y up from the bottom of the flat."""
from math import cos, pi, sin, sqrt

from room import clear

WIDTH, TOP = 0.16, 0.30          # wheel spacing (m) and top wheel speed (m/s)
DT = 0.05                        # one control step, s
SHARP = 0.3                      # arcs tighter than this radius (m) are driven more slowly
CORNERS = [(1.9, 0.5), (1.9, 1.5), (3.0, 1.5), (3.0, 0.7)]


def densify(corners, gap=0.01):
    """Points about 1 cm apart along the straight pieces of the path."""
    points = [corners[0]]
    for a, b in zip(corners, corners[1:]):
        n = round(sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) / gap)
        points += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    return points


def dist(a, b):
    return sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)


def hits(x, y):
    return not clear(x * 100, 320 - y * 100)


def target(path, pose, nearest, look):
    """Move `nearest` forward to the closest path point, then find the point `look` ahead."""
    for i in range(nearest + 1, min(nearest + 40, len(path))):
        if dist(pose, path[i]) <= dist(pose, path[nearest]):
            nearest = i
    j = nearest
    while j < len(path) - 1 and dist(pose, path[j]) < look:
        j += 1
    return nearest, path[j]


def curvature(x, y, heading, point):
    """Curvature of the arc from the robot to the point: 2 * sideways / distance squared."""
    dx, dy = point[0] - x, point[1] - y
    sideways = -sin(heading) * dx + cos(heading) * dy
    d2 = dx * dx + dy * dy
    return 0.0 if d2 == 0 else 2 * sideways / d2


def follow(look, speed=0.2, lag=0.2, slow=False, corners=CORNERS, start=None, limit=60.0):
    """Drive the path. lag is how slowly the wheels answer, as a time constant in seconds."""
    path = densify(corners)
    x, y = start or corners[0]
    heading = pi / 2
    left = right = 0.0
    nearest, t = 0, 0.0
    trail, worst, hit = [(x, y)], 0.0, False
    while t < limit:
        nearest, aim = target(path, (x, y), nearest, look)
        kappa = curvature(x, y, heading, aim)
        v = speed
        if slow and abs(kappa) * SHARP > 1:              # tighter than SHARP: ease off
            v = max(0.05, speed / (SHARP * abs(kappa)))
        want = (v - v * kappa * WIDTH / 2, v + v * kappa * WIDTH / 2)
        k = max(1.0, abs(want[0]) / TOP, abs(want[1]) / TOP)
        share = 1.0 if lag == 0 else min(1.0, DT / lag)
        left += (want[0] / k - left) * share
        right += (want[1] / k - right) * share
        v, w = (right + left) / 2, (right - left) / WIDTH
        if abs(w) < 1e-9:
            x, y = x + v * DT * cos(heading), y + v * DT * sin(heading)
        else:
            new = heading + w * DT
            x, y = x + v / w * (sin(new) - sin(heading)), y - v / w * (cos(new) - cos(heading))
            heading = new
        t += DT
        trail.append((x, y))
        worst = max(worst, min(dist((x, y), p) for p in path[max(0, nearest - 60):nearest + 60]))
        if hits(x, y):
            hit = True
            break
        if dist((x, y), corners[-1]) < 0.03:
            break
    arrived = dist((x, y), corners[-1]) < 0.03 and not hit
    return {"trail": trail, "time": t, "worst": worst, "hit": hit, "arrived": arrived}


if __name__ == "__main__":
    run = follow(0.2)
    print(f"lookahead 0.2 m: arrived {run['arrived']} in {run['time']:.1f} s")
