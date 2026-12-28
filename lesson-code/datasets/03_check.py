"""Look for broken episodes, then work out the numbers used to scale the data."""
import numpy as np

from _episodes import episodes

data = episodes()
good = []
for n, e in enumerate(data):
    problems = []
    if len(e["state"]) < 20:
        problems.append(f"only {len(e['state'])} frames")
    if np.ptp(e["state"]) < 1:
        problems.append("joint never moved")
    if np.abs(e["action"] - e["state"]).max() > 30:
        problems.append("action far from state")
    if problems:
        print(f"episode {n}: {', '.join(problems)}")
    else:
        good.append(e)

states = np.concatenate([e["state"] for e in good])
mean, std = states.mean(), states.std()
print(f"\nkept {len(good)} of {len(data)} episodes, {len(states)} frames")
print(f"state mean {mean:.1f}, standard deviation {std:.1f}")
scaled = (states - mean) / std
print(f"after scaling: mean {abs(scaled.mean()):.1f}, standard deviation {scaled.std():.1f}")

everything = np.concatenate([e["action"] for e in data])
print(f"action standard deviation with the bad episodes left in: {everything.std():.0f}")
