import math

ROBOT, LEG = 15, 3           # radii in cm
LEG_X, LEG_Y = 150, 60       # a chair leg
END = 300                    # the robot drives from x = 0 to x = 300 along a line of constant y


def clear(y, step, pad):
    """Test poses `step` cm apart, with `pad` added to the robot's radius."""
    xs = list(range(0, END, step)) + [END]
    for x in xs:
        if math.hypot(x - LEG_X, y - LEG_Y) <= ROBOT + pad + LEG:
            return False
    return True


print("drive at y = 45: the robot really does clip the leg")
print("step   no padding   padding of half a step")
for step in (10, 40, 80):
    print(f"{step:4}   {'clear' if clear(45, step, 0) else 'HIT':10}   {'clear' if clear(45, step, step / 2) else 'HIT'}")

print("drive at y = 90: the robot really misses the leg by 12 cm")
for step in (10, 40, 80):
    print(f"{step:4}   {'clear' if clear(90, step, 0) else 'HIT':10}   {'clear' if clear(90, step, step / 2) else 'HIT'}")
