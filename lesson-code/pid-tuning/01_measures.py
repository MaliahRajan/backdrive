import math

INERTIA = 0.02      # kg·m², a 0.5 kg weight 0.2 m from the joint
FRICTION = 0.05     # N·m for each rad/s of speed
HOLD = 0.981        # N·m needed to hold the weight level
LAG = 0.02          # s, the motor takes a moment to build up torque (assumed)
LIMIT = 3.0         # N·m, the most the motor can give (assumed)
DT = 0.0005         # seconds per physics step


def simulate(kp, ki=0.0, kd=0.0, target=30.0, seconds=8.0,
             gravity=True, period=0.001, load=1.0):
    """The joint starts at rest, level, and is told to go to `target` degrees.
    Returns a list of (time, angle in degrees). `load` scales the weight."""
    goal = math.radians(target)
    angle = speed = torque = total = command = last = 0.0
    every, trace = round(period / DT), []
    for step in range(round(seconds / DT)):
        if step % every == 0:
            error = goal - angle
            rate, last = (angle - last) / period, angle     # D acts on the measurement
            wanted = kp * error + total + ki * error * period - kd * rate
            command = max(-LIMIT, min(LIMIT, wanted))
            if command == wanted or (wanted > command) != (error > 0):
                total += ki * error * period                # stop adding while saturated
        torque += (command - torque) / LAG * DT
        weight = HOLD * load * math.cos(angle) if gravity else 0.0
        speed += (torque - FRICTION * speed - weight) / (INERTIA * load) * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, math.degrees(angle)))
    return trace


def measure(trace, target=30.0):
    """Rise time (10% to 90%), overshoot, settling time (2% band) and final error."""
    t10 = next((t for t, a in trace if a >= 0.1 * target), None)
    t90 = next((t for t, a in trace if a >= 0.9 * target), None)
    rise = None if t90 is None else t90 - t10
    over = max(0.0, (max(a for _, a in trace) - target) / target * 100)
    outside = [t for t, a in trace if abs(a - target) > 0.02 * target]
    settle = outside[-1] if outside else 0.0
    if settle > trace[-1][0] - 0.5:
        settle = None                                       # never stayed inside the band
    return rise, over, settle, target - trace[-1][1]


def report(name, trace, target=30.0):
    rise, over, settle, gap = measure(trace, target)
    tail = [a for t, a in trace if t > trace[-1][0] - 1]
    if max(tail) - min(tail) > 2:
        return f"{name}: still swinging after {trace[-1][0]:.0f} s"
    rise = "never" if rise is None else f"{rise:.2f} s"
    settle = "never" if settle is None else f"{settle:.2f} s"
    gap = 0.0 if abs(gap) < 0.05 else gap
    return f"{name}: rise {rise}, overshoot {over:.0f}%, settle {settle}, error {gap:.1f} deg"


if __name__ == "__main__":
    print(report("PD ", simulate(6, 0, 0.3)))
    print(report("PID", simulate(6, 12, 0.3)))
