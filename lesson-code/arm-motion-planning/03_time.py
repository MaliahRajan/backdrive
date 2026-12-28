"""Turn a path into a timed move, inside speed and acceleration limits."""
from math import sqrt

SPEED = (60, 90)          # deg/s, shoulder and elbow: made-up limits
ACCEL = (120, 240)        # deg/s2


def seconds(distance, speed, accel):
    """Start at rest, speed up, cruise, slow down, end at rest."""
    if distance <= speed * speed / accel:          # too short to reach full speed
        return 2 * sqrt(distance / accel)
    return distance / speed + speed / accel


def move(a, b):
    """Both joints are at the same share (0 to 1) of the leg at every moment, so the
    arm stays on the straight line that was checked. The share gets the top speed and
    acceleration that no joint objects to."""
    far = [abs(b[j] - a[j]) for j in range(2)]
    speed = min(SPEED[j] / far[j] for j in range(2) if far[j])
    accel = min(ACCEL[j] / far[j] for j in range(2) if far[j])
    return seconds(1, speed, accel), speed, accel


if __name__ == "__main__":
    legs = [((15, 30), (40, 100)), ((40, 100), (82, 105)), ((0, 0), (40, 70))]
    for a, b in legs:
        t, speed, accel = move(a, b)
        alone = [seconds(abs(b[j] - a[j]), SPEED[j], ACCEL[j]) for j in range(2)]
        print(f"{a} to {b}: alone {alone[0]:.3f} and {alone[1]:.3f} s, in step {t:.3f} s")
    total = sum(move(a, b)[0] for a, b in legs[:2])
    print(f"planned path (first two legs), stopping at the middle pose: {total:.2f} s")
