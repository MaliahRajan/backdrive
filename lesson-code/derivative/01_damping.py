import math

INERTIA = 0.02      # kg·m², a 0.5 kg weight 0.2 m from the joint
FRICTION = 0.05     # N·m for each rad/s of speed
DT = 0.0005         # seconds per physics step
TARGET = 0.5        # rad


def simulate(kp, kd, seconds=4.0):
    """PD control with a perfect speed reading. Returns a list of (time, angle)."""
    angle, speed, trace = 0.0, 0.0, []
    for step in range(int(seconds / DT)):
        torque = kp * (TARGET - angle) - kd * speed
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, angle))
    return trace


def measures(trace):
    """Overshoot in percent, and the time after which the angle stays within 2% of the target."""
    over = max(0.0, max(a for _, a in trace) - TARGET) / TARGET * 100
    settled = max((t for t, a in trace if abs(a - TARGET) > 0.02 * TARGET), default=0.0)
    return over, settled


if __name__ == "__main__":
    kp = 2.0
    print(f"Kd for no overshoot: {2 * math.sqrt(kp * INERTIA) - FRICTION:.2f}")
    for kd in [0.0, 0.1, 0.23, 0.35, 0.8]:
        zeta = (FRICTION + kd) / (2 * math.sqrt(kp * INERTIA))
        over, settled = measures(simulate(kp, kd))
        print(f"Kd {kd:4.2f}: damping ratio {zeta:.2f}, overshoot {over:2.0f}%, settled after {settled:.2f} s")
