import math
from importlib import import_module

lqr = import_module("02_riccati")
STEP = 0.0005                      # seconds per physics step
GRAVITY_TORQUE = 0.5 * 9.81 * 0.2  # N·m when the arm is level


def run(K, start=-0.5, seconds=4.0, inertia=lqr.J, limit=math.inf,
        period=lqr.DT, gravity=False):
    """The same gain on an arm that may not match the model. Returns (time, error)."""
    error, speed, torque, trace = start, 0.0, 0.0, []
    every = round(period / STEP)
    for step in range(round(seconds / STEP)):
        if step % every == 0:
            torque = max(-limit, min(limit, -(K[0] * error + K[1] * speed)))
        load = -GRAVITY_TORQUE * math.cos(error) if gravity else 0.0
        speed += (torque - lqr.B_FRICTION * speed + load) / inertia * STEP
        error += speed * STEP
        trace.append(((step + 1) * STEP, error))
    return trace


def describe(trace):
    over = 100 * max(0.0, max(e for _, e in trace)) / 0.5
    late = max(abs(e) for t, e in trace if t > 3.0)
    return f"overshoot {over:4.0f}%, worst error after 3 s {late:6.3f} rad"


if __name__ == "__main__":
    K, _, _ = lqr.riccati(*lqr.model(), *lqr.weights())
    cases = [("as designed", {}), ("torque limited to 1 N·m", {"limit": 1.0}),
             ("twice the inertia", {"inertia": 2 * lqr.J}),
             ("loop every 50 ms", {"period": 0.05}),
             ("loop every 100 ms, 6 N·m", {"period": 0.1, "limit": 6.0})]
    for name, extra in cases:
        print(f"{name:24s} {describe(run(K, **extra))}")
    end = run(K, start=0.0, seconds=8.0, gravity=True)[-1][1]
    print(f"holding level against gravity: rests at {math.degrees(end):.1f} deg")
