"""From the motion you want to wheel speeds, and what to do when a wheel cannot keep up."""
W = 0.16
TOP = 0.30    # fastest wheel speed (m/s)


def wheels(v, w):
    return v - w * W / 2, v + w * W / 2


def radius(left, right):
    return (W / 2) * (right + left) / (right - left)


def clip(left, right):
    """Cut each wheel off at the limit, on its own."""
    return max(-TOP, min(TOP, left)), max(-TOP, min(TOP, right))


def scale(left, right):
    """Slow both wheels by the same factor."""
    k = max(1.0, abs(left) / TOP, abs(right) / TOP)
    return left / k, right / k


want = wheels(0.30, 1.5)
print(f"asked: left {want[0]:.2f}, right {want[1]:.2f} m/s, radius {radius(*want):.3f} m")
for name, rule in (("clip", clip), ("scale", scale)):
    left, right = rule(*want)
    print(f"{name:>5}: left {left:.2f}, right {right:.2f} m/s, radius {radius(left, right):.3f} m, forward {(left + right) / 2:.3f} m/s")
