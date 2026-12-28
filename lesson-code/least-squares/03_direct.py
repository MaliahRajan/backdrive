"""Solve the fit in one go, then add one bad reading."""
import numpy as np
from _data import cost, reading, u

A = np.array([u, np.ones(5)]).T          # one row per reading: u, then 1
a, c = np.linalg.lstsq(A, reading, rcond=None)[0]
print(f"best line: a = {a:.3f}, c = {c:.3f}, cost = {cost(a, c):.4f}")
print(f"a reading of 3.70 means {10 * ((3.70 - c) / a + 3):.1f} cm")

bad = reading.copy()
bad[4] = 2.0                             # the last echo came off something nearer
a2, c2 = np.linalg.lstsq(A, bad, rcond=None)[0]
print(f"with one bad reading: a = {a2:.3f}, c = {c2:.3f}")
misses = 10 * np.abs(a2 * u + c2 - reading)
print("that line misses the true readings by (cm):", " ".join(f"{m:.1f}" for m in misses))
