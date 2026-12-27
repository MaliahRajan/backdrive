import numpy as np

J, b = 0.02, 0.05
HOLD = 0.5 * 9.81 * 0.2          # N·m needed to hold the weight level


def system(gravity):
    """A matrix for [angle from rest, speed]. gravity is +1 upright, -1 hanging, 0 flat."""
    return np.array([[0.0, 1.0],
                     [gravity * HOLD / J, -b / J]])


def show(value):
    if abs(value.imag) < 1e-9:
        return f"{value.real:+.2f}"
    return f"{value.real:+.2f}{value.imag:+.2f}j"


if __name__ == "__main__":
    for name, gravity in [("flat", 0), ("hanging", -1), ("upright", 1)]:
        values = np.linalg.eigvals(system(gravity))
        values = sorted(values, key=lambda v: (v.real, v.imag))
        print(f"{name:8s} eigenvalues: {show(values[0])}, {show(values[1])}")

    # Let the upright arm go, 1 degree off, using the full (sine) gravity.
    angle, speed, t, dt = np.radians(1), 0.0, 0.0, 0.0001
    for mark in [2, 4, 8, 16, 32]:
        while np.degrees(angle) < mark:
            speed += (HOLD * np.sin(angle) - b * speed) / J * dt
            angle += speed * dt
            t += dt
        print(f"reaches {mark:2d} deg after {t:.2f} s")
