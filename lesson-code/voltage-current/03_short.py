# A real battery has some resistance inside it. These values are examples, not a measured pack.
EMF, INSIDE = 11.1, 0.10     # volts, ohms

for name, outside in (("lamp", 100.0), ("motor, stalled", 7.4), ("dropped spanner", 0.01)):
    amps = EMF / (INSIDE + outside)
    print(f"{name:16s}{outside:7.2f} ohm  {amps:7.2f} A  terminals at {amps * outside:5.2f} V")
