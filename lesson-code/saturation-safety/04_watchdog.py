import math

INERTIA, FRICTION, DT = 0.02, 0.05, 0.0005
SEND_EVERY = 0.01      # the computer sends a command every 10 ms
LINK_DIES = 0.2        # seconds: the cable comes out
DAMPING = 1.0          # N·m per rad/s used after the watchdog trips


def run(timeout, seconds=1.2):
    """timeout in seconds, or None for no watchdog. Returns (time, angle, speed, tripped)."""
    angle, speed, command, last, tripped, trace = 0.0, 0.0, 0.0, 0.0, False, []
    every, dies = round(SEND_EVERY / DT), round(LINK_DIES / DT)
    for step in range(round(seconds / DT)):
        now = step * DT
        if step % every == 0 and step < dies:
            command, last = 0.3, now                  # a fresh message
        if timeout is not None and now - last > timeout:
            tripped = True                            # stays tripped
        torque = -DAMPING * speed if tripped else command
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append((now + DT, angle, speed, tripped))
    return trace


if __name__ == "__main__":
    for timeout in [None, 0.5, 0.1, 0.04]:
        trace = run(timeout)
        at_loss = trace[round(LINK_DIES / DT) - 1][1]
        _, angle, speed, _ = trace[-1]
        name = "no watchdog" if timeout is None else f"timeout {timeout * 1000:3.0f} ms"
        print(f"{name:14}: moved {math.degrees(angle - at_loss):5.1f} deg after the cable came out, "
              f"speed 1 s later {math.degrees(speed):4.0f} deg/s")
