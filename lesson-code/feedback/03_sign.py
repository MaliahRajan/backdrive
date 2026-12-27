"""The same loop with the correction the right way round, and the wrong way round."""
import math

INERTIA, FRICTION, DT = 0.02, 0.05, 0.0005
CORRECT = 0.5


def drift(sign, seconds=2.0, first_error=1.0):
    """Start first_error degrees short of the target. sign=+1 is correct wiring, -1 is reversed."""
    target = math.radians(30)
    angle, speed, trace = target - math.radians(first_error), 0.0, []
    for _ in range(round(seconds / DT)):
        torque = sign * CORRECT * (target - angle)
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(math.degrees(target - angle))        # the error, in degrees
    return trace


if __name__ == "__main__":
    good, bad = drift(+1), drift(-1)
    print("time    error, right sign    error, reversed sign")
    for t in [0.5, 1.0, 1.5, 2.0]:
        i = round(t / DT) - 1
        print(f"{t:.1f} s{good[i]:15.2f} deg{bad[i]:18.1f} deg")
