"""No motor. Start the arm at rest near the two places where gravity gives no torque."""
import numpy as np

J, b, MGL, H = 0.02, 0.05, 0.981, 0.0005

for start in (0, 5, 175, 180):
    phi, w, seen = np.radians(start), 0.0, []
    for i in range(round(6 / H) + 1):
        if i % round(1.5 / H) == 0:
            seen.append(np.degrees(phi))
        w += (-b * w - MGL * np.sin(phi)) / J * H
        phi += w * H
    print(f"start {start:3d}: " + "  ".join(f"{d + 0.0:7.1f}" for d in seen) + "   (deg at 0, 1.5, 3, 4.5, 6 s)")
