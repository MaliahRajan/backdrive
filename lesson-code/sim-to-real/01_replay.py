# Send the same commands to the simulator and to the "robot", and compare.
from _rig import ROBOT, SIM, miss, motion, run

for closed in (False, True):
    real, sim = run(ROBOT, "quick", closed), run(SIM, "quick", closed)
    kind = "with feedback " if closed else "open loop     "
    print(f"{kind} miss {miss(real, sim):5.1f} degrees")
    for k in (100, 300, 500, 700):
        print(f"    at {k * 0.005:.1f} s   robot {real[k]:6.3f} rad   sim {sim[k]:6.3f} rad")
