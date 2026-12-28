"""Gimbal lock: at pitch 90 degrees, different roll and yaw give one pose."""
import numpy as np


def rot(axis, degrees):
    c, s = np.cos(np.radians(degrees)), np.sin(np.radians(degrees))
    if axis == "x":
        return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == "y":
        return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def rpy(roll, pitch, yaw):
    return rot("z", yaw) @ rot("y", pitch) @ rot("x", roll)


for pitch in (45, 90):
    same = np.allclose(rpy(0, pitch, 0), rpy(30, pitch, 30))
    print(f"pitch {pitch}: (roll 0, yaw 0) equals (roll 30, yaw 30)? {same}")
