# A thousand pendulums, first one at a time and then all together.
import time
import numpy as np

DT, G, L = 0.002, 9.81, 0.2

def one_by_one(angles, steps):
    angles, speeds = list(angles), [0.0] * len(angles)
    for _ in range(steps):
        for i in range(len(angles)):
            speeds[i] += -G / L * np.sin(angles[i]) * DT
            angles[i] += speeds[i] * DT
    return np.array(angles)

def all_together(angles, steps):
    angles, speeds = angles.copy(), np.zeros(len(angles))
    for _ in range(steps):
        speeds += -G / L * np.sin(angles) * DT    # one line, every world
        angles += speeds * DT
    return angles

start = np.linspace(0.1, 1.5, 1000)     # each world starts at its own angle
t0 = time.perf_counter()
a = one_by_one(start, 100)
t1 = time.perf_counter()
b = all_together(start, 100)
t2 = time.perf_counter()
print("worlds:", len(start), " steps:", 100, " world-steps:", len(start) * 100)
print("largest difference between the two answers below 1e-9:", bool(np.abs(a - b).max() < 1e-9))
print("all together was faster:", t2 - t1 < t1 - t0)
print(f"world 0 now {b[0]:.4f} rad, world 999 now {b[999]:.4f} rad")
