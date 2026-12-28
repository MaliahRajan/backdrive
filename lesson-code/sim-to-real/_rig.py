"""The simulator we have, and a stand-in for the real joint with faults the simulator lacks."""
import math

DT = 0.005                                        # physics step, s
COUNT = 2 * math.pi / 4096                        # one encoder count, rad
SIM = {"delay": 0, "scale": 1.0, "friction": 0.0, "lag": 0, "pull": 0.0}
# Hidden from the fit, which has no setting for the motor's lag or the cable's pull.
ROBOT = {"delay": 20, "scale": 0.8, "friction": 0.06, "lag": 20, "pull": 0.02}


def motion(name, t):
    """The torque command at time t, in N·m."""
    if name == "quick":
        return 0.35 * math.sin(4 * t) + 0.25 * math.sin(11 * t)
    if name == "slow":
        return 0.6 * math.sin(1.0 * t)
    return 0.45 if t % 1.0 < 0.5 else -0.45       # "new": jumps twice a second


def run(world, name, closed=False, seconds=4.0):
    """Angles from hanging, one per physics step, as the encoder would report them."""
    angle = speed = felt = 0.0
    sent, angles = [], []
    late = world["delay"] // 5
    share = DT / (DT + world["lag"] / 1000)       # a motor does not reach a new torque at once
    command = 0.0
    for i in range(round(seconds / DT)):
        t = i * DT
        if i % 4 == 0:                            # commands change 50 times a second
            command = motion(name, t)
            if closed:                            # the command is a target angle, with feedback
                command = 4.0 * (command - angle) - 0.3 * speed + 0.981 * math.sin(angle)
        sent.append(command)
        arrived = sent[i - late] if i >= late else 0.0
        felt += (world["scale"] * arrived - felt) * share
        drag = 0.05 * speed + world["friction"] * math.tanh(speed / 0.1)
        speed += (felt - drag + world["pull"] - 0.981 * math.sin(angle)) / 0.02 * DT
        angle += speed * DT
        angles.append(math.floor(angle / COUNT + 0.5) * COUNT)
    return angles


def miss(a, b):
    """Root mean square difference of two recordings, in degrees."""
    return math.degrees(math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)) / len(a)))
