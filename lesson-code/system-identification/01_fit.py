"""Fit four numbers to a recording of a lively motion."""
import numpy as np
from _data import TRUE, fit, miss, record

A, torque = record("rich")
print(f"{len(torque)} rows. First three, as acceleration, speed, sign, cos, torque:")
for row, t in zip(A[:3], torque[:3]):
    print("  " + "  ".join(f"{x:7.3f}" for x in row) + f"   {t:7.3f}")
found = fit("rich")
for name, true, got in zip(["J", "b", "c", "g"], TRUE, found):
    print(f"{name}: true {true:.3f}, found {got:.3f}")
print(f"torque miss on a new motion: {miss(found):.4f} N m")
