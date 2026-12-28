import math


def circles_touch(x1, y1, r1, x2, y2, r2):
    """Compare squared distance with squared reach, so no square root is needed."""
    dx, dy = x2 - x1, y2 - y1
    return dx * dx + dy * dy <= (r1 + r2) ** 2


def boxes_touch(a, b):
    """A box is (left, top, right, bottom) with its sides along the axes."""
    return a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]


def circle_touches_box(x, y, radius, box):
    """Find the point of the box nearest the circle's centre, then measure to it."""
    near_x = min(max(x, box[0]), box[2])
    near_y = min(max(y, box[1]), box[3])
    return circles_touch(x, y, radius, near_x, near_y, 0)


if __name__ == "__main__":
    table = (80, 80, 140, 120)                      # cm
    for x, y in ((65, 65), (70, 72)):
        around = (x - 15, y - 15, x + 15, y + 15)
        print(f"robot at ({x}, {y}), {math.hypot(80 - x, 80 - y):.1f} cm from the table's corner")
        print("  box around robot touches the table:", boxes_touch(around, table))
        print("  the robot's circle touches it     :", circle_touches_box(x, y, 15, table))
