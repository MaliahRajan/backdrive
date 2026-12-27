import math

INERTIA, FRICTION, DT = 0.02, 0.05, 0.0001
TORQUE_LIMIT = 2.0
DELAY = 0.02                       # seconds before braking actually starts
DECEL = TORQUE_LIMIT / INERTIA     # rad/s², friction ignored (it only helps)


def stop_distance(speed):
    return speed * DELAY + speed**2 / (2 * DECEL)


def safe_speed(room):
    """Largest speed (rad/s) from which the joint can still stop within `room` radians."""
    if room <= 0:
        return 0.0
    return -DECEL * DELAY + math.sqrt((DECEL * DELAY) ** 2 + 2 * DECEL * room)


def simulate_stop(speed):
    angle, t = 0.0, 0.0
    while speed > 0:
        torque = -TORQUE_LIMIT if t >= DELAY else 0.0
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        t += DT
    return angle


if __name__ == "__main__":
    print(f"braking at {DECEL:.0f} rad/s²")
    for speed in [2.0, 5.0, 10.0]:
        print(f"from {speed:4.1f} rad/s: formula {math.degrees(stop_distance(speed)):5.1f} deg, "
              f"simulated {math.degrees(simulate_stop(speed)):5.1f} deg")
    for room in [2, 10, 45]:
        print(f"{room:2d} deg from the end stop: at most {safe_speed(math.radians(room)):.2f} rad/s")
