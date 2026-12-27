"""Open loop: work out a push and a brake in advance, then play them without looking."""
import math

INERTIA, FRICTION = 0.02, 0.05        # the joint we believe we have
PUSH, DT = 0.1, 0.0005                # N·m, and the simulation step in seconds
TARGET = math.radians(30)


def plan(target=TARGET):
    """Find how long to push so that push, then brake to a stop, ends on the target."""
    low, high = 0.0, 2.0
    for _ in range(40):
        push_time = (low + high) / 2
        angle = speed = t = 0.0
        while t < push_time or speed > 0:
            torque = PUSH if t < push_time else -PUSH
            speed += (torque - FRICTION * speed) / INERTIA * DT
            angle += speed * DT
            t += DT
        low, high = (push_time, high) if angle < target else (low, push_time)
    push_steps = round(push_time / DT)
    brake_steps = round((t - push_time) / DT)
    return push_steps, brake_steps


def play(push_steps, brake_steps, inertia=INERTIA, friction=FRICTION,
         start=0.0, nudge=0.0, tug=0.0, seconds=8.0):
    """Send the planned torques to the real joint. Nothing here reads the angle."""
    angle, speed, trace = start, 0.0, []
    for step in range(round(seconds / DT)):
        torque = PUSH if step < push_steps else -PUSH if step < push_steps + brake_steps else 0.0
        outside = tug + (nudge if 2000 <= step < 2200 else 0.0)   # a knock from 1.0 s to 1.1 s
        speed += (torque + outside - friction * speed) / inertia * DT
        angle += speed * DT
        trace.append(angle)
    return trace


CASES = [
    ("as planned", {}),
    ("heavier: 0.7 kg", {"inertia": 0.7 * 0.2 ** 2}),
    ("stiffer: friction 0.10", {"friction": 0.10}),
    ("starts 10 deg off", {"start": math.radians(10)}),
    ("knocked at 1 s", {"nudge": 0.2}),
    ("steady tug 0.03 N·m", {"tug": 0.03}),
]

if __name__ == "__main__":
    push, brake = plan()
    end = push + brake
    print(f"plan: push {push * DT:.3f} s, brake {brake * DT:.3f} s")
    print(f"{'case':24s}{'at ' + format(end * DT, '.2f') + ' s':>10s}{'at 8 s':>10s}")
    for name, change in CASES:
        trace = play(push, brake, **change)
        print(f"{name:24s}{math.degrees(trace[end - 1]):10.1f}{math.degrees(trace[-1]):10.1f}")
