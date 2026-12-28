"""Two good ways round a post, and the average of them."""
import numpy as np

from _arm import train

along = np.linspace(0, 1, 21)                       # how far along the path, 0 to 1
bulge = 6 * np.sin(np.pi * along)                   # sideways distance in cm
X = np.concatenate([along, along])[:, None]
Y = np.concatenate([bulge, -bulge])[:, None]        # half go left, half go right
post = 3.0                                          # radius of the post, at the halfway point

mixed = train(X, Y, steps=2000)
print(f"copying both, sideways distance at halfway: {abs(mixed(np.array([[0.5]]))[0, 0]):.1f} cm")

side = np.concatenate([np.ones(21), -np.ones(21)])[:, None]
told = train(np.hstack([X, side]), Y, steps=2000)
print(f"told which side,  sideways distance at halfway: {told(np.array([[0.5, 1.0]]))[0, 0]:.1f} cm")
print(f"needed to miss the post: more than {post:.1f} cm")
