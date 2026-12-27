# One small example motor behind different gearboxes (all taken as 80% efficient).
from importlib import import_module

m = import_module("01_resist")
ETA = 0.80

print("ratio   friction at output   rotor inertia at output")
for N in (1, 6, 20, 50, 100, 200):
    friction = N * m.SMALL["friction"]
    inertia = N ** 2 * m.SMALL["J"]
    print(f"{N:4d}:1 {friction:12.3f} N·m {inertia:19.6f} kg·m²")

print()
print("forward efficiency   backward efficiency")
for eta in (0.95, 0.90, 0.80, 0.70, 0.60, 0.50, 0.40):
    back = m.backward(eta)
    note = "" if back > 1e-9 else "  cannot be back-driven"
    print(f"{eta:14.0%} {max(back, 0):18.0%}{note}")
