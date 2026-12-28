import math
import numpy as np

POSTS = [np.array([2.0, 2.0]), np.array([-1.5, 1.0])]
DS, TURN = 0.1, 0.1                         # what the robot is told to do each step
SD_DS, SD_TURN = 0.005, 0.01                # how much the motion really varies
SD_RANGE, SD_BEARING = 0.05, 0.05           # sensor scatter, m and radians
R = np.diag([SD_RANGE**2, SD_BEARING**2])


def wrap(a):
    """The same angle, written between -pi and pi."""
    return (a + math.pi) % (2 * math.pi) - math.pi


def predict(x, P, ds=DS, turn=TURN):
    middle = x[2] + turn / 2
    c, s = math.cos(middle), math.sin(middle)
    x = x + np.array([ds * c, ds * s, turn])
    F = np.array([[1, 0, -ds * s], [0, 1, ds * c], [0, 0, 1]])
    V = np.array([[c, -ds * s / 2], [s, ds * c / 2], [0, 1]])
    Q = V @ np.diag([SD_DS**2, SD_TURN**2]) @ V.T
    return x, F @ P @ F.T + Q


def update(x, P, z, post, wrapping=True):
    dx, dy = post - x[:2]
    q = dx * dx + dy * dy
    r = math.sqrt(q)
    H = np.array([[-dx / r, -dy / r, 0], [dy / q, -dx / q, -1]])
    surprise = z - np.array([r, math.atan2(dy, dx) - x[2]])   # may be far outside +-pi
    if wrapping:
        surprise[1] = wrap(surprise[1])     # 359 degrees apart is really 1
    S = H @ P @ H.T + R
    K = P @ H.T @ np.linalg.inv(S)
    x = x + K @ surprise
    P = (np.eye(3) - K @ H) @ P
    return x, P


def run(posts=1, wrapping=True, heading_error=0.0, steps=63, seed=5):
    """Drive a circle of radius 1 m. Returns a list of (truth, estimate, readings)."""
    rng = np.random.default_rng(seed)
    truth = np.array([0.0, 0.0, 0.0])
    x = np.array([0.0, 0.0, math.radians(heading_error)])
    P = np.diag([0.1**2, 0.1**2, 0.2**2])
    rows = []
    for _ in range(steps):
        ds, turn = DS + rng.normal(0, SD_DS), TURN + rng.normal(0, SD_TURN)
        truth = truth + [ds * math.cos(truth[2] + turn / 2), ds * math.sin(truth[2] + turn / 2), turn]
        x, P = predict(x, P)
        readings = []
        for post in POSTS[:posts]:
            dx, dy = post - truth[:2]
            z = np.array([math.hypot(dx, dy) + rng.normal(0, SD_RANGE),
                          wrap(math.atan2(dy, dx) - truth[2] + rng.normal(0, SD_BEARING))])
            x, P = update(x, P, z, post, wrapping)
            readings.append(z)
        rows.append((truth, x, readings))
    return rows


def miss(row):
    """Distance between the estimate and the truth, cm."""
    return 100 * math.hypot(row[1][0] - row[0][0], row[1][1] - row[0][1])


if __name__ == "__main__":
    print("step   range  bearing |  est x   est y  heading |  miss cm")
    for i, row in enumerate(run(), 1):
        if i <= 4 or i % 10 == 0:
            z = row[2][0]
            x = row[1]
            print(f"{i:4d}  {z[0]:6.3f}  {z[1]:7.3f} | {x[0]:6.3f}  {x[1]:6.3f}  {x[2]:7.3f} | {miss(row):7.1f}")
