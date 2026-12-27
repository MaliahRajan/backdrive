INERTIA, FRICTION, DT = 0.02, 0.05, 0.0005
KP, KD = 2.0, 0.35
PERIOD = 0.001      # the controller runs every 1 ms


def run(on, limit=float("inf"), seconds=1.5, target=0.5):
    """on="error" differences the error; on="measurement" differences only the angle."""
    angle, speed, torque = 0.0, 0.0, 0.0
    last_error, last_angle = 0.0, 0.0      # before the step, target and angle were both 0
    trace, asked = [], []
    every = round(PERIOD / DT)
    for step in range(int(seconds / DT)):
        if step % every == 0:
            error = target - angle
            if on == "error":
                d = KD * (error - last_error) / PERIOD
            else:
                d = -KD * (angle - last_angle) / PERIOD
            last_error, last_angle = error, angle
            request = KP * error + d
            torque = max(-limit, min(limit, request))
            asked.append((step * DT, request))
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, angle))
    return trace, asked


if __name__ == "__main__":
    for limit in [float("inf"), 0.6]:
        print("no torque limit" if limit > 1e9 else f"torque limited to {limit} N·m")
        for on in ["error", "measurement"]:
            trace, asked = run(on, limit)
            print(f"  on {on:11s}: first request {asked[0][1]:6.1f} N·m, "
                  f"next {asked[1][1]:5.2f} N·m, highest angle {max(a for _, a in trace):.3f} rad")
