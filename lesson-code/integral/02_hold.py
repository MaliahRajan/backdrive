import math

MASS, LENGTH, G = 0.5, 0.2, 9.81                  # kg, m, m/s²
INERTIA, FRICTION, DT = MASS * LENGTH**2, 0.05, 0.0005


def simulate(kp, ki, seconds=10.0):
    """Hold the arm level (angle 0). Return (time, angle, p_torque, i_torque) for each step."""
    angle, speed, total, trace = 0.0, 0.0, 0.0, []
    for step in range(int(seconds / DT)):
        error = 0.0 - angle
        total += error * DT                       # the memory: rad·s
        p_torque, i_torque = kp * error, ki * total
        gravity = -MASS * G * LENGTH * math.cos(angle)
        speed += (p_torque + i_torque + gravity - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, angle, p_torque, i_torque))
    return trace


if __name__ == "__main__":
    for ki in [0.0, 4.0]:
        trace = simulate(5.0, ki)
        print(f"Kp 5, Ki {ki:.0f}")
        for second in [1, 3, 6, 10]:
            _, angle, p, i = trace[int(second / DT) - 1]
            print(f"  t = {second:2d} s  angle {math.degrees(angle):6.1f} deg"
                  f"  P {p:+.2f} N·m  I {i:+.2f} N·m")
