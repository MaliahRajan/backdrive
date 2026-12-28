"""Where is the robot now? Exact arcs, straight-step shortcuts and a wheel of the wrong size."""
from math import cos, degrees, pi, sin

W = 0.16


def arc(x, y, heading, left, right, t):
    """Drive for t seconds at steady wheel speeds, exactly."""
    v, w = (right + left) / 2, (right - left) / W
    if abs(w) < 1e-9:
        return x + v * t * cos(heading), y + v * t * sin(heading), heading
    turned = heading + w * t
    return (x + v / w * (sin(turned) - sin(heading)),
            y - v / w * (cos(turned) - cos(heading)), turned)


def steps(left, right, t, n):
    """The shortcut: n times, go straight a little and then turn a little."""
    x = y = heading = 0.0
    v, w, dt = (right + left) / 2, (right - left) / W, t / n
    for _ in range(n):
        x += v * dt * cos(heading)
        y += v * dt * sin(heading)
        heading += w * dt
    return x, y


# A quarter turn on a radius of 0.4 m.
left, right = 0.16, 0.24
t = (pi / 2) / ((right - left) / W)
x, y, heading = arc(0, 0, 0, left, right, t)
print(f"exact: x {x:.3f}  y {y:.3f}  heading {degrees(heading):.0f} deg")
for n in (1, 4, 16, 64):
    sx, sy = steps(left, right, t, n)
    print(f"{n:3d} steps: x {sx:.3f}  y {sy:.3f}  miss {100 * ((sx - x)**2 + (sy - y)**2)**0.5:5.1f} cm")

# The right wheel is 1 per cent bigger than the program believes.
print("\nasked to drive straight, right wheel 1 % too big:")
for metres in (1, 2, 5):
    x, y, heading = arc(0, 0, 0, 0.2, 0.2 * 1.01, metres / 0.201)
    print(f"  after {metres} m: {100 * y:5.1f} cm to the left, turned {degrees(heading):4.1f} deg")
