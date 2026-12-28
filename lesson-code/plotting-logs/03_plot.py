import matplotlib.pyplot as plt
import numpy as np

data = np.loadtxt("drive.csv", delimiter=",", skiprows=1)
t_s, reading_cm, speed_cm_s = data[:, 0], data[:, 1], data[:, 2]

fig, (top, bottom) = plt.subplots(2, 1, sharex=True)
top.plot(t_s, reading_cm, marker=".")
top.set_ylabel("reading (cm)")
top.set_title("Drive towards the wall")
bottom.plot(t_s, speed_cm_s)
bottom.set_ylabel("command (cm/s)")
bottom.set_xlabel("time (s)")

fig.savefig("drive.png")
print("saved drive.png")
print("panels:", len(fig.axes))
print("lines in the top panel:", len(top.lines))
