# Backpropagation on one neuron, checked by nudging.
import numpy as np

x, target = 2.0, 1.0
w, b = 0.8, -0.4


def loss(w, b):
    out = max(0.0, w * x + b)
    return (out - target) ** 2


z = w * x + b                      # forward: sum
out = max(0.0, z)                  # forward: ReLU
print(f"sum {z:.2f}  output {out:.2f}  loss {loss(w, b):.3f}")

dloss_dout = 2 * (out - target)    # backward, one link at a time
dout_dz = 1.0 if z > 0 else 0.0
dloss_dz = dloss_dout * dout_dz
print(f"chain:   slope for w {dloss_dz * x:.3f}   slope for b {dloss_dz:.3f}")

h = 1e-5
nudge_w = (loss(w + h, b) - loss(w - h, b)) / (2 * h)
nudge_b = (loss(w, b + h) - loss(w, b - h)) / (2 * h)
print(f"nudging: slope for w {nudge_w:.3f}   slope for b {nudge_b:.3f}")
