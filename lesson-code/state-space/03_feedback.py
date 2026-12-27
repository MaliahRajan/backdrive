import numpy as np

J, b = 0.02, 0.05
HOLD = 0.5 * 9.81 * 0.2
A = np.array([[0.0, 1.0], [HOLD / J, -b / J]])    # upright arm
B = np.array([[0.0], [1.0 / J]])


def gain(p1, p2):
    """K = [k1, k2] that gives A - BK the eigenvalues p1 and p2."""
    k1 = (p1 * p2).real * J + HOLD
    k2 = -(p1 + p2).real * J - b
    return np.array([[k1, k2]])


def balance(K, start_deg, limit=np.inf, seconds=2.0, dt=0.0001):
    """Run u = -Kx on the arm with true (sine) gravity and a torque limit."""
    angle, speed, peak = np.radians(start_deg), 0.0, 0.0
    for _ in range(round(seconds / dt)):
        u = float(np.clip(-(K[0, 0] * angle + K[0, 1] * speed), -limit, limit))
        peak = max(peak, abs(u))
        speed += (HOLD * np.sin(angle) - b * speed + u) / J * dt
        angle += speed * dt
        if abs(angle) > np.pi / 2:
            return None, peak
    return np.degrees(angle), peak


if __name__ == "__main__":
    for poles in [(-5, -5), (-10, -10), (-20, -20)]:
        K = gain(*poles)
        check = np.linalg.eigvals(A - B @ K)
        _, peak = balance(K, 10)
        print(f"poles {poles}: K = [{K[0, 0]:.3f}, {K[0, 1]:.3f}], "
              f"A-BK eigenvalues {np.round(check.real, 1).tolist()}, peak torque {peak:.2f} N·m")
    print("Now with a motor limited to 0.6 N·m, poles (-10, -10):")
    for start in [10, 30, 45]:
        end, _ = balance(gain(-10, -10), start, limit=0.6)
        print(f"  start {start} deg: " + ("fell over" if end is None else f"balanced, ends at {abs(end):.2f} deg"))
