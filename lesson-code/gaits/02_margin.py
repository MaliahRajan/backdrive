from _gait import TROT, WALK, survey

# The same four times of landing, given to the legs in another order.
ROUND = {"LF": 0.0, "RF": 0.25, "RH": 0.5, "LH": 0.75}

print("gait                duty  fewest feet  smallest margin")
for name, offsets, duty in [("walk", WALK, 0.75), ("walk", WALK, 0.80), ("walk", WALK, 0.90),
                            ("round the body", ROUND, 0.80), ("trot", TROT, 0.60)]:
    fewest, worst = survey(offsets, duty)
    print(f"{name:18s} {duty:5.2f} {fewest:8d} {worst:14.2f} cm")

print()
print("duty  period  speed     swing foot, relative to the body")
for duty, period in [(0.80, 2.0), (0.80, 1.0), (0.50, 0.5), (0.35, 0.4)]:
    speed = 8.0 / (duty * period)
    swing = 8.0 / ((1 - duty) * period)
    print(f"{duty:4.2f}  {period:4.1f} s  {speed:5.1f} cm/s  {swing:5.1f} cm/s")
