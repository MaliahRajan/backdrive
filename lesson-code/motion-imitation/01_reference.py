# A reference motion for one leg: where the foot should be, and the joint angles that put it there.
import math

THIGH, SHIN = 0.2, 0.2                            # metres

def reference_foot(phase):
    """Foot position seen from the hip. Phase runs from 0 to 1 and then starts again."""
    p = phase % 1.0
    if p < 0.6:                                   # stance: slides back along the floor
        return 0.08 - 0.16 * p / 0.6, -0.32
    s = (p - 0.6) / 0.4                           # swing: forwards, lifted
    return -0.08 + 0.16 * s, -0.32 + 0.06 * math.sin(math.pi * s)

def solve(x, y, shin=SHIN):
    """Inverse kinematics: hip angle from straight down, and knee bend (negative)."""
    c = (x * x + y * y - THIGH**2 - shin**2) / (2 * THIGH * shin)
    knee = -math.acos(max(-1.0, min(1.0, c)))
    hip = math.atan2(x, -y) - math.atan2(shin * math.sin(knee), THIGH + shin * math.cos(knee))
    return hip, knee

def foot(hip, knee, shin=SHIN):
    """Forward kinematics."""
    return (THIGH * math.sin(hip) + shin * math.sin(hip + knee),
            -THIGH * math.cos(hip) - shin * math.cos(hip + knee))

if __name__ == "__main__":
    print("phase    foot x    foot y    hip (deg)  knee (deg)")
    for i in range(10):
        p = i / 10
        x, y = reference_foot(p)
        hip, knee = solve(x, y)
        print(f"{p:5.1f}  {x:8.3f}  {y:8.3f}  {math.degrees(hip):9.1f}  {math.degrees(knee):10.1f}")
