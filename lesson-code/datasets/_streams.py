"""One joint that swings to and fro, a camera and a joint sensor that look at it at different moments."""
import numpy as np

CAMERA_HZ = 30


def angle(t):
    """The true joint angle in degrees at time t in seconds."""
    return 30 + 25 * np.sin(np.pi * np.asarray(t))


def pairing_error(stamp="arrival", rule="latest", joint_hz=20, delay_ms=100):
    """Pair every camera picture with a joint angle. Returns the worst error in degrees."""
    taken = np.arange(30, 90) / CAMERA_HZ                 # when each picture was really taken
    stamped = taken + (delay_ms / 1000 if stamp == "arrival" else 0)
    ticks = np.arange(4 * joint_hz + 1) / joint_hz        # when the joint was read
    values = angle(ticks)
    if rule == "latest":
        paired = values[np.searchsorted(ticks, stamped + 1e-9, side="right") - 1]
    elif rule == "nearest":
        paired = values[np.abs(ticks[None, :] - stamped[:, None]).argmin(axis=1)]
    else:                                                 # interpolate between two readings
        paired = np.interp(stamped, ticks, values)
    return np.abs(paired - angle(taken)).max()
