INERTIA, FRICTION, DT = 0.02, 0.05, 0.0005


def run(kp, period, target=0.5, seconds=3.0):
    """The controller only reads the angle every `period` seconds and holds its torque in between."""
    angle, speed, torque, trace = 0.0, 0.0, 0.0, []
    every = round(period / DT)
    for step in range(int(seconds / DT)):
        if step % every == 0:
            torque = kp * (target - angle)
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, angle))
    return trace


if __name__ == "__main__":
    for period in [0.001, 0.01, 0.04, 0.06, 0.1]:
        trace = run(2.0, period)
        first = max(abs(a - 0.5) for t, a in trace if t <= 1)
        last = max(abs(a - 0.5) for t, a in trace if t > 2)
        verdict = "dies away" if last < first else "grows"
        print(f"read every {period * 1000:3.0f} ms: worst error {first:.2f} rad early, {last:.2f} rad later, {verdict}")
