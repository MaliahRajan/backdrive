# How hard an M3 screw clamps, and what that does to a printed part.
import math

K = 0.2            # tightening factor: a rule of thumb
MU = 0.3           # friction between the two parts: assumed
D = 0.003          # screw diameter, m
RADIUS = 0.008     # screws' distance from the joint axis, m
HEAD_AREA = math.pi / 4 * (5.5 ** 2 - 3.4 ** 2)    # mm2, plain screw head
WASHER_AREA = math.pi / 4 * (7.0 ** 2 - 3.4 ** 2)  # mm2, with a washer

load = 1.0 * 9.81 * 0.1  # 1 kg at 0.1 m, N m
print(f"load torque {load:.2f} N m")
print("N m   force N   head MPa  washer MPa   2 screws hold N m")
for torque in [0.1, 0.25, 0.4]:
    force = torque / (K * D)
    holds = MU * 2 * force * RADIUS
    print(f"{torque:4} {force:8.0f} {force / HEAD_AREA:10.1f} {force / WASHER_AREA:11.1f} {holds:16.2f}")
