"""The same loop in 3D. The best turn comes from a singular value decomposition."""
import numpy as np

rng = np.random.default_rng(2)


def box(n, x, y, z):
    """Random points filling a box with these (low, high) limits, in metres."""
    return np.stack([rng.uniform(*x, n), rng.uniform(*y, n), rng.uniform(*z, n)], axis=1)


def bracket(n):
    return np.concatenate([box(n, (0, 0.08), (0, 0.02), (0, 0.01)),
                           box(n, (0, 0.02), (0.02, 0.06), (0, 0.01)),
                           box(n, (0, 0.02), (0, 0.02), (0.01, 0.05))])


def turn_z(deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def best_fit(p, q):
    pc, qc = p.mean(axis=0), q.mean(axis=0)
    U, sizes, Vt = np.linalg.svd((p - pc).T @ (q - qc))
    R = Vt.T @ U.T
    if np.linalg.det(R) < 0:                 # a mirror image is not a turn
        Vt[2] *= -1
        R = Vt.T @ U.T
    return R, qc - R @ pc


model = bracket(400)                          # the stored shape
START = 25                                    # degrees the new scan is turned
scan = bracket(100) @ turn_z(START).T + (0.03, -0.02, 0.0)
moved = scan.copy()
for step in range(1, 61):
    d = np.linalg.norm(moved[:, None, :] - model[None, :, :], axis=2)
    R, t = best_fit(moved, model[d.argmin(axis=1)])
    moved = moved @ R.T + t
    if step in (1, 2, 5, 10, 30, 60):
        yaw = np.degrees(np.arctan2(R_total[1, 0], R_total[0, 0])) if step > 1 else None
    R_total = R if step == 1 else R @ R_total
    if step in (1, 2, 5, 10, 30, 60):
        gap = np.sqrt(np.mean(d.min(axis=1) ** 2))
        angle = np.degrees(np.arctan2(R_total[1, 0], R_total[0, 0]))
        print(f"step {step:2d}: turn so far {angle:6.1f} degrees, gap before this step {1000 * gap:5.1f} mm")
print(f"the turn that was needed: {-START:.1f} degrees")
