# One moving transform, stored with the time of each sample. A model of a buffer, not tf2.
from math import cos, hypot, sin

NOW, LAG, KEEP = 20.0, 0.03, 10.0      # seconds
SPEED, RATE, AHEAD = 0.5, 1.0, 2.1     # m/s, rad/s, cup ahead of the robot's centre


def pose(motion, t):
    return (SPEED * t if motion == "drive" else 0.0,
            RATE * t if motion == "turn" else 0.0)


def place(motion, t):
    x, turn = pose(motion, t)
    return (x + AHEAD * cos(turn), AHEAD * sin(turn))


def lookup(motion, t):
    latest = NOW - LAG
    if t > latest:
        raise ValueError("would extrapolate into the future")
    if t < latest - KEEP:
        raise ValueError("would extrapolate into the past")
    return place(motion, t)


for motion in ["drive", "turn"]:
    for delay in [0.1, 0.3, 1.0]:
        stamp = NOW - delay
        true = place(motion, stamp)
        latest = lookup(motion, NOW - LAG)
        at_stamp = lookup(motion, stamp)
        e1 = 100 * hypot(latest[0] - true[0], latest[1] - true[1])
        e2 = 100 * hypot(at_stamp[0] - true[0], at_stamp[1] - true[1])
        print(f"{motion:5s} picture {delay:.1f} s old: latest {e1:5.1f} cm out, picture time {e2:.1f} cm out")

for name, t in [("now", NOW), ("a picture 12 s old", NOW - 12)]:
    try:
        lookup("drive", t)
    except ValueError as error:
        print(f"asking for {name}: {error}")
