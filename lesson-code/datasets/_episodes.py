"""Twelve made-up episodes of one joint reaching for a target, a few of them spoiled."""
import numpy as np


def episodes(spoil=True):
    rng = np.random.default_rng(4)
    out = []
    for n in range(12):
        target = rng.uniform(20, 70)          # where this episode's object is, in degrees
        q = 0.0
        state, action, goal = [], [], []
        for _ in range(40):
            a = q + 0.15 * (target - q)       # the leader, a little ahead of the follower
            state.append(q)
            action.append(a)
            goal.append(target)
            q = a
        out.append({"state": np.array(state), "action": np.array(action), "target": np.array(goal)})
    if spoil:
        out[3]["state"][:] = 0.0                          # joint sensor unplugged
        out[7] = {k: v[:6] for k, v in out[7].items()}    # stopped by mistake
        out[9]["action"] = out[9]["action"] * 57.3        # saved in the wrong unit
    return out
