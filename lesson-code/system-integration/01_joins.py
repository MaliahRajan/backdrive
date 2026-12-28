# A camera tells an arm where a cup is. Three things can be wrong at the join between them.
TRUE = 0.30          # m, from the arm's base to the cup, right now
CAMERA_AHEAD = 0.10  # m, the camera sits this far in front of the arm's base
CREEP = 0.10         # m/s, the robot is rolling slowly towards the cup
OLD = 1.0            # s, age of the reading if nobody checks
TOLERANCE = 0.02     # m, the gripper forgives this much


def camera(age, creep):
    """The camera reports millimetres, measured from itself, as things were `age` seconds ago."""
    return round((TRUE - CAMERA_AHEAD + creep * age) * 1000)


def arm_target(units, frame, fresh, creep=CREEP):
    value = camera(0.0 if fresh else OLD, creep)
    if units:
        value = value / 1000          # mm to m
    if frame:
        value = value + CAMERA_AHEAD  # camera frame to arm frame
    return value


if __name__ == "__main__":
    print("units  frame  fresh   target     result")
    for units in (False, True):
        for frame in (False, True):
            for fresh in (False, True):
                t = arm_target(units, frame, fresh)
                ok = abs(t - TRUE) <= TOLERANCE + 1e-9
                print(f"{'yes' if units else 'no ':5}  {'yes' if frame else 'no ':5}  {'yes' if fresh else 'no ':5}   "
                      f"{t:7.2f} m   {'picks up' if ok else 'misses'}")
    t = arm_target(True, False, False, creep=0.0)
    print(f"\nthe lucky setting once the robot stands still: {t:.2f} m")
