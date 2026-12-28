"""Three ways to say how wrong a pose is. Shapes are outlines seen from above, in cm."""
import numpy as np


def outline(corners, step=0.1):
    points = []
    for (ax, ay), (bx, by) in zip(corners, corners[1:] + corners[:1]):
        length = np.hypot(bx - ax, by - ay)
        for d in np.arange(0, length - 1e-9, step):
            points.append((ax + (bx - ax) * d / length, ay + (by - ay) * d / length))
    points = np.array(points)
    return points - points.mean(axis=0)          # the object's own origin: the middle


def place(points, deg, position=(0, 0)):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return points @ np.array([[c, s], [-s, c]]) + position


def add(model, true, found):
    """Average distance between the same model point in the two poses."""
    return np.linalg.norm(place(model, *true) - place(model, *found), axis=1).mean()


def add_s(model, true, found):
    """Average distance from each true point to the nearest point of the found pose."""
    a, b = place(model, *true), place(model, *found)
    return np.linalg.norm(a[:, None] - b[None], axis=2).min(axis=1).mean()


ell = outline([(0, 0), (8, 0), (8, 2), (2, 2), (2, 5), (0, 5)])
bar = outline([(0, 0), (8, 0), (8, 3), (0, 3)])

print("object  error in the estimate     ADD (cm)  ADD-S (cm)")
for name, model, what, found in [("L", ell, "shifted 0.5 cm", (0, (0.5, 0))),
                                 ("L", ell, "turned 5 degrees", (5, (0, 0))),
                                 ("L", ell, "turned 180 degrees", (180, (0, 0))),
                                 ("bar", bar, "turned 5 degrees", (5, (0, 0))),
                                 ("bar", bar, "turned 180 degrees", (180, (0, 0)))]:
    print(f"{name:6s}  {what:22s} {add(model, (0, (0, 0)), found):8.2f} "
          f"{add_s(model, (0, (0, 0)), found):10.2f}")
