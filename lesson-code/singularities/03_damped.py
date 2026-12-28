"""Damped least squares: trade a little accuracy for a limit on joint speeds."""
import numpy as np

L1, L2 = 0.20, 0.15


def jacobian(t1, t2):
    a, b = np.radians(t1), np.radians(t1 + t2)
    return np.array([[-L1 * np.sin(a) - L2 * np.sin(b), -L2 * np.sin(b)],
                     [L1 * np.cos(a) + L2 * np.cos(b), L2 * np.cos(b)]])


def damped(J, v, lam):
    return J.T @ np.linalg.solve(J @ J.T + lam**2 * np.eye(2), v)


J = jacobian(30, 3)
a = np.radians(30)
b = np.radians(33)
hand = np.array([L1 * np.cos(a) + L2 * np.cos(b), L1 * np.sin(a) + L2 * np.sin(b)])
want = -0.1 * hand / np.linalg.norm(hand)

print("elbow at 3 deg, asking for 0.1 m/s straight in")
print("lambda   shoulder   elbow   hand gets (m/s)   miss (m/s)")
for lam in (0.0, 0.005, 0.01, 0.02, 0.05):
    q = damped(J, want, lam)
    got = J @ q
    print(f"{lam:6.3f}  {q[0]:8.2f} {q[1]:7.2f}   {np.linalg.norm(got):10.3f}   {np.linalg.norm(got - want):10.3f}")
