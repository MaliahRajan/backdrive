"""Learn the cart from gentle pushes and from hard ones, then quiz both models."""
import numpy as np

from _world import features, fit, real, record

models = {"gentle data (up to 2)": fit(record(2)), "hard data (up to 8)": fit(record(8))}
print("weights on: push, speed, push beyond +3, push beyond -3")
for name, w in models.items():
    print(f"  {name:22s}", " ".join(f"{v + 0:6.2f}" for v in w.round(2)))

print("\nchange of speed per second, starting at rest")
print(" push    real   gentle model   hard model")
for u in [1, 2, 3, 5, 8]:
    true = (real(0, 0, u)[1] - 0) / 0.05
    a, b = (float(features(u, 0)[0] @ w) for w in models.values())
    print(f"{u:5d}  {true:6.2f}       {a:6.2f}       {b:6.2f}")
