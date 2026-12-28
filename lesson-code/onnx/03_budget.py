# How long the network takes decides how often and how late actions arrive.
import math
from _policy import drive, fit, shown

model = fit()
others = 5.5                                      # reading, checking and writing, ms
for network in (2, 10, 14, 18, 30, 40):
    tick = others + network
    missed = math.ceil(tick / 20) - 1             # whole ticks of 20 ms overrun
    print(f"network {network:2d} ms: tick {tick:4.1f} ms, one action every {20 + missed * 20} ms, "
          f"{missed * 20:2d} ms late, "
          f"{shown(drive(model, late_ms=missed * 20))}")
