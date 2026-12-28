"""One step of pure pursuit, worked out in full."""
from math import pi

from pursuit import WIDTH, curvature

x, y, heading = 0.0, 0.0, pi / 2          # at the origin, facing up the page
speed = 0.2
for point in ((0.0, 0.5), (0.1, 0.4), (-0.1, 0.4), (0.3, 0.4)):
    kappa = curvature(x, y, heading, point)
    left = speed - speed * kappa * WIDTH / 2
    right = speed + speed * kappa * WIDTH / 2
    radius = "straight" if abs(kappa) < 1e-9 else f"{1 / abs(kappa):.3f} m"
    print(f"point {str(point):12} curvature {kappa + 0:6.2f} /m  radius {radius:9} wheels {left:.3f} {right:.3f} m/s")
