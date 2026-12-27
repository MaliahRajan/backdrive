from importlib import import_module

import numpy as np
from scipy.linalg import solve_discrete_are
from scipy.optimize import minimize

m = import_module("01_predict")
A, B, Q, R = m.A, m.B, m.Q, m.R
P = solve_discrete_are(A, B[:, None], Q, np.array([[R]]))  # LQR's cost-to-go


class Planner:
    """The best torques for the next N steps, within the limits."""

    def __init__(self, N=25, torque=0.2, speed=None, terminal=True, rho=3.0):
        self.N, self.torque, self.speed, self.rho = N, torque, speed, rho
        powers = [np.linalg.matrix_power(A, i) for i in range(N + 1)]
        Sx = np.vstack(powers[1:])                  # effect of the state now
        Su = np.zeros((2 * N, N))                   # effect of each torque
        for i in range(N):
            for j in range(i + 1):
                Su[2 * i:2 * i + 2, j] = powers[i - j] @ B
        W = np.kron(np.eye(N), Q)                   # weights along the horizon
        if terminal:
            W[-2:, -2:] = P
        self.H = Su.T @ W @ Su + R * np.eye(N)      # cost = ½u'Hu + f'u + const
        self.F = Su.T @ W @ Sx                      # f = F x
        self.speed_free = Sx[1::2]                  # speeds if u were zero
        self.C = np.eye(N) if speed is None else np.vstack([np.eye(N), Su[1::2]])
        self.M = np.linalg.inv(self.H + rho * self.C.T @ self.C)

    def bounds(self, x, shift=0.0):
        lo = np.full(self.N, -self.torque + shift)
        hi = np.full(self.N, self.torque + shift)
        if self.speed is not None:
            lo = np.r_[lo, -self.speed - self.speed_free @ x]
            hi = np.r_[hi, self.speed - self.speed_free @ x]
        return lo, hi

    def solve(self, x, shift=0.0, tol=1e-6):
        """ADMM: solve without limits, clip a copy, pull the two together."""
        C, rho, f = self.C, self.rho, self.F @ x
        lo, hi = self.bounds(x, shift)
        z = np.clip(np.zeros(len(lo)), lo, hi)
        y = np.zeros(len(lo))
        for k in range(1, 20001):
            u = self.M @ (C.T @ (rho * z - y) - f)
            Cu, old = C @ u, z
            z = np.clip(Cu + y / rho, lo, hi)
            y = y + rho * (Cu - z)
            if max(np.abs(Cu - z).max(), np.abs(rho * C.T @ (z - old)).max()) < tol:
                return u, k
        raise RuntimeError("no plan found within the limits")


if __name__ == "__main__":
    plan, iterations = Planner().solve(m.START)
    print("torques (N·m):")
    for row in range(0, 25, 5):
        print("  " + " ".join(f"{u:+.3f}" for u in plan[row:row + 5]))
    print(f"cost {m.cost(m.START, plan):.2f} after {iterations} iterations")

    # The same question put to a general-purpose SciPy optimiser.
    end_extra = lambda u: m.predict(m.START, u)[-1] @ (P - Q) @ m.predict(m.START, u)[-1]
    other = minimize(lambda u: m.cost(m.START, u) + end_extra(u), np.zeros(25),
                     method="SLSQP", bounds=[(-0.2, 0.2)] * 25, options={"ftol": 1e-12, "maxiter": 500})
    print(f"largest difference from SciPy: {np.abs(other.x - plan).max():.3f} N·m")
