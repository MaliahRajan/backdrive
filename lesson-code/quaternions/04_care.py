"""Three habits: normalise, compare with care, check the order of the four numbers."""
import numpy as np


def multiply(a, b):
    w = a[0] * b[0] - np.dot(a[1:], b[1:])
    v = a[0] * b[1:] + b[0] * a[1:] + np.cross(a[1:], b[1:])
    return np.concatenate(([w], v))


# A small turn about z, typed in with only three decimals.
step = np.array([0.999, 0.0, 0.0, 0.044])
q = np.array([1.0, 0.0, 0.0, 0.0])
for i in range(1000):
    q = multiply(step, q)
print(f"length after 1000 steps   {np.linalg.norm(q):.3f}")
q = q / np.linalg.norm(q)
print(f"length after normalising  {np.linalg.norm(q):.3f}")

a = np.array([0.707, 0.0, 0.0, 0.707])
b = -a
print("same numbers?   ", np.allclose(a, b))
print("same orientation?", bool(abs(np.dot(a, b)) / np.dot(a, a) > 0.999999))

w, x, y, z = a
print("w first:", [float(v) for v in (w, x, y, z)])
print("w last: ", [float(v) for v in (x, y, z, w)])
