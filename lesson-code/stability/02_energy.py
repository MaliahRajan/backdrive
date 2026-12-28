"""Energy of the free arm released at 60 degrees: it only falls, at the rate friction takes it."""
import numpy as np

J, b, MGL, H = 0.02, 0.05, 0.981, 0.0001


def energy(phi, w):
    return 0.5 * J * w**2 + MGL * (1 - np.cos(phi))


phi, w, lost = np.radians(60), 0.0, 0.0
start = energy(phi, w)
print("  t    angle   speed   energy  (energy + friction's share)")
for i in range(round(2 / H) + 1):
    if i % round(0.25 / H) == 0:
        print(f"{i * H:4.2f} {np.degrees(phi):7.1f} {w:7.2f} {energy(phi, w):8.4f} {energy(phi, w) + lost:8.4f}")
    lost += b * w**2 * H
    w += (-b * w - MGL * np.sin(phi)) / J * H
    phi += w * H
print(f"start energy {start:.4f} J")
