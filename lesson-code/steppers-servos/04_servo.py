FRAME_US = 20000            # one pulse every 20 ms
LOW_US, HIGH_US = 1000, 2000    # example servo: pulse at 0 and at 180 degrees
TICKS = 4096                # a 12-bit timer counting across one frame


def pulse_for(angle):
    """Pulse width in microseconds, refusing anything outside the range."""
    angle = max(0, min(180, angle))
    return LOW_US + (HIGH_US - LOW_US) * angle / 180


if __name__ == "__main__":
    for angle in [0, 45, 90, 180, 200]:
        us = pulse_for(angle)
        print(f"{angle:3d} deg -> {us:6.1f} us, duty {100 * us / FRAME_US:.2f}%, "
              f"timer count {round(us / FRAME_US * TICKS)}")
    tick_us = FRAME_US / TICKS
    print(f"one tick is {tick_us:.2f} us = "
          f"{180 * tick_us / (HIGH_US - LOW_US):.2f} degrees")
