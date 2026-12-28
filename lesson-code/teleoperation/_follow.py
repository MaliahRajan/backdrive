"""A leader arm moved by a person, and a follower arm that tries to copy it. Degrees and centimetres."""
from math import cos, dist, radians, sin

L1, L2 = 20, 15
START, END = (100.0, -50.0), (51.4, -91.2)   # joint angles of the leader, first and last
OFFSET = -10.0                               # the follower's elbow sits 10 degrees low


def hand(q):
    a = radians(q[0])
    b = a + radians(q[1])
    return (L1 * cos(a) + L2 * cos(b), L1 * sin(a) + L2 * sin(b))


def leader(t):
    """Where the person has the leader at time t: 2 s of smooth movement, then still."""
    u = min(max(t / 2, 0), 1)
    s = u * u * (3 - 2 * u)
    return [START[0] + (END[0] - START[0]) * s, START[1] + (END[1] - START[1]) * s]


def follow(elbow=1, add=0, delay_ms=100, speed=45):
    """Run 3 s in 20 ms steps. Returns (final miss, largest gap between the hands), in cm."""
    dt = 0.02
    late = round(delay_ms / 20)          # how many steps old the follower's news is
    q = list(START)
    gap = 0
    for i in range(1, 151):
        old = leader((i - late) * dt)
        goal = [old[0], elbow * old[1] + add + OFFSET]
        for j in range(2):
            step = min(max(goal[j] - q[j], -speed * dt), speed * dt)
            q[j] += step
        gap = max(gap, dist(hand(q), hand(leader(i * dt))))
    return dist(hand(q), hand(END)), gap
