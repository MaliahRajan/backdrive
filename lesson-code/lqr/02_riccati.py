import numpy as np

J, B_FRICTION, DT = 0.02, 0.05, 0.01      # inertia, friction, loop period (s)


def model(inertia=J, dt=DT):
    """x_next = Ad x + Bd u, with x = [angle error, speed] and torque held for dt."""
    a = B_FRICTION / inertia
    decay = np.exp(-a * dt)
    Ad = np.array([[1.0, (1 - decay) / a], [0.0, decay]])
    Bd = np.array([[(dt - (1 - decay) / a) / (a * inertia)], [(1 - decay) / (a * inertia)]])
    return Ad, Bd


def weights(max_angle=0.1, max_speed=2.0, max_torque=1.0):
    """Bryson's rule: one over the square of the largest value you can accept."""
    return np.diag([1 / max_angle**2, 1 / max_speed**2]), np.array([[1 / max_torque**2]])


def riccati(Ad, Bd, Q, R, tol=1e-10):
    """Work backwards from the end until the gain stops changing."""
    P, K, history = Q.copy(), np.zeros((1, 2)), []
    while True:
        new_K = np.linalg.solve(R + Bd.T @ P @ Bd, Bd.T @ P @ Ad)
        P = Q + Ad.T @ P @ (Ad - Bd @ new_K)
        history.append(new_K[0].copy())
        if np.max(np.abs(new_K - K)) < tol:
            return new_K[0], P, history
        K = new_K


if __name__ == "__main__":
    Ad, Bd = model()
    Q, R = weights()
    print("Ad =", np.round(Ad, 5).tolist())
    print("Bd =", np.round(Bd.ravel(), 5).tolist())
    K, P, history = riccati(Ad, Bd, Q, R)
    for n in [1, 5, 10, 20, 50, len(history)]:
        k1, k2 = history[n - 1]
        print(f"{n:4d} steps back: K = [{k1:7.4f}, {k2:6.4f}]")
    print("P =", np.round(P, 2).tolist())

    from scipy.linalg import solve_discrete_are
    S = solve_discrete_are(Ad, Bd, Q, R)
    check = np.linalg.solve(R + Bd.T @ S @ Bd, Bd.T @ S @ Ad)[0]
    print(f"scipy agrees:    K = [{check[0]:7.4f}, {check[1]:6.4f}]")
