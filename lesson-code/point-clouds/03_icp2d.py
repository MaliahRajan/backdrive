"""Iterative closest point on a flat outline, the same one as in the lab. Lengths in cm."""
import numpy as np

ELL = [(0, 0), (8, 0), (8, 2), (2, 2), (2, 5), (0, 5), (0, 0)]
WALL = [(0, 0), (10, 0)]
PIECE = [(2, 0), (8, 0)]                 # the part of the wall the new scan sees


def sample(corners, offset, step=0.5):
    """Points every `step` cm along the lines that join the corners."""
    points = []
    for (ax, ay), (bx, by) in zip(corners, corners[1:]):
        length = np.hypot(bx - ax, by - ay)
        for d in np.arange(offset, length - 1e-9, step):
            points.append((ax + (bx - ax) * d / length, ay + (by - ay) * d / length))
    return np.array(points)


def turn(deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[c, -s], [s, c]])


def best_fit(p, q):
    """The turn and shift that put the points p closest to their partners q."""
    pc, qc = p.mean(axis=0), q.mean(axis=0)
    a, b = p - pc, q - qc
    angle = np.degrees(np.arctan2(np.sum(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]), np.sum(a * b)))
    return angle, qc - turn(angle) @ pc


def icp(shape, start_deg, limit=60):
    old = sample(WALL if shape == "wall" else ELL, 0.0, 0.1)   # the stored shape, dense
    true = sample(PIECE if shape == "wall" else ELL, 0.25)
    middle = true.mean(axis=0)
    new = (true - middle) @ turn(start_deg).T + middle + (1.5, -1.0)   # the bad guess
    total, previous = start_deg, None
    for step in range(1, limit + 1):
        d = np.linalg.norm(new[:, None, :] - old[None, :, :], axis=2)
        partner = old[d.argmin(axis=1)]                     # nearest old point to each
        angle, shift = best_fit(new, partner)
        new = new @ turn(angle).T + shift
        total += angle
        error = np.sqrt(np.mean(np.min(np.linalg.norm(new[:, None, :] - old[None, :, :], axis=2), axis=1) ** 2))
        if previous is not None and previous - error < 1e-6:
            break
        previous = error
    left = (total + 180) % 360 - 180
    off = np.linalg.norm(new.mean(axis=0) - middle)
    return step, error, left, off


print("shape  start  steps  gap (cm)  angle left  position left (cm)")
for shape, start in [("ell", 30), ("ell", 60), ("ell", 120), ("ell", 180), ("wall", 20)]:
    step, gap, angle, off = icp(shape, start)
    print(f"{shape:5s} {start:5d} {step:6d} {gap:9.3f} {angle:11.1f} {off:12.2f}")
