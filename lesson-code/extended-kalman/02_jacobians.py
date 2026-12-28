import numpy as np

POST = np.array([2.0, 2.0])             # a post whose position we know, m


def move(state, ds, turn):
    x, y, heading = state
    middle = heading + turn / 2
    return np.array([x + ds * np.cos(middle), y + ds * np.sin(middle), heading + turn])


def expect(state):
    """What the sensor should read: distance to the post, and its bearing."""
    dx, dy = POST - state[:2]
    return np.array([np.hypot(dx, dy), np.arctan2(dy, dx) - state[2]])


def jacobian_move(state, ds, turn):
    middle = state[2] + turn / 2
    return np.array([[1, 0, -ds * np.sin(middle)],
                     [0, 1,  ds * np.cos(middle)],
                     [0, 0,  1]])


def jacobian_expect(state):
    dx, dy = POST - state[:2]
    q = dx * dx + dy * dy
    r = np.sqrt(q)
    return np.array([[-dx / r, -dy / r,  0],
                     [ dy / q, -dx / q, -1]])


def numerical(f, state, h=1e-5):
    """Nudge one state number at a time; each nudge fills one column."""
    columns = []
    for i in range(3):
        nudge = np.zeros(3)
        nudge[i] = h
        columns.append((f(state + nudge) - f(state - nudge)) / (2 * h))
    return np.array(columns).T


if __name__ == "__main__":
    state = np.array([0.5, 0.2, 0.3])
    F = jacobian_move(state, 0.1, 0.1)
    H = jacobian_expect(state)
    np.set_printoptions(precision=4, suppress=True)
    print("F =\n", F)
    print("H =\n", H)
    print("F agrees with nudging:", np.allclose(F, numerical(lambda s: move(s, 0.1, 0.1), state)))
    print("H agrees with nudging:", np.allclose(H, numerical(expect, state)))
