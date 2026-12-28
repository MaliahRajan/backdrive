"""Where the far bar of a four-bar linkage points as the first bar turns."""
from math import acos, atan2, cos, degrees, hypot, radians, sin

CRANK, COUPLER, ROCKER, GROUND = 30, 100, 70, 90  # lengths in mm


def rocker_angle(crank_deg):
    """Angle of the rocker in degrees, or None if the bars cannot close."""
    ax = CRANK * cos(radians(crank_deg))           # end of the crank
    ay = CRANK * sin(radians(crank_deg))
    gap = hypot(GROUND - ax, ay)                   # from there to the rocker's pivot
    if gap > COUPLER + ROCKER or gap < abs(COUPLER - ROCKER):
        return None
    bend = acos((COUPLER**2 + gap**2 - ROCKER**2) / (2 * COUPLER * gap))
    aim = atan2(-ay, GROUND - ax) + bend           # direction of the coupler
    bx, by = ax + COUPLER * cos(aim), ay + COUPLER * sin(aim)
    return degrees(atan2(by, bx - GROUND))


print("crank   rocker")
for crank in range(0, 361, 45):
    angle = rocker_angle(crank)
    print(f"{crank:4}°   " + ("cannot close" if angle is None else f"{angle:6.1f}°"))

angles = [rocker_angle(c) for c in range(360)]
if None in angles:
    print("the crank cannot make a full turn")
else:
    print(f"rocker swings from {min(angles):.1f}° to {max(angles):.1f}°: {max(angles) - min(angles):.1f}° in all")
