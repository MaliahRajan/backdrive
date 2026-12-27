import math

COUNTS = 4096       # a 12-bit sensor: 2**12 positions per turn


def change(old, new, counts=COUNTS):
    """Shortest signed move between two readings. Valid for moves under half a turn."""
    half = counts // 2
    return (new - old + half) % counts - half


def gray(n):
    return n ^ (n >> 1)


def angle_error(degrees, offset=0.0, gain=1.0):
    """Error in degrees when the sine signal has an offset or the wrong size."""
    a = math.radians(degrees)
    measured = math.atan2(gain * math.sin(a) + offset, math.cos(a))
    return (math.degrees(measured) - degrees + 180) % 360 - 180


def worst(**fault):
    return max(abs(angle_error(d / 10, **fault)) for d in range(3600))


if __name__ == "__main__":
    total = 4000
    readings = [4000, 4060, 20, 90, 30, 4050]
    for old, new in zip(readings, readings[1:]):
        total += change(old, new)
        print(f"read {old:4d} then {new:4d}: change {change(old, new):+4d}, total {total}")

    print("\nposition  binary  gray")
    for n in range(8):
        print(f"{n:8d}  {n:03b}     {gray(n):03b}")

    print(f"\nsine offset of 2%:     worst error {worst(offset=0.02):.2f} degrees")
    print(f"sine 2% too large:     worst error {worst(gain=1.02):.2f} degrees")
