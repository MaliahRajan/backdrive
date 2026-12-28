# A robot drives towards a wall and has to stop before it.
WALL = 100      # cm from the robot at the start
SPEED = 20      # cm each second while the motors are on
STOP_AT = 30    # stop when the wall is this close, in cm
STEP = 0.5      # seconds between one reading and the next


def drive(wall=WALL, speed=SPEED, stop_at=STOP_AT, step=STEP):
    time, gap = 0.0, float(wall)
    while True:
        seen = gap                        # sense
        go = seen > stop_at               # think
        yield time, seen, go
        if not go:
            return
        gap = max(0.0, gap - speed * step)  # act
        time += step
        if gap == 0:
            yield time, gap, False
            return


if __name__ == "__main__":
    print("time   sensor reads   motors")
    for time, seen, go in drive():
        print(f"{time:4.1f}   {seen:9.0f} cm   {'on' if go else 'off'}")
