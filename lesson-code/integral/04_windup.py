import math

INERTIA, FRICTION, GRAVITY, DT = 0.02, 0.05, 0.981, 0.0005
KP, KI, LIMIT = 5.0, 4.0, 2.0          # LIMIT: the most torque the motor gives, N·m
BLOCK = math.radians(-30)              # where something holds the arm
HELD = 3.0                             # seconds before it is let go


def simulate(mode, seconds=10.0):
    """mode is "none", "clamp" or "freeze". Return (time, angle, i_torque)."""
    angle, speed, i_torque, trace = BLOCK, 0.0, 0.0, []
    for step in range(int(seconds / DT)):
        t = step * DT
        error = 0.0 - angle
        new_i = i_torque + KI * error * DT
        if mode == "clamp":            # never let the I term exceed 1.2 N·m
            new_i = max(-1.2, min(1.2, new_i))
        wanted = KP * error + new_i
        torque = max(-LIMIT, min(LIMIT, wanted))
        if not (mode == "freeze" and wanted != torque and error * wanted > 0):
            i_torque = new_i           # "freeze" skips this while stuck at the limit
        if t >= HELD:                  # before this the block takes all the force
            speed += (torque - GRAVITY * math.cos(angle) - FRICTION * speed) / INERTIA * DT
            angle += speed * DT
        trace.append((t + DT, angle, i_torque))
    return trace


if __name__ == "__main__":
    for mode in ["none", "clamp", "freeze"]:
        trace = simulate(mode)
        stored = trace[int(HELD / DT) - 1][2]
        peak = max(a for t, a, _ in trace)
        away = [t for t, a, _ in trace if abs(a) > math.radians(5)]
        print(f"{mode:6s}: I term at release {stored:4.2f} N·m, highest {math.degrees(peak):5.1f} deg, "
              f"within 5 deg {away[-1] - HELD:.1f} s after release")
