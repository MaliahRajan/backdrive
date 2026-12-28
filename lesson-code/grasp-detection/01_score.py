"""Score two-finger grasps on flat shapes seen from above. Lengths are in mm."""
from math import acos, atan, cos, degrees, hypot, radians, sin

SHAPES = {   # corners listed anticlockwise
    "L": [(20, 20), (90, 20), (90, 40), (40, 40), (40, 90), (20, 90)],
    "block": [(60, 55), (85, 55), (85, 80), (60, 80)],
}
MU = 0.5
CLEAR = 5          # mm each open finger must keep from every shape


def edges(shape):
    return list(zip(shape, shape[1:] + shape[:1]))


def centre_of_area(shape):
    area = cx = cy = 0
    for (x1, y1), (x2, y2) in edges(shape):
        cross = x1 * y2 - x2 * y1
        area += cross / 2
        cx += (x1 + x2) * cross / 6
        cy += (y1 + y2) * cross / 6
    return cx / area, cy / area


def inside(p, shape):
    """Is point p strictly inside the shape? Counts crossings of a ray to the right."""
    x, y = p
    odd = False
    for (x1, y1), (x2, y2) in edges(shape):
        length2 = (x2 - x1) ** 2 + (y2 - y1) ** 2
        t = max(0, min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / length2))
        if hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)) < 1e-6:
            return False                        # on the edge: just touching
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            odd = not odd
    return odd


def distance(p, shape):
    """How far point p is from the nearest edge of the shape."""
    x, y = p
    best = []
    for (x1, y1), (x2, y2) in edges(shape):
        length2 = (x2 - x1) ** 2 + (y2 - y1) ** 2
        t = max(0, min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / length2))
        best.append(hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)))
    return min(best)


def score(x, y, angle, width, clear=CLEAR):
    """One grasp: centre (x, y), closing direction `angle`, fingers `width` apart."""
    dx, dy = cos(radians(angle)), sin(radians(angle))
    start = (x - dx * width / 2, y - dy * width / 2)
    end = (x + dx * width / 2, y + dy * width / 2)
    if any(inside(p, s) for p in (start, end) for s in SHAPES.values()):
        return "finger lands on object", 0.0, None
    if any(distance(p, s) < clear - 1e-9 for p in (start, end) for s in SHAPES.values()):
        return "finger too close", 0.0, None

    hits = []   # (how far along the closing line, shape, inward normal)
    ex, ey = end[0] - start[0], end[1] - start[1]
    for name, shape in SHAPES.items():
        for (x1, y1), (x2, y2) in edges(shape):
            fx, fy = x2 - x1, y2 - y1
            denom = ex * fy - ey * fx
            if abs(denom) < 1e-9:
                continue                        # parallel to this edge
            t = ((x1 - start[0]) * fy - (y1 - start[1]) * fx) / denom
            u = ((x1 - start[0]) * ey - (y1 - start[1]) * ex) / denom
            if -1e-9 <= t <= 1 + 1e-9 and -1e-9 <= u < 1 - 1e-9:
                n = hypot(fx, fy)
                hits.append((t, name, (-fy / n, fx / n)))
    hits.sort()
    if len(hits) < 2:
        return "closes on nothing", 0.0, None
    if len({h[1] for h in hits}) > 1:
        return "two objects", 0.0, None

    first, last = hits[0][2], hits[-1][2]
    a1 = degrees(acos(max(-1.0, min(1.0, dx * first[0] + dy * first[1]))))
    a2 = degrees(acos(max(-1.0, min(1.0, -(dx * last[0] + dy * last[1])))))
    cone = degrees(atan(MU))
    worst = max(a1, a2)
    if worst >= cone - 1e-9:
        return "slips", 0.0, None
    name = hits[0][1]
    mx, my = centre_of_area(SHAPES[name])
    far = min(abs((mx - x) * dy - (my - y) * dx), 50)   # centre of area to the closing line
    total = 0.5 * (1 - worst / cone) + 0.5 * (1 - far / 50)
    return "holds", total, name


if __name__ == "__main__":
    for grasp in [(30, 65, 0, 40), (30, 85, 0, 40), (65, 30, 90, 40), (30, 65, 20, 40),
                  (30, 65, 40, 40), (30, 65, 0, 10), (55, 70, 0, 40), (50, 30, 0, 20), (72, 67, 0, 40), (40, 45, 0, 40)]:
        verdict, total, name = score(*grasp)
        print(f"{str(grasp):18s} {verdict:23s} {total:.2f} {name or ''}")
