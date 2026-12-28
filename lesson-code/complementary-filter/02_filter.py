import math

G = 9.81
DT = 0.01


def true_tilt(t):
    """Level until 4 s, tips up at 10 degrees per second, holds 20 degrees from 6 s."""
    if t < 4:
        return 0.0
    if t < 6:
        return (t - 4) * 10
    return 20.0


def accel_tilt(tilt, a):
    """The angle an accelerometer reports while speeding up forwards at a."""
    r = math.radians(tilt)
    ax = a * math.cos(r) + G * math.sin(r)
    az = -a * math.sin(r) + G * math.cos(r)
    return math.degrees(math.atan2(ax, az))


def run(tau, bias, push):
    """Run 20 s of the filter. Returns the worst error from 10 to 15 s and the last error."""
    alpha = tau / (tau + DT)
    angle = 0.0
    worst_near_push = 0.0
    for i in range(1, 2001):
        t = i / 100
        rate = (true_tilt(t) - true_tilt((i - 1) / 100)) / DT + bias
        a = 3.0 if push and 1000 < i <= 1300 else 0.0
        acc = accel_tilt(true_tilt(t), a)
        angle = alpha * (angle + rate * DT) + (1 - alpha) * acc
        error = abs(angle - true_tilt(t))
        if 1000 < i <= 1500:
            worst_near_push = max(worst_near_push, error)
    return worst_near_push, error


print("tau (s)   alpha    push error   bias error at 20 s")
for tau in [0.1, 0.5, 2, 5, 10]:
    push_error, _ = run(tau, bias=0.0, push=True)
    _, bias_error = run(tau, bias=1.0, push=False)
    print(f"{tau:6.1f}   {tau / (tau + DT):.4f}   {push_error:7.2f} deg   {bias_error:9.2f} deg")
