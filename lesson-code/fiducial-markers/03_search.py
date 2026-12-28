"""The lab's solver: try every tilt, and for each find the distance that fits best."""
import numpy as np

F, BELIEVED = 600.0, 0.100
SIGNS = [(-1, -1), (1, -1), (1, 1), (-1, 1)]


def corners(Z, tilt, side):
    a = np.radians(tilt)
    out = []
    for sx, sy in SIGNS:
        x, y = sx * side / 2, sy * side / 2
        depth = Z + x * np.sin(a)
        out.append((F * x * np.cos(a) / depth, F * y / depth))
    return np.array(out)


def jitter(picture):
    """Eight made-up corner errors between -1 and 1, different for each picture."""
    seed, values = 100 + picture, []
    for _ in range(12):
        seed = seed * 48271 % 2147483647
        values.append(2 * seed / 2147483647 - 1)
    return np.array(values[4:]).reshape(4, 2)


def error(seen, Z, tilt):
    d = corners(Z, tilt, BELIEVED) - seen
    d -= d.mean(axis=0)                      # a sideways shift costs nothing
    return np.sqrt(np.sum(d ** 2) / 4)


def best_distance(seen, tilt):
    low, high = 0.05, 8.0
    for _ in range(60):                      # keep narrowing the range around the dip
        third = (high - low) / 3
        if error(seen, low + third, tilt) < error(seen, high - third, tilt):
            high = high - third
        else:
            low = low + third
    return low, error(seen, low, tilt)


def solve(Z, tilt, noise, picture, printed=0.100):
    seen = corners(Z, tilt, printed) + noise * jitter(picture)
    tries = [(*best_distance(seen, t), t) for t in range(-75, 76)]
    dips = [tries[i] for i in range(1, len(tries) - 1)
            if tries[i][1] <= tries[i - 1][1] and tries[i][1] < tries[i + 1][1]]
    return sorted(dips, key=lambda d: d[1])


for Z, tilt, noise, picture, printed in [(0.5, 30, 0.3, 1, 0.100), (2.5, 10, 0.3, 2, 0.100),
                                         (2.5, 10, 0.3, 5, 0.100), (0.5, 30, 0.0, 1, 0.090)]:
    print(f"true {Z} m, {tilt} deg, noise {noise} px, picture {picture}, print {printed * 1000:.0f} mm")
    for z, e, t in solve(Z, tilt, noise, picture, printed)[:2]:
        print(f"   Z = {z:.3f} m, tilt {t:4d} deg, error {e:.3f} px")
