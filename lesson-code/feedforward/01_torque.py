import math

MASS, LENGTH, G = 0.5, 0.2, 9.81       # kg, m, m/s²
FRICTION = 0.05                        # N·m for each rad/s of speed
START, END = -math.pi / 2, 0.0         # hanging straight down, then level


def plan(t, move=1.0):
    """Planned (angle, speed, acceleration) at time t for a smooth move."""
    s = min(max(t / move, 0.0), 1.0)          # share of the time used, 0 to 1
    d = END - START
    angle = START + d * (10 * s**3 - 15 * s**4 + 6 * s**5)
    speed = d / move * (30 * s**2 - 60 * s**3 + 30 * s**4)
    accel = d / move**2 * (60 * s - 180 * s**2 + 120 * s**3)
    return angle, speed, accel


def parts(angle, speed, accel, mass=MASS):
    """The three torques the model says this motion needs."""
    inertia = mass * LENGTH**2 * accel
    friction = FRICTION * speed
    gravity = mass * G * LENGTH * math.cos(angle)
    return inertia, friction, gravity


if __name__ == "__main__":
    print(" time   angle  inertia friction  gravity    total")
    for t in [0.0, 0.25, 0.5, 0.75, 1.0]:
        angle, speed, accel = plan(t)
        i, f, g = parts(angle, speed, accel)
        print(f"{t:5.2f} {math.degrees(angle):7.1f} {i:8.3f} {f:8.3f} {g:8.3f} {i + f + g:8.3f}")
