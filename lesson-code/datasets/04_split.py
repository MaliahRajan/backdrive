"""Two ways to set data aside for testing. The copier below answers with the nearest frame it saw."""
import numpy as np

from _episodes import episodes

data = episodes(spoil=False)
state = np.concatenate([e["state"] for e in data])
target = np.concatenate([e["target"] for e in data])
move = np.concatenate([e["action"] - e["state"] for e in data])
episode = np.repeat(np.arange(len(data)), 40)


def test_error(held):
    """Mean error of the move on the held-out frames. `held` is True for those frames."""
    errors = []
    for i in np.flatnonzero(held):
        distance = np.hypot(state[~held] - state[i], target[~held] - target[i])
        errors.append(abs(move[~held][distance.argmin()] - move[i]))
    return np.mean(errors)


rng = np.random.default_rng(1)
by_frame = rng.random(len(state)) < 0.25
by_episode = np.isin(episode, [2, 5, 11])
print(f"random frames held out:   error {test_error(by_frame):.2f} degrees")
print(f"whole episodes held out:  error {test_error(by_episode):.2f} degrees")
