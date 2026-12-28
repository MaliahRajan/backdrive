"""Six legs, one platform: lengths from the pose is one line, the pose from lengths is a search."""
import numpy as np


def ring(radius, degrees):
    a = np.radians(degrees)
    return np.array([radius * np.cos(a), radius * np.sin(a), np.zeros(6)]).T


BASE = ring(0.10, [-15, 15, 105, 135, 225, 255])
TOP = ring(0.07, [-45, 45, 75, 165, 195, 285])


def rotation(roll, pitch, yaw):
    cr, sr, cp, sp, cy, sy = np.cos(roll), np.sin(roll), np.cos(pitch), np.sin(pitch), np.cos(yaw), np.sin(yaw)
    Rx = np.array([[1, 0, 0], [0, cr, -sr], [0, sr, cr]])
    Ry = np.array([[cp, 0, sp], [0, 1, 0], [-sp, 0, cp]])
    Rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx


def lengths(pose):
    position, angles = pose[:3], pose[3:]
    return np.linalg.norm(position + TOP @ rotation(*angles).T - BASE, axis=1)


wanted = np.array([0.01, -0.005, 0.15, np.radians(8), 0.0, np.radians(5)])
s = lengths(wanted)
print("leg lengths (mm):", np.round(1000 * s, 1))

guess = np.array([0.0, 0.0, 0.12, 0.0, 0.0, 0.0])
for i in range(1, 7):
    J = np.array([(lengths(guess + h) - lengths(guess - h)) / 2e-6 for h in 1e-6 * np.eye(6)]).T
    guess = guess + np.linalg.solve(J, s - lengths(guess))
    miss = np.abs(s - lengths(guess)).max()
    print(f"step {i}: largest length miss {1000 * miss:9.4f} mm")
    if miss < 1e-7:
        break
print("position (mm):", np.round(1000 * guess[:3], 1))
print("roll, pitch, yaw (deg):", np.round(np.degrees(guess[3:]), 1) + 0.0)
