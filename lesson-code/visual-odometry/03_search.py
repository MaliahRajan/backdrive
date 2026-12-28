"""The lab's estimator: try many turns and directions, and score each on all the matches."""
import numpy as np

F = 400.0


def lehmer(seed):
    while True:
        seed = seed * 48271 % 2147483647
        yield seed / 2147483647


def camera(turn):
    a = np.radians(turn)
    return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])


def step_of(distance, direction):
    a = np.radians(direction)
    return distance * np.array([np.sin(a), 0, np.cos(a)])


def matches(turn, distance, direction, size=1, box=False):
    """Pixels, measured from the centre, of 36 points before and after the move."""
    r = lehmer(7)
    pts = np.array([[6 * next(r) - 3, 2.4 * next(r) - 1.2, 3 + 5 * next(r)] for _ in range(36)])
    if box:                                  # the last 14 belong to one box near the middle
        for i in range(22, 36):
            pts[i] = [pts[i, 0] * 0.3 + 0.4, pts[i, 1] * 0.5, 3 + (pts[i, 2] - 3) * 0.2]
    pts *= size
    after = pts.copy()
    if box:
        after[22:, :2] += (0.3 * size, 0.25 * size)   # the box moves right and down
    after = (after - step_of(distance, direction)) @ camera(turn)
    noise = lehmer(19)
    wobble = lambda: np.array([[0.4 * next(noise) - 0.2 for _ in range(2)] for _ in range(36)])
    return F * pts[:, :2] / pts[:, 2:] + wobble(), F * after[:, :2] / after[:, 2:] + wobble()


def misses(one, two, turn, direction):
    """For each match, pixels between the second point and the line it should lie on."""
    R = camera(turn)
    t = -R.T @ step_of(1.0, direction)
    cross = np.array([[0, -t[2], t[1]], [t[2], 0, -t[0]], [-t[1], t[0], 0]])
    E = cross @ R.T
    a = np.column_stack([one / F, np.ones(len(one))])
    b = np.column_stack([two / F, np.ones(len(two))])
    lines = a @ E.T
    return F * np.sum(b * lines, axis=1) / np.hypot(lines[:, 0], lines[:, 1])


def ahead(one, two, turn, direction):
    """Matching rays that cross in front of both cameras, minus those that cross behind."""
    R = camera(turn)
    t = -R.T @ step_of(1.0, direction)
    near = np.abs(misses(one, two, turn, direction)) < 1.0
    votes = 0
    for i in range(len(one)):
        if near.any() and not near[i]:
            continue
        a = R.T @ [*one[i] / F, 1]           # the first ray, in the second camera's directions
        b = np.array([*two[i] / F, 1])
        det = (a @ a) * (b @ b) - (a @ b) ** 2
        if det < 1e-12:
            continue
        z2 = ((a @ a) * (b @ t) - (a @ b) * (a @ t)) / det
        z1 = ((a @ b) * (b @ t) - (b @ b) * (a @ t)) / det
        votes += int(z1 > 0 and z2 > 0) - int(z1 < 0 and z2 < 0)
    return votes


def estimate(one, two, rule):
    best = None
    for turn in np.arange(-24, 25) * 0.5:
        for direction in np.arange(-45, 45) * 2:   # a step and its reverse look alike
            d = misses(one, two, turn, direction)
            if rule == "all":
                score = (0, np.sum(d ** 2))
            else:                            # most agreement first, then the closest fit
                near = np.abs(d) < 1.0
                score = (-near.sum(), np.sum(d[near] ** 2))
            if best is None or score < best[0]:
                best = (score, turn, direction, int(np.sum(np.abs(d) < 1.0)))
    turn, direction, agree = best[1:]
    if ahead(one, two, turn, direction) < 0:  # the points must be in front, so reverse the step
        direction += -180 if direction > 0 else 180
    return turn, direction, agree


print("true turn 4 deg, step 0.45 m in direction 30 deg")
for box in (False, True):
    one, two = matches(4, 0.45, 30, box=box)
    for rule in ("all", "count"):
        turn, direction, agree = estimate(one, two, rule)
        print(f"box {'moving' if box else 'absent'}, score {rule:5s}: "
              f"turn {turn:5.1f}, direction {direction:4d}, agree {agree}")
