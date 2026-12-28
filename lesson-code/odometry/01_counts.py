import math

COUNTS_PER_TURN = 2000
RADIUS = 0.03          # wheel radius, m
WIDTH = 0.16           # distance between the wheels, m
PER_COUNT = 2 * math.pi * RADIUS / COUNTS_PER_TURN

# Running totals of the two encoder counts, one pair for each reading.
readings = [(0, 0), (1061, 1061), (1910, 2334), (2759, 3607), (3820, 4668)]

x, y, heading = 0.0, 0.0, 0.0
last_left, last_right = readings[0]
print("  ds m   turn deg      x m      y m   heading deg")
for left, right in readings[1:]:
    d_left = (left - last_left) * PER_COUNT
    d_right = (right - last_right) * PER_COUNT
    last_left, last_right = left, right

    ds = (d_left + d_right) / 2          # how far the middle went
    turn = (d_right - d_left) / WIDTH    # how much it turned, radians
    middle = heading + turn / 2          # heading half way through
    x += ds * math.cos(middle)
    y += ds * math.sin(middle)
    heading += turn
    print(f"{ds:6.3f} {math.degrees(turn):10.1f} {x:8.3f} {y:8.3f} {math.degrees(heading):13.1f}")

print(f"one count is {PER_COUNT * 1000:.4f} mm of travel")
