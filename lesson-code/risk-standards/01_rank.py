# A small risk register. The scores are our own judgements on a made-up scale of 1 to 4.
hazards = [
    # name, severity, likelihood
    ("gripper closes on a finger", 2, 4),
    ("arm swings into a face", 3, 3),
    ("base drives off the desk", 3, 3),
    ("damaged wire after the fuse shorts", 4, 3),
    ("tool bridges the battery terminals", 4, 3),
    ("arm restarts unexpectedly", 3, 3),
]


def score(hazard):
    name, severity, likelihood = hazard
    return severity * likelihood


for name, severity, likelihood in sorted(hazards, key=score, reverse=True):
    print(f"{severity} x {likelihood} = {severity * likelihood:2d}   {name}")

# The same score can hide very different events.
print()
print("rare but severe:   4 x 1 =", 4 * 1)
print("common but mild:   1 x 4 =", 1 * 4)
