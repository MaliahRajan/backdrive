from importlib import import_module
import numpy as np

lqr = import_module("02_riccati")


def score(k1, k2, seconds=4.0):
    """Run u = -(k1*error + k2*speed) from 0.5 rad short and add up the cost."""
    Ad, Bd = lqr.model()
    Q, R = lqr.weights()
    x = np.array([-0.5, 0.0])
    cost, peak_torque, furthest, settled = 0.0, 0.0, x[0], 0.0
    for step in range(int(seconds / lqr.DT)):
        u = -(k1 * x[0] + k2 * x[1])
        cost += (x @ Q @ x + R[0, 0] * u * u) * lqr.DT
        peak_torque = max(peak_torque, abs(u))
        x = Ad @ x + Bd[:, 0] * u
        furthest = max(furthest, x[0])
        if abs(x[0]) > 0.01:          # not yet within 2% of the 0.5 rad step
            settled = (step + 1) * lqr.DT
    return cost, settled, 100 * max(0.0, furthest) / 0.5, peak_torque


if __name__ == "__main__":
    K, _, _ = lqr.riccati(*lqr.model(), *lqr.weights())
    rows = [("LQR", K[0], K[1]), ("P only, Kp 2", 2.0, 0.0),
            ("PD by hand, light Kd", 10.0, 0.2), ("PD by hand, heavy Kd", 10.0, 1.5)]
    for name, kp, kd in rows:
        cost, settled, over, peak = score(kp, kd)
        print(f"{name:21s} Kp {kp:5.2f} Kd {kd:4.2f}: cost {cost:5.2f}, "
              f"settles {settled:4.2f} s, overshoot {over:2.0f}%, peak {peak:4.2f} N·m")
