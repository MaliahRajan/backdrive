"""Build the rows of one very short episode, and see what a slow loop does to the times."""
import numpy as np

from _streams import angle

FPS = 30
real = np.array([0.000, 0.033, 0.067, 0.140, 0.180])    # when each loop really ran (seconds)

print("frame  stamped  really   state   action")
for i, t in enumerate(real):
    state = angle(t)                                    # where the follower is
    action = angle(t + 0.1)                             # where the leader tells it to go
    print(f"{i:4d}   {i / FPS:6.3f}  {t:6.3f}  {state:6.2f}  {action:6.2f}")

claimed = (len(real) - 1) / FPS
print(f"\nThe table says these frames cover {claimed:.3f} s. They took {real[-1]:.3f} s.")
