# Turn joint angles into servo position counts, refusing anything out of range.
CENTRE = 2048                 # tick at the known middle pose
PER_DEGREE = 4096 / 360
LIMITS = {1: (0, 180), 2: (-90, 90)}       # degrees allowed for each joint
ZERO = {1: 90, 2: 0}                       # joint angle at the centre tick


def ticks(joint, angle):
    """The tick for this angle, or None if the angle is not allowed."""
    low, high = LIMITS[joint]
    if angle < low or angle > high:
        return None
    return round(CENTRE + (angle - ZERO[joint]) * PER_DEGREE)


for joint, angle in [(1, 90), (1, 45), (2, 0), (2, 30), (2, 120)]:
    result = ticks(joint, angle)
    if result is None:
        print(f"refused: joint {joint}: {angle} degrees is outside {LIMITS[joint]}")
    else:
        print(f"joint {joint} at {angle:4} degrees -> tick {result}")
