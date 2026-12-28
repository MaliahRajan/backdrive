"""A pick and place as a list of states, each with a check. Faults are injected on purpose."""

BOX_WIDTH = 40          # mm
FINGER = 5              # mm, thickness of each finger
GAP_TO_NEIGHBOUR = 18   # mm from the box's face to the next object, on the +x side


def cycle(error=0, opening=60, squeeze=2.0, accel=1, box=True, checks=True):
    """Run one cycle. Returns (states visited, what really happened)."""
    clearance = (opening - BOX_WIDTH) / 2
    log = ["APPROACH", "DESCEND"]
    # Going to FAULT here assumes the arm watches force or joint current on the way down.
    # The width checks below come too late to notice a collision.
    if clearance + FINGER + error > GAP_TO_NEIGHBOUR:
        return log + (["FAULT"] if checks else []), "hit the neighbour"
    if box and abs(error) > clearance:
        return log + (["FAULT"] if checks else []), "finger hit the box"

    log += ["CLOSE"]
    holding = box                        # with no box the jaws meet each other
    if checks and not holding:
        return log + ["FAULT"], "missed, noticed"

    log += ["LIFT"]
    least = 0.2 * (9.81 + accel) / (2 * 0.6)
    slipped = holding and squeeze < least - 1e-9
    holding = holding and not slipped
    if checks and not holding:
        return log + ["FAULT"], "lost, noticed"

    log += ["CARRY", "PLACE", "OPEN", "RETREAT", "DONE"]
    return log, "placed" if holding else "reported done, box not moved"


if __name__ == "__main__":
    for name, settings in [("all well", {}), ("camera 12 mm out", {"error": -12}),
                           ("no box", {"box": False}), ("weak squeeze", {"squeeze": 1.5}),
                           ("no box, no checks", {"box": False, "checks": False})]:
        log, result = cycle(**settings)
        print(f"{name:18s} {result:30s} last state {log[-1]}")
