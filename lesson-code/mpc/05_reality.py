from importlib import import_module

import numpy as np
from scipy.linalg import solve_discrete_are

m = import_module("01_predict")
p = import_module("02_plan")
loop = import_module("03_loop")
A, B, Q = m.A, m.B, m.Q
LOAD = -0.1   # a steady torque the model does not know about, N·m


def loaded(estimate, seconds=3.0):
    """MPC on a loaded joint. With estimate=True it learns the load as it goes."""
    planner, x, d, angles = p.Planner(), np.array([-1.0, 0.0]), 0.0, []
    for _ in range(round(seconds / m.T)):
        # Plan v = u + d, so the limits on u move by d.
        u = float(np.clip(planner.solve(x, shift=d)[0][0] - d, -0.2, 0.2))
        new = A @ x + B * (u + LOAD)
        if estimate:
            surprise = new[1] - (A @ x + B * (u + d))[1]
            d += 0.2 * surprise / B[1]
        x = new
        angles.append(x[0] + 1.0)
    return angles, d


def soft_gain(R):
    """An LQR made gentler by charging more for torque."""
    P = solve_discrete_are(A, B[:, None], Q, np.array([[R]]))
    return (B @ P @ A) / (R + B @ P @ B)


def compare(title, gain, planner):
    print(f"{title}\nstep      LQR: top, settled      MPC: top, settled")
    for target in [0.2, 1.0, 2.0]:
        cells = []
        for rows in [loop.run(target=target, gain=gain, seconds=4.0),
                     loop.run(planner, target=target, seconds=4.0)]:
            _, top, settle = loop.measures(rows, target)
            cells.append(f"{top:.2f} rad/s {settle:.2f} s")
        print(f"{target} rad   {cells[0]}     {cells[1]}")


if __name__ == "__main__":
    compare("Torque limit only (LQR with R = 1):", soft_gain(1.0), p.Planner())
    compare("Also a 2 rad/s limit (LQR with R = 50, gentle enough for 1 rad):", soft_gain(50.0), p.Planner(speed=2.0))

    for estimate in [False, True]:
        angles, d = loaded(estimate)
        print(f"load, estimate {'on ' if estimate else 'off'}: ends at {angles[-1]:.3f} rad, "
              f"believes the load is {d:+.3f} N·m")

    # A knock leaves the joint at 3 rad/s when the limit is 2 rad/s.
    hardest = A[1, 1] * 3.0 - B[1] * 0.2
    print(f"full braking for one step: 3.00 -> {hardest:.2f} rad/s, so no plan obeys a 2 rad/s limit")
