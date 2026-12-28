# A long job with progress, a result and a request to stop. A model, not ROS.

SPEED = 0.25      # metres per second
GOAL = 2.0        # metres
STOP_AT = 3       # second at which the client asks to stop


def drive(accepts_cancel, hears_while_busy):
    position = 0.0
    second = 0
    waiting = False                  # a cancel request nobody has read yet
    while position < GOAL:
        second += 1
        position = min(position + SPEED, GOAL)
        if second == STOP_AT:
            waiting = True
            print(f"  t={second} s: client asks to stop")
        if waiting and hears_while_busy:
            waiting = False
            if accepts_cancel:
                return "CANCELED", second, position
            print(f"  t={second} s: server refuses")
        if second % 2 == 0:
            print(f"  t={second} s: feedback, {GOAL - position:.2f} m remaining")
    return "SUCCEEDED", second, position


for title, accepts, hears in [
    ("accepts cancel, can hear while busy", True, True),
    ("refuses cancel (the rclpy default)", False, True),
    ("accepts cancel, but one thread that is busy", True, False),
]:
    print(title)
    status, second, position = drive(accepts, hears)
    print(f"  result: {status} at t={second} s, {position:.2f} m")
