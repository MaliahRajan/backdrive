"""Train a policy on demonstrations, then let it drive."""
import numpy as np

from _arm import demos, expert, success, train

X, Y = demos(np.random.default_rng(1), n=20, spread=2)
policy = train(X, Y)
print(f"{len(X)} pairs from 20 demonstrations, all starting within 2 degrees of one pose")
print(f"typical error on those pairs: {np.abs(policy(X) - Y).mean():.3f} degrees per step")
print("\nstarts within   success")
for spread in [2, 30, 60]:
    print(f"{spread:4d} degrees   {success(policy, spread):6.0%}")
