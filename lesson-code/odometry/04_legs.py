import math

THIGH, SHIN = 0.10, 0.10   # m


def foot_from_hip(hip_angle, knee_angle):
    """Where the foot is, seen from the hip. 0 degrees means straight down."""
    a, b = math.radians(hip_angle), math.radians(hip_angle + knee_angle)
    ahead = THIGH * math.sin(a) + SHIN * math.sin(b)
    down = THIGH * math.cos(a) + SHIN * math.cos(b)
    return ahead, down


# Joint readings of the foot on the ground, at the start and end of each step.
# Each step: (hip, knee) when the foot lands, (hip, knee) just before it lifts.
steps = [((25, -20), (-5, -20)),
         ((24, -18), (-6, -22)),
         ((26, -22), (-4, -18)),
         ((25, -20), (-5, -20))]


def walk(slips):
    """slips[i] is how far the planted foot slid backwards in step i, m."""
    true_x = guess_x = 0.0
    rows = []
    for (land, lift), slip in zip(steps, slips):
        moved = foot_from_hip(*land)[0] - foot_from_hip(*lift)[0]
        guess_x += moved               # assumes the foot stayed put
        true_x += moved - slip
        rows.append((moved, guess_x, true_x))
    return rows


if __name__ == "__main__":
    print("step  body moved cm  guess cm  truth cm")
    for i, (moved, guess, true) in enumerate(walk([0, 0, 0.02, 0]), 1):
        print(f"{i:4d} {moved * 100:14.2f} {guess * 100:9.1f} {true * 100:9.1f}")
