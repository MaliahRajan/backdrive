import math

WIDTH_TRUE = 0.1625    # where the tyres really touch the floor, m
RIGHT_BIGGER = 0.004   # the right wheel is really 0.4% bigger than the left


def arc(x, y, heading, d_left, d_right, width):
    """Move along the arc that these two wheel distances make."""
    ds = (d_left + d_right) / 2
    turn = (d_right - d_left) / width
    if abs(turn) < 1e-9:
        return x + ds * math.cos(heading), y + ds * math.sin(heading), heading
    r = ds / turn
    new = heading + turn
    return (x + r * (math.sin(new) - math.sin(heading)),
            y - r * (math.cos(new) - math.cos(heading)), new)


def square(width_used, right_correction, side=1.0, way=1, slips=None):
    """Drive a square, trusting odometry. way = 1 turns left, -1 turns right.
    Returns the true poses at the start and after each of the 8 moves."""
    x, y, heading = 0.0, 0.0, 0.0
    path = [(x, y, heading)]
    for move in range(8):
        if move % 2 == 0:                      # straight until odometry says `side`
            said_left, said_right = side, side
        else:                                  # spin until odometry says 90 degrees
            half = way * width_used * math.pi / 4
            said_left, said_right = -half, half
        # What the wheels truly cover for the counts the program waited for.
        d_left = said_left
        d_right = said_right * (1 + RIGHT_BIGGER) / (1 + right_correction)
        if slips:                              # each wheel loses some ground
            d_left *= 1 - slips[move][0]
            d_right *= 1 - slips[move][1]
        x, y, heading = arc(x, y, heading, d_left, d_right, WIDTH_TRUE)
        path.append((x, y, heading))
    return path


def miss(path):
    """Distance from the start at the end, in cm. Odometry believes it is 0."""
    return 100 * math.hypot(path[-1][0], path[-1][1])


if __name__ == "__main__":
    print("width used  right wheel   turning left   turning right")
    for width, fix in [(0.160, 0.000), (0.1625, 0.000), (0.160, 0.004), (0.1625, 0.004)]:
        a = miss(square(width, fix, way=1))
        b = miss(square(width, fix, way=-1))
        print(f"{width * 100:7.2f} cm  {fix * 100:+8.1f} %  {a:10.1f} cm  {b:11.1f} cm")
