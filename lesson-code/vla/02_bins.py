"""Turning a position into a token number and back, with more and fewer bins."""
import numpy as np

from _vla import from_token, to_token

wanted = np.linspace(-15, 15, 3001)
print(" bins   width    worst error")
for bins in [8, 32, 256]:
    got = np.array([from_token(to_token(x, bins), bins) for x in wanted])
    print(f"{bins:5d}  {40 / bins:5.2f} cm   {np.abs(got - wanted).max():5.2f} cm")

print("\nOne wild recording at 200 cm stretches the range to -20..200.")
got = np.array([from_token(to_token(x, 256, -20, 200), 256, -20, 200) for x in wanted])
print(f"256 bins: worst error {np.abs(got - wanted).max():.2f} cm instead of {40 / 256 / 2:.2f} cm")
