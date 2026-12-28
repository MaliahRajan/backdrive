# Heat in two kinds of regulator making 5 V from an 11.1 V battery.
VIN, VOUT = 11.1, 5.0
SWITCHING_EFFICIENCY = 0.85          # an example figure

print("load    linear heat  efficiency   switching heat  efficiency")
for amps in (0.1, 0.5, 1.0, 2.0):
    out = VOUT * amps                # watts delivered
    linear_in = VIN * amps           # the same current comes from the battery
    switch_in = out / SWITCHING_EFFICIENCY
    print(f"{amps:.1f} A   {linear_in - out:6.2f} W     {out / linear_in:5.0%}       "
          f"{switch_in - out:6.2f} W       {out / switch_in:5.0%}")
