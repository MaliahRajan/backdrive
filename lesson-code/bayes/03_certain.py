DOORS = [1, 1, 0, 0, 1, 0, 0, 0, 0, 0]


def look(belief, says_door, hit, false):
    weighted = [b * ((hit if d else false) if says_door else 1 - (hit if d else false))
                for d, b in zip(DOORS, belief)]
    total = sum(weighted)
    print(f"  total before rescaling: {total:.3f}")
    if total == 0:
        return None
    return [w / total for w in weighted]


for name, hit, false in [("allows mistakes", 0.9, 0.2), ("never wrong", 1.0, 0.0)]:
    print(name)
    belief = [0.0] * 10
    belief[2] = 1.0            # sure the robot is at place 3, a wall
    belief = look(belief, True, hit, false)   # the sensor wrongly says "door"
    if belief is None:
        print("  every place ruled out: nothing left to rescale")
    else:
        print(f"  belief in place 3: {belief[2]:.2f}")
