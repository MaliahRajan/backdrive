"""Three ways to spend more effort on data, tested on starts within 30 degrees."""
import numpy as np

from _arm import demos, expert, rollout, success, train

narrow_X, narrow_Y = demos(np.random.default_rng(1), n=20, spread=2)
print(f"20 narrow demonstrations        {success(train(narrow_X, narrow_Y), 30):5.0%}")

X, Y = demos(np.random.default_rng(1), n=50, spread=2)
print(f"50 narrow demonstrations        {success(train(X, Y), 30):5.0%}")

X, Y = demos(np.random.default_rng(1), n=20, spread=30)
print(f"20 demonstrations, varied       {success(train(X, Y), 30):5.0%}")

# Let the narrow policy drive, ask the demonstrator what it would have done there, and retrain.
X, Y = narrow_X, narrow_Y
rng = np.random.default_rng(5)
for round_number in [1, 2]:
    seen = rollout(train(X, Y), rng, n=20, spread=30)[0]
    X = np.vstack([X, seen])
    Y = np.vstack([Y, expert(seen[:, :2], seen[:, 2:])])
    print(f"narrow, then {round_number} round(s) of fixes  {success(train(X, Y), 30):5.0%}")
