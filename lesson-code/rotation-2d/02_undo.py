"""Turning keeps length, two turns add, and the transpose turns back."""
import numpy as np


def rot(deg):
    t = np.radians(deg)
    return np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])


p = np.array([0.10, 0.05])
q = rot(30) @ p
print(f"length before {np.linalg.norm(p):.4f}  after {np.linalg.norm(q):.4f}")
back = rot(30).T @ q
print(f"turned back with the transpose: ({back[0]:.3f}, {back[1]:.3f})")
print("30 then 60 equals 90:", np.allclose(rot(60) @ rot(30), rot(90)))
print("either order gives the same in 2D:", np.allclose(rot(60) @ rot(30), rot(30) @ rot(60)))
print("transpose equals turning by -30:", np.allclose(rot(30).T, rot(-30)))
