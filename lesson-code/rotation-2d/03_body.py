"""A sensor on the second link sees a mark. Where is the mark on the table?"""
import numpy as np


def rot(deg):
    t = np.radians(deg)
    return np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])


elbow = np.array([0.173, 0.100])      # where the link's frame starts
angle = 90                            # the link's direction on the table, degrees
mark_body = np.array([0.10, 0.05])    # along the link, then to its left

mark_world = elbow + rot(angle) @ mark_body
print(f"on the table: ({mark_world[0]:.3f}, {mark_world[1]:.3f})")
again = rot(angle).T @ (mark_world - elbow)
print(f"back in the link: ({again[0]:.3f}, {again[1]:.3f})")
wrong = elbow + rot(angle).T @ mark_body
print(f"with the transpose by mistake: ({wrong[0]:.3f}, {wrong[1]:.3f})")
