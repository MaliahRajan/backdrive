"""Turn and position of an outline from its visible points, two ways. The lab does the same."""
import numpy as np

SHAPES = {"ell": [(0, 0), (8, 0), (8, 2), (2, 2), (2, 5), (0, 5)],
          "bar": [(0, 0), (8, 0), (8, 3), (0, 3)]}


def outline(corners, offset, step):
    points = []
    for (ax, ay), (bx, by) in zip(corners, corners[1:] + corners[:1]):
        length = np.hypot(bx - ax, by - ay)
        for d in np.arange(offset, length - 1e-9, step):
            points.append((ax + (bx - ax) * d / length, ay + (by - ay) * d / length))
    return np.array(points)


def turn(deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[c, -s], [s, c]])


def wrap(deg):
    return (deg + 180) % 360 - 180


def scene(name, true_turn, hidden):
    """The stored model, and the points the camera sees. `hidden` is a percentage."""
    model = outline(SHAPES[name], 0.0, 0.1)
    middle = model.mean(axis=0)
    seen = (outline(SHAPES[name], 0.25, 0.5) - middle) @ turn(true_turn).T + middle + (1.5, -1.0)
    order = np.argsort(np.round(seen[:, 0], 6), kind="stable")   # something covers the right side
    keep = len(seen) - int(len(seen) * hidden / 100)
    return model, seen[np.sort(order[:keep])]


def direction(points):
    """The angle of the line along which the points spread out most."""
    x, y = (points - points.mean(axis=0)).T
    return 0.5 * np.degrees(np.arctan2(2 * np.sum(x * y), np.sum(x * x) - np.sum(y * y)))


def by_axis(model, seen):
    angle = direction(seen) - direction(model)
    return (angle + 90) % 180 - 90          # a line has no front, so take the smaller turn


def nearest(points, model):
    d = np.linalg.norm(points[:, None] - model[None], axis=2)
    return model[d.argmin(axis=1)], np.sqrt(np.mean(d.min(axis=1) ** 2))


def by_fitting(model, seen):
    """ICP from eight starting turns; keep the fit with the smallest gap."""
    best = None
    for start in range(0, 360, 45):
        moved = (seen - seen.mean(axis=0)) @ turn(-start).T + model.mean(axis=0)
        total, previous = -start, np.inf
        for _ in range(40):
            partner, _ = nearest(moved, model)
            p, q = moved - moved.mean(axis=0), partner - partner.mean(axis=0)
            angle = np.degrees(np.arctan2(np.sum(p[:, 0] * q[:, 1] - p[:, 1] * q[:, 0]), np.sum(p * q)))
            moved = (moved - moved.mean(axis=0)) @ turn(angle).T + partner.mean(axis=0)
            total += angle
            gap = nearest(moved, model)[1]
            if previous - gap < 1e-6:
                break
            previous = gap
        if best is None or gap < best[0] - 1e-6:
            best = (gap, wrap(-total))
    return best


print("shape  true turn  hidden  by direction  by fitting  gap (cm)")
for name, true_turn, hidden in [("ell", 30, 0), ("ell", 30, 30), ("ell", 150, 0),
                                ("ell", 150, 40), ("bar", 150, 0)]:
    model, seen = scene(name, true_turn, hidden)
    gap, fitted = by_fitting(model, seen)
    print(f"{name:5s} {true_turn:9d} {hidden:6d}% {by_axis(model, seen):13.1f} {fitted:11.1f} {gap:9.3f}")
