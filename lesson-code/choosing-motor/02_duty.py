import math
from importlib import import_module

need = import_module("01_needs")
DT = 0.001


def lift(t, move_time):
    """Angle (rad from level) and acceleration, t seconds into a lift from hanging."""
    a = 4 * need.SWEEP / move_time**2
    if t < move_time / 2:
        return -need.SWEEP + 0.5 * a * t**2, a
    return -0.5 * a * (move_time - t)**2, -a


def cycle(hold_time, rest_time=2.0, move_time=0.8):
    """(time, torque) for: lift, hold level, lower, rest hanging down."""
    up, held, rest = (round(x / DT) for x in (move_time, hold_time, rest_time))
    states = [lift((i + 0.5) * DT, move_time) for i in range(up)]
    states += [(0.0, 0.0)] * held
    states += [lift(move_time - (i + 0.5) * DT, move_time) for i in range(up)]
    states += [(-need.SWEEP, 0.0)] * rest
    gravity = need.MASS * need.G * need.LENGTH
    return [(i * DT, need.INERTIA * acc + gravity * math.cos(angle))
            for i, (angle, acc) in enumerate(states)]


def rms(trace):
    return math.sqrt(sum(torque**2 for _, torque in trace) / len(trace))


if __name__ == "__main__":
    for held in [0, 2, 10, 60]:
        trace = cycle(held)
        print(f"hold {held:2d} s: peak {max(t for _, t in trace):.3f} N·m, "
              f"RMS {rms(trace):.3f} N·m")
