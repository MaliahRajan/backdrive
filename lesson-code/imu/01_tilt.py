# Which way is down? The tilt of a still board from its accelerometer.
import math

G = 9.81   # m/s²

def tilt(ax, az):
    """Nose-up angle in degrees, from the forward and upward readings in m/s²."""
    return math.degrees(math.atan2(ax, az))

poses = [("flat on the table", 0.00, 9.81),
         ("nose up a little", 1.70, 9.66),
         ("nose up steeply", 8.50, 4.91),
         ("nose down", -3.36, 9.22)]

for name, ax, az in poses:
    size = math.hypot(ax, az)
    print(f"{name:18s} ax {ax:5.2f}  az {az:4.2f}   tilt {tilt(ax, az):5.1f} deg   size {size:.2f}")
