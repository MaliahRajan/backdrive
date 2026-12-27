import math

TEETH = 50          # rotor teeth
HOLD = 1.5          # N·m, example stepper
INERTIA = 0.02      # kg·m², the course arm, moving flat on a table
FRICTION = 0.1      # N·m for each rad/s
DT = 0.0002         # seconds per physics step
TRAVEL = 2 * math.pi    # one turn


def command(t, speed, accel):
    """Where the driver says the shaft should be at time t."""
    if accel is None:                       # jump straight to full speed
        return min(speed * t, TRAVEL)
    ramp = speed / accel                    # seconds spent speeding up
    total = TRAVEL / speed + ramp
    if t < ramp:
        return 0.5 * accel * t * t
    if t < total - ramp:
        return speed * (t - ramp / 2)
    if t < total:
        return TRAVEL - 0.5 * accel * (total - t) ** 2
    return TRAVEL


def simulate(speed, accel=None, seconds=6.0):
    """Return a list of (time, commanded angle, real angle)."""
    angle, rate, trace = 0.0, 0.0, []
    for step in range(int(seconds / DT)):
        t = (step + 1) * DT
        want = command(t, speed, accel)
        torque = HOLD * math.sin(TEETH * (want - angle))
        rate += (torque - FRICTION * rate) / INERTIA * DT
        angle += rate * DT
        trace.append((t, want, angle))
    return trace


def lost_steps(trace):
    """Full steps lost. The rotor can only slip by whole cycles of four."""
    _, want, angle = trace[-1]
    return 4 * round((want - angle) / (2 * math.pi / TEETH))


if __name__ == "__main__":
    limit = 2 * math.sqrt(HOLD / (INERTIA * TEETH))
    print(f"estimated jump-start limit: {limit:.2f} rad/s")
    for speed, accel in [(2, None), (2.5, None), (3, None), (5, None), (5, 20)]:
        how = "sudden start" if accel is None else f"ramp {accel} rad/s²"
        lost = lost_steps(simulate(speed, accel))
        print(f"{speed:3.1f} rad/s, {how}: {lost} full steps lost "
              f"({lost * 1.8:.1f} degrees)")
