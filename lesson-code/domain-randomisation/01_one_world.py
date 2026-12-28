# Train in one perfect world, then move to other worlds.
from _joint import error, train

kp, kd = train([(0.5, 0)])                        # 0.5 kg, no delay
print(f"gains found in one world: kp {kp}, kd {kd}")
print("error in degrees")
print("delay    0.4 kg  0.5 kg  0.6 kg  0.7 kg")
for delay in (0, 10, 20, 30, 40):
    row = "  ".join(f"{error(kp, kd, mass, delay):6.1f}" for mass in (0.4, 0.5, 0.6, 0.7))
    print(f"{delay:2d} ms   {row}")
