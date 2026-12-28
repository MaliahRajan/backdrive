"""A flat arm with any number of hinges. Angles in radians, lengths in metres."""
import numpy as np

LINKS = [0.20, 0.15]


def points(q, links=LINKS):
    """The shoulder, every joint after it, and the hand."""
    spots = [np.zeros(2)]
    for angle, length in zip(np.cumsum(q), links):
        spots.append(spots[-1] + length * np.array([np.cos(angle), np.sin(angle)]))
    return spots


def jacobian(q, links=LINKS):
    """Column i: the arrow from joint i to the hand, turned a quarter turn anticlockwise."""
    spots = points(q, links)
    hand = spots[-1]
    return np.array([[-(hand - p)[1], (hand - p)[0]] for p in spots[:-1]]).T
