"""Three faults in a frame tree: an old reading, a missing link and a loop."""
import numpy as np
from _tree import TREE, lookup, pose

# 1. The elbow has moved from 60 to 90 degrees, but nobody updated the tree.
moved = dict(TREE)
moved["fore"] = ("upper", pose(90, 0.20, 0.0))
old = lookup(TREE, "fore", "cup")[:2, 2]
new = lookup(moved, "fore", "cup")[:2, 2]
gap = np.linalg.norm(new - old)
print(f"an old elbow angle puts the cup {100 * gap:.1f} cm out")

# 2. The camera was never attached to the table.
cut = dict(TREE)
del cut["camera"]
try:
    lookup(cut, "fore", "cup")
except ValueError as error:
    print("error:", error)

# 3. Someone made the table a child of the forearm.
loop = dict(TREE)
loop["table"] = ("fore", np.eye(3))
try:
    lookup(loop, "fore", "cup")
except ValueError as error:
    print("error:", error)
