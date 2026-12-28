"""The determinant of the two-link Jacobian, at several elbow angles."""
import numpy as np

L1, L2 = 0.20, 0.15


def jacobian(t1, t2):
    a, b = np.radians(t1), np.radians(t1 + t2)
    return np.array([[-L1 * np.sin(a) - L2 * np.sin(b), -L2 * np.sin(b)],
                     [L1 * np.cos(a) + L2 * np.cos(b), L2 * np.cos(b)]])


print("elbow   det J    L1 L2 sin(elbow)")
for t2 in (90, 45, 10, 1, 0, 180):
    d = np.linalg.det(jacobian(30, t2))
    print(f"{t2:4d}  {round(d, 9) + 0.0:8.5f}  {round(L1 * L2 * np.sin(np.radians(t2)), 9) + 0.0:8.5f}")

J = jacobian(30, 0)
print("\nStraight arm at 30 degrees, J =")
print(np.round(J, 3))
print("column 1 divided by column 2:", np.round(J[:, 0] / J[:, 1], 3))
