# Change the simulator until its replay matches the recording.
from _rig import ROBOT, SIM, miss, run

DELAYS = range(0, 101, 5)
SCALES = [s / 100 for s in range(60, 121, 5)]
FRICTIONS = [f / 100 for f in range(0, 13, 2)]


def best(name, delays, scales, frictions):
    real = run(ROBOT, name)
    tries = ((miss(real, run(dict(SIM, delay=d, scale=s, friction=f), name)), d, s, f)
             for d in delays for s in scales for f in frictions)
    return min(tries)


if __name__ == "__main__":
    for label, choice in [("nothing changed", ([0], [1.0], [0.0])),
                          ("delay only", (DELAYS, [1.0], [0.0])),
                          ("torque scale only", ([0], SCALES, [0.0])),
                          ("all three", (DELAYS, SCALES, FRICTIONS))]:
        e, d, s, f = best("quick", *choice)
        print(f"{label:18s} delay {d:2d} ms  scale {s:.2f}  friction {f:.2f}  miss {e:5.2f} degrees")
