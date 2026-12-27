import numpy as np
from scipy.linalg import expm

J, b = 0.02, 0.05
HOLD = 0.5 * 9.81 * 0.2
A = np.array([[0.0, 1.0], [HOLD / J, -b / J]])
B = np.array([[0.0], [1.0 / J]])
K = np.array([[400 * J + HOLD, 40 * J - b]])     # poles (-20, -20) in continuous time


def discretise(T):
    """Exact Ad, Bd when the torque is held constant for T seconds."""
    big = np.zeros((3, 3))
    big[:2, :2], big[:2, 2:] = A, B
    step = expm(big * T)
    return step[:2, :2], step[:2, 2:]


def radius(T):
    """Largest eigenvalue size of the sampled closed loop."""
    Ad, Bd = discretise(T)
    return max(abs(np.linalg.eigvals(Ad - Bd @ K)))


if __name__ == "__main__":
    Ad, Bd = discretise(0.01)
    euler_A, euler_B = np.eye(2) + A * 0.01, B * 0.01
    print("T = 10 ms, exact  Ad =", np.round(Ad, 4).tolist(), "Bd =", np.round(Bd.ravel(), 4).tolist())
    print("T = 10 ms, Euler  Ad =", np.round(euler_A, 4).tolist(), "Bd =", np.round(euler_B.ravel(), 4).tolist())
    for T in [0.001, 0.01, 0.04, 0.06, 0.1]:
        r = radius(T)
        print(f"T = {T * 1000:3.0f} ms: largest |z| = {r:.3f}  {'stable' if r < 1 else 'UNSTABLE'}")
    lo, hi = 0.001, 0.2
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if radius(mid) < 1 else (lo, mid)
    print(f"stability is lost at T = {lo * 1000:.1f} ms")
