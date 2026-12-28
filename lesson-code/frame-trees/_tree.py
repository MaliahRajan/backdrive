"""The little frame tree shared by this lesson's programs. Lengths in metres, angles in degrees."""
import numpy as np


def pose(deg, x, y):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[c, -s, x], [s, c, y], [0.0, 0.0, 1.0]])


# child: (parent, pose of the child as seen from the parent)
TREE = {
    "upper": ("table", pose(30, 0.0, 0.0)),
    "fore": ("upper", pose(60, 0.20, 0.0)),
    "camera": ("table", pose(-90, 0.10, 0.40)),
    "cup": ("camera", pose(20, 0.12, 0.05)),
}


def to_root(tree, frame):
    """Multiply up the tree. Returns the pose of `frame` as seen from the root."""
    T = np.eye(3)
    steps = 0
    while frame in tree:
        parent, T_parent_frame = tree[frame]
        T = T_parent_frame @ T
        frame = parent
        steps = steps + 1
        if steps > len(tree):
            raise ValueError("the frames form a loop")
    return T


def root_of(tree, frame):
    while frame in tree:
        frame = tree[frame][0]
    return frame


def lookup(tree, a, b):
    """The pose of frame b as seen from frame a."""
    T_a, T_b = to_root(tree, a), to_root(tree, b)    # this also catches loops
    if root_of(tree, a) != root_of(tree, b):
        raise ValueError(f"{a} and {b} are not connected")
    return np.linalg.inv(T_a) @ T_b
