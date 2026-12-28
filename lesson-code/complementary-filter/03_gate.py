import math

G = 9.81
DT = 0.01
LIMIT = 0.15     # m/s^2: how far from G the total may be


def reading(a):
    """What a level accelerometer reads while speeding up at a: forward and upward."""
    return a, G


print("speeding up   total size   false tilt   rejected?")
for a in [0.0, 0.5, 1.0, 2.0, 3.0]:
    ax, az = reading(a)
    size = math.hypot(ax, az)
    tilt = math.degrees(math.atan2(ax, az))
    print(f"{a:6.1f}        {size:7.3f}     {tilt:6.1f} deg    {abs(size - G) > LIMIT}")


def run(a, gate):
    """A level board pushed for 3 s, gyro bias 1 deg/s, tau 0.5 s. Returns the worst error."""
    alpha = 0.5 / (0.5 + DT)
    angle = 0.0
    worst = 0.0
    for i in range(1, 601):
        ax, az = reading(a if 100 < i <= 400 else 0.0)
        gyro_side = angle + 1.0 * DT
        if gate and abs(math.hypot(ax, az) - G) > LIMIT:
            angle = gyro_side
        else:
            acc = math.degrees(math.atan2(ax, az))
            angle = alpha * gyro_side + (1 - alpha) * acc
        worst = max(worst, abs(angle))
    return worst


print()
print("push       no gate     with gate")
for a in [1.0, 3.0]:
    print(f"{a:.0f} m/s^2   {run(a, False):5.2f} deg    {run(a, True):5.2f} deg")
