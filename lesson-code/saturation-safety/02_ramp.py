import math

INERTIA, FRICTION, DT = 0.02, 0.05, 0.0005
KP, TORQUE_LIMIT = 5.0, 2.0
GOAL = math.radians(90)


def move(rate_deg, seconds=4.0):
    """Drive to 90 degrees. The setpoint moves at most rate_deg per second (None: jumps at once)."""
    angle, speed, setpoint, trace = 0.0, 0.0, 0.0, []
    for step in range(int(seconds / DT)):
        if rate_deg is None:
            setpoint = GOAL
        else:
            setpoint = min(GOAL, setpoint + math.radians(rate_deg) * DT)
        torque = max(-TORQUE_LIMIT, min(TORQUE_LIMIT, KP * (setpoint - angle)))
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, angle, speed, torque))
    return trace


if __name__ == "__main__":
    for rate in [None, 180, 60]:
        trace = move(rate)
        peak = math.degrees(max(a for _, a, _, _ in trace))
        fastest = math.degrees(max(abs(w) for _, _, w, _ in trace))
        hardest = max(abs(u) for _, _, _, u in trace)
        name = "jump" if rate is None else f"{rate} deg/s"
        print(f"{name:>9}: peak angle {peak:5.1f} deg, top speed {fastest:4.0f} deg/s, "
              f"top torque {hardest:.2f} N·m")
