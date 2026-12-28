"""Compensate with an estimate, release the arm at level, and look one second later."""
import numpy as np
from _joint import MGL, let_go

print("estimate (share of true)   angle after 1 s (deg)")
for share in (0.80, 0.90, 0.95, 1.00, 1.05, 1.10, 1.20):
    q = let_go(0.0, lambda q: share * MGL * np.cos(q))
    print(f"{share:10.2f}  {np.degrees(q) + 0.0:28.1f}")

for grams in (20, 50, 100):
    extra = grams / 1000 * 9.81 * 0.2
    q = let_go(0.0, lambda q: MGL * np.cos(q), extra_mgl=extra)
    print(f"true model, plus {grams:3d} g payload: {np.degrees(q) + 0.0:6.1f} deg")
