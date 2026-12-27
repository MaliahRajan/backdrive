import math

KP = 5.0                      # N·m per radian
TORQUE_LIMIT = 2.0            # N·m, a limit we chose for this lesson's joint
LOW, HIGH = -90.0, 90.0       # degrees the joint is allowed to be sent to


def clamp(value, low, high):
    return max(low, min(high, value))


def naive(target_deg, angle_deg=0.0):
    torque = KP * math.radians(target_deg - angle_deg)
    return clamp(torque, -TORQUE_LIMIT, TORQUE_LIMIT)


def guarded(target_deg, angle_deg=0.0):
    if not (math.isfinite(target_deg) and math.isfinite(angle_deg)):
        return None, 0.0                          # refuse, and say so
    target = clamp(target_deg, LOW, HIGH)
    torque = KP * math.radians(target - angle_deg)
    return target, clamp(torque, -TORQUE_LIMIT, TORQUE_LIMIT)


if __name__ == "__main__":
    for asked in [20.0, 300.0, float("nan")]:
        target, torque = guarded(asked)
        used = "rejected" if target is None else f"{target:.0f} deg"
        print(f"asked {asked:5.0f}: naive torque {naive(asked):+.2f} N·m | "
              f"guarded target {used}, torque {torque:+.2f} N·m")
