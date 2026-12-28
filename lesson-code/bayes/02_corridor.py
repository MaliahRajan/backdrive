DOORS = [1, 1, 0, 0, 1, 0, 0, 0, 0, 0]   # places 1 to 10 round a looped corridor
HIT = 0.9      # chance it says "door" at a door
FALSE = 0.2    # chance it says "door" at a wall


def look(belief, says_door):
    """Multiply each belief by how well that place explains the reading, then rescale."""
    weighted = []
    for door, b in zip(DOORS, belief):
        p_door = HIT if door else FALSE
        weighted.append(b * (p_door if says_door else 1 - p_door))
    total = sum(weighted)
    return [w / total for w in weighted]


def move(belief):
    """One step on: 80% moves one place, 10% stays put, 10% moves two."""
    n = len(belief)
    return [0.8 * belief[i - 1] + 0.1 * belief[i] + 0.1 * belief[i - 2] for i in range(n)]


def show(label, belief):
    print(f"{label:10s}" + "".join(f"{b:6.2f}" for b in belief))


belief = [0.1] * 10
print(f"{'place':10s}" + "".join(f"{i:6d}" for i in range(1, 11)))
show("start", belief)
place = 2                      # where the robot really is (0 means place 1)
for step in range(5):
    says = DOORS[place] == 1
    belief = look(belief, says)
    show("door" if says else "no door", belief)
    if step < 4:
        place = (place + 1) % 10
        belief = move(belief)
        show("moved", belief)
print(f"truly at place {place + 1}, belief there {belief[place]:.2f}")
