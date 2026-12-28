import numpy as np
from scipy.linalg import solve_discrete_are

from _lip import HALF_FOOT, W, capture, clip, move

T = 0.01
c, s = np.cosh(W * T), np.sinh(W * T)
Ad = np.array([[c, s / W], [W * s, c]])         # drift in one period
Bd = np.array([[1 - c], [-W * s]])              # effect of the centre of pressure
Q = np.diag([1 / 0.03**2, 1 / 0.2**2])          # accept 3 cm and 0.2 m/s
R = np.array([[1 / HALF_FOOT**2]])              # accept p at the edge of the foot

P = solve_discrete_are(Ad, Bd, Q, R)
K = np.linalg.solve(R + Bd.T @ P @ Bd, Bd.T @ P @ Ad)[0]
kx, kv = -K                                     # u = -Kx, so p = kx x + kv v
print(f"p = {kx:.3f} x + {kv:.4f} v")
print(f"kv / kx = {kv / kx:.4f} s      1 / omega = {1 / W:.4f} s")


def run(v, limited=True, seconds=2.0):
    """Push the standing robot to speed v and let the controller answer."""
    x, peak = 0.0, 0.0
    for _ in range(round(seconds / T)):
        p = kx * x + kv * v
        p = clip(p) if limited else p
        peak = max(peak, abs(p))
        x, v = move(x, v, p, T)
        if abs(x) > 0.25:
            return "falls"
    return f"ends at {100 * x:4.1f} cm, largest p {100 * peak:4.1f} cm"


for v in (0.2, 0.4, 0.5):
    print(f"push {v} m/s (capture point {100 * capture(0, v):.1f} cm): {run(v)}")
print(f"push 0.5 m/s with no foot limit: {run(0.5, limited=False)}")
