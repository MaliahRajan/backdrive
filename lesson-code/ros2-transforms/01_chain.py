# Where is the cup in the odom frame? Two transforms, multiplied by hand. Not ROS.
from math import cos, sin, radians


def compose(a, b):
    """a is (x, y, turn) of frame B in A; b is something in B. Returns it in A."""
    x, y, turn = a
    bx, by, bturn = b
    return (x + cos(turn) * bx - sin(turn) * by,
            y + sin(turn) * bx + cos(turn) * by,
            turn + bturn)


odom_base = (1.00, 0.50, radians(90))     # the robot, seen from where it started
base_camera = (0.10, 0.00, 0.0)           # bolted on: never changes
camera_cup = (2.00, 0.00, 0.0)            # what the camera reports

x, y, _ = compose(compose(odom_base, base_camera), camera_cup)
print(f"cup in odom: ({x:.2f}, {y:.2f})")
