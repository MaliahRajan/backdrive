"""How many independent ways can the hand of a flat arm move? Nudge every joint and look."""
import numpy as np

LINK = 0.10  # metres of rigid link after every joint


def hand(joints, q):
    """Position (x, y) and direction of the hand. Angles in radians, slides in metres."""
    x, y, heading = 0.0, 0.0, 0.0
    for kind, value in zip(joints, q):
        along, across = LINK, 0.0
        if kind == "turn":
            heading += value
        elif kind == "slide":      # telescopes along the link
            along += value
        elif kind == "across":     # slides at right angles to the link
            across = value
        x += along * np.cos(heading) - across * np.sin(heading)
        y += along * np.sin(heading) + across * np.cos(heading)
    return np.array([x, y, heading])


def table(joints, q, h=1e-6):
    """One column for each joint: how x, y and direction change with that joint."""
    columns = []
    for i in range(len(q)):
        step = np.zeros(len(q))
        step[i] = h
        columns.append((hand(joints, q + step) - hand(joints, q - step)) / (2 * h))
    return np.array(columns).T


print("joints                  position  position and direction")
for joints in (["turn", "turn"], ["turn", "slide"], ["slide", "across"], ["slide", "slide"],
               ["turn", "turn", "turn"], ["slide", "across", "slide"], ["turn", "slide", "across"]):
    q = np.array([0.5, 0.04, 0.03][: len(joints)])
    J = table(joints, q)
    position = np.linalg.matrix_rank(J[:2], tol=1e-6)
    both = np.linalg.matrix_rank(J, tol=1e-6)
    print(f"{' + '.join(joints):24s}{position:4d}{both:15d}")
