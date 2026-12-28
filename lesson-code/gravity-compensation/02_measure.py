"""Creep the joint both ways at several angles, then fit the holding torque when level."""
import numpy as np
from _joint import reading

angles = np.radians([-45, 0, 45])
up = np.array([reading(q, +1) for q in angles])
down = np.array([reading(q, -1) for q in angles])

print("angle    upwards  downwards  average  (N m)")
for q, u, d in zip(angles, up, down):
    print(f"{np.degrees(q):5.0f}  {u:8.3f} {d:9.3f} {(u + d) / 2:9.3f}")


def fit(qs, taus):
    """The one number g that makes g * cos(q) miss the readings least."""
    return np.linalg.lstsq(np.cos(qs)[:, None], taus, rcond=None)[0][0]


print(f"fit, upward readings only:   {fit(angles, up):.3f} N m")
print(f"fit, downward readings only: {fit(angles, down):.3f} N m")
both = fit(np.r_[angles, angles], np.r_[up, down])
print(f"fit, both directions:        {both:.3f} N m   (true value 0.981)")

# Two unknowns: the weight may not sit exactly on the line of the rod.
A = np.column_stack([np.cos(angles), -np.sin(angles)])
g_cos, g_sin = np.linalg.lstsq(A, (up + down) / 2, rcond=None)[0]
print(f"two-number fit: {g_cos:.3f} along the rod, {g_sin:.3f} across it")
