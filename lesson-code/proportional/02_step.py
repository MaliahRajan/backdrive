INERTIA = 0.02      # kg·m², a 0.5 kg weight 0.2 m from the joint
FRICTION = 0.05     # N·m for each rad/s of speed
DT = 0.0005         # seconds per physics step


def simulate(kp, target=0.5, seconds=4.0):
    """Return a list of (time, angle) for a joint driven by a P controller."""
    angle, speed, trace = 0.0, 0.0, []
    for step in range(int(seconds / DT)):
        torque = kp * (target - angle)
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, angle))
    return trace


if __name__ == "__main__":
    for kp in [0.5, 2.0, 8.0]:
        trace = simulate(kp)
        peak_time, peak = max(trace, key=lambda p: p[1])
        over = (peak - 0.5) / 0.5 * 100
        print(f"Kp {kp:3.1f}: first peak {peak:.3f} rad at {peak_time:.2f} s, "
              f"overshoot {over:.0f}%")
