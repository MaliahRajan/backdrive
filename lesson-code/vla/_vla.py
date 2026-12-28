"""A toy instruction follower: one word and three coloured blocks in, one hand position out.

It is a stand-in that shows ideas. Real vision-language-action models read pixels
and sentences and have billions of learned numbers."""
import numpy as np

WORDS = ["red", "green", "blue", "scarlet", "lime"]
# Where the red, green and blue blocks stand on the table, in cm from the middle.
BLOCKS = np.array([-15.0, -5.0, 17.5])

# Two ways of turning a word into numbers.
# "robot": every word is its own slot, so words that never occur in training stay unknown.
ROBOT = {w: np.eye(5)[i] for i, w in enumerate(WORDS)}
# "text": made-up vectors standing in for what a model learns from a great deal of text:
# words with similar meanings get similar numbers.
TEXT = {"red": [1, 0, 0], "green": [0, 1, 0], "blue": [0, 0, 1],
        "scarlet": [0.9, 0.1, 0], "lime": [0.1, 0.9, 0]}


def shares(match, word, table):
    """How much attention each block gets: scores, then softmax."""
    score = np.asarray(table[word], float) @ match
    e = np.exp(score - score.max())
    return e / e.sum()


def train(table, steps=300, rate=0.5):
    """Learn the matching table from robot data that only ever says red, green or blue.

    Each step raises the share of the block the demonstrator went to."""
    match = np.zeros((len(table["red"]), 3))       # one column for each block colour
    for _ in range(steps):
        for i, word in enumerate(["red", "green", "blue"]):
            wanted = np.eye(3)[i]
            match += rate * np.outer(table[word], wanted - shares(match, word, table))
    return match


def to_token(x, bins, low=-20.0, high=20.0):
    """The number of the bin that the position x falls in."""
    return int(np.clip((x - low) / (high - low) * bins, 0, bins - 1))


def from_token(k, bins, low=-20.0, high=20.0):
    """The middle of bin k: the position the robot is actually sent to."""
    return low + (k + 0.5) * (high - low) / bins
