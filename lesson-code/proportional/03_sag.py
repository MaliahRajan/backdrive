import math

MASS, LENGTH, G = 0.5, 0.2, 9.81       # kg, m, m/s²
INERTIA, FRICTION, DT = MASS * LENGTH**2, 0.05, 0.0005


def settle(kp, seconds=8.0):
    """Hold the arm level (angle 0) against gravity; return the angle it ends at."""
    angle, speed = 0.0, 0.0
    for _ in range(int(seconds / DT)):
        gravity = -MASS * G * LENGTH * math.cos(angle)
        torque = kp * (0.0 - angle) - FRICTION * speed
        speed += (torque + gravity) / INERTIA * DT
        angle += speed * DT
    return angle


if __name__ == "__main__":
    print(f"gravity torque when level: {MASS * G * LENGTH:.3f} N·m")
    for kp in [2, 5, 10, 20, 50]:
        print(f"Kp {kp:2d}: settles {-math.degrees(settle(kp)):6.1f} deg below level")
