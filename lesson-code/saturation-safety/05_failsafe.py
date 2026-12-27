import math

INERTIA, FRICTION, DT = 0.02, 0.05, 0.0005
GRAVITY = 0.5 * 9.81 * 0.2        # N·m when the arm is level
TORQUE_LIMIT = 2.0


def fall(state, seconds=1.0):
    """A level arm at rest enters a stopped state. Returns (time, angle, speed)."""
    angle, speed, trace = 0.0, 0.0, []
    for step in range(round(seconds / DT)):
        if state == "off":
            torque = 0.0
        elif state == "damp":
            torque = -1.0 * speed
        else:                               # hold where it was
            torque = 20.0 * (0.0 - angle) - 1.0 * speed
        torque = max(-TORQUE_LIMIT, min(TORQUE_LIMIT, torque))
        speed += (torque - GRAVITY * math.cos(angle) - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, angle, speed))
    return trace


if __name__ == "__main__":
    for state in ["off", "damp", "hold"]:
        trace = fall(state)
        fastest = max(abs(w) for _, _, w in trace)
        print(f"{state:4}: angle after 1 s {math.degrees(trace[-1][1]):7.1f} deg, "
              f"fastest {math.degrees(fastest):4.0f} deg/s")
