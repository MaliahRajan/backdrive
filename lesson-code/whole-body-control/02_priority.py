import numpy as np

from _body import FOOT, START, com_x, hand, jac, pinv

LAMBDA = 0.02                                  # damping for the hand task, metres per radian


def solve(target, method, weight=1.0, steps=200):
    """Move towards a hand target with the balance point wanted at x = 0."""
    q = START.copy()
    for _ in range(steps):
        Jc, Jh = jac(com_x, q), jac(hand, q)
        ec, eh = np.array([-com_x(q)]), target - hand(q)
        if method == "hand only":
            dq = pinv(Jh, LAMBDA) @ eh
        elif method == "weighted":             # one big least squares problem
            J = np.vstack((weight * Jc, Jh))
            dq = pinv(J, LAMBDA) @ np.concatenate((weight * ec, eh))
        else:                                  # priority: balance first, hand in what is left
            dq = pinv(Jc) @ ec
            N = np.eye(4) - pinv(Jc) @ Jc
            dq += pinv(Jh @ N, LAMBDA) @ (eh - Jh @ dq)
        q = q + dq * min(1.0, 0.05 / max(np.abs(dq).max(), 1e-12))   # no step above 0.05 rad
    return q


def report(target, method, weight=1.0):
    q = solve(np.array(target), method, weight)
    miss = 100 * np.linalg.norm(hand(q) - target)
    x = 100 * com_x(q)
    state = "stands" if abs(x) <= 100 * FOOT else "TIPS"
    print(f"  {method:10s} hand misses by {miss:5.1f} cm, centre of mass at {x:5.1f} cm  {state}")


if __name__ == "__main__":
    print(f"start: hand at {np.round(100 * hand(START), 1)} cm, centre of mass at {100 * com_x(START):.2f} cm")
    for target in ([0.25, 0.30], [0.45, 0.20]):
        print(f"target {np.round(100 * np.array(target))} cm")
        report(target, "hand only")
        report(target, "weighted")
        report(target, "priority")
