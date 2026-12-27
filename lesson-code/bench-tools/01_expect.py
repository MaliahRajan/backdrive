# What should the meter read? Ohm's law: current = voltage / resistance.
SUPPLY = 12.0  # volts

for name, ohms in [("indicator LED resistor", 1000.0), ("small heater", 24.0), ("solder bridge", 0.2)]:
    amps = SUPPLY / ohms
    watts = SUPPLY * amps
    print(f"{name:<22} {ohms:7.1f} ohm  {amps:7.3f} A  {watts:6.1f} W")
