import sys
import importlib
import math
import numpy as np

sys.dont_write_bytecode = True          # leave no cache files beside the programs
combine = importlib.import_module("01_two_rates").combine

DT = 0.1
SD_GYRO, GYRO_BIAS = 0.02, 0.005       # rad/s
SD_FIX = 0.05                          # m, one position fix every 2 s
H = np.array([[1.0, 0, 0], [0, 1.0, 0]])


def noise(seed):
    """A small repeatable generator: bell-shaped numbers, mean 0, standard deviation 1."""
    state = seed

    def draw():
        nonlocal state
        total = -6.0
        for _ in range(12):                 # twelve even draws added up, less 6
            state = (state * 48271) % 2147483647
            total += state / 2147483647
        return total

    for _ in range(10):
        draw()
    return draw


def drive(seed=2024):
    """20 s of driving. A wheel slips from 6 s to 9 s."""
    gauss = noise(seed)
    pose = np.zeros(3)
    log = []
    for i in range(200):
        t = i * DT
        v, w = 0.3, 0.3 if t < 10 else -0.3
        pose = pose + DT * np.array([v * math.cos(pose[2]), v * math.sin(pose[2]), w])
        slip = 6 <= t < 9
        log.append({
            "pose": pose,
            "wheel_v": v + 0.01 * gauss() + (0.03 if slip else 0),
            "wheel_w": w + 0.02 * gauss() + (0.4 if slip else 0),
            "gyro_w": w + GYRO_BIAS + SD_GYRO * gauss(),
            "fix": pose[:2] + SD_FIX * np.array([gauss(), gauss()]),
        })
    return log


def fuse(log, gyro=True, sd_wheel_w=0.2, fixes=True, delay=0.0):
    """Returns (typical position error in cm, final heading error in degrees, path)."""
    x, P = np.zeros(3), np.diag([1e-4, 1e-4, 1e-4])
    lag = round(delay / DT)
    path, squares = [], []
    for i, row in enumerate(log):
        w, sd_w = row["wheel_w"], sd_wheel_w
        if gyro:
            w, sd_w, _ = combine(row["wheel_w"], sd_wheel_w, row["gyro_w"], SD_GYRO)
        v = row["wheel_v"]
        c, s = math.cos(x[2]), math.sin(x[2])
        x = x + DT * np.array([v * c, v * s, w])
        F = np.array([[1, 0, -DT * v * s], [0, 1, DT * v * c], [0, 0, 1]])
        G = DT * np.array([[c, 0], [s, 0], [0, 1]])
        P = F @ P @ F.T + G @ np.diag([0.05**2, sd_w**2]) @ G.T
        if fixes and i % 20 == 19:
            z = log[max(i - lag, 0)]["fix"]       # measured `delay` seconds ago
            S = H @ P @ H.T + np.eye(2) * SD_FIX**2
            K = P @ H.T @ np.linalg.inv(S)
            x = x + K @ (z - x[:2])
            P = (np.eye(3) - K @ H) @ P
        path.append(x.copy())
        squares.append(np.sum((x[:2] - row["pose"][:2]) ** 2))
    heading = math.degrees((x[2] - log[-1]["pose"][2] + math.pi) % (2 * math.pi) - math.pi)
    return 100 * math.sqrt(sum(squares) / len(squares)), heading, path


if __name__ == "__main__":
    log = drive()
    print("setup                          position cm   heading error deg")
    for name, settings in [("wheels only", dict(gyro=False, fixes=False)),
                           ("wheels and gyro", dict(fixes=False)),
                           ("wheels, gyro and position fixes", dict()),
                           ("wheels and position fixes", dict(gyro=False))]:
        cm, deg, _ = fuse(log, **settings)
        print(f"{name:31s} {cm:11.1f}   {deg:17.1f}")
