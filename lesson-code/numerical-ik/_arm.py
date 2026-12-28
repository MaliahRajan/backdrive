"""A flat arm with any number of hinges. Angles in radians, lengths in metres."""
import numpy as np

LINKS = [0.20, 0.15]


def hand(q, links=LINKS):
    angles = np.cumsum(q)
    return np.array([np.dot(links, np.cos(angles)), np.dot(links, np.sin(angles))])


def jacobian(q, links=LINKS):
    angles = np.cumsum(q)
    n = len(links)
    return np.array([[-sum(links[k] * np.sin(angles[k]) for k in range(i, n)) for i in range(n)],
                     [sum(links[k] * np.cos(angles[k]) for k in range(i, n)) for i in range(n)]])


def wrapped(q):
    """The same pose with every angle between -180 and 180 degrees."""
    return np.degrees((q + np.pi) % (2 * np.pi) - np.pi)
