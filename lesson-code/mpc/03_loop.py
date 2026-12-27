from importlib import import_module

import numpy as np

m = import_module("01_predict")
p = import_module("02_plan")
A, B, R, P = m.A, m.B, m.R, p.P
K = (B @ P @ A) / (R + B @ P @ B)  # the LQR gain for the same Q and R


def run(planner=None, torque=0.2, target=1.0, seconds=2.0, gain=K):
    """Rows of (time, angle, speed, torque). No planner means clipped LQR."""
    x, rows = np.array([-target, 0.0]), []
    for k in range(round(seconds / m.T)):
        u = planner.solve(x)[0][0] if planner else -gain @ x
        u = float(np.clip(u, -torque, torque))
        x = A @ x + B * u
        rows.append(((k + 1) * m.T, x[0] + target, x[1], u))
    return np.array(rows)


def measures(rows, target=1.0):
    """Overshoot (%), top speed, and time after which the error stays under 0.02 rad."""
    over = max(0.0, rows[:, 1].max() - target) / target * 100
    outside = np.nonzero(np.abs(rows[:, 1] - target) >= 0.02)[0]
    settle = rows[outside[-1] + 1, 0] if len(outside) else rows[0, 0]
    return over, np.abs(rows[:, 2]).max(), settle


if __name__ == "__main__":
    print(f"LQR gain: {K[0]:.3f} per rad, {K[1]:.3f} per rad/s")
    for name, planner in [("clipped LQR", None), ("MPC", p.Planner()),
                          ("MPC, 2 rad/s limit", p.Planner(speed=2.0))]:
        over, top, settle = measures(run(planner))
        print(f"{name:19s} overshoot {over:4.1f}%  top speed {top:.2f} rad/s  settled {settle:.2f} s")
