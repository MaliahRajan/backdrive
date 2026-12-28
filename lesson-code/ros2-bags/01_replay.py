# A recording is a list of (time, topic, value). Replay it into a new driver. Not ROS.

recording = [(i / 10, "/distance", round(1.0 - 0.05 * i, 2)) for i in range(17)]


def first_stop(bag, stop_distance):
    for time, topic, value in bag:
        if topic == "/distance" and value <= stop_distance:
            return time, value
    return None


print(f"{len(recording)} messages over {recording[-1][0]:.1f} s")
for stop in [0.30, 0.50]:
    time, value = first_stop(recording, stop)
    print(f"stop_distance {stop:.2f}: stops at t = {time:.1f} s, reading {value:.2f} m")

for rate in [0.5, 1.0, 2.0]:
    print(f"at rate {rate}: replay takes {recording[-1][0] / rate:.1f} s")
