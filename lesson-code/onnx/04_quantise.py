# Store the weights in fewer bits and see what the joint does.
import numpy as np
from _policy import drive, fit, shown


def quantise(values, bits):
    """real = scale × (q − zero point), with q a whole number from 0 to 2**bits − 1."""
    low, high = min(0.0, values.min()), max(0.0, values.max())
    scale = (high - low) / (2**bits - 1)
    zero = np.floor(-low / scale + 0.5)
    q = np.clip(np.floor(values / scale + 0.5) + zero, 0, 2**bits - 1)
    return scale * (q - zero)


model = fit()
print(f"32 bits: 192 weight bytes, {shown(drive(model))}")
for bits in (8, 4, 2):
    small = dict(model, w1=quantise(model["w1"], bits), w2=quantise(model["w2"], bits))
    worst = max(np.abs(small[k] - model[k]).max() for k in ("w1", "w2"))
    print(f"{bits:2d} bits: {48 * bits // 8:3d} weight bytes plus scales, largest weight error "
          f"{worst:.3f}, {shown(drive(small))}")
