import numpy as np

J = 0.02    # kg·m², a 0.5 kg weight 0.2 m from the joint
b = 0.05    # N·m for each rad/s of speed

# The arm moving flat on a table. State x = [angle, speed].
A = np.array([[0.0, 1.0],
              [0.0, -b / J]])
B = np.array([0.0, 1.0 / J])


def rate(x, u):
    """How fast each part of the state is changing: x' = Ax + Bu."""
    return A @ x + B * u


def predict(x, u=0.0, seconds=1.0, dt=0.0001):
    """Follow x' forward in small steps with a constant torque."""
    x = np.array(x, dtype=float)
    for _ in range(round(seconds / dt)):
        x = x + rate(x, u) * dt
    return x


if __name__ == "__main__":
    print("A =", A.tolist())
    print("B =", B.tolist())
    print("x' at angle 0.2, speed 1.0, torque 0.5:", rate(np.array([0.2, 1.0]), 0.5).tolist())
    for speed in [0.0, 2.0, -2.0]:
        angle, later = predict([np.radians(30), speed])
        print(f"30 deg, {speed:+.0f} rad/s -> after 1 s: {np.degrees(angle):5.1f} deg, {later:+.2f} rad/s")
