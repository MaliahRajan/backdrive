"""Closed loop: read the angle, compare it with the target, correct, and repeat."""
import math
from importlib import import_module

open_loop = import_module("01_open")
INERTIA, FRICTION, DT = open_loop.INERTIA, open_loop.FRICTION, open_loop.DT
TARGET = open_loop.TARGET
CORRECT = 0.5                          # N·m of push for each radian of error


def run(inertia=INERTIA, friction=FRICTION, start=0.0, nudge=0.0, tug=0.0,
        sensor_offset=0.0, seconds=8.0):
    angle, speed, trace = start, 0.0, []
    for step in range(round(seconds / DT)):
        measured = angle + sensor_offset                 # sense
        error = TARGET - measured                        # compare
        torque = CORRECT * error                         # correct
        outside = tug + (nudge if 2000 <= step < 2200 else 0.0)
        speed += (torque + outside - friction * speed) / inertia * DT
        angle += speed * DT
        trace.append(angle)
    return trace


if __name__ == "__main__":
    print(f"{'case':24s}{'highest':>10s}{'at 8 s':>10s}")
    cases = open_loop.CASES + [("sensor reads 3 deg high", {"sensor_offset": math.radians(3)})]
    for name, change in cases:
        trace = run(**change)
        print(f"{name:24s}{math.degrees(max(trace)):10.1f}{math.degrees(trace[-1]):10.1f}")
