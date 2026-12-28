# A whole fetching job as a toy simulation: drive out, look, grasp, drive home.
# No physics, no ROS. Every chance and time below is invented for teaching.
START = 1000


def rng(seed):
    """A small repeatable random number generator: the same seed gives the same numbers."""
    state = seed * 7919 % 2147483647
    for _ in range(3):
        state = state * 48271 % 2147483647

    def draw():
        nonlocal state
        state = state * 48271 % 2147483647
        return state / 2147483647
    return draw


def look(draw, threshold):
    """Return 'block', 'mug' or None. The detector takes the first box it is sure enough of."""
    block, mug = 0.5 + 0.5 * draw(), 0.2 + 0.6 * draw()
    boxes = [("block", block), ("mug", mug)]
    if draw() < 0.5:
        boxes.reverse()
    for name, sure in boxes:
        if sure >= threshold:
            return name
    return None


def trial(seed, threshold, retries, check, marker):
    """One run. Returns (outcome, seconds); outcome is 'done', 'gave up' or 'wrong'."""
    draw, seconds, holding, tries = rng(seed), 10.0, None, 0
    while tries <= retries:
        seen = None
        for _ in range(3):
            seconds += 2
            seen = look(draw, threshold)
            if seen:
                break
        if not seen:
            return "gave up", seconds
        seconds += 5
        tries += 1
        missed = 3.5 * draw() > 2.0          # cm of aiming error against the gripper's margin
        holding = None if missed else seen
        if check == "none":
            break                            # assume it worked
        if check == "any" and holding:
            break
        if check == "width" and holding == "block":
            break
        holding = None
    if check != "none" and holding is None:
        return "gave up", seconds
    seconds += 13 if marker else 10
    off = (4 if marker else 25) * draw()     # cm from home on arrival
    return ("done" if holding == "block" and off <= 10 else "wrong"), seconds


def run(threshold=0.5, retries=0, check="any", marker=False, trials=20):
    results = [trial(START + i, threshold, retries, check, marker) for i in range(trials)]
    count = {name: sum(o == name for o, _ in results) for name in ("done", "gave up", "wrong")}
    return count, sum(s for _, s in results) / trials


def show(label, **settings):
    count, seconds = run(**settings)
    print(f"{label:28} done {count['done']:2d}   gave up {count['gave up']:2d}   wrong {count['wrong']:2d}   {seconds:4.1f} s")


if __name__ == "__main__":
    show("first attempt")
    show("no grasp check", check="none")
    show("add retries", retries=3)
    show("check the jaw width", retries=3, check="width")
    show("fussier detector", retries=3, check="width", threshold=0.8)
    show("marker at home", retries=3, check="width", threshold=0.8, marker=True)
