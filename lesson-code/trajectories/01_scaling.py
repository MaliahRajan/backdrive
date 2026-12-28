"""Two smooth ways to get from 0 to 90 degrees in 1.5 seconds."""
DISTANCE, T = 90.0, 1.5


def cubic(u):
    """Fraction done, its speed and its acceleration, for u from 0 to 1."""
    return 3 * u**2 - 2 * u**3, 6 * u - 6 * u**2, 6 - 12 * u


def quintic(u):
    return (10 * u**3 - 15 * u**4 + 6 * u**5,
            30 * u**2 - 60 * u**3 + 30 * u**4,
            60 * u - 180 * u**2 + 120 * u**3)


for name, shape in (("cubic", cubic), ("quintic", quintic)):
    print(f"{name}\n   time    angle    speed   accel")
    print("      s      deg    deg/s  deg/s2")
    for u in (0, 0.25, 0.5, 0.75, 1):
        s, v, a = shape(u)
        print(f"  {u * T:5.3f}  {DISTANCE * s:7.2f}  {DISTANCE * v / T:7.1f}  {DISTANCE * a / T**2 + 0.0:6.0f}")
