"""Ask where any frame is, as seen from any other."""
import numpy as np
from _tree import TREE, lookup, to_root

for name in ["upper", "fore", "camera", "cup"]:
    x, y = to_root(TREE, name)[:2, 2]
    print(f"{name:7s} from the table: ({x:.3f}, {y:.3f})")

x, y = lookup(TREE, "fore", "cup")[:2, 2]
print(f"cup from the forearm: ({x:.3f}, {y:.3f})")
x, y = lookup(TREE, "cup", "fore")[:2, 2]
print(f"forearm from the cup: ({x:.3f}, {y:.3f})")
